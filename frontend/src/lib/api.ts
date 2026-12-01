import type {
  Application, AtsResult, EmailDraft, Job, Me, PipelineStatus, Recruiter,
} from "./types";

/** Same-origin in production (FastAPI serves the export), proxied in `next dev`. */
async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: "same-origin",
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  const data = await res.json();
  // The backend reports most failures as 200 + {"error": "..."}.
  if (data && typeof data === "object" && !Array.isArray(data) && "error" in data && data.error) {
    throw new Error(String(data.error));
  }
  return data as T;
}

const post = <T>(url: string, body?: unknown) =>
  request<T>(url, { method: "POST", body: body === undefined ? undefined : JSON.stringify(body) });

export const api = {
  me: () => request<Me>("/auth/me").catch((): Me => ({ logged_in: false })),
  jobs: () => request<Job[]>("/api/jobs").then((d) => (Array.isArray(d) ? d : [])),
  tracker: () => request<Application[]>("/api/tracker").then((d) => (Array.isArray(d) ? d : [])),
  followups: () => request<Application[]>("/api/followups").then((d) => (Array.isArray(d) ? d : [])),

  ats: (job: Job) => post<AtsResult>("/api/ats", job),
  recruiters: (job: Job) =>
    post<{ contacts: Recruiter[]; domain: string }>("/api/recruiter", job),
  email: (job: Job, r: Recruiter) =>
    post<EmailDraft>("/api/email", { job, recruiter_name: r.name ?? "", recruiter_email: r.email }),
  apply: (job: Job, r: Recruiter, notes: string) =>
    post<{ status: string; follow_up_date?: string }>("/api/apply", {
      job, recruiter_name: r.name ?? "", recruiter_email: r.email, notes,
    }),
  setStatus: (title: string, company: string, status: string) =>
    post<{ status: string }>("/api/status", { title, company, status }),

  pipelineStatus: () => request<PipelineStatus>("/api/pipeline/status"),
  runPipeline: (kind: "scrape" | "full") => post<{ status: string; message: string }>(`/api/pipeline/${kind}`),
};
