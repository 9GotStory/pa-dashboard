import assert from "node:assert/strict";
import test from "node:test";
import { fullPlan, narrowPlan, partialLine } from "../dc-check-pages.mjs";

// dc-check-pages.mjs (#413): which pages dc:check opens and which rules it
// runs on each, with or without paths. A small build, written by hand: two
// reports of table pages (anc's and aged9's), a second AGED9 report, and
// the pages every build has.
const BUILT = ["/", "/reports", "/reports/pm25", "/reports/population", "/reports/a1", "/reports/g1", "/reports/g2"];
const FULL = fullPlan({
  builtPaths: BUILT,
  reportPages: new Map([
    ["/reports/a1", "anc"],
    ["/reports/g1", "aged9"],
    ["/reports/g2", "aged9"],
  ]),
  wideReports: ["/reports/a1", "/reports/g1"],
  aged9Reports: ["/reports/g1", "/reports/g2"],
});

test("fullPlan opens every built page and รายงานประชากร at a ตำบล and a หมู่บ้าน, and runs every rule", () => {
  assert.deepEqual(FULL.pages, [...BUILT, "/reports/population?area=540603", "/reports/population?area=54060317"]);
  assert.deepEqual(
    FULL.wide.map((w) => w.url),
    [
      "/",
      "/reports",
      "/reports/population",
      "/reports/population?area=540603",
      "/reports/population?area=54060317",
      "/reports/pm25",
      "/reports/a1",
      "/reports/g1",
      "/reports/a1?by=area",
      "/reports/g1?by=area",
      "/reports/g1?domain=1",
      "/reports/g1?domain=1&by=area",
      "/reports/g2?domain=1",
      "/reports/g2?domain=1&by=area",
    ],
  );
  assert.deepEqual([...FULL.chunks.keys()], ["/reports/a1", "/reports/g1", "/reports/g2"]);
  assert.deepEqual(FULL.contrastOnly, ["/pa"]);
  assert.equal(FULL.links, true);
  assert.equal(FULL.home, true);
});

test("narrowPlan to / keeps the home page with its review widths, the population rules and the ค่าล่าสุด rule", () => {
  const plan = narrowPlan(FULL, ["/"]);
  assert.deepEqual(plan.pages, ["/"]);
  assert.deepEqual(
    plan.wide.map((w) => w.url),
    ["/"],
  );
  assert.deepEqual([...plan.chunks.keys()], []);
  assert.deepEqual(plan.contrastOnly, []);
  assert.equal(plan.links, false);
  assert.equal(plan.home, true);
});

test("narrowPlan to /reports keeps the rule that it links every report", () => {
  const plan = narrowPlan(FULL, ["/reports"]);
  assert.deepEqual(plan.pages, ["/reports"]);
  assert.deepEqual(
    plan.wide.map((w) => w.url),
    ["/reports"],
  );
  assert.equal(plan.links, true);
  assert.equal(plan.home, false);
});

test("narrowPlan to /pa keeps the colour pair rule alone", () => {
  const plan = narrowPlan(FULL, ["/pa"]);
  assert.deepEqual(plan.pages, []);
  assert.deepEqual(plan.wide, []);
  assert.deepEqual([...plan.chunks.keys()], []);
  assert.deepEqual(plan.contrastOnly, ["/pa"]);
  assert.equal(plan.links, false);
  assert.equal(plan.home, false);
});

test("narrowPlan to a report of a table page keeps its chunk rule and its views at the review widths", () => {
  const plan = narrowPlan(FULL, ["/reports/g1"]);
  assert.deepEqual(plan.pages, ["/reports/g1"]);
  assert.deepEqual(
    plan.wide.map((w) => w.url),
    ["/reports/g1", "/reports/g1?by=area", "/reports/g1?domain=1", "/reports/g1?domain=1&by=area"],
  );
  assert.deepEqual([...plan.chunks], [["/reports/g1", "aged9"]]);
  // A second report of the same table: its ด้าน 1 views only, as in the full run
  assert.deepEqual(
    narrowPlan(FULL, ["/reports/g2"]).wide.map((w) => w.url),
    ["/reports/g2?domain=1", "/reports/g2?domain=1&by=area"],
  );
});

test("narrowPlan keeps รายงานประชากร at a ตำบล apart from the page with no area, in the full run's order", () => {
  const plan = narrowPlan(FULL, ["/reports/population?area=540603", "/reports/pm25", "/reports/pm25"]);
  assert.deepEqual(plan.pages, ["/reports/pm25", "/reports/population?area=540603"]);
  assert.deepEqual(
    plan.wide.map((w) => w.url),
    ["/reports/population?area=540603", "/reports/pm25"],
  );
});

test("narrowPlan to / or /reports/pm25 keeps the group rule, with the page rules at 360 px; to /pa it does not", () => {
  // The group rule (#467) runs last among the page rules of each page at 360 px; /pa is opened for colour pairs alone
  assert.deepEqual(narrowPlan(FULL, ["/"]).pages, ["/"]);
  assert.deepEqual(narrowPlan(FULL, ["/reports/pm25"]).pages, ["/reports/pm25"]);
  assert.deepEqual(narrowPlan(FULL, ["/pa"]).pages, []);
  assert.ok(!FULL.pages.includes("/pa"));
});

test("narrowPlan to a page the full run does not open throws, naming it and every page the full run opens", () => {
  assert.throws(
    () => narrowPlan(FULL, ["/", "/sync", "/reports/g1?by=area"]),
    (err) => {
      assert.equal(
        err.message,
        [
          "the full run does not open /sync, /reports/g1?by=area; it opens:",
          "  /",
          "  /reports",
          "  /reports/pm25",
          "  /reports/population",
          "  /reports/a1",
          "  /reports/g1",
          "  /reports/g2",
          "  /reports/population?area=540603",
          "  /reports/population?area=54060317",
          "  /pa",
        ].join("\n"),
      );
      return true;
    },
  );
});

test("partialLine counts the pages checked of those the full run opens, /pa among them, and says it is not the PR's evidence", () => {
  assert.equal(
    partialLine(narrowPlan(FULL, ["/reports/pm25", "/pa"]), FULL),
    "partial run: 2 of 10 page(s) checked; not the evidence of a PR, which is a full run (npm run dc:check with no path) on the commit the PR carries",
  );
  assert.equal(partialLine(FULL, FULL), null);
});
