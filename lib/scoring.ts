import type { JudgementItem } from "./schemas";

// Rubric from the brief. Weights are shown to the user; nothing here is hidden.
export const WEIGHTS = {
  must_skill: 30,
  experience: 25,
  domain: 15,
  impact: 15,
  nice_skill: 10,
  stability: 5,
} as const;
export type Dim = keyof typeof WEIGHTS;

export const LABELS: Record<Dim, string> = {
  must_skill: "Must-have skills",
  experience: "Relevant experience",
  domain: "Domain / problem fit",
  impact: "Evidence of impact",
  nice_skill: "Nice-to-have skills",
  stability: "Stability / practical constraints",
};

const CREDIT = { met: 1, partial: 0.5, unclear: 0.25, missing: 0 } as const;
export type Status = keyof typeof CREDIT;

export type ScoringReq = { id: string; text: string; category: Dim; hard: boolean };

// Two dimensions come from the resume itself rather than the JD, so code adds them.
export const FIXED_REQS: ScoringReq[] = [
  {
    id: "IMPACT",
    text: "Resume shows measurable outcomes, scale, or shipped work (not just responsibilities)",
    category: "impact",
    hard: false,
  },
  {
    id: "STABILITY",
    text: "Employment/project timeline is clear, with no unexplained gaps that matter for this role",
    category: "stability",
    hard: false,
  },
];

export type ScoredReq = ScoringReq & {
  llm_status: Status;
  status: Status;
  evidence_quote: string;
  evidence_verified: boolean;
  reasoning: string;
  confidence: number;
  weight: number;
  credit: number;
};

export type DimScore = {
  key: Dim;
  label: string;
  weight: number;
  assessed: boolean;
  fraction: number;
  earned: number;
};

export type Scored = { items: ScoredReq[]; dims: DimScore[]; total: number; maxAssessed: number };

export function norm(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9+#.]+/g, " ").trim();
}

export function scoreMatch(reqs: ScoringReq[], judgements: JudgementItem[], resumeText: string): Scored {
  const byId = new Map(judgements.map((j) => [j.id, j]));
  const hay = norm(resumeText);

  const items: ScoredReq[] = reqs.map((r) => {
    const j = byId.get(r.id);
    const llm_status: Status = j?.status ?? "unclear";
    const quote = j?.evidence_quote ?? "";
    const needsEvidence = llm_status === "met" || llm_status === "partial";
    // A claim only counts at full strength if its quote really appears in the resume.
    const verified = needsEvidence ? quote.trim().length >= 8 && hay.includes(norm(quote)) : true;
    let status: Status = llm_status;
    if (needsEvidence && !verified) status = llm_status === "met" ? "partial" : "unclear";
    const weight = r.hard ? 2 : 1;
    return {
      ...r,
      llm_status,
      status,
      evidence_quote: quote,
      evidence_verified: verified,
      reasoning: j?.reasoning ?? "The model returned no judgement for this requirement.",
      confidence: j?.confidence ?? 0,
      weight,
      credit: CREDIT[status],
    };
  });

  const dims: DimScore[] = (Object.keys(WEIGHTS) as Dim[]).map((key) => {
    const its = items.filter((i) => i.category === key);
    const assessed = its.length > 0;
    const wsum = its.reduce((a, i) => a + i.weight, 0);
    const got = its.reduce((a, i) => a + i.weight * i.credit, 0);
    const fraction = assessed ? got / wsum : 0;
    return { key, label: LABELS[key], weight: WEIGHTS[key], assessed, fraction, earned: assessed ? WEIGHTS[key] * fraction : 0 };
  });

  const maxAssessed = dims.filter((d) => d.assessed).reduce((a, d) => a + d.weight, 0);
  const earned = dims.reduce((a, d) => a + d.earned, 0);
  const total = maxAssessed ? Math.round((100 * earned) / maxAssessed) : 0;
  return { items, dims, total, maxAssessed };
}

export type Decision = { label: "Shortlist" | "Hold" | "Reject" | "Human review"; reasons: string[]; };

// Thresholds are our own design choices (documented in the UI), not industry standards.
export function decide(s: Scored, extractionQuality: "high" | "medium" | "low"): Decision {
  const knock = s.items.filter((i) => i.hard && i.status === "missing" && i.confidence >= 0.6);
  if (knock.length) {
    return {
      label: "Reject",
      reasons: knock.map((k) => `Essential requirement not demonstrated in the resume: ${k.text}`),
    };
  }

  const n = s.items.length || 1;
  const review: string[] = [];
  if (extractionQuality === "low") review.push("Resume extraction quality is low; the text may be incomplete.");
  const unclear = s.items.filter((i) => i.status === "unclear").length;
  if (unclear / n > 0.3) review.push(`${unclear} of ${n} requirements could not be judged from the resume.`);
  const unverified = s.items.filter((i) => !i.evidence_verified).length;
  if (unverified / n > 0.3) review.push(`${unverified} of ${n} evidence quotes could not be found in the resume text.`);
  const avgConf = s.items.reduce((a, i) => a + i.confidence, 0) / n;
  if (avgConf < 0.5) review.push(`Average model confidence is low (${avgConf.toFixed(2)}).`);
  if (review.length) return { label: "Human review", reasons: review };

  const must = s.dims.find((d) => d.key === "must_skill");
  const mustFraction = must?.assessed ? must.fraction : 1;
  if (s.total >= 70 && mustFraction >= 0.7) {
    return { label: "Shortlist", reasons: ["Strong evidence on most must-haves; remaining gaps can be checked in interview."] };
  }
  const missingMust = s.items.filter((i) => i.category === "must_skill" && i.status === "missing");
  if (s.total < 45 && missingMust.length) {
    return {
      label: "Reject",
      reasons: [`Low overall score (${s.total}) and must-have skills not demonstrated: ${missingMust.map((m) => m.id).join(", ")}.`],
    };
  }
  return {
    label: "Hold",
    reasons: [s.total >= 70 ? `Score is ${s.total} but must-have coverage is only ${Math.round(mustFraction * 100)}%.` : `Potential fit (score ${s.total}) with material gaps; rank below stronger candidates.`,],
  };
}