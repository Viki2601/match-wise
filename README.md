# Resume-to-JD Match Scorer

Evidence-backed resume screening support. Next.js + TypeScript + zod.

## Run
1. `npm install`
2. Copy `.env.example` to `.env.local`, set `OPENROUTER_API_KEY` from your OpenRouter account, and choose an available `OPENROUTER_MODEL` (never commit `.env.local`).
3. `npm run dev` then open http://localhost:3000
4. `npm test` runs the scoring/redaction tests (no API key needed).

## OpenRouter configuration
The app sends requests to OpenRouter's OpenAI-compatible chat completions API. Configure the API key and a model available to your account in `.env.local`:

```env
OPENROUTER_API_KEY=your-openrouter-api-key
OPENROUTER_MODEL=openai/gpt-4o-mini
LLM_RESPONSE_FORMAT=json
LLM_TIMEOUT_MS=180000
```

The timeout applies to each model request. If it expires, choose a faster model, reduce the amount of pasted resume/JD text, or increase `LLM_TIMEOUT_MS`. Extraction and scoring each make two model requests.

## Flow
redact (code) -> extract profile + interpret JD (model, schema-validated) -> human checks extraction -> judge each requirement with a verbatim quote (model) -> verify quotes, apply rubric weights, choose label (code) -> interview questions (model).

## Known limitations
- PDF upload extracts selectable text only; scanned PDFs need OCR. DOCX and image uploads are not implemented.
- Redaction is regex-based and imperfect; the UI shows what was removed.
- Decision thresholds are design choices, not industry standards.
- Sample data is fictional.
