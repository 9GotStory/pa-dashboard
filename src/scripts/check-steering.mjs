// Two checks a reviewer made by hand in Track P (retro), now in npm run lint:
//
// 1. Every folder of docs/reference/ is named in CLAUDE.md, whose docs map is
//    how a session finds a design baseline. F100 added pm25-v0-2/ and the map
//    never got it.
// 2. A Data Center file that starts with "use client" shows a reason to be a
//    client component (CODING_STANDARDS §4): a hook, an event handler, a
//    browser object, a context, next/dynamic or Motion. F104 and F106 each
//    shipped one to review without any.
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

function filesUnder(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && /\.tsx?$/.test(e.name))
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
  if (problems.length > 0) {
    console.error(problems.map((p) => `check-steering: ${p}`).join("\n"));
    process.exit(1);
  }
}
