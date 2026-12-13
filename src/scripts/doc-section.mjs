// Print one section of a long doc, from its heading to the next heading of
// the same or a higher level. SPEC, SCHEMA and FEATURES are 280–380 KB each:
// in Track P a read by line range filled the context before the first test,
// in F100, F103, F104 and F105 (Track P retro).
//
// Usage: npm run doc -- SPEC 9.4.2 SCHEMA 12.3 12.4 FEATURES "intro:Track P" F103
//        npm run doc -- SPEC            (the headings of a doc, each as its argument)
//
// A doc is a name at the repo root without .md, or a path ending in .md; the
// words after it are sections of that doc, each the start of a heading: its
// number (9.4.2, not 9.4), a ticket (F103), or its first words ("Track P").
// "intro:" before one stops at the section's first sub-heading: a Track's
// preamble without its tickets. "grep:<text>" prints instead each line of the
// doc holding text, under the heading it is in, cut to a window around the
// first match: SPEC's bullets and CODING_STANDARDS §5's rows run to 1–7 KB on
// one line, so rg printed whole paragraphs (Track R retro). "line:<text>"
// prints those lines whole, to read or edit one bullet: a SPEC bullet ran past
// grep's window in F119, F120, F124 and F125, and the fallbacks were a sed
// line range and a grep -o that hung for 2 minutes (Track S retro).
//        npm run doc -- CODING_STANDARDS grep:pm25-live SPEC grep:PyramidRows SPEC line:F124
import fs from "node:fs";
import path from "node:path";

// The headings of markdown outside code fences: { level, text, line } with line from 1.
export function headings(markdown) {
  const out = [];
  let fenced = false;
  markdown.split("\n").forEach((text, i) => {
    if (/^\s*```/.test(text)) fenced = !fenced;
    const m = !fenced && /^(#{1,6})\s+(.*)$/.exec(text);
    if (m) out.push({ level: m[1].length, text: m[2].trim(), line: i + 1 });
  });
  return out;
}

// True when a heading's text starts with id as a whole: "9.4" starts
// "9.4 หน้า…" and not "9.4.2 …", "F10" not "F103 …", "12" starts "12. …".
function startsWith(text, id) {
  if (!text.startsWith(id)) return false;
  const rest = text.slice(id.length);
  return rest === "" || /^[^0-9A-Za-z.]/.test(rest) || /^\.(\s|$)/.test(rest);
}

// The section of markdown whose heading starts with id: { line, text }, or
// null when no heading does. intro stops at its first sub-heading.
export function section(markdown, id, { intro = false } = {}) {
  const all = headings(markdown);
  const at = all.findIndex((h) => startsWith(h.text, id));
  if (at < 0) return null;
  const next = all.slice(at + 1).find((h) => intro || h.level <= all[at].level);
  const lines = markdown.split("\n");
  const text = lines
    .slice(all[at].line - 1, next ? next.line - 1 : lines.length)
    .join("\n")
    .trimEnd();
  return { line: all[at].line, text };
}

// The lines of markdown outside code fences that hold word (ASCII case
// ignored): { line, heading, text } with text cut to the before chars ahead
// of the first match and after chars from its start, "…" where cut, and the
// count when the line holds more than one.
export function grepLines(markdown, word, { before = 150, after = 350 } = {}) {
  const needle = word.toLowerCase();
  const out = [];
  let fenced = false;
  let heading = "";
  markdown.split("\n").forEach((text, i) => {
    if (/^\s*```/.test(text)) {
      fenced = !fenced;
      return;
    }
    if (fenced) return;
    const h = /^(#{1,6})\s+(.*)$/.exec(text);
    if (h) heading = h[2].trim();
    const lower = text.toLowerCase();
    const at = lower.indexOf(needle);
    if (at < 0) return;
    const count = lower.split(needle).length - 1;
    const from = Math.max(0, at - before);
    const to = Math.min(text.length, at + after);
    const cut = `${from > 0 ? "…" : ""}${text.slice(from, to)}${to < text.length ? "…" : ""}`;
    out.push({ line: i + 1, heading, text: count > 1 ? `${cut} (${count} matches)` : cut });
  });
  return out;
}

function main(args) {
  const root = path.resolve(import.meta.dirname, "../..");
  const fileOf = (arg) => {
    const file = arg.endsWith(".md") ? path.resolve(arg) : path.join(root, `${arg}.md`);
    return (arg.endsWith(".md") || /^[A-Z][A-Z_]*$/.test(arg)) && fs.existsSync(file) ? file : null;
  };
  // [{ file, ids }] in the order given
  const asks = [];
  for (const arg of args) {
    const file = fileOf(arg);
    if (file) asks.push({ file, ids: [] });
    else if (asks.length > 0) asks.at(-1).ids.push(arg);
    else throw new Error(`doc: "${arg}" is not a doc. Start with one: npm run doc -- SPEC 9.4.2`);
  }
  if (asks.length === 0) throw new Error('usage: npm run doc -- SPEC 9.4.2 SCHEMA 12.3 FEATURES "intro:Track P" F103');
  const out = [];
  for (const { file, ids } of asks) {
    const markdown = fs.readFileSync(file, "utf8");
    const name = path.relative(root, file);
    if (ids.length === 0) {
      out.push(
        `${name}: headings`,
        // No line numbers: they invited a sed line range in place of a section (Track S retro)
        ...headings(markdown).map((h) => `${"  ".repeat(h.level - 1)}${h.text}`),
      );
    }
    for (const asked of ids) {
      const match = /^(grep|line):(.*)$/s.exec(asked);
      if (match) {
        const [, mode, word] = match;
        const found = grepLines(markdown, word, mode === "line" ? { before: Infinity, after: Infinity } : {});
        out.push(`── ${name} ${mode} "${word}": ${found.length} line${found.length === 1 ? "" : "s"}`);
        // The heading, not the line number, which invited a sed line range (Track S retro)
        for (const { heading, text } of found) out.push(`[${heading}] ${text}`);
        out.push("");
        continue;
      }
      const intro = asked.startsWith("intro:");
      const id = intro ? asked.slice(6) : asked;
      const found = section(markdown, id, { intro });
      if (!found)
        throw new Error(
          `doc: ${name} has no heading that starts with "${id}". See its headings: npm run doc -- ${args[0]}`,
        );
      out.push(`── ${name}:${found.line}${intro ? " (intro)" : ""}`, found.text, "");
    }
  }
  console.log(out.join("\n"));
}

if (import.meta.main) {
  try {
    main(process.argv.slice(2));
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
