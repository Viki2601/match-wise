import assert from "node:assert/strict";
import { test } from "node:test";
import { z } from "zod";
import { callJSON, LLMError } from "../lib/llm";

const configKeys = ["OPENROUTER_API_KEY", "OPENROUTER_MODEL", "LLM_RESPONSE_FORMAT", "LLM_TIMEOUT_MS"];

function saveConfig() {
  return Object.fromEntries(configKeys.map((key) => [key, process.env[key]]));
}

function restoreConfig(config: Record<string, string | undefined>) {
  for (const [key, value] of Object.entries(config)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
}

test("sends OpenRouter requests with a bearer key and the configured model", async () => {
  const config = saveConfig();
  const originalFetch = globalThis.fetch;
  let requestUrl = "";
  let authorization: string | null = null;
  let requestBody: Record<string, unknown> = {};
  process.env.OPENROUTER_API_KEY = "test-key";
  process.env.OPENROUTER_MODEL = "openai/gpt-4o-mini";
  globalThis.fetch = async (_input, init) => {
    requestUrl = String(_input);
    authorization = new Headers(init?.headers).get("authorization");
    requestBody = JSON.parse(String(init?.body));
    return new Response(JSON.stringify({ choices: [{ message: { content: '{"ok":true}' } }] }));
  };

  try {
    const result = await callJSON(z.object({ ok: z.boolean() }), "system", "user");
    assert.deepEqual(result, { ok: true });
    assert.equal(requestUrl, "https://openrouter.ai/api/v1/chat/completions");
    assert.equal(authorization, "Bearer test-key");
    assert.equal(requestBody.model, "openai/gpt-4o-mini");
  } finally {
    globalThis.fetch = originalFetch;
    restoreConfig(config);
  }
});

test("requires both OpenRouter credentials", async () => {
  const config = saveConfig();

  try {
    for (const missing of ["OPENROUTER_API_KEY", "OPENROUTER_MODEL"]) {
      process.env.OPENROUTER_API_KEY = "test-key";
      process.env.OPENROUTER_MODEL = "openai/gpt-4o-mini";
      delete process.env[missing];

      await assert.rejects(
        callJSON(z.object({ ok: z.boolean() }), "system", "user"),
        (error: unknown) => error instanceof LLMError && error.code === "missing_config",
      );
    }
  } finally {
    restoreConfig(config);
  }
});
