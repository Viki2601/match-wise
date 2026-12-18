import { z } from "zod";

export class LLMError extends Error {
  constructor(public code: "missing_config" | "auth" | "timeout" | "network" | "malformed" | "upstream", message: string) {
    super(message);
  }
}

export function modelInfo() {
  return { model: process.env.OPENROUTER_MODEL || "(OPENROUTER_MODEL not set)" };
}

function extractJSON(text: string): unknown {
  const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const a = cleaned.indexOf("{");
    const b = cleaned.lastIndexOf("}");
    if (a >= 0 && b > a) return JSON.parse(cleaned.slice(a, b + 1));
    throw new Error("No JSON object found");
  }
}

async function rawCall(messages: { role: string; content: string }[]): Promise<string> {
  const key = process.env.OPENROUTER_API_KEY;
  const model = process.env.OPENROUTER_MODEL;
  if (!key || !model) {
    throw new LLMError("missing_config", "OPENROUTER_API_KEY and OPENROUTER_MODEL must be set in .env.local.");
  }

  const endpoint = "https://openrouter.ai/api/v1/chat/completions";
  const body: Record<string, unknown> = { model, messages, temperature: 0 };
  if ((process.env.LLM_RESPONSE_FORMAT || "json") !== "off") body.response_format = { type: "json_object" };

  const ctrl = new AbortController();
  const timeoutMs = Number(process.env.LLM_TIMEOUT_MS) || 60_000;
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    if (res.status === 401 || res.status === 403) {
      throw new LLMError("auth", "OpenRouter rejected the API key (401/403). Check OPENROUTER_API_KEY.");
    }
    if (!res.ok) {
      const t = await res.text().catch(() => "");
      throw new LLMError("upstream", `OpenRouter returned ${res.status}. ${t.slice(0, 200)}`);
    }
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== "string") {
      throw new LLMError("malformed", "Unexpected response from OpenRouter (no choices[0].message.content).");
    }
    return content;
  } catch (e) {
    if (e instanceof LLMError) throw e;
    if ((e as Error).name === "AbortError") {
      throw new LLMError("timeout", `The model took longer than ${timeoutMs / 1000} seconds. Try a faster OpenRouter model or shorten the input; increasing LLM_TIMEOUT_MS only allows more time.`);
    }
    throw new LLMError("network", `Could not reach OpenRouter: ${(e as Error).message}`);
  } finally {
    clearTimeout(timer);
  }
}

// Calls the model, validates the JSON against a schema, retries once with the validation error.
export async function callJSON<T>(schema: z.ZodType<T, z.ZodTypeDef, unknown>, system: string, user: string): Promise<T> {
  const messages = [{ role: "system", content: system }, { role: "user", content: user },];
  let lastError = "";
  for (let attempt = 0; attempt < 2; attempt++) {
    const content = await rawCall(
      attempt === 0
        ? messages
        : [...messages, { role: "user", content: `Your previous reply was invalid: ${lastError}. Reply again with ONLY the corrected JSON object.` }],
    );
    try {
      const parsed = schema.safeParse(extractJSON(content));
      if (parsed.success) return parsed.data;
      lastError = parsed.error.issues.slice(0, 5).map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    } catch (e) {
      lastError = (e as Error).message;
    }
  }
  throw new LLMError("malformed", `The model did not return valid structured output after a retry (${lastError}).`);
}