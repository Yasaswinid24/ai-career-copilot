import { chapters, concepts, roadmap, tracks, type Status } from "@/data/learning";
import stats from "@/data/repo-stats.json";

export const metadata = { title: "Learning · Career Copilot" };

const pill: Record<Status, string> = {
  shipped: "bg-good-soft text-good",
  building: "bg-accent-soft text-accent",
  next: "bg-paper text-muted",
};
const pillLabel: Record<Status, string> = { shipped: "Shipped", building: "Building", next: "Next" };

const langColor: Record<string, string> = {
  Python: "bg-[#3b6ea5]",
  TypeScript: "bg-accent",
  JavaScript: "bg-[#c9a227]",
  HTML: "bg-[#c4623a]",
  CSS: "bg-[#7a5ea8]",
};

export default function LearningPage() {
  const total = stats.reduce((n, s) => n + s.lines, 0);

  return (
    <div className="space-y-14">
      <header className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight">Learning frontend by rebuilding this app</h1>
        <p className="mt-3 leading-relaxed text-muted">
          The backend was the part I knew. The dashboard was a single HTML file. I am rebuilding it in
          Next.js and TypeScript, and this page tracks what I used, what broke and what I still have not touched.
        </p>
      </header>

      <section aria-labelledby="mix">
        <h2 id="mix" className="text-lg font-semibold">Language mix in this repo</h2>
        <p className="mt-1 text-sm text-muted">Lines of code, counted at build time.</p>
        <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-line" role="img"
             aria-label={stats.map((s) => `${s.language} ${Math.round((s.lines / total) * 100)}%`).join(", ")}>
          {stats.map((s) => (
            <div key={s.language} className={langColor[s.language] ?? "bg-faint"} style={{ width: `${(s.lines / total) * 100}%` }} />
          ))}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
          {stats.map((s) => (
            <li key={s.language} className="flex items-center gap-2">
              <span className={`size-2.5 rounded-full ${langColor[s.language] ?? "bg-faint"}`} />
              {s.language}
              <span className="font-mono text-xs text-muted">{s.lines.toLocaleString("en")}</span>
            </li>
          ))}
        </ul>
      </section>

      {tracks.map((t) => (
        <section key={t.title} aria-labelledby={`t-${t.title}`}>
          <h2 id={`t-${t.title}`} className="text-lg font-semibold">{t.title}</h2>
          <p className="mt-1 text-sm text-muted">{t.blurb}</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {t.skills.map((s) => (
              <li key={s.name} className="rounded-xl border border-line bg-surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-sm font-semibold">{s.name}</h3>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${pill[s.status]}`}>
                    {pillLabel[s.status]}
                  </span>
                </div>
                <p className="mt-2 text-[13px] leading-relaxed text-muted">{s.note}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section aria-labelledby="log">
        <h2 id="log" className="text-lg font-semibold">Rebuild log</h2>
        <ol className="mt-5 space-y-8 border-l border-line pl-6">
          {chapters.map((c) => (
            <li key={c.title} className="relative">
              <span className="absolute -left-[29px] top-1.5 size-2.5 rounded-full bg-ink" />
              <p className="font-mono text-xs text-muted">{c.date}</p>
              <h3 className="mt-0.5 font-semibold">{c.title}</h3>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">{c.body}</p>
              {c.lessons && (
                <ul className="mt-3 max-w-2xl list-disc space-y-2 pl-5 text-sm leading-relaxed marker:text-faint">
                  {c.lessons.map((l) => <li key={l}>{l}</li>)}
                </ul>
              )}
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="map">
        <h2 id="map" className="text-lg font-semibold">Concept to code</h2>
        <p className="mt-1 text-sm text-muted">Where each idea lives, so I can reread it later.</p>
        <dl className="mt-4 divide-y divide-line rounded-xl border border-line bg-surface">
          {concepts.map((c) => (
            <div key={c.file} className="flex flex-wrap justify-between gap-x-6 gap-y-1 px-4 py-3 text-sm">
              <dt>{c.concept}</dt>
              <dd className="font-mono text-xs text-accent">{c.file}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="road">
        <h2 id="road" className="text-lg font-semibold">Up next</h2>
        <ul className="mt-4 space-y-2 text-sm">
          {roadmap.map((r) => (
            <li key={r} className="flex gap-3">
              <span className="mt-1 size-3.5 shrink-0 rounded border border-faint" aria-hidden />
              {r}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
