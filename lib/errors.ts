import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { LLMError } from "./llm";

export function errorResponse(e: unknown) {
  if (e instanceof ZodError) {
    return NextResponse.json({ error: { code: "invalid_input", message: e.issues[0]?.message ?? "Invalid input." } }, { status: 400 });
  }
  if (e instanceof LLMError) {
    const status = e.code === "missing_config" ? 500 : e.code === "auth" ? 502 : e.code === "timeout" ? 504 : 502;
    return NextResponse.json({ error: { code: e.code, message: e.message } }, { status });
  }
  console.error("Unexpected error");
  return NextResponse.json({ error: { code: "unexpected", message: "Something went wrong. Try again." } }, { status: 500 });
}