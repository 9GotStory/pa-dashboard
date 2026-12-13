import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { grepLines, headings, section } from "../doc-section.mjs";

// A doc in the shape of SPEC and FEATURES: numbered headings of four levels,
// a Track with its tickets, and a "#" line inside a code fence.
const DOC = [
  "# SPEC",
  "## 9. หน้าเว็บ",
  "บทนำของ 9",
  "### 9.4 หน้ารายงาน",
  "ย่อหน้าของ 9.4",
  "#### 9.4.1 ตาราง",
  "เนื้อหา 9.4.1",
  "```",
  "# ไม่ใช่หัวข้อ",
  "```",
  "#### 9.4.2 รายงาน PM2.5",
  "เนื้อหา 9.4.2",
  "### 9.5 โครงไฟล์",
  "เนื้อหา 9.5",
  "## 12. งานดูแลระบบ",
  "เนื้อหา 12",
  "## Track P: PM2.5 จาก GISTDA",
  "ลำดับของ Track P",
  "### F10 ใบที่สิบ",
  "เนื้อหา F10",
  "### F103 รายงาน PM2.5 รายวัน",
  "เนื้อหา F103",
].join("\n");

test("a section runs from its heading to the next heading of the same or a higher level", () => {
  assert.deepEqual(section(DOC, "9.4.2"), { line: 11, text: "#### 9.4.2 รายงาน PM2.5\nเนื้อหา 9.4.2" });
  assert.equal(section(DOC, "9.5").text, "### 9.5 โครงไฟล์\nเนื้อหา 9.5");
  assert.equal(section(DOC, "F103").text, "### F103 รายงาน PM2.5 รายวัน\nเนื้อหา F103");
});

test("a section keeps its sub-sections, and a # line inside a code fence is not a heading", () => {
  const text = section(DOC, "9.4").text;
  assert.ok(text.startsWith("### 9.4 หน้ารายงาน\nย่อหน้าของ 9.4\n#### 9.4.1 ตาราง"));
  assert.ok(text.includes("# ไม่ใช่หัวข้อ"));
  assert.ok(text.endsWith("เนื้อหา 9.4.2"));
  assert.equal(headings(DOC).length, 10);
});

test("an id is the whole start of a heading: 9.4 is not 9.4.2, F10 is not F103, 12 is 12.", () => {
  assert.equal(section(DOC, "9.4").line, 4);
  assert.equal(section(DOC, "F10").text, "### F10 ใบที่สิบ\nเนื้อหา F10");
  assert.equal(section(DOC, "12").text, "## 12. งานดูแลระบบ\nเนื้อหา 12");
  assert.equal(section(DOC, "9.4.3"), null);
});

test("intro stops at the first sub-heading: a Track's preamble without its tickets", () => {
  assert.equal(section(DOC, "Track P", { intro: true }).text, "## Track P: PM2.5 จาก GISTDA\nลำดับของ Track P");
  assert.ok(section(DOC, "Track P").text.endsWith("เนื้อหา F103"));
});

test("grep finds a word's lines across the doc, under the heading each is in, and not inside a code fence", () => {
  const found = grepLines(DOC, "PM2.5");
  assert.deepEqual(
    found.map(({ line, heading }) => [line, heading]),
    [
      [11, "9.4.2 รายงาน PM2.5"],
      [17, "Track P: PM2.5 จาก GISTDA"],
      [21, "F103 รายงาน PM2.5 รายวัน"],
    ],
  );
  assert.deepEqual(grepLines(DOC, "ไม่ใช่หัวข้อ"), []);
});

test("grep cuts a long line to a window around its first match, saying how many matches it has", () => {
  // A row of CODING_STANDARDS §5 runs to 7 KB on one line
  const row = `| \`a.ts\` | ${"ก".repeat(400)} pm25-live ${"ข".repeat(600)} pm25-live |`;
  const [hit] = grepLines(["## 5. เทสต์", row].join("\n"), "pm25-live", { before: 20, after: 40 });
  assert.equal(hit.line, 2);
  assert.equal(hit.text, `…${"ก".repeat(19)} pm25-live ${"ข".repeat(30)}… (2 matches)`);
});

test("line: is grep without the window: each line whole, for a bullet longer than the window", () => {
  const row = `- ${"ก".repeat(400)} F124 ${"ข".repeat(1600)}`;
  const [hit] = grepLines(["## 9.2 หน้าแรก", row].join("\n"), "F124", { before: Infinity, after: Infinity });
  assert.equal(hit.text, row);
});

test("npm run doc with line: prints each line whole under its heading, with no line number", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "doc-section-"));
  const doc = path.join(dir, "doc.md");
  const row = `- ${"ก".repeat(400)} F124 ${"ข".repeat(1600)}`;
  fs.writeFileSync(doc, ["## 9.2 หน้าแรก", row].join("\n"));
  const out = execFileSync("node", [path.resolve(import.meta.dirname, "../doc-section.mjs"), doc, "line:F124"], {
    encoding: "utf8",
  });
  fs.rmSync(dir, { recursive: true });
  assert.equal(
    out,
    `── doc.md line "F124": 1 line\n[9.2 หน้าแรก] ${row}\n\n`.replace(
      "doc.md",
      path.relative(path.resolve(import.meta.dirname, "../../.."), doc),
    ),
  );
});
