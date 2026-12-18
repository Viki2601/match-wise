import { NextResponse } from "next/server";
import type PdfParse from "pdf-parse";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const pdf = require("pdf-parse/lib/pdf-parse.js") as typeof PdfParse;

function failure(message: string, status: number) {
  return NextResponse.json({ error: { message } }, { status });
}

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  if (!form) return failure("Could not read the upload. Please try again.", 400);

  const file = form.get("file");
  if (!(file instanceof File)) return failure("Choose a PDF file to upload.", 400);
  if (file.size > MAX_FILE_SIZE) return failure("This PDF is larger than 10 MB. Choose a smaller file.", 413);
  if (!file.name.toLowerCase().endsWith(".pdf")) return failure("Only PDF files are supported.", 415);

  const buffer = Buffer.from(await file.arrayBuffer());
  if (buffer.subarray(0, 5).toString("ascii") !== "%PDF-") return failure("This file is not a valid PDF.", 415);

  let text: string;
  try {
    const parsed = await pdf(buffer);
    text = parsed.text.trim();
  } catch {
    return failure("We could not extract text from this PDF. Try another PDF or paste the text instead.", 422);
  }

  if (!text) {
    return failure("This PDF has no selectable text. Scanned PDFs need OCR; paste a text version instead.", 422);
  }

  return NextResponse.json({ text });
}