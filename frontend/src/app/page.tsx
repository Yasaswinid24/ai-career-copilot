"use client";

import { useMemo, useState } from "react";
import { useCopilot } from "@/lib/useCopilot";
import { isApplied, score } from "@/lib/job";
import type { Job } from "@/lib/types";
import JobCard from "@/components/JobCard";
import AtsModal from "@/components/AtsModal";
import EmailModal from "@/components/EmailModal";
import PipelineControls from "@/components/PipelineControls";

const VERDICTS = ["All", "Apply Now", "Worth Considering"] as const;
const TYPES = ["Werkstudent", "Praktikum"] as const;

export default function Dashboard() {
  const { jobs, tracker, followups, loading, error, refreshJobs, refreshTracker } = useCopilot();
  const [q, setQ] = useState("");
  const [verdict, setVerdict] = useState<(typeof VERDICTS)[number]>("All");
  const [type, setType] = useState<string | null>(null);
  const [ats, setAts] = useState<Job | null>(null);
  const [mail, setMail] = useState<Job | null>(null);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return jobs.filter((j) =>
      (verdict === "All" || j.verdict === verdict) &&
      (!type || j.job_type === type) &&
      (!needle || [j.title, j.company, j.location].some((f) => (f ?? "").toLowerCase().includes(needle))),
    );
  }, [jobs, q, verdict, type]);

  const stats = [
    { label: "Jobs", value: jobs.length },
    { label: "Werkstudent", value: jobs.filter((j) => j.job_type === "Werkstudent").length },
    { label: "Praktikum", value: jobs.filter((j) => j.job_type === "Praktikum").length },
    { label: "Apply now", value: jobs.filter((j) => j.verdict === "Apply Now").length, accent: true },
    { label: "Applied", value: tracker.length },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Today’s matches</h1>
          <p className="mt-1 text-sm text-muted">
            {jobs[0]?.scraped_at ? `Last scraped ${jobs[0].scraped_at}` : "Scraped from the Bundesagentur für Arbeit"}
          </p>
        </div>
        <PipelineControls onFinished={refreshJobs} />
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-line bg-surface px-4 py-3">
            <dt className="text-xs text-muted">{s.label}</dt>
            <dd className={`mt-0.5 text-2xl font-semibold tabular-nums ${s.accent ? "text-accent" : ""}`}>
              {loading ? "–" : s.value}
            </dd>
          </div>
        ))}
      </dl>

      {followups.length > 0 && (
        <div className="rounded-xl border border-warn/30 bg-warn-soft px-4 py-3 text-sm" role="status">
          <strong>{followups.length} follow-up{followups.length > 1 ? "s" : ""} due:</strong>{" "}
          {followups.map((f) => `${f.title} at ${f.company}`).join(" · ")}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="search" value={q} onChange={(e) => setQ(e.target.value)}
          placeholder="Search title, company, location"
          aria-label="Search jobs"
          className="min-w-56 flex-1 rounded-lg border border-line bg-surface px-3.5 py-2 text-sm"
        />
        <div className="flex gap-1" role="group" aria-label="Verdict">
          {VERDICTS.map((v) => (
            <Chip key={v} on={verdict === v} onClick={() => setVerdict(v)}>{v}</Chip>
          ))}
        </div>
        <div className="flex gap-1" role="group" aria-label="Job type">
          {TYPES.map((t) => (
            <Chip key={t} on={type === t} onClick={() => setType(type === t ? null : t)}>{t}</Chip>
          ))}
        </div>
      </div>

      <p className="text-sm text-muted" aria-live="polite">{loading ? "Loading…" : `${shown.length} shown`}</p>
      {error && <p className="text-sm text-bad" role="alert">Could not load jobs: {error}</p>}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[...shown].sort((a, b) => score(b) - score(a)).map((job) => (
          <JobCard
            key={`${job.title}||${job.company}||${job.link ?? ""}`}
            job={job}
            applied={isApplied(job, tracker)}
            onAts={() => setAts(job)}
            onEmail={() => setMail(job)}
          />
        ))}
      </div>
      {!loading && shown.length === 0 && !error && (
        <p className="py-16 text-center text-sm text-muted">No jobs match these filters.</p>
      )}

      {ats && <AtsModal job={ats} onClose={() => setAts(null)} />}
      {mail && <EmailModal job={mail} onClose={() => setMail(null)} onApplied={refreshTracker} />}
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick} aria-pressed={on}
      className={`rounded-full border px-3 py-1.5 text-[13px] transition-colors ${
        on ? "border-ink bg-ink text-white" : "border-line bg-surface text-muted hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}
