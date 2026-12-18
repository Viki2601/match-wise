"use client";
import { useState } from "react";
import { ExtractionReview } from "@/components/matchwise/ExtractionReview";
import { Icon } from "@/components/matchwise/Icon";
import { InputPanel } from "@/components/matchwise/InputPanel";
import { MatchReport } from "@/components/matchwise/MatchReport";
import { PageHeader } from "@/components/matchwise/PageHeader";
import { ProgressSteps } from "@/components/matchwise/ProgressSteps";
import type { Extracted, PdfTarget, Result, Stage } from "@/components/matchwise/types";

async function post<T>(url: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  } catch {
    throw new Error("Could not reach the server. Check that the app is running.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error?.message ?? "Request failed.");
  return data as T;
}

export default function Page() {
  const [jd, setJd] = useState("");
  const [resume, setResume] = useState("");
  const [stage, setStage] = useState<Stage>("input");
  const [error, setError] = useState("");
  const [extracted, setExtracted] = useState<Extracted | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [pdfLoading, setPdfLoading] = useState<PdfTarget | null>(null);
  const [jdFileName, setJdFileName] = useState("");
  const [resumeFileName, setResumeFileName] = useState("");

  const stepIndex = stage === "input" || stage === "extracting" ? 0 : stage === "review" || stage === "scoring" ? 1 : 2;
  const busy = stage === "extracting" || stage === "scoring" || pdfLoading !== null;

  async function extract() {
    setError("");
    setStage("extracting");
    try {
      setExtracted(await post<Extracted>("/api/extract", { jd, resume }));
      setStage("review");
    } catch (e) {
      setError((e as Error).message);
      setStage("input");
    }
  }

  async function score() {
    if (!extracted) return;
    setError("");
    setStage("scoring");
    try {
      setResult(await post<Result>("/api/score", {
        resumeText: extracted.redactedResume,
        profile: extracted.profile,
        jd: extracted.jd,
      }));
      setStage("result");
    } catch (e) {
      setError((e as Error).message);
      setStage("review");
    }
  }

  async function uploadPdf(file: File, target: PdfTarget) {
    setError("");
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Choose a PDF file to upload.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("This PDF is larger than 10 MB. Choose a smaller file.");
      return;
    }

    setPdfLoading(target);
    try {
      const body = new FormData();
      body.append("file", file);
      let response: Response;
      try {
        response = await fetch("/api/pdf", { method: "POST", body });
      } catch {
        throw new Error("Could not reach the server. Check that the app is running.");
      }
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error?.message ?? "Could not read this PDF.");
      if (target === "jd") {
        setJd(data.text);
        setJdFileName(file.name);
      } else {
        setResume(data.text);
        setResumeFileName(file.name);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setPdfLoading(null);
    }
  }

  function reset() {
    setStage("input");
    setExtracted(null);
    setResult(null);
    setError("");
  }

  function updateJd(value: string) {
    setJd(value);
    setJdFileName("");
  }

  function updateResume(value: string) {
    setResume(value);
    setResumeFileName("");
  }

  return (
    <main className="min-h-screen">
      <PageHeader />

      <div className="mx-auto max-w-7xl px-5 pb-6 pt-9">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-start justify-between">
            <div className="mb-7">
              <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-[40px] sm:leading-tight">
                Better matches start with <br /> <span className="text-accent">better evidence.</span>
              </h1>
              <p className="mt-3 max-w-2xl text-[15px] leading-7 text-muted sm:text-base">
                Compare a resume with a role, uncover relevant skills, and get <br /> a transparent ATS-style match score - with a human in the loop.
              </p>
            </div>
            <ProgressSteps activeIndex={stepIndex} />
          </div>

          {error && (
            <div role="alert" className="mb-5 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-800">
              <Icon name="alert" className="mt-0.5 h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {(stage === "input" || stage === "extracting") && (
            <InputPanel
              jd={jd} resume={resume} jdFileName={jdFileName} resumeFileName={resumeFileName} pdfLoading={pdfLoading} busy={busy}
              extracting={stage === "extracting"} onJdChange={updateJd} onResumeChange={updateResume} onPdfUpload={uploadPdf} onAnalyze={extract}
            />
          )}

          {(stage === "review" || stage === "scoring") && extracted && (
            <ExtractionReview extracted={extracted} busy={busy} scoring={stage === "scoring"} onReset={reset} onScore={score} />
          )}

          {stage === "result" && result && extracted && (
            <MatchReport extracted={extracted} result={result} onReset={reset} />
          )}

          <footer className="mt-8 flex flex-col gap-2 border-t border-rule pt-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
            <span>Matchwise · Resume matching for thoughtful hiring</span>
            <span>Human judgment always comes first.</span>
          </footer>
        </div>
      </div>
    </main>
  );
}