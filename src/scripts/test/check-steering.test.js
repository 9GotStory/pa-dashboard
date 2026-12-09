import assert from "node:assert/strict";
import test from "node:test";
import { designColorDrift, needlessClient, unnamedReferences } from "../check-steering.mjs";

test("a folder of docs/reference/ that CLAUDE.md does not name is reported", () => {
  const claudeMd = "- docs/reference/v7-6/: V7.6 baseline\n- docs/reference/reports-v1-4/: V1.4 baseline\n";
  assert.deepEqual(unnamedReferences(["v7-6", "reports-v1-4", "pm25-v0-2"], claudeMd), ["pm25-v0-2"]);
});

// Pm25HourChart.tsx as F106 first sent it to review: props in, markup out.
test('"use client" on a component with no state, effect, handler or browser API is needless', () => {
  const source = `"use client";\n\nimport { pm25HourLabel } from "@/lib/dc/pm25-live";\n\nexport default function Pm25HourChart({ live }) {\n  return <div>{live.hours.map(pm25HourLabel)}</div>;\n}\n`;
  assert.equal(needlessClient(source), true);
});

test("a hook, a handler, a browser object, next/dynamic or Motion is a reason; no directive is never reported", () => {
  const client = (body) => `"use client";\n${body}\n`;
  assert.equal(needlessClient(client("const [open, setOpen] = useState(false);")), false);
  assert.equal(needlessClient(client("return <button onClick={toggle}>เปิด</button>;")), false);
  assert.equal(needlessClient(client("const wide = window.innerWidth > 640;")), false);
  assert.equal(needlessClient(client('import dynamic from "next/dynamic";')), false);
  assert.equal(needlessClient(client('import * as m from "motion/react-m";')), false);
  assert.equal(needlessClient("export default function Plain() {\n  return <p>ข้อความ</p>;\n}\n"), false);
});

// DESIGN.md is a record of the code (ADR-0021); F109 compared its colours with @theme by hand.
const theme = `@theme {\n  --color-dc-canvas: #f8f9f6;\n  --color-dc-gold: #c89240;\n  --color-brand-900: #0b2a21;\n}\n@theme inline {\n  --color-background: var(--background);\n}\n`;
const design = (colors) =>
  `---\nname: Test\ncolors:\n${colors}typography:\n  body:\n    fontSize: 16px\n---\n\n# Design\n`;

test("DESIGN.md colours that match @theme and are all used, with every used token listed, pass", () => {
  const md = design('  dc-canvas: "#f8f9f6"\n  dc-gold: "#C89240"\n');
  const sources = ['<div className="hover:bg-dc-canvas/40" />', "fill: var(--color-dc-gold);"];
  assert.deepEqual(designColorDrift(md, theme, sources), []);
});

test("a colour whose value differs from @theme, or that @theme lacks, is reported", () => {
  const md = design('  dc-canvas: "#ffffff"\n  dc-gold: "#c89240"\n  dc-ghost: "#000000"\n');
  const sources = ['<p className="bg-dc-canvas text-dc-gold text-dc-ghost" />'];
  const problems = designColorDrift(md, theme, sources);
  assert.equal(problems.length, 2);
  assert.match(problems[0], /dc-canvas is #ffffff.*#f8f9f6/);
  assert.match(problems[1], /dc-ghost.*no --color-dc-ghost/);
});

test("a token the code uses but DESIGN.md leaves out, and a listed colour no code uses, are reported", () => {
  const md = design('  dc-canvas: "#f8f9f6"\n');
  const problems = designColorDrift(md, theme, ['<p className="text-dc-gold" />']);
  assert.equal(problems.length, 2);
  assert.match(problems[0], /dc-canvas.*no file under src\/ uses/);
  assert.match(problems[1], /--color-dc-gold is used.*has no colour dc-gold/);
});
