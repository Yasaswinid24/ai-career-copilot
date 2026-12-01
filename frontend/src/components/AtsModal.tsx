"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { AtsResult, Job } from "@/lib/types";
import { scoreTone } from "@/lib/job";
import Modal, { Spinner } from "./Modal";

const color = { good: "text-good", warn: "text-warn", bad: "text-bad" };

export default function AtsModal({ job, onClose }: { job: Job; onClose: () => void }) {
  const [res, setRes] = useState<AtsResult | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    api.ats(job).then((r) => alive && setRes(r)).catch((e) => alive && setErr(e.message));
    return () => { alive = false; };
  }, [job]);

  return (
    <Modal title={job.title} subtitle={`${job.company}${job.location ? " · " + job.location : ""}`} onClose={onClose}>
      {err && <p className="text-sm text-bad" role="alert">Could not run the check: {err}</p>}
      {!res && !err && <Spinner label="Comparing your CV with the job ad…" />}
      {res && (
        <div className="space-y-5">
          <div>
            <p className={`text-4xl font-bold ${color[scoreTone(res.ats_score)]}`}>
              {res.ats_score}<span className="text-base font-normal text-faint"> / 100</span>
            </p>
            {res.summary && <p className="mt-2 text-sm text-muted">{res.summary}</p>}
          </div>
          <Keywords label="In your CV" items={res.found_keywords} cls="bg-accent-soft text-accent" />
          <Keywords label="Missing from your CV" items={res.critical_missing} cls="bg-bad-soft text-bad" />
          {res.top_suggestion && (
            <div>
              <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">Suggestion</h3>
              <p className="rounded-lg bg-paper p-3 text-sm">{res.top_suggestion}</p>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}

function Keywords({ label, items, cls }: { label: string; items?: string[]; cls: string }) {
  if (!items?.length) return null;
  return (
    <div>
      <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">{label}</h3>
      <div className="flex flex-wrap gap-1.5 font-mono text-xs">
        {items.map((k) => <span key={k} className={`rounded px-2 py-0.5 ${cls}`}>{k}</span>)}
      </div>
    </div>
  );
}
