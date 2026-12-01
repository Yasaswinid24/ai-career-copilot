import type { Application, Job } from "./types";

export const jobKey = (j: { title: string; company: string }) => `${j.title}||${j.company}`;

export const score = (j: Job) => Number(j.match_score) || 0;

export const splitSkills = (s?: string) =>
  (s ?? "").split(",").map((x) => x.trim()).filter(Boolean);

export const isApplied = (job: Job, tracker: Application[]) =>
  tracker.some((t) => t.title === job.title && t.company === job.company);

/** Only http(s) links are opened — job links come from scraped data. */
export const safeUrl = (u?: string) => (u && /^https?:\/\//i.test(u) ? u : undefined);

export function scoreTone(n: number) {
  if (n >= 80) return "good" as const;
  if (n >= 60) return "warn" as const;
  return "bad" as const;
}
