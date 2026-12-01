"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { PipelineStatus } from "@/lib/types";

export default function PipelineControls({ onFinished }: { onFinished: () => void }) {
  const [st, setSt] = useState<PipelineStatus | null>(null);
  const running = st && (st.scrape.status === "running" || st.full.status === "running");

  const poll = useCallback(() => api.pipelineStatus().then(setSt).catch(() => {}), []);
  useEffect(() => { poll(); }, [poll]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(async () => {
      const next = await api.pipelineStatus().catch(() => null);
      if (!next) return;
      setSt(next);
      if (next.scrape.status !== "running" && next.full.status !== "running") onFinished();
    }, 2500);
    return () => clearInterval(id);
  }, [running, onFinished]);

  async function run(kind: "scrape" | "full") {
    await api.runPipeline(kind).catch(() => {});
    poll();
  }

  const active = st && (st.full.status === "running" ? st.full : st.scrape.status === "running" ? st.scrape : null);
  const failed = st && [st.scrape, st.full].find((s) => s.status === "error");

  return (
    <div className="flex flex-wrap items-center gap-2 text-[13px]">
      <button onClick={() => run("scrape")} disabled={!!running}
        className="rounded-md border border-line bg-surface px-3 py-1.5 hover:bg-paper disabled:opacity-50">
        Scrape new jobs
      </button>
      <button onClick={() => run("full")} disabled={!!running}
        className="rounded-md border border-line bg-surface px-3 py-1.5 hover:bg-paper disabled:opacity-50">
        Scrape + score
      </button>
      {active && <span className="text-muted" role="status">{active.step}</span>}
      {failed?.error && <span className="max-w-md truncate text-bad" title={failed.error}>Last run failed: {failed.error}</span>}
    </div>
  );
}
