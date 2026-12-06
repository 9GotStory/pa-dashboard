// Print one section of a long doc, from its heading to the next heading of
// the same or a higher level. SPEC, SCHEMA and FEATURES are 280–380 KB each:
// in Track P a read by line range filled the context before the first test,
// in F100, F103, F104 and F105 (Track P retro).
//
// Usage: npm run doc -- SPEC 9.4.2 SCHEMA 12.3 12.4 FEATURES "intro:Track P" F103
//        npm run doc -- SPEC            (the headings of a doc, with their lines)
//
// A doc is a name at the repo root without .md, or a path ending in .md; the
// words after it are sections of that doc, each the start of a heading: its
// number (9.4.2, not 9.4), a ticket (F103), or its first words ("Track P").
// "intro:" before one stops at the section's first sub-heading: a Track's
// preamble without its tickets.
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
        ...headings(markdown).map((h) => `${String(h.line).padStart(5)} ${"  ".repeat(h.level - 1)}${h.text}`),
      );
    }
    for (const asked of ids) {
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
