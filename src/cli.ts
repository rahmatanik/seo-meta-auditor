#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { audit, format } from "./index.ts";

const args = process.argv.slice(2);
const asJson = args.includes("--json");
const targets = args.filter((a: string) => a !== "--json");
if (!targets.length) {
  console.error("Usage: seo-meta-auditor <url|file.html>... [--json]");
  process.exit(1);
}
let failed = false;
const reports = [];
for (const t of targets) {
  const html = /^https?:\/\//.test(t)
    ? await (await fetch(t, { headers: { "User-Agent": "seo-meta-auditor/1.0" } })).text()
    : readFileSync(t, "utf8");
  const r = audit(html, t);
  reports.push(r);
  if (r.issues.some((i) => i.severity === "error")) failed = true;
  if (!asJson) console.log(format(r) + "\n");
}
if (asJson) console.log(JSON.stringify(reports, null, 2));
process.exit(failed ? 1 : 0);
