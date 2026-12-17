import { scan, textOf } from "./html.ts";

export type Severity = "error" | "warning" | "info";
export interface Issue { id: string; severity: Severity; message: string }
export interface Report { url?: string; score: number; issues: Issue[]; data: Record<string, unknown> }

const WEIGHT: Record<Severity, number> = { error: 15, warning: 5, info: 0 };

export function audit(html: string, url?: string): Report {
  const { tags, clean } = scan(html);
  const issues: Issue[] = [];
  const add = (id: string, severity: Severity, message: string) => issues.push({ id, severity, message });
  const meta = (key: string) => tags.find((t) => t.name === "meta" && (t.attrs.name?.toLowerCase() === key || t.attrs.property?.toLowerCase() === key))?.attrs.content;

  const titles = textOf(clean, "title");
  const title = titles[0] ?? "";
  if (!title) add("title-missing", "error", "Missing <title>");
  else if (title.length < 30) add("title-short", "warning", `Title is ${title.length} chars (aim for 30–60)`);
  else if (title.length > 60) add("title-long", "warning", `Title is ${title.length} chars and may be truncated (aim for 30–60)`);
  if (titles.length > 1) add("title-multiple", "warning", `${titles.length} <title> tags found`);

  const description = meta("description") ?? "";
  if (!description) add("description-missing", "error", "Missing meta description");
  else if (description.length < 70) add("description-short", "warning", `Meta description is ${description.length} chars (aim for 70–160)`);
  else if (description.length > 160) add("description-long", "warning", `Meta description is ${description.length} chars (aim for 70–160)`);

  const h1s = textOf(clean, "h1");
  if (h1s.length === 0) add("h1-missing", "error", "No <h1> on the page");
  if (h1s.length > 1) add("h1-multiple", "warning", `${h1s.length} <h1> tags found`);

  const levels = tags.filter((t) => /^h[1-6]$/.test(t.name)).map((t) => Number(t.name[1]));
  for (let i = 1; i < levels.length; i++) {
    if (levels[i] > levels[i - 1] + 1) { add("heading-skip", "info", `Heading level jumps from h${levels[i - 1]} to h${levels[i]}`); break; }
  }

  const canonical = tags.find((t) => t.name === "link" && t.attrs.rel?.toLowerCase() === "canonical")?.attrs.href;
  if (!canonical) add("canonical-missing", "warning", "No canonical URL");

  const robots = (meta("robots") ?? "").toLowerCase();
  if (robots.includes("noindex")) add("noindex", "error", "Page is set to noindex");

  const html_ = tags.find((t) => t.name === "html");
  if (!html_?.attrs.lang) add("lang-missing", "warning", "<html> has no lang attribute");
  if (!meta("viewport")) add("viewport-missing", "warning", "No responsive viewport meta tag");

  for (const og of ["og:title", "og:description", "og:image"]) if (!meta(og)) add(`${og.replace(":", "-")}-missing`, "info", `Missing ${og} (social previews)`);

  const imgs = tags.filter((t) => t.name === "img");
  const noAlt = imgs.filter((t) => !("alt" in t.attrs));
  if (noAlt.length) add("img-alt-missing", "warning", `${noAlt.length}/${imgs.length} images have no alt attribute`);

  const score = Math.max(0, 100 - issues.reduce((s, i) => s + WEIGHT[i.severity], 0));
  return { url, score, issues, data: { title, description, h1: h1s, canonical, robots, images: imgs.length } };
}

export function format(r: Report): string {
  const icon: Record<Severity, string> = { error: "✖", warning: "▲", info: "ℹ" };
  const lines = [`${r.url ?? "document"} — score ${r.score}/100`];
  for (const i of r.issues) lines.push(`  ${icon[i.severity]} ${i.severity.padEnd(7)} ${i.message}`);
  if (!r.issues.length) lines.push("  ✔ no issues found");
  return lines.join("\n");
}
