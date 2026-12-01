/**
 * Edit this file to update the Learning page. Nothing here is computed except
 * the language mix (scripts/repo-stats.mjs). Keep statuses honest:
 *   shipped  = used in something that runs in production
 *   building = being learned right now, in this repo
 *   next     = planned, not started
 */
export type Status = "shipped" | "building" | "next";

export interface Skill { name: string; status: Status; note: string }
export interface Track { title: string; blurb: string; skills: Skill[] }

export const tracks: Track[] = [
  {
    title: "Frontend",
    blurb: "What this rebuild is about.",
    skills: [
      { name: "JavaScript (vanilla)", status: "shipped", note: "Version 1 of the dashboard: one HTML file, DOM updates by hand." },
      { name: "Next.js App Router", status: "building", note: "Routes, layouts and client components. Exported as static files." },
      { name: "React 19", status: "building", note: "State, effects, custom hooks, controlled inputs." },
      { name: "TypeScript", status: "building", note: "Typed API layer; the API shape lives in one file." },
      { name: "Tailwind CSS 4", status: "building", note: "Design tokens in @theme instead of scattered hex codes." },
      { name: "Accessible UI", status: "building", note: "Dialog focus and Escape, radio groups, aria-live counts." },
      { name: "Server components, SSR, ISR", status: "next", note: "Not used yet. This app is a static export." },
      { name: "Testing (Vitest, Playwright)", status: "next", note: "No frontend tests so far." },
      { name: "Data fetching (TanStack Query)", status: "next", note: "Replace the hand-written useCopilot hook." },
    ],
  },
  {
    title: "Backend and data",
    blurb: "The part that already works.",
    skills: [
      { name: "Python", status: "shipped", note: "Scraper, eligibility checker, matcher, tailoring, CLI." },
      { name: "FastAPI", status: "shipped", note: "Auth, jobs, ATS, email, tracker, pipeline endpoints." },
      { name: "pandas and SQLite", status: "shipped", note: "CSV pipeline and per-user data." },
      { name: "LLM APIs (Groq)", status: "shipped", note: "Scoring, ATS check, email drafts, interview prep." },
      { name: "Google OAuth, sessions", status: "shipped", note: "Sign-in with Google, cookie sessions." },
      { name: "Hosted database", status: "next", note: "SQLite on Render's ephemeral disk loses data on redeploy." },
    ],
  },
];

export interface Chapter {
  date: string;
  title: string;
  body: string;
  lessons?: string[];
}

export const chapters: Chapter[] = [
  {
    date: "Before",
    title: "Version 1: one HTML file",
    body:
      "The first dashboard was 431 lines of HTML, CSS and JavaScript in dashboard.html, served by FastAPI. It worked for a demo, and it taught me what a framework is for.",
  },
  {
    date: "1 Dec 2026",
    title: "Version 2: Next.js and TypeScript",
    body:
      "Rebuilt the frontend as a Next.js app with typed components, a Tracker page and this Learning page. FastAPI serves the exported site, so there is still one service to deploy.",
    lessons: [
      "Job titles and descriptions were pasted into innerHTML strings, so a scraped posting could inject markup. JSX escapes text by default, and the only link attribute now goes through a safeUrl check.",
      "The old Generate Email button called openEmail(window._jobs[i]), but window._jobs was never assigned and openEmail expected an id string. The button could not have worked. Closing over the job object in an onClick removes that whole class of lookup bug.",
      "Filters, counters and button highlights were updated by hand with classList. Now they are state, and the visible list is derived from it with useMemo.",
      "alert() was the error handling. Errors and confirmations now render inline, and the API layer turns the backend's 200 + {error} replies into real exceptions.",
      "next dev proxies /api to FastAPI, while the production export is served by FastAPI itself. That is why the session cookie keeps working without CORS changes.",
    ],
  },
];

export const concepts: { concept: string; file: string }[] = [
  { concept: "Typed API contract", file: "src/lib/types.ts" },
  { concept: "Fetch wrapper, error handling", file: "src/lib/api.ts" },
  { concept: "Custom hook for shared server state", file: "src/lib/useCopilot.ts" },
  { concept: "Derived state with useMemo", file: "src/app/page.tsx" },
  { concept: "Accessible modal (focus, Escape, aria-modal)", file: "src/components/Modal.tsx" },
  { concept: "Polling with cleanup", file: "src/components/PipelineControls.tsx" },
  { concept: "Dev proxy and static export", file: "next.config.ts" },
  { concept: "Build-time data (repo stats)", file: "scripts/repo-stats.mjs" },
];

export const roadmap = [
  "Add Vitest tests for src/lib/job.ts and the filter logic",
  "Add one Playwright test: filter, open ATS check, close with Escape",
  "Swap useCopilot for TanStack Query and compare the code",
  "Move the job list to a server component once the API allows it",
  "Port the interview-prep and cover-letter endpoints to pages",
];
