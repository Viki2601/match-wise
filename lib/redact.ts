// Removes identifying and protected details BEFORE any model sees the resume.
// This is a heuristic first pass, not a guarantee: the UI shows what was removed
// and the scoring prompt also forbids using any residual personal attribute.

const PERSONAL_LINE = /^\s*(date of birth|d\.?o\.?b\.?|age|gender|sex|marital status|religion|caste|community|nationality|father'?s name|mother'?s name|passport( no\.?| number)?|photo)\b.*$/gim;
const SECTION_WORDS = /(resume|curriculum|vitae|summary|profile|experience|education|skills|projects|contact)/i;
export type RedactionResult = { text: string; redactions: string[] };

export function redactResume(input: string): RedactionResult {
  const redactions: string[] = [];
  let text = input.replace(/\r\n/g, "\n");

  // Name: first non-empty line if it looks like a name (short, no digits, not a section heading)
  const lines = text.split("\n");
  const firstIdx = lines.findIndex((l) => l.trim().length > 0);
  if (firstIdx >= 0) {
    const first = lines[firstIdx].trim();
    const words = first.split(/\s+/);
    if (words.length <= 5 && !/\d/.test(first) && !SECTION_WORDS.test(first)) {
      lines[firstIdx] = "[NAME REMOVED]";
      redactions.push("Candidate name (first line)");
    }
  }
  text = lines.join("\n");

  const count = (re: RegExp, label: string, replacement: string, guard?: (m: string) => boolean) => {
    let n = 0;
    text = text.replace(re, (m) => {
      if (guard && !guard(m)) return m;
      n++;
      return replacement;
    });
    if (n) redactions.push(`${label} (${n})`);
  };

  count(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "Email address", "[EMAIL]");
  count(/https?:\/\/\S+|www\.\S+|(?:linkedin|github)\.com\/\S+/gi, "Profile / website link", "[LINK]");
  count(/\+?\d[\d\s().-]{8,}\d/g, "Phone number", "[PHONE]", (m) => m.replace(/\D/g, "").length >= 10);
  count(PERSONAL_LINE, "Personal attribute line (age, gender, marital status, etc.)", "[PERSONAL DETAIL REMOVED]");

  return { text, redactions };
}