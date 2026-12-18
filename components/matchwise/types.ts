import type { JD, Profile, Questions } from "@/lib/schemas";
import type { Decision, DimScore, ScoredReq } from "@/lib/scoring";

export type Extracted = {
  redactedResume: string;
  redactions: string[];
  profile: Profile;
  jd: JD;
  model: string;
};

export type Result = {
  items: ScoredReq[];
  dims: DimScore[];
  total: number;
  maxAssessed: number;
  decision: Decision;
  questions: Questions["questions"];
  model: string;
};

export type Stage = "input" | "extracting" | "review" | "scoring" | "result";
export type PdfTarget = "jd" | "resume";