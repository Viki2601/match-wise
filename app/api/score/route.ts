import { NextResponse } from "next/server";
import { callJSON, modelInfo } from "@/lib/llm";
import { JudgementSchema, QuestionsSchema, ScoreRequestSchema } from "@/lib/schemas";
import { JUDGE_SYSTEM, QUESTIONS_SYSTEM } from "@/lib/prompts";
import { FIXED_REQS, decide, scoreMatch, type ScoringReq } from "@/lib/scoring";
import { errorResponse } from "@/lib/errors";

export const maxDuration = 120;

export async function POST(req: Request) {
  try {
    const { resumeText, profile, jd } = ScoreRequestSchema.parse(await req.json());
    const reqs: ScoringReq[] = [...jd.requirements.map((r) => ({ id: r.id, text: r.text, category: r.category, hard: r.hard })), ...FIXED_REQS,];
    const judged = await callJSON(JudgementSchema, JUDGE_SYSTEM, `REQUIREMENTS:\n${JSON.stringify(reqs.map((r) => ({ id: r.id, text: r.text })), null, 1)}\n\nRESUME TEXT:\n${resumeText}`,);

    const scored = scoreMatch(reqs, judged.judgements, resumeText);
    const decision = decide(scored, profile.extraction_quality);

    const gaps = scored.items.filter((i) => i.status !== "met").map((i) => ({ id: i.id, requirement: i.text, status: i.status, reasoning: i.reasoning }));
    const questions = await callJSON(QuestionsSchema, QUESTIONS_SYSTEM, `ROLE: ${jd.title} (${jd.seniority})\nGAPS AND UNCERTAINTIES:\n${JSON.stringify(gaps, null, 1)}\n\nCANDIDATE PROFILE:\n${JSON.stringify(profile, null, 1)}`,);

    return NextResponse.json({ ...scored, decision, questions: questions.questions, ...modelInfo() });
  } catch (e) {
    return errorResponse(e);
  }
}