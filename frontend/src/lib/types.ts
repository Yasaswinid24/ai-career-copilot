export interface Job {
  title: string;
  company: string;
  location?: string;
  job_type?: string;
  match_score?: number | string;
  verdict?: string;
  matched_skills?: string;
  missing_skills?: string;
  reason?: string;
  link?: string;
  published?: string;
  scraped_at?: string;
  description?: string;
  eligibility?: string;
  [key: string]: unknown;
}

export interface Application {
  date_applied: string;
  title: string;
  company: string;
  location?: string;
  recruiter_name?: string;
  recruiter_email?: string;
  match_score?: number | string;
  status: string;
  follow_up_date?: string;
  notes?: string;
  link?: string;
  job_type?: string;
}

export interface Me {
  logged_in: boolean;
  name?: string;
  picture?: string;
}

export interface AtsResult {
  ats_score: number;
  critical_missing: string[];
  found_keywords: string[];
  top_suggestion?: string;
  summary?: string;
}

export interface Recruiter {
  name?: string;
  email: string;
  confidence?: number;
}

export interface EmailDraft {
  subject: string;
  body: string;
}

export interface PipelineState {
  status: "idle" | "running" | "done" | "error";
  step: string;
  started_at: string | null;
  finished_at: string | null;
  error: string | null;
}

export type PipelineStatus = Record<"scrape" | "full", PipelineState>;
