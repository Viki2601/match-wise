// All sample data is fictional and written for this demo. None of it is a real person or live market data.

export const SAMPLE_JD = `AI-Native Product Engineer - Generalist (0-2 years)

We build business systems for growing companies, including AI agents inside real workflows.
You will build end-to-end features across frontend, backend and APIs, using AI coding tools and checking their output.

Must have:
- Programming and problem-solving fundamentals; can read, modify and explain code
- Python or TypeScript, REST APIs, Git and basic testing
- Experience with LLMs, agent frameworks, or AI coding tools
- Working understanding of relational or document databases

Strong differentiators:
- Personal AI projects, agent workflows, or evaluating LLM outputs
- Ability to break an unclear requirement into testable steps

Experience: 0-2 years; internships, academic and personal projects count.
Location: Chennai, onsite.`;

export const SAMPLE_RESUMES: { label: string; text: string }[] = [
  {
    label: "Strong, evidence-rich",
    text: `Sample Candidate A
sample.a@example.com | +91 98765 43210 | github.com/sample-a
Date of Birth: 12 March 2001
Marital Status: Single

SUMMARY
Early-career engineer who builds small LLM products and tests them before shipping.

EXPERIENCE
Software Engineering Intern, B2B SaaS startup (Jun 2024 - Dec 2024)
- Built a FastAPI service that wraps an LLM to classify support tickets; cut manual triage time by about 40% for a team of 6.
- Wrote 35 pytest tests and a small evaluation script comparing model outputs on 120 labelled tickets.
- Used Cursor and Claude Code daily; reviewed and corrected generated code in pull requests.

PROJECTS
Docs Q&A agent: TypeScript and Next.js app with a tool-calling agent over Postgres; added an eval set of 50 questions and tracked accuracy across prompt versions.
Expense tracker API: REST API in Python with PostgreSQL, GitHub Actions CI, 80% test coverage.

SKILLS
Python, TypeScript, FastAPI, Next.js, PostgreSQL, Git, pytest, LLM APIs, prompt evaluation

EDUCATION
B.E. Computer Science, 2024`,
  },
  {
    label: "Keyword-stuffed",
    text: `Sample Candidate B
sample.b@example.com | 99999 88888

SKILLS
Python Python TypeScript LLM LLMs agents agent frameworks LangChain AutoGen RAG REST APIs Git testing pytest databases SQL NoSQL AI coding tools Cursor Copilot Claude AI AI AI machine learning deep learning

EXPERIENCE
Trainee (2023 - 2024)
- Responsible for various tasks and assisting the team.
- Worked with technologies including Python, LLM, agents and APIs.

EDUCATION
B.Sc. Computer Science`,
  },
  {
    label: "Unreadable / too thin",
    text: `Sample Candidate C
Experienced professional seeking opportunities. Skilled in many areas. Please contact me for details about my background and achievements which are available on request.`,
  },
];