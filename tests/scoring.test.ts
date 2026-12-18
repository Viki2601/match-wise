import test from "node:test";
import assert from "node:assert/strict";
import { redactResume } from "../lib/redact";
import { FIXED_REQS, decide, scoreMatch, type ScoringReq } from "../lib/scoring";
import type { JudgementItem } from "../lib/schemas";

const resume = `Jane Doe
jane@example.com +91 98765 43210
Date of Birth: 1 Jan 2001
Built a FastAPI service that wraps an LLM to classify tickets, cutting triage time by 40%.
Wrote 35 pytest tests for the service.
2019 - 2023 B.E. Computer Science`;

const reqs: ScoringReq[] = [
  { id: "R1", text: "Python APIs", category: "must_skill", hard: false },
  { id: "R2", text: "Testing", category: "must_skill", hard: false },
  { id: "R3", text: "LLM experience", category: "experience", hard: false },
  ...FIXED_REQS,
];

const j = (id: string, status: JudgementItem["status"], quote: string, confidence = 0.9): JudgementItem => ({ id, status, evidence_quote: quote, reasoning: "x", confidence });

test("redaction removes identifiers but keeps year ranges", () => {
  const r = redactResume(resume);
  assert.ok(!r.text.includes("jane@example.com"));
  assert.ok(!r.text.includes("98765"));
  assert.ok(!r.text.includes("Date of Birth"));
  assert.ok(!r.text.includes("Jane Doe"));
  assert.ok(r.text.includes("2019 - 2023"));
  assert.ok(r.redactions.length >= 4);
});

test("verified quotes earn full credit", () => {
  const s = scoreMatch(
    reqs,
    [
      j("R1", "met", "Built a FastAPI service that wraps an LLM"),
      j("R2", "met", "Wrote 35 pytest tests for the service"),
      j("R3", "met", "wraps an LLM to classify tickets"),
      j("IMPACT", "met", "cutting triage time by 40%"),
      j("STABILITY", "met", "2019 - 2023 B.E. Computer Science"),
    ],
    resume,
  );
  assert.equal(s.total, 100);
  assert.equal(decide(s, "high").label, "Shortlist");
});

test("fabricated quotes are downgraded (keyword-stuffing / hallucination resistance)", () => {
  const s = scoreMatch(
    reqs,
    [
      j("R1", "met", "Expert in Python microservices at scale"),
      j("R2", "met", "Led the testing strategy for the whole company"),
      j("R3", "met", "Fine-tuned large language models in production"),
      j("IMPACT", "met", "Increased revenue by 300 percent"),
      j("STABILITY", "met", "Continuous employment since 2015"),
    ],
    resume,
  );
  assert.ok(s.items.every((i) => !i.evidence_verified && i.status === "partial"));
  assert.ok(s.total <= 50);
  assert.notEqual(decide(s, "high").label, "Shortlist");
});

test("missing judgement is treated as unclear, not as a pass", () => {
  const s = scoreMatch(reqs, [], resume);
  assert.ok(s.items.every((i) => i.status === "unclear"));
  assert.equal(decide(s, "high").label, "Human review");
});

test("hard requirement clearly missing leads to Reject with a reason", () => {
  const hard: ScoringReq[] = [{ id: "R1", text: "Valid licence", category: "must_skill", hard: true }, ...FIXED_REQS];
  const s = scoreMatch(hard, [j("R1", "missing", "", 0.9), j("IMPACT", "met", "cutting triage time by 40%"), j("STABILITY", "unclear", "", 0.5)], resume);
  const d = decide(s, "high");
  assert.equal(d.label, "Reject");
  assert.match(d.reasons[0], /Valid licence/);
});

test("low extraction quality forces human review", () => {
  const s = scoreMatch(reqs, [j("R1", "met", "Built a FastAPI service that wraps an LLM"), j("R2", "met", "Wrote 35 pytest tests for the service"), j("R3", "met", "wraps an LLM to classify tickets"), j("IMPACT", "met", "cutting triage time by 40%"), j("STABILITY", "met", "2019 - 2023 B.E. Computer Science")], resume);
  assert.equal(decide(s, "low").label, "Human review");
});

test("dimensions absent from the JD are excluded and total is rescaled", () => {
  const only: ScoringReq[] = [{ id: "R1", text: "Python", category: "must_skill", hard: false }];
  const s = scoreMatch(only, [j("R1", "met", "Built a FastAPI service that wraps an LLM")], resume);
  assert.equal(s.maxAssessed, 30);
  assert.equal(s.total, 100);
});
