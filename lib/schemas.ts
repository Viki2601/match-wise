import { z } from "zod";

export const ProfileSchema = z.object({
  extraction_quality: z.enum(["high", "medium", "low"]),
  quality_notes: z.string().default(""),
  summary: z.string(),
  skills: z.array(z.string()),
  experience: z.array(
    z.object({ role: z.string(), organisation_type: z.string().default(""), start: z.string().default(""), end: z.string().default(""), highlights: z.array(z.string()).default([]), }),
  ),
  projects: z.array(
    z.object({ name: z.string(), description: z.string(), technologies: z.array(z.string()).default([]), }),
  ),
  education: z.array(z.string()).default([]),
  achievements: z.array(z.string()).default([]),
});
export type Profile = z.infer<typeof ProfileSchema>;

export const JD_CATEGORIES = ["must_skill", "experience", "domain", "nice_skill"] as const;

export const RequirementSchema = z.object({
  id: z.string(),
  text: z.string(),
  category: z.enum(JD_CATEGORIES),
  hard: z.boolean().default(false),
  evidence_expected: z.string().default(""),
});
export type Requirement = z.infer<typeof RequirementSchema>;

export const JDSchema = z.object({
  title: z.string(),
  seniority: z.string(),
  scope: z.string(),
  requirements: z.array(RequirementSchema).min(1),
  ambiguities: z.array(z.string()).default([]),
});
export type JD = z.infer<typeof JDSchema>;

export const JudgementSchema = z.object({
  judgements: z.array(
    z.object({ id: z.string(), status: z.enum(["met", "partial", "missing", "unclear"]), evidence_quote: z.string().default(""), reasoning: z.string(), confidence: z.number().min(0).max(1), }),
  ),
});
export type JudgementItem = z.infer<typeof JudgementSchema>["judgements"][number];

export const QuestionsSchema = z.object({
  questions: z.array(
    z.object({ question: z.string(), targets: z.string(), strong_answer: z.string(), }),
  ),
});
export type Questions = z.infer<typeof QuestionsSchema>;

export const ExtractRequestSchema = z.object({
  jd: z.string().min(40, "Paste a job description (at least a few lines)."),
  resume: z.string().min(80, "The resume text is too short or unreadable. Paste a text version."),
});

export const ScoreRequestSchema = z.object({
  resumeText: z.string().min(80),
  profile: ProfileSchema,
  jd: JDSchema,
});