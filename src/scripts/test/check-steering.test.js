import assert from "node:assert/strict";
import test from "node:test";
import { needlessClient, unnamedReferences } from "../check-steering.mjs";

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
