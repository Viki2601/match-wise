import { SAMPLE_JD, SAMPLE_RESUMES } from "@/data/samples";
import { Icon } from "./Icon";
import { PdfUpload } from "./PdfUpload";
import type { PdfTarget } from "./types";

type InputPanelProps = { jd: string; resume: string; jdFileName: string; resumeFileName: string; pdfLoading: PdfTarget | null; busy: boolean; extracting: boolean; onJdChange: (value: string) => void; onResumeChange: (value: string) => void; onPdfUpload: (file: File, target: PdfTarget) => void; onAnalyze: () => void; };

export function InputPanel({ jd, resume, jdFileName, resumeFileName, pdfLoading, busy, extracting, onJdChange, onResumeChange, onPdfUpload, onAnalyze, }: InputPanelProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-rule bg-white shadow-card">
      <div className="grid gap-0 md:grid-cols-2">
        <div className="border-b border-rule p-5 sm:p-7 md:border-b-0 md:border-r">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-sky-50 text-sky-700">
                <Icon name="briefcase" className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-semibold text-ink">Job description</h2>
                <p className="text-xs text-muted">What are you hiring for?</p>
              </div>
            </div>
            <span className="rounded-full bg-sky-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-sky-700">Role</span>
          </div>
          <label htmlFor="jd" className="sr-only">Paste a job description</label>
          <textarea id="jd" value={jd} onChange={(event) => onJdChange(event.target.value)} placeholder={"Paste the job description here…\n\nInclude the role responsibilities, required skills, and experience level for the clearest comparison."} className="min-h-[255px] w-full resize-y rounded-xl border border-rule bg-[#fbfcfb] px-4 py-3.5 text-sm leading-6 text-ink outline-none transition placeholder:text-[#9aa69f] focus:border-accent/50 focus:bg-white focus:ring-4 focus:ring-emerald-50" />
          <div className="mt-3">
            <PdfUpload id="jd-pdf" loading={pdfLoading === "jd"} disabled={pdfLoading !== null} fileName={jdFileName} onFile={(file) => onPdfUpload(file, "jd")} />
          </div>
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-xs text-muted">Or start with an example</span>
            <button type="button" disabled={busy} onClick={() => onJdChange(SAMPLE_JD)} className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-accent transition hover:bg-emerald-50 disabled:opacity-50">
              Load sample JD
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-7">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-50 text-violet-700">
                <Icon name="file" className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-semibold text-ink">Candidate resume</h2>
                <p className="text-xs text-muted">Add a resume to compare</p>
              </div>
            </div>
            <span className="rounded-full bg-violet-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-violet-700">Resume</span>
          </div>
          <label htmlFor="resume" className="sr-only">Paste resume text</label>
          <textarea id="resume" value={resume} onChange={(event) => onResumeChange(event.target.value)} placeholder={"Paste resume text here…\n\nInclude experience, projects, education, and skills so the match is grounded in specific evidence."} className="min-h-[255px] w-full resize-y rounded-xl border border-rule bg-[#fbfcfb] px-4 py-3.5 text-sm leading-6 text-ink outline-none transition placeholder:text-[#9aa69f] focus:border-accent/50 focus:bg-white focus:ring-4 focus:ring-emerald-50" />
          <div className="mt-3">
            <PdfUpload id="resume-pdf" loading={pdfLoading === "resume"} disabled={pdfLoading !== null} fileName={resumeFileName} onFile={(file) => onPdfUpload(file, "resume")} />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs text-muted">Try a sample:</span>
            {SAMPLE_RESUMES.map((sample, index) => (
              <button key={sample.label} type="button" disabled={busy} onClick={() => onResumeChange(sample.text)} className="rounded-lg px-2 py-1.5 text-xs font-medium text-accent transition hover:bg-emerald-50 disabled:opacity-50">
                {["Strong match", "Keyword-heavy", "Short resume"][index]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 border-t border-rule bg-[#fcfdfc] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <div className="flex items-start gap-2.5 text-xs leading-5 text-muted">
          <Icon name="lock" className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          Resume details are redacted before analysis. PDF text extraction supports selectable text, not scanned-image OCR.
        </div>
        <button type="button" onClick={onAnalyze} disabled={busy} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1e5c46] focus:outline-none focus:ring-4 focus:ring-emerald-100 disabled:cursor-wait disabled:opacity-60">
          {extracting ? (
            <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Reading documents…</>
          ) : (
            <>Analyze match <Icon name="arrow" className="h-4 w-4" /></>
          )}
        </button>
      </div>
      {extracting && (
        <div role="status" className="border-t border-emerald-100 bg-emerald-50/70 px-6 py-3 text-sm text-accent">Redacting personal details, then reading the resume and job description…</div>
      )}
    </section>
  );
}