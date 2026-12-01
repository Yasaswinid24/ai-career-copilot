// Counts lines of code per language across the whole repo and writes
// src/data/repo-stats.json. Runs before `next build`, so the Learning page
// always shows real numbers instead of hand-typed ones.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const SKIP = new Set(["node_modules", ".next", "out", ".git", ".venv", "__pycache__", "tailored_cvs"]);
const LANGS = {
  ".py": "Python",
  ".ts": "TypeScript",
  ".tsx": "TypeScript",
  ".js": "JavaScript",
  ".mjs": "JavaScript",
  ".css": "CSS",
  ".html": "HTML",
};

const totals = {};
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else {
      const lang = LANGS[path.extname(entry.name)];
      if (!lang || entry.name === "next-env.d.ts") continue;
      const lines = fs.readFileSync(full, "utf8").split("\n").length;
      totals[lang] = (totals[lang] ?? 0) + lines;
    }
  }
}
walk(root);

const out = Object.entries(totals)
  .map(([language, lines]) => ({ language, lines }))
  .sort((a, b) => b.lines - a.lines);
fs.mkdirSync(path.join(here, "../src/data"), { recursive: true });
fs.writeFileSync(path.join(here, "../src/data/repo-stats.json"), JSON.stringify(out, null, 2) + "\n");
console.log("repo-stats:", out.map((o) => `${o.language} ${o.lines}`).join(", "));
