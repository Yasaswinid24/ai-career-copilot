"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { EmailDraft, Job, Recruiter } from "@/lib/types";
import Modal, { Spinner } from "./Modal";

export default function EmailModal({
  job, onClose, onApplied,
}: { job: Job; onClose: () => void; onApplied: () => void }) {
  const [contacts, setContacts] = useState<Recruiter[] | null>(null);
  const [picked, setPicked] = useState<Recruiter | null>(null);
  const [draft, setDraft] = useState<EmailDraft | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    api.recruiters(job)
      .then((r) => alive && setContacts(r.contacts ?? []))
      .catch(() => alive && setContacts([]));
    return () => { alive = false; };
  }, [job]);

  async function generate() {
    if (!picked) return;
    setBusy(true); setErr(null);
    try { setDraft(await api.email(job, picked)); }
    catch (e) { setErr(e instanceof Error ? e.message : "Could not write the email"); }
    finally { setBusy(false); }
  }

  async function saveAndApply() {
    if (!picked || !draft) return;
    setBusy(true); setErr(null);
    try {
      const res = await api.apply(job, picked, `Subject: ${draft.subject}`);
      const full = `To: ${picked.email}\nSubject: ${draft.subject}\n\n${draft.body}`;
      await navigator.clipboard.writeText(full).catch(() => {});
      setDone(
        res.status === "already_logged"
          ? "This job was already logged as applied."
          : `Logged as applied. Follow-up reminder: ${res.follow_up_date}. The email is on your clipboard.`,
      );
      onApplied();
    } catch (e) { setErr(e instanceof Error ? e.message : "Could not save"); }
    finally { setBusy(false); }
  }

  return (
    <Modal title={`${job.title} at ${job.company}`} subtitle="Review before you send anything" onClose={onClose}>
      {done ? (
        <div className="space-y-4">
          <p className="rounded-lg bg-good-soft p-3 text-sm text-good" role="status">{done}</p>
          <button onClick={onClose} className="rounded-md bg-ink px-4 py-2 text-sm font-medium text-white">Close</button>
        </div>
      ) : (
        <div className="space-y-5">
          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Recruiter</h3>
            {!contacts && <Spinner label="Looking up contacts…" />}
            {contacts?.length === 0 && <p className="text-sm text-muted">No contacts found for this company.</p>}
            <div className="space-y-2" role="radiogroup" aria-label="Recruiter contacts">
              {contacts?.map((c) => {
                const on = picked?.email === c.email;
                return (
                  <button
                    key={c.email}
                    role="radio"
                    aria-checked={on}
                    onClick={() => { setPicked(c); setDraft(null); }}
                    className={`block w-full rounded-lg border p-3 text-left text-sm ${
                      on ? "border-accent bg-accent-soft" : "border-line hover:bg-paper"
                    }`}
                  >
                    <span className="font-medium">{c.name || "Unknown"}</span>
                    <span className="block font-mono text-xs text-accent">{c.email}</span>
                    {c.confidence != null && <span className="text-xs text-faint">{c.confidence}% confidence</span>}
                  </button>
                );
              })}
            </div>
            {contacts && contacts.length > 0 && (
              <button
                onClick={generate}
                disabled={!picked || busy}
                className="mt-3 rounded-md bg-ink px-4 py-2 text-sm font-medium text-white disabled:bg-line disabled:text-faint"
              >
                {draft ? "Regenerate" : "Write email"}
              </button>
            )}
          </section>

          {busy && !draft && <Spinner label="Writing…" />}
          {err && <p className="text-sm text-bad" role="alert">{err}</p>}

          {draft && (
            <section className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted" htmlFor="subj">Subject</label>
              <input
                id="subj" value={draft.subject}
                onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
                className="w-full rounded-md border border-line px-3 py-2 text-sm"
              />
              <label className="block pt-2 text-xs font-semibold uppercase tracking-wide text-muted" htmlFor="body">Body</label>
              <textarea
                id="body" rows={10} value={draft.body}
                onChange={(e) => setDraft({ ...draft, body: e.target.value })}
                className="w-full rounded-md border border-line px-3 py-2 text-sm leading-relaxed"
              />
              <button
                onClick={saveAndApply} disabled={busy}
                className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent/90 disabled:opacity-50"
              >
                Copy email and mark as applied
              </button>
            </section>
          )}
        </div>
      )}
    </Modal>
  );
}
