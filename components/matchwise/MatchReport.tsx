import { Icon } from "./Icon";
import type { Extracted, Result } from "./types";

type MatchReportProps = {
  extracted: Extracted;
  result: Result;
  onReset: () => void;
};

function getDecisionStyle(label: Result["decision"]["label"]) {
  if (label === "Shortlist") return "bg-emerald-50 text-emerald-800 ring-emerald-200";
  if (label === "Hold") return "bg-amber-50 text-amber-800 ring-amber-200";
  if (label === "Reject") return "bg-rose-50 text-rose-800 ring-rose-200";
  return "bg-violet-50 text-violet-800 ring-violet-200";
}

function getStatusStyle(status: Result["items"][number]["status"]) {
  if (status === "met") return "bg-emerald-50 text-emerald-800";
  if (status === "partial") return "bg-amber-50 text-amber-800";
  if (status === "unclear") return "bg-violet-50 text-violet-800";
  return "bg-rose-50 text-rose-800";
}

export function MatchReport({ extracted, result, onReset }: MatchReportProps) {
  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-2xl border border-rule bg-white shadow-card">
        <div className="grid gap-6 p-5 sm:p-8 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <div className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-accent">Step 3 · Match report</div>
            <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Your match at a glance</h2>
            <p className="mt-2 text-sm text-muted">{extracted.jd.title} <span className="mx-1.5 text-rule">·</span> Evidence-based resume comparison</p>
            <span className={`mt-4 inline-flex rounded-full px-3 py-1.5 text-sm font-semibold ring-1 ${getDecisionStyle(result.decision.label)}`}>{result.decision.label}</span>
          </div>
          <div className="flex items-center gap-4 md:justify-end">
            <div className="relative grid h-28 w-28 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(#256d55 ${result.total * 3.6}deg, #eaf0ec 0deg)` }}>
              <div className="grid h-[88px] w-[88px] place-items-center rounded-full bg-white text-center">
                <div><span className="text-3xl font-semibold tracking-tight text-ink">{result.total}</span><span className="text-xs text-muted">/100</span><div className="text-[10px] font-medium uppercase tracking-wide text-muted">match score</div></div>
              </div>
            </div>
            <div className="max-w-40">
              <p className="text-sm font-semibold text-ink">{result.maxAssessed} of 100 points assessed</p>
              <p className="mt-1 text-xs leading-5 text-muted">Only role-relevant rubric areas contribute to the score.</p>
            </div>
          </div>
        </div>
        <div className="border-t border-rule bg-[#fbfcfb] px-5 py-4 sm:px-8">
          <ul className="grid gap-2 sm:grid-cols-2">
            {result.decision.reasons.map((reason) => <li key={reason} className="flex items-start gap-2 text-sm text-muted"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />{reason}</li>)}
          </ul>
        </div>
      </section>

      <section className="rounded-2xl border border-rule bg-white p-5 shadow-card sm:p-7">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-ink">Score breakdown</h2>
          <p className="mt-1 text-sm text-muted">How the resume aligns across role-relevant dimensions.</p>
        </div>
        <div className="space-y-4">
          {result.dims.map((dimension) => (
            <div key={dimension.key} className={dimension.assessed ? "" : "opacity-50"}>
              <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                <span className="font-medium text-ink">{dimension.label}<span className="ml-2 text-xs font-normal text-muted">weight {dimension.weight}</span></span>
                <span className="shrink-0 text-xs tabular-nums text-muted">{dimension.assessed ? `${dimension.earned.toFixed(1)} / ${dimension.weight}` : "Not in role description"}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[#edf1ee]">
                <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${Math.round(dimension.fraction * 100)}%` }} />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-5 rounded-xl bg-[#f7f9f7] p-3.5 text-xs leading-5 text-muted">
          The score gives credit for supported evidence, not keyword counts. Essential requirements count more; areas not mentioned in the job description are excluded. This is a match indicator, not a universal ATS standard or hiring decision.
        </p>
      </section>

      <section className="rounded-2xl border border-rule bg-white p-5 shadow-card sm:p-7">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-ink">Requirement-by-requirement evidence</h2>
          <p className="mt-1 text-sm text-muted">See which resume details informed each assessment.</p>
        </div>
        <div className="space-y-3">
          {result.items.map((item) => (
            <article key={item.id} className="rounded-xl border border-rule p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="max-w-3xl text-sm font-semibold leading-6 text-ink">{item.text}</h3>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${getStatusStyle(item.status)}`}>{item.status}</span>
                  <span className="text-[11px] text-muted">confidence {item.confidence.toFixed(2)}</span>
                </div>
              </div>
              {item.evidence_quote && <blockquote className="mt-3 border-l-2 border-emerald-200 pl-3 text-sm italic leading-6 text-muted">“{item.evidence_quote}”</blockquote>}
              {item.llm_status !== item.status && <p className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-800">Downgraded from {item.llm_status}: the cited quote was not found in the resume.</p>}
              <p className="mt-3 text-sm leading-6 text-muted">{item.reasoning}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-rule bg-white p-5 shadow-card sm:p-7">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-ink">Suggested interview prompts</h2>
          <p className="mt-1 text-sm text-muted">Use these to explore gaps and clarify evidence with the candidate.</p>
        </div>
        <div className="space-y-4">
          {result.questions.map((question, index) => (
            <article key={index} className="flex gap-3 border-b border-rule pb-4 last:border-0 last:pb-0">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-emerald-50 text-xs font-semibold text-accent">{String(index + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="text-sm font-semibold leading-6 text-ink">{question.question}</h3>
                <p className="mt-1 text-xs text-muted"><span className="font-semibold">Explore:</span> {question.targets}</p>
                <p className="mt-1 text-xs leading-5 text-muted"><span className="font-semibold">Strong answer indicators:</span> {question.strong_answer}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-rule bg-white p-5 shadow-card sm:p-7">
        <h2 className="text-lg font-semibold text-ink">A transparent, human-reviewed process</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          The resume is redacted before model analysis. The model extracts skills and requirements and suggests evidence; code verifies quoted evidence and calculates this score with fixed rules. Thresholds are design choices, not industry standards. “Not shown in a resume” does not mean “cannot do.”
        </p>
        <p className="mt-2 text-xs text-muted">Analysis model: {result.model}</p>
        <div className="mt-5 flex flex-col gap-3 border-t border-rule pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-xs text-muted"><Icon name="shield" className="h-4 w-4 text-accent" />Use as decision support, never as an automated hiring decision.</p>
          <button type="button" onClick={onReset} className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1e5c46]">Analyze another match <Icon name="arrow" className="h-4 w-4" /></button>
        </div>
      </section>
    </div>
  );
}