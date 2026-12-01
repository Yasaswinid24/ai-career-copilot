"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import type { Application, Job } from "./types";

export function useCopilot() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [tracker, setTracker] = useState<Application[]>([]);
  const [followups, setFollowups] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshTracker = useCallback(async () => {
    const [t, f] = await Promise.all([
      api.tracker().catch(() => []),
      api.followups().catch(() => []),
    ]);
    setTracker(t);
    setFollowups(f);
  }, []);

  const refreshJobs = useCallback(async () => {
    try {
      setJobs(await api.jobs());
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load jobs");
    }
  }, []);

  useEffect(() => {
    let alive = true;
    Promise.all([api.jobs(), api.tracker().catch(() => []), api.followups().catch(() => [])])
      .then(([j, t, f]) => {
        if (!alive) return;
        setJobs(j); setTracker(t); setFollowups(f);
      })
      .catch((e) => alive && setError(e instanceof Error ? e.message : "Could not load jobs"))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, []);

  return { jobs, tracker, followups, loading, error, refreshJobs, refreshTracker };
}
