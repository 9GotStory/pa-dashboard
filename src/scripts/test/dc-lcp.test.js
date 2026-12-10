import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import {
  LIVE_PAGES,
  exitCode,
  medianRun,
  overLiveBudget,
  overloaded,
  readLcp,
  roundOrder,
  targetsFrom,
  tooSlow,
  verdict,
} from "../dc-lcp.mjs";

// dc-lcp.mjs (#277): the pure parts that read Lighthouse's JSON and judge
// the SPEC §9.6 rule; those that decide on reusing main's build (#294) are
// in dc-main-build.test.js since #309. The fixture is cut from a Lighthouse 13.5.0 run against
// /reports/c88658f4d09acb8c76e6c06ffb58ebaf on 13 Nov 2569 (.wizard/f64/lcp/run1.json).
const RUN1 = JSON.parse(fs.readFileSync(new URL("./fixtures/lighthouse-lcp-20261113.json", import.meta.url), "utf8"));

test("readLcp gives the LCP in ms and the LCP element from lcp-breakdown-insight", () => {
  assert.deepEqual(readLcp(RUN1), {
    ms: 2057.489,
    element:
      '<h1 class="font-prompt text-[22px] font-semibold leading-snug text-dc-brand-deep sm:t…"> ความครอบคลุมของเด็กอายุครบ 1 ปีที่ได้รับวัคซีน BCG ,HBV1,DTP1,DTP3,HBV3,Hib3,โปลิโอ3, MMR1…',
  });
});

test("medianRun picks the middle of 3 runs by LCP, keeping that run's element", () => {
  // run2 and run3 of the same measurement as RUN1 (.wizard/f64/lcp/), element as in RUN1
  const element = readLcp(RUN1).element;
  const run2 = { ms: 2035.568, element };
  const run3 = { ms: 2051.382, element };
  assert.equal(medianRun([readLcp(RUN1), run2, run3]), run3);
  assert.equal(medianRun([run3, run2, readLcp(RUN1)]), run3);
});

// SPEC §9.6: a branch passes when its median is at most 10% slower than main's.
test("tooSlow passes a branch exactly 10% slower than main", () => {
  assert.equal(tooSlow(2200, 2000), false);
});

test("tooSlow fails a branch a little over 10% slower than main", () => {
  assert.equal(tooSlow(2200.001, 2000), true);
  assert.equal(tooSlow(2256.53, 2051.382), true);
});

test("tooSlow passes a branch faster than main or as fast", () => {
  assert.equal(tooSlow(2035.568, 2051.382), false);
  assert.equal(tooSlow(2051.382, 2051.382), false);
});

// #295, SPEC §9.6: a page on the live site passes when its median is under
// 2.5 s.
test("overLiveBudget passes a page just under 2500 ms and fails one at 2500 ms", () => {
  assert.equal(overLiveBudget(2499), false);
  assert.equal(overLiveBudget(2500), true);
});

// #295: each round of --live measures every page, the order swapped round
// by round.
test("roundOrder swaps the order of the pages each round", () => {
  const pages = ["/", "/reports/population"];
  assert.deepEqual(roundOrder(pages, 1), ["/", "/reports/population"]);
  assert.deepEqual(roundOrder(pages, 2), ["/reports/population", "/"]);
  assert.deepEqual(roundOrder(pages, 3), ["/", "/reports/population"]);
});

// F84, SPEC §9.6: --live with no page measures / and /pa, swapped round by
// round, under the same 2.5 s budget; /pa's 24.0 s before F83 (SPEC §4) fails.
test("--live by default measures / and /pa each round under the same budget", () => {
  assert.deepEqual(roundOrder(LIVE_PAGES, 1), ["/", "/pa"]);
  assert.deepEqual(roundOrder(LIVE_PAGES, 2), ["/pa", "/"]);
  assert.deepEqual(roundOrder(LIVE_PAGES, 3), ["/", "/pa"]);
  assert.equal(overLiveBudget(24000), true);
});

// #418, SPEC §9.6: a page measured on both sides, or a pair branch=main for a
// new page that main lacks, measured against another page of main.
test("targetsFrom reads a page as itself on both sides", () => {
  assert.deepEqual(targetsFrom(["/"]), [{ branch: "/", main: "/", pair: false }]);
});

test("targetsFrom reads /a=/b as /a on the branch against /b on main", () => {
  assert.deepEqual(targetsFrom(["/reports/pm25=/reports/population"]), [
    { branch: "/reports/pm25", main: "/reports/population", pair: true },
  ]);
});

test("targetsFrom keeps the order of pages and pairs given together", () => {
  assert.deepEqual(targetsFrom(["/reports/pm25=/reports/population", "/"]), [
    { branch: "/reports/pm25", main: "/reports/population", pair: true },
    { branch: "/", main: "/", pair: false },
  ]);
});

test("targetsFrom keeps the = of a query, splitting a pair at the = before its /", () => {
  assert.deepEqual(targetsFrom(["/reports/population?area=1"]), [
    { branch: "/reports/population?area=1", main: "/reports/population?area=1", pair: false },
  ]);
  assert.deepEqual(targetsFrom(["/reports/pm25?by=area=/reports/population?by=area"]), [
    { branch: "/reports/pm25?by=area", main: "/reports/population?by=area", pair: true },
  ]);
});

test("targetsFrom refuses a page or either side of = not starting with /", () => {
  for (const arg of ["reports", "/reports/pm25=reports/population", "reports/pm25=/reports", "/a=", "=/b", "/a=/b=/c"])
    assert.throws(
      () => targetsFrom([arg]),
      (error) => error.message.startsWith(`${arg}: `),
    );
});

// #418, SPEC §9.6: a pair is recorded, never judged; a page keeps the 10% rule.
test("verdict records a pair over 10% slower than main's page, and fails a page", () => {
  const [pair, page] = targetsFrom(["/reports/pm25=/reports/population", "/"]);
  assert.equal(verdict(pair, 2256.53, 2051.382), "recorded");
  assert.equal(verdict(page, 2256.53, 2051.382), "FAIL");
  assert.equal(verdict(page, 2200, 2000), "pass");
});

test("exitCode is 0 for a pair over 10% slower than main's page, and 1 for a page", () => {
  const [pair, page] = targetsFrom(["/reports/pm25=/reports/population", "/"]);
  assert.equal(exitCode([verdict(pair, 2256.53, 2051.382), verdict(page, 2000, 2000)]), 0);
  assert.equal(exitCode([verdict(pair, 2256.53, 2051.382), verdict(page, 2256.53, 2051.382)]), 1);
});

test("overloaded is true when the 1-minute load before or after is over the core count", () => {
  // F118's three --live runs on 8 cores: 7.27 then 9.33, 8.44 then 8.73, 3.53 then 6.20
  assert.equal(overloaded([7.27, 9.33], 8), true);
  assert.equal(overloaded([8.44, 8.73], 8), true);
  assert.equal(overloaded([3.53, 6.2], 8), false);
  assert.equal(overloaded([8, 8], 8), false);
});

test("exitCode turns a FAIL on an overloaded machine into 3, INCONCLUSIVE, and leaves a pass at 0", () => {
  assert.equal(exitCode(["pass", "FAIL"], true), 3);
  assert.equal(exitCode(["pass", "pass"], true), 0);
  assert.equal(exitCode(["pass", "FAIL"], false), 1);
});
