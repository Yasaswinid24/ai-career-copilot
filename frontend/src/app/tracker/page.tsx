"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useCopilot } from "@/lib/useCopilot";
import { safeUrl } from "@/lib/job";

const STATUSES = ["Applied", "Follow-up sent", "Interview", "Offer", "Rejected"];

export default function TrackerPage() {
  const { tracker, followups, loading, refreshTracker } = useCopilot();
  const [err, setErr] = useState<string | null>(null);
  const due = new Set(followups.map((f) => `${f.title}||${f.company}`));

  async function change(title: string, company: string, status: string) {
    setErr(null);
    try { await api.setStatus(title, company, status); await refreshTracker(); }
    catch (e) { setErr(e instanceof Error ? e.message : "Could not update"); }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Applications</h1>
        <p className="mt-1 text-sm text-muted">Follow-ups are set seven days after you apply.</p>
      </div>
      {err && <p className="text-sm text-bad" role="alert">{err}</p>}

      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
            <tr>
              {["Role", "Company", "Applied", "Follow up", "Status"].map((h) => (
                <th key={h} className="px-4 py-3 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tracker.map((a) => {
              const link = safeUrl(a.link);
              const isDue = due.has(`${a.title}||${a.company}`);
              return (
                <tr key={`${a.title}||${a.company}`} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 font-medium">
                    {link ? <a href={link} target="_blank" rel="noopener noreferrer" className="hover:underline">{a.title}</a> : a.title}
                  </td>
                  <td className="px-4 py-3 text-muted">{a.company}</td>
                  <td className="px-4 py-3 tabular-nums text-muted">{a.date_applied}</td>
                  <td className={`px-4 py-3 tabular-nums ${isDue ? "font-medium text-warn" : "text-muted"}`}>
                    {a.follow_up_date}{isDue && " · due"}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={a.status} aria-label={`Status for ${a.title}`}
                      onChange={(e) => change(a.title, a.company, e.target.value)}
                      className="rounded-md border border-line bg-surface px-2 py-1"
                    >
                      {[...new Set([a.status, ...STATUSES])].map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!loading && tracker.length === 0 && (
          <p className="px-4 py-12 text-center text-sm text-muted">Nothing logged yet. Draft an email from the Jobs page to start.</p>
        )}
      </div>
    </div>
  );
}
