import { Icon } from "./Icon";
import type { Extracted } from "./types";

type ExtractionReviewProps = { extracted: Extracted; busy: boolean; scoring: boolean; onReset: () => void; onScore: () => void; };

export function ExtractionReview({ extracted, busy, scoring, onReset, onScore }: ExtractionReviewProps) {
  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-rule bg-white p-5 shadow-card sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <div className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-accent">Step 2 · Extraction review</div>
            <h2 className="text-xl font-semibold tracking-tight text-ink">Review what we found</h2>
            <p className="mt-1 text-sm text-muted">Check the extracted role and profile before scoring.</p>
          </div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold capitalize text-accent">
            {extracted?.profile.extraction_quality} quality
          </span>
        </div>

        <div className="mb-5 rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
            <Icon name="shield" className="h-4 w-4 text-accent" />
            Personal details removed before analysis
          </div>
          {extracted?.redactions.length ? (
            <div className="flex flex-wrap gap-2">
              {extracted?.redactions.map((item) => <span key={item} className="rounded-full bg-white px-2.5 py-1 text-xs text-muted ring-1 ring-emerald-100">{item}</span>)}
            </div>
          ) : (
            <p className="text-sm text-muted">No personal details matched the automatic rules. Please check the resume manually.</p>
          )}
          <p className="mt-2 text-xs text-muted">Automated redaction is a first pass; review for any details that should not be considered.</p>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-xl border border-rule p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink"><Icon name="briefcase" className="h-4 w-4 text-accent" />Role overview</div>
            <h3 className="font-semibold text-ink">{extracted?.jd.title}</h3>
            <p className="mt-1 text-xs font-medium text-muted">{extracted?.jd.seniority}</p>
            <p className="mt-2 text-sm leading-6 text-muted">{extracted?.jd.scope}</p>
            <div className="mt-4 space-y-2">
              {extracted?.jd.requirements.map((requirement) => (
                <div key={requirement.id} className="flex items-start gap-2 rounded-lg bg-[#f7f9f7] px-3 py-2 text-sm">
                  <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${requirement.hard ? "bg-amber-500" : "bg-accent/50"}`} />
                  <span className="text-ink">{requirement.text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-rule p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink"><Icon name="file" className="h-4 w-4 text-accent" />Candidate profile</div>
            <p className="text-sm leading-6 text-muted">{extracted?.profile.summary}</p>
            {extracted?.profile.quality_notes && <p className="mt-2 text-xs text-muted">{extracted?.profile.quality_notes}</p>}
            <h3 className="mb-2 mt-4 text-xs font-semibold uppercase tracking-wider text-muted">Skills identified</h3>
            <div className="flex flex-wrap gap-1.5">
              {extracted?.profile.skills.map((skill) => <span key={skill} className="rounded-full bg-[#eef4f0] px-2.5 py-1 text-xs font-medium text-[#426052]">{skill}</span>)}
            </div>
            <h3 className="mb-2 mt-4 text-xs font-semibold uppercase tracking-wider text-muted">Experience & projects</h3>
            <div className="space-y-3">
              {extracted?.profile.experience.map((experience, index) => (
                <div key={`${experience.role}-${index}`} className="border-l-2 border-emerald-100 pl-3">
                  <p className="text-sm font-semibold text-ink">{experience.role}</p>
                  <p className="text-xs text-muted">{experience.organisation_type || "Organisation not stated"} · {experience.start || "?"} – {experience.end || "?"}</p>
                  {experience.highlights[0] && <p className="mt-1 text-xs leading-5 text-muted">{experience.highlights[0]}</p>}
                </div>
              ))}
              {extracted?.profile.projects.map((project) => (
                <div key={project.name} className="border-l-2 border-emerald-100 pl-3">
                  <p className="text-sm font-semibold text-ink">{project.name}</p>
                  <p className="text-xs leading-5 text-muted">{project.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {extracted?.jd.ambiguities.length > 0 && (
          <details className="mt-5 rounded-xl border border-rule px-4 py-3">
            <summary className="cursor-pointer text-sm font-semibold text-ink">Ambiguities in the job description ({extracted?.jd.ambiguities.length})</summary>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted">{extracted?.jd.ambiguities.map((item) => <li key={item}>{item}</li>)}</ul>
          </details>
        )}

        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-rule pt-5 sm:flex-row sm:items-center sm:justify-between">
          <button type="button" onClick={onReset} disabled={busy} className="rounded-xl border border-rule px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-[#f7f9f7] disabled:opacity-60">Start over</button>
          <button type="button" onClick={onScore} disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1e5c46] disabled:cursor-wait disabled:opacity-60">
            {scoring ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Scoring evidence…</> : <>Calculate match score <Icon name="arrow" className="h-4 w-4" /></>}
          </button>
        </div>
        {scoring && <p role="status" className="mt-3 text-right text-xs text-muted">Comparing each requirement against resume evidence and preparing interview prompts…</p>}
      </section>
    </div>
  );
}