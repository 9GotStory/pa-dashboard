// Checks a reviewer made by hand, now in npm run lint (retros of Track P and Q):
//
// 1. Every folder of docs/reference/ is named in CLAUDE.md, whose docs map is
//    how a session finds a design baseline. F100 added pm25-v0-2/ and the map
//    never got it.
// 2. A Data Center file that starts with "use client" shows a reason to be a
//    client component (CODING_STANDARDS §4): a hook, an event handler, a
//    browser object, a context, next/dynamic or Motion. F104 and F106 each
//    shipped one to review without any.
// 3. DESIGN.md's frontmatter colours are the @theme colours the code uses:
//    same values, none left out, none unused (ADR-0021). F109 and both of its
//    reviewers compared the 60 tokens by hand.
//
// Usage: node src/scripts/check-steering.mjs
import fs from "node:fs";
import path from "node:path";

// The names of dirs that claudeMd does not write as docs/reference/<name>.
export function unnamedReferences(dirs, claudeMd) {
  return dirs.filter((dir) => !claudeMd.includes(`docs/reference/${dir}`));
}

const CLIENT_REASON =
  /\buse[A-Z]\w*\(|\bon[A-Z]\w*=|\b(window|document|navigator|localStorage|sessionStorage)\b|\bcreateContext\b|from "next\/dynamic"|from "motion\/react(-m)?"/;

// True when source starts with "use client" and shows no reason for it.
export function needlessClient(source) {
  return /^\s*["']use client["']/.test(source) && !CLIENT_REASON.test(source);
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Problems between DESIGN.md's `colors:` and the first @theme block of
// globals.css, given the text of every source file that may use a token.
export function designColorDrift(designMd, themeCss, sources) {
  const front = designMd.split(/^---$/m)[1] ?? "";
  const listed = new Map();
  for (const [, key, value] of (front.match(/^colors:\n((?: {2}.*\n)*)/m)?.[1] ?? "").matchAll(
    /^ {2}([\w-]+): "?([^"\n]+)"?$/gm,
  )) {
    listed.set(key, value.toLowerCase());
  }
  const theme = new Map();
  for (const [, key, value] of (themeCss.match(/@theme \{([^}]*)\}/)?.[1] ?? "").matchAll(
    /--color-([\w-]+):\s*([^;]+);/g,
  )) {
    theme.set(key, value.trim().toLowerCase());
  }
  const used = (key) =>
    new RegExp(`(?<![\\w-])[a-z:-]*-${escape(key)}(?![\\w-])|--color-${escape(key)}(?![\\w-])`).test(
      sources.join("\n"),
    );
  const problems = [];
  for (const [key, value] of listed) {
    if (theme.get(key) !== value) {
      problems.push(
        `DESIGN.md colour ${key} is ${value}, but @theme in src/app/globals.css has ${theme.get(key) ?? `no --color-${key}`}: update DESIGN.md (ADR-0021).`,
      );
    } else if (!used(key)) {
      problems.push(`DESIGN.md lists colour ${key}, which no file under src/ uses: remove it (ADR-0021).`);
    }
  }
  for (const key of theme.keys()) {
    if (!listed.has(key) && used(key)) {
      problems.push(
        `--color-${key} is used under src/, but DESIGN.md's frontmatter has no colour ${key}: add it (ADR-0021).`,
      );
    }
  }
  return problems;
}

function filesUnder(dir, pattern = /\.tsx?$/) {
  return fs
    .readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && pattern.test(e.name))
    .map((e) => path.join(e.parentPath, e.name));
}

if (import.meta.main) {
  const root = path.resolve(import.meta.dirname, "../..");
  const problems = [];
  const dirs = fs
    .readdirSync(path.join(root, "docs/reference"), { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name);
  for (const dir of unnamedReferences(dirs, fs.readFileSync(path.join(root, "CLAUDE.md"), "utf8"))) {
    problems.push(`docs/reference/${dir}/ is not in CLAUDE.md: add a line for it to the docs map.`);
  }
  for (const dir of ["src/app/(dc)", "src/components/dc"]) {
    for (const file of filesUnder(path.join(root, dir))) {
      if (needlessClient(fs.readFileSync(file, "utf8"))) {
        problems.push(
          `${path.relative(root, file)} starts with "use client" and has no hook, event handler, browser object, context, next/dynamic or Motion import: remove the directive (CODING_STANDARDS §4).`,
        );
      }
    }
  }
  const globals = path.join(root, "src/app/globals.css");
  const sources = filesUnder(path.join(root, "src"), /\.(tsx?|css)$/)
    .filter((file) => file !== globals)
    .map((file) => fs.readFileSync(file, "utf8"));
  for (const problem of designColorDrift(
    fs.readFileSync(path.join(root, "DESIGN.md"), "utf8"),
    fs.readFileSync(globals, "utf8"),
    sources,
  )) {
    problems.push(problem);
  }
  if (problems.length > 0) {
    console.error(problems.map((p) => `check-steering: ${p}`).join("\n"));
    process.exit(1);
  }
}
