import assert from "node:assert/strict";
import test from "node:test";
import { AIR4THAI_ADVICE_20261209 } from "./fixtures/air4thai-advice-20261209";
import { pm25Advice } from "./pm25-advice";
import { PM25_LEVELS, pm25Level } from "./pm25-level";
import type { Pm25AdviceGroup } from "./types";

// FEATURES F113: the คำแนะนำสุขภาพ of the home page's คุณภาพอากาศ section
// (SPEC §9.2, ADR-0020), กรมควบคุมมลพิษ's words, by the ระดับคุณภาพอากาศ of
// the ค่าเฉลี่ย 24 ชั่วโมง after rounding (SCHEMA §12.3), as Pm25Live's
// level gives it (pm25Level). Expected words are
// read from Air4Thai's own cells (fixtures/air4thai-advice-20261209.ts) as a
// browser shows them: tags dropped, runs of white space as one space.

/** Text as a browser shows it: tags dropped, white space collapsed */
const shown = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();

/**
 * A cell of Air4Thai's as its groups: the bold name of each group, its " :"
 * cut, then its lines, one per <br>, their "- " cut; a cell with no bold
 * name is one group with no name
 */
function groupsOf(cell: string): Pm25AdviceGroup[] {
  const [before, ...named] = cell.replace(/^<span>|<\/span>$/g, "").split("<strong>");
  const linesOf = (html: string) =>
    html
      .split("<br>")
      .map((line) => shown(line).replace(/^- /, ""))
      .filter(Boolean);
  const groups: Pm25AdviceGroup[] = before ? [{ who: null, lines: linesOf(before) }] : [];
  for (const part of named) {
    const [who, body] = part.split("</strong>");
    groups.push({ who: shown(who).replace(/ :$/, ""), lines: linesOf(body) });
  }
  return groups;
}

// A ค่าเฉลี่ย 24 ชั่วโมง inside each level, ดีมาก to มีผลต่อสุขภาพ
const VALUE_IN_EACH_LEVEL = [10, 20, 30, 50, 100];

test("Air4Thai's cells are the five levels in order, ดีมาก to มีผลต่อสุขภาพ (กรมควบคุมมลพิษ writes มีผลกระทบ)", () => {
  assert.deepEqual(
    AIR4THAI_ADVICE_20261209.map((cell) => cell.name.replace("ผลกระทบ", "ผล")),
    PM25_LEVELS.map((l) => l.name),
  );
});

test("each level's คำแนะนำสุขภาพ is Air4Thai's word for word, both groups", () => {
  VALUE_IN_EACH_LEVEL.forEach((value, i) => {
    assert.deepEqual(pm25Advice(pm25Level(value)), groupsOf(AIR4THAI_ADVICE_20261209[i].html), PM25_LEVELS[i].name);
  });
});

test("ประชาชนทั่วไป first, then ประชาชนกลุ่มเสี่ยง; ดีมาก and มีผลต่อสุขภาพ, one text for both, once", () => {
  assert.deepEqual(
    VALUE_IN_EACH_LEVEL.map((value) => pm25Advice(pm25Level(value)).map((g) => g.who)),
    [
      [null],
      ["ประชาชนทั่วไป", "ประชาชนกลุ่มเสี่ยง"],
      ["ประชาชนทั่วไป", "ประชาชนกลุ่มเสี่ยง"],
      ["ประชาชนทั่วไป", "ประชาชนกลุ่มเสี่ยง"],
      ["ประชาชนทุกคน"],
    ],
  );
});

test("at the edges of the levels, after rounding (SCHEMA §12.3), the advice of the right level", () => {
  const cases: [number, number][] = [
    [0, 1],
    [15.0, 1],
    [15.1, 2],
    [25.0, 2],
    [25.1, 3],
    [37.5, 3],
    // Stored 37.5499…, rounds to 37.5
    [37.55, 3],
    [37.6, 4],
    [75.0, 4],
    [75.1, 5],
  ];
  for (const [value, level] of cases)
    assert.deepEqual(pm25Advice(pm25Level(value)), groupsOf(AIR4THAI_ADVICE_20261209[level - 1].html), `${value}`);
});
