import type { Job } from "@/lib/types";
import { safeUrl, score, scoreTone, splitSkills } from "@/lib/job";

const tone = {
  good: "bg-good-soft text-good",
  warn: "bg-warn-soft text-warn",
  bad: "bg-bad-soft text-bad",
};

export default function JobCard({
  job, applied, onAts, onEmail,
}: { job: Job; applied: boolean; onAts: () => void; onEmail: () => void }) {
  const sc = score(job);
  const matched = splitSkills(job.matched_skills).slice(0, 4);
  const missing = splitSkills(job.missing_skills).slice(0, 3);
  const link = safeUrl(job.link);

  return (
    <article
      className={`flex flex-col rounded-xl border border-line bg-surface p-5 transition-shadow hover:shadow-md ${
        applied ? "opacity-60" : ""
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] font-semibold leading-snug">{job.title}</h3>
          <p className="mt-1 text-sm text-muted">
            {job.company}
            {job.location ? <span className="text-faint"> · {job.location}</span> : null}
          </p>
        </div>
        <div
          className={`flex size-11 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${tone[scoreTone(sc)]}`}
          title="Match score"
        >
          {sc}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
        {job.job_type && <span className="rounded-full border border-line px-2 py-0.5 text-muted">{job.job_type}</span>}
        {job.verdict && (
          <span
            className={`rounded-full px-2 py-0.5 font-medium ${
              job.verdict === "Apply Now" ? "bg-accent-soft text-accent" : "bg-paper text-muted"
            }`}
          >
            {job.verdict}
          </span>
        )}
        {applied && <span className="rounded-full bg-good-soft px-2 py-0.5 font-medium text-good">Applied</span>}
        {job.published && job.published !== "N/A" && <span className="px-1 py-0.5 text-faint">Posted {job.published}</span>}
      </div>

      {job.reason && <p className="mt-3 text-[13px] leading-relaxed text-muted">{job.reason}</p>}

      {(matched.length > 0 || missing.length > 0) && (
        <div className="mt-3 flex flex-wrap gap-1 font-mono text-[11px]">
          {matched.map((s) => (
            <span key={s} className="rounded bg-accent-soft px-1.5 py-0.5 text-accent">{s}</span>
          ))}
          {missing.map((s) => (
            <span key={s} className="rounded bg-bad-soft px-1.5 py-0.5 text-bad line-through decoration-bad/40">{s}</span>
          ))}
        </div>
      )}

      <div className="mt-auto flex gap-2 pt-4 text-[13px]">
        <button onClick={onAts} className="flex-1 rounded-md border border-line px-3 py-2 font-medium hover:bg-paper">
          ATS check
        </button>
        <button
          onClick={onEmail}
          disabled={applied}
          className="flex-1 rounded-md bg-ink px-3 py-2 font-medium text-white hover:bg-ink/85 disabled:bg-line disabled:text-faint"
        >
          {applied ? "Applied ✓" : "Draft email"}
        </button>
        {link && (
          <a href={link} target="_blank" rel="noopener noreferrer"
             className="rounded-md border border-line px-3 py-2 text-muted hover:bg-paper hover:text-ink">
            View ↗
          </a>
        )}
      </div>
    </article>
  );
}
