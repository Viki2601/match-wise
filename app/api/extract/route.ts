import { NextResponse } from "next/server";
import { callJSON, modelInfo } from "@/lib/llm";
import { redactResume } from "@/lib/redact";
import { ExtractRequestSchema, JDSchema, ProfileSchema } from "@/lib/schemas";
import { JD_SYSTEM, PROFILE_SYSTEM } from "@/lib/prompts";
import { errorResponse } from "@/lib/errors";

export const maxDuration = 120;

export async function POST(req: Request) {
  try {
    const { jd, resume } = ExtractRequestSchema.parse(await req.json());
    const { text: redacted, redactions } = redactResume(resume);

    const [profile, jdParsed] = await Promise.all([
      callJSON(ProfileSchema, PROFILE_SYSTEM, `RESUME TEXT:\n${redacted}`),
      callJSON(JDSchema, JD_SYSTEM, `JOB DESCRIPTION:\n${jd}`),
    ]);

    return NextResponse.json({ redactedResume: redacted, redactions, profile, jd: jdParsed, ...modelInfo() });
  } catch (e) {
    return errorResponse(e);
  }
}