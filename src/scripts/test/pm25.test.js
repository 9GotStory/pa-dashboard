import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { loadGas } from "./gas-harness.js";
import { TAMBON_MASTER } from "./fixtures/master-sheets-20261030.js";

// FEATURES F101 / SCHEMA §2.9, §3.6, §3.11, §12.2.

const HOOK = "https://api.cloudflare.com/client/v4/pages/webhooks/deploy_hooks/5b1f0c2e-9a7d-4e1b";
const HEADER = ["date", "area_code", "pm25", "fetched_at"];

const SETTINGS = [
  ["current_quarter", "current_year", "province_code", "district_code", "deploy_hook_url"],
  [1, 2570, 54, 5406, HOOK],
];

function load({ fetch = () => ({ code: 404, body: "" }), sheets = {} } = {}) {
  return loadGas({ sheets: { settings: SETTINGS, tambon_master: TAMBON_MASTER, ...sheets }, fetch });
}

function setupPm25(h) {
  const pin = vm.runInContext("CONFIG.DIAG_PIN", h.gas);
  return JSON.parse(h.gas.doGet({ parameter: { action: "diag", pin, setup: "pm25" } }).getContent()).setupPm25;
}

test("setup=pm25 twice: the first creates pm25_daily with its header and an hourly syncPm25 trigger, the second creates neither", () => {
  const h = load();
  h.gas.createDailyTrigger();
  h.properties.set("pm25_filled_through", "2026-10");

  const first = setupPm25(h);

  assert.deepEqual(first, { sheet_created: true, trigger_created: true });
  assert.deepEqual(h.sheet("pm25_daily"), [HEADER]);
  assert.deepEqual(h.triggers, [
    { handler: "syncAllData", everyDays: 1, atHour: 14 },
    { handler: "syncPm25", everyHours: 1 },
  ]);
  // A new sheet is filled from January 2567 again (SCHEMA §12.2 step 3).
  assert.equal(h.properties.has("pm25_filled_through"), false);

  // Between the two runs the hourly sync writes a row and fills a month.
  h.gas.SpreadsheetApp.getActiveSpreadsheet()
    .getSheetByName("pm25_daily")
    .getRange(2, 1, 1, 4)
    .setValues([["2026-12-01", "5406", 31.053091874282032, "2026-12-02T03:00:00.000Z"]]);
  h.properties.set("pm25_filled_through", "2024-12");
  const sheetBefore = h.sheet("pm25_daily");

  const second = setupPm25(h);

  assert.deepEqual(second, { sheet_created: false, trigger_created: false });
  assert.deepEqual(h.sheet("pm25_daily"), sheetBefore);
  assert.equal(h.triggers.length, 2);
  assert.equal(h.properties.get("pm25_filled_through"), "2024-12");
});

function getPm25(h) {
  return JSON.parse(h.gas.doGet({ parameter: { action: "pm25" } }).getContent());
}

// readSettings (PA code, not changed) takes the lock itself on a cache miss
// (SCHEMA §3): warm it first so the counters see only the code under test.
function warmSettingsAndResetLock(h) {
  h.gas.readSettings();
  h.lock.tryLock = 0;
  h.lock.releaseLock = 0;
}

test("?action=pm25 before setup=pm25 and on a sheet with only its header → rows [] and fetched_at null, the lock taken once and released", () => {
  const h = load();
  warmSettingsAndResetLock(h);

  const noSheet = getPm25(h);
  setupPm25(h);
  const headerOnly = getPm25(h);

  assert.deepEqual(noSheet, { rows: [], fetched_at: null });
  assert.deepEqual(headerOnly, { rows: [], fetched_at: null });
  // setup=pm25 (diag) takes no lock.
  assert.deepEqual({ ...h.lock }, { tryLock: 2, releaseLock: 2, nested: 0 });
});

test("?action=pm25 answers every row in sheet order with date and area_code as strings and the latest fetched_at, under one lock", () => {
  const h = load({
    sheets: {
      pm25_daily: [
        HEADER,
        ["2026-12-01", "5406", 31.053091874282032, "2026-12-02T03:00:00.000Z"],
        ["2026-12-01", "540601", 30.3, "2026-12-02T04:00:00.000Z"],
        // The admin typed over these: the sheet made a date and a number.
        [new Date("2026-11-30T00:00:00+07:00"), 540602, 29.9, "2026-12-01T05:00:00.000Z"],
        // A blank and a text pm25 cell are left out of the row (SCHEMA §3.11).
        ["2026-11-30", "540603", "", "2026-12-01T05:00:00.000Z"],
        ["2026-11-30", "540604", "n/a", "2026-12-01T05:00:00.000Z"],
      ],
    },
  });
  warmSettingsAndResetLock(h);

  const res = getPm25(h);

  assert.deepEqual(res, {
    rows: [
      { date: "2026-12-01", area_code: "5406", pm25: 31.053091874282032 },
      { date: "2026-12-01", area_code: "540601", pm25: 30.3 },
      { date: "2026-11-30", area_code: "540602", pm25: 29.9 },
      { date: "2026-11-30", area_code: "540603" },
      { date: "2026-11-30", area_code: "540604" },
    ],
    fetched_at: "2026-12-02T04:00:00.000Z",
  });
  assert.deepEqual({ ...h.lock }, { tryLock: 1, releaseLock: 1, nested: 0 });
});

test("?action=pm25 while another execution holds the lock → error Busy", () => {
  const h = load();
  warmSettingsAndResetLock(h);
  h.otherHolder.held = true;

  assert.deepEqual(getPm25(h), { status: "error", message: "Busy" });
});

// Real GISTDA CSVs (SCHEMA §12.1), downloaded 3 Dec 2569 and kept whole, with
// their BOM: kind (Amphoe or Tambon) and dt1 in the file name. dt1 =
// 2026-11-30 gives 30 Oct–30 Nov, dt1 = 2026-12-02 gives 2 Nov–2 Dec.
const REAL = Object.fromEntries(
  ["Amphoe-2026-11-30", "Tambon-2026-11-30", "Amphoe-2026-12-02", "Tambon-2026-12-02"].map((name) => [
    name,
    fs.readFileSync(new URL(`./fixtures/gistda-pm25/${name}.csv`, import.meta.url), "utf8"),
  ]),
);

const GISTDA_CSV =
  /^https:\/\/pm25\.gistda\.or\.th\/rest\/getPM25by1m(Amphoe|Tambon)AsCSV\?dt1=(\d{4}-\d{2}-\d{2})&id=5406$/;

// UrlFetchApp for syncPm25: the Deploy Hook answers 200, a GISTDA CSV request
// answer(kind, dt1) as { code, body }, anything else 404.
function gistda(answer) {
  return (url) => {
    if (url === HOOK) return { code: 200, body: { success: true } };
    const m = GISTDA_CSV.exec(url);
    return m ? answer(m[1], m[2]) : { code: 404, body: "" };
  };
}

// The real CSV of (kind, dt1), 404 for a dt1 without one.
function realCsv(kind, dt1) {
  const body = REAL[`${kind}-${dt1}`];
  return body === undefined ? { code: 404, body: "" } : { code: 200, body };
}

// The GISTDA requests made so far, as "kind dt1".
function gistdaRequests(h) {
  return h.fetches
    .map((f) => GISTDA_CSV.exec(f.url))
    .filter(Boolean)
    .map((m) => `${m[1]} ${m[2]}`);
}

// pm25_daily's rows as objects keyed by its header.
function pm25Rows(h) {
  const [header, ...rows] = h.sheet("pm25_daily");
  return rows.map((row) => Object.fromEntries(header.map((name, i) => [name, row[i]])));
}

function valueOf(rows, date, areaCode) {
  return rows.find((r) => r.date === date && r.area_code === areaCode)?.pm25;
}

const AREAS = ["5406", "540601", "540602", "540603", "540604", "540605", "540606", "540607", "540608"];

// Every date from first to last (YYYY-MM-DD), both included.
function datesFrom(first, last) {
  const out = [];
  for (let t = Date.parse(first + "T00:00:00Z"); t <= Date.parse(last + "T00:00:00Z"); t += 86400000) {
    out.push(new Date(t).toISOString().slice(0, 10));
  }
  return out;
}

// A round of syncPm25 at a Bangkok time, as the hourly trigger runs it.
function runAt(h, bangkokTime) {
  h.clock.now = Date.parse(bangkokTime + "+07:00");
  h.gas.syncPm25();
}

test("syncPm25 on 2 Dec 2569: the refresh (dt1 = today) writes 2 Nov–1 Dec for the district and its 8 tambons, and drops today's provisional row", () => {
  const h = load({ fetch: gistda(realCsv), sheets: { pm25_daily: [HEADER] } });
  h.properties.set("pm25_filled_through", "2026-11");

  runAt(h, "2026-12-02T10:00:00");

  assert.deepEqual(gistdaRequests(h), ["Amphoe 2026-12-02", "Tambon 2026-12-02"]);
  const rows = pm25Rows(h);
  // Written in order of date, then area (the district first).
  assert.deepEqual(
    rows.map((r) => [r.date, r.area_code]),
    datesFrom("2026-11-02", "2026-12-01").flatMap((date) => AREAS.map((area) => [date, area])),
  );
  assert.equal(valueOf(rows, "2026-12-01", "5406"), 31.053091874282032);
  assert.equal(valueOf(rows, "2026-12-01", "540603"), 30.325334206851785); // ห้วยหม้าย
  assert.equal(valueOf(rows, "2026-11-02", "540604"), 15.40289390983106); // เตาปูน
  assert.ok(rows.every((r) => r.fetched_at === "2026-12-02T03:00:00.000Z"));
});

// The real CSV of (kind, dt1) without the lines of one date, as when GISTDA
// has no value that day (28–29 Jul 2567, SCHEMA §12.1).
function withoutDate(body, date) {
  return body
    .split("\n")
    .filter((line) => !line.endsWith("," + date))
    .join("\n");
}

test("the refresh replaces the rows of the dates it answers, keeps older rows and dates it does not answer, and inserts new rows in order of date then area", () => {
  const OLD = "2026-12-01T03:00:00.000Z";
  const h = load({
    fetch: gistda((kind, dt1) => {
      const res = realCsv(kind, dt1);
      return { ...res, body: withoutDate(res.body, "2026-11-20") };
    }),
    sheets: {
      pm25_daily: [
        HEADER,
        ["2026-10-15", "5406", 12.3, OLD],
        ["2026-11-10", "5406", 99.9, OLD],
        ["2026-11-10", "540601", 99.9, OLD],
        ["2026-11-20", "5406", 20.5, OLD],
      ],
    },
  });
  h.properties.set("pm25_filled_through", "2026-11");

  runAt(h, "2026-12-02T10:00:00");

  const rows = pm25Rows(h);
  const row = (date, areaCode) => rows.find((r) => r.date === date && r.area_code === areaCode);
  const NOW = "2026-12-02T03:00:00.000Z";
  assert.deepEqual(row("2026-10-15", "5406"), { date: "2026-10-15", area_code: "5406", pm25: 12.3, fetched_at: OLD });
  assert.deepEqual(row("2026-11-10", "5406"), {
    date: "2026-11-10",
    area_code: "5406",
    pm25: 12.794626718057655,
    fetched_at: NOW,
  });
  assert.deepEqual(row("2026-11-10", "540601"), {
    date: "2026-11-10",
    area_code: "540601",
    pm25: 12.68027811465056,
    fetched_at: NOW,
  });
  assert.deepEqual(row("2026-11-20", "5406"), { date: "2026-11-20", area_code: "5406", pm25: 20.5, fetched_at: OLD });
  // 2 Nov–1 Dec without 20 Nov, where only the old district row stays.
  assert.deepEqual(
    rows.map((r) => `${r.date} ${r.area_code}`),
    [
      "2026-10-15 5406",
      ...datesFrom("2026-11-02", "2026-12-01").flatMap((date) =>
        date === "2026-11-20" ? ["2026-11-20 5406"] : AREAS.map((area) => `${date} ${area}`),
      ),
    ],
  );
});

// system_logs rows after its header as [type, message].
function logged(h) {
  return (h.sheet("system_logs") ?? [[]]).slice(1).map((row) => [row[1], row[2]]);
}

// The refresh pair broken in each way SCHEMA §12.2 step 5 checks, while the
// month fill of November (dt1 = 2026-11-30) passes.
const REFRESH = "2026-12-02";
const replaceIn = (kind, from, to) => (k, dt1) => {
  const res = realCsv(k, dt1);
  return k === kind && dt1 === REFRESH ? { ...res, body: res.body.replaceAll(from, to) } : res;
};
const BROKEN_REFRESH = [
  ["the district CSV's header renamed", replaceIn("Amphoe", ", PM2.5,", ", PM25,"), "PM2.5 CSV header changed"],
  [
    "a tambon name not in tambon_master",
    replaceIn("Tambon", "เตาปูน", "เตาปูนใหม่"),
    "PM2.5 tambons do not match tambon_master",
  ],
  [
    "a date with 7 of the 8 tambons",
    (k, dt1) => {
      const res = realCsv(k, dt1);
      if (k !== "Tambon" || dt1 !== REFRESH) return res;
      return { ...res, body: res.body.replace(/แพร่,สอง,สะเอียบ,[0-9.]+,2026-11-15\n/, "") };
    },
    "PM2.5 tambons do not match tambon_master",
  ],
  [
    "a row outside อำเภอสอง",
    replaceIn("Amphoe", "แพร่,สอง,31.053091874282032", "แพร่,เมืองแพร่,31.053091874282032"),
    "PM2.5 CSV row malformed",
  ],
  ["a negative value", replaceIn("Amphoe", "31.053091874282032", "-31.053091874282032"), "PM2.5 CSV row malformed"],
  [
    "the district CSV answers HTTP 403",
    (k, dt1) => (k === "Amphoe" && dt1 === REFRESH ? { code: 403, body: "Forbidden" } : realCsv(k, dt1)),
    "PM2.5 download failed",
  ],
  [
    "the tambon CSV answers HTTP 500",
    (k, dt1) => (k === "Tambon" && dt1 === REFRESH ? { code: 500, body: "" } : realCsv(k, dt1)),
    "PM2.5 download failed",
  ],
  [
    "the tambon CSV request fails to connect",
    (k, dt1) => {
      if (k === "Tambon" && dt1 === REFRESH) throw new Error("Address unavailable");
      return realCsv(k, dt1);
    },
    "PM2.5 download failed",
  ],
];

for (const [name, answer, message] of BROKEN_REFRESH) {
  test(`${name} → no row of the refresh pair is written, the month fill still is, and one ERROR ${message}`, () => {
    const h = load({ fetch: gistda(answer), sheets: { pm25_daily: [HEADER] } });
    h.properties.set("pm25_filled_through", "2026-10");

    runAt(h, "2026-12-02T10:00:00");

    // Only the November CSVs (30 Oct–30 Nov): no 1 Dec from the refresh.
    const rows = pm25Rows(h);
    assert.deepEqual(
      rows.map((r) => [r.date, r.area_code]),
      datesFrom("2026-10-30", "2026-11-30").flatMap((date) => AREAS.map((area) => [date, area])),
    );
    assert.equal(h.properties.get("pm25_filled_through"), "2026-11");
    assert.deepEqual(
      logged(h).filter(([type]) => type === "ERROR"),
      [["ERROR", message]],
    );
  });
}

// A CSV in GISTDA's format (the real header lines, BOM included) with one
// made-up value a day from the 1st of dt1's month to dt1, for the district or
// each tambon of tambon_master: the month fill needs 35 months of answers.
const TAMBON_NAMES = TAMBON_MASTER.slice(1).map((row) => row[1]);
function madeUpCsv(kind, dt1) {
  const header = REAL[`${kind}-2026-12-02`].split("\n")[0];
  const dates = datesFrom(dt1.slice(0, 8) + "01", dt1);
  const lines =
    kind === "Amphoe"
      ? dates.map((date) => `แพร่,สอง,20.5,${date}`)
      : dates.flatMap((date) => TAMBON_NAMES.map((name) => `แพร่,สอง,${name},20.5,${date}`));
  return { code: 200, body: [header, ...lines, ""].join("\n") };
}

// The 12 month ends of a year, from the calendar.
function monthEnds(year, februaryDays) {
  const days = [31, februaryDays, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return days.map((d, i) => `${year}-${String(i + 1).padStart(2, "0")}-${d}`);
}

const pairs = (dt1s) => dt1s.flatMap((dt1) => [`Amphoe ${dt1}`, `Tambon ${dt1}`]);

// Each round at a time: the GISTDA requests it made and pm25_filled_through after it.
function rounds(h, times) {
  return times.map((time) => {
    const before = gistdaRequests(h).length;
    runAt(h, time);
    return { requests: gistdaRequests(h).slice(before), filledThrough: h.properties.get("pm25_filled_through") };
  });
}

test("a new sheet on 3 Dec 2569 is filled 12 months a round (24 + 2 requests) from January 2567 to November 2569 in 3 rounds, in order of date then area, then only refreshed", () => {
  const h = load({ fetch: gistda(madeUpCsv), sheets: { pm25_daily: [HEADER] } });

  const result = rounds(h, [
    "2026-12-03T01:00:00",
    "2026-12-03T02:00:00",
    "2026-12-03T03:00:00",
    "2026-12-03T04:00:00",
  ]);

  assert.deepEqual(result, [
    { requests: pairs([...monthEnds(2024, 29), "2026-12-03"]), filledThrough: "2024-12" },
    { requests: pairs([...monthEnds(2025, 28), "2026-12-03"]), filledThrough: "2025-12" },
    { requests: pairs([...monthEnds(2026, 28).slice(0, 11), "2026-12-03"]), filledThrough: "2026-11" },
    { requests: pairs(["2026-12-03"]), filledThrough: "2026-11" },
  ]);
  assert.equal(result[0].requests.length, 26);
  // The sheet stays in order of date then area although months came after the refresh.
  assert.deepEqual(
    pm25Rows(h).map((r) => `${r.date} ${r.area_code}`),
    datesFrom("2024-01-01", "2026-12-02").flatMap((date) => AREAS.map((area) => `${date} ${area}`)),
  );
});

test("a month whose pair fails stops the fill in that round without skipping to the next month, and is filled first in the next round", () => {
  let march = { code: 403, body: "Forbidden" };
  const h = load({
    fetch: gistda((kind, dt1) => (dt1 === "2026-03-31" && kind === "Amphoe" ? march : madeUpCsv(kind, dt1))),
    sheets: { pm25_daily: [HEADER] },
  });
  h.properties.set("pm25_filled_through", "2025-12");

  const first = rounds(h, ["2026-12-03T01:00:00"]);
  const marchAfterFirst = pm25Rows(h).filter((r) => r.date.startsWith("2026-03-")).length;
  march = madeUpCsv("Amphoe", "2026-03-31");
  const second = rounds(h, ["2026-12-03T02:00:00"]);

  assert.deepEqual(first, [
    {
      requests: [...pairs(["2026-01-31", "2026-02-28"]), "Amphoe 2026-03-31", ...pairs(["2026-12-03"])],
      filledThrough: "2026-02",
    },
  ]);
  assert.equal(marchAfterFirst, 0);
  assert.deepEqual(second, [
    { requests: pairs([...monthEnds(2026, 28).slice(2, 11), "2026-12-03"]), filledThrough: "2026-11" },
  ]);
  assert.equal(pm25Rows(h).filter((r) => r.date.startsWith("2026-03-")).length, 31 * 9);
});

test("November is filled whole although the refresh already wrote its tail: 1 Nov arrives with the month fill, and a failed fill keeps pm25_filled_through", () => {
  let tambonNovember = { code: 500, body: "" };
  const h = load({
    fetch: gistda((kind, dt1) => (kind === "Tambon" && dt1 === "2026-11-30" ? tambonNovember : realCsv(kind, dt1))),
    sheets: { pm25_daily: [HEADER] },
  });
  h.properties.set("pm25_filled_through", "2026-10");

  const first = rounds(h, ["2026-12-02T10:00:00"]);
  const datesAfterFirst = new Set(pm25Rows(h).map((r) => r.date));
  tambonNovember = realCsv("Tambon", "2026-11-30");
  const second = rounds(h, ["2026-12-02T11:00:00"]);

  const requests = pairs(["2026-11-30", "2026-12-02"]);
  assert.deepEqual(first, [{ requests, filledThrough: "2026-10" }]);
  assert.equal(datesAfterFirst.has("2026-11-02"), true);
  assert.equal(datesAfterFirst.has("2026-11-01"), false);
  assert.deepEqual(second, [{ requests, filledThrough: "2026-11" }]);
  const rows = pm25Rows(h);
  assert.equal(valueOf(rows, "2026-11-01", "5406"), 15.292428229590735);
  assert.equal(valueOf(rows, "2026-11-01", "540604"), 15.122200689061152); // เตาปูน
  assert.equal(rows.length, 33 * 9); // 30 Oct–1 Dec
});

const hookCalls = (h) => h.fetches.filter((f) => f.url === HOOK).length;

// GISTDA from 3 Dec: the refresh answers the files of 2 Dec, with 2 Dec, or
// (when answersYesterday() is false) without it, as before GISTDA has it.
function gistdaFromDec3(answersYesterday) {
  return gistda((kind, dt1) => {
    if (dt1 !== "2026-12-03") return realCsv(kind, dt1);
    const res = realCsv(kind, "2026-12-02");
    return answersYesterday() ? res : { ...res, body: withoutDate(res.body, "2026-12-02") };
  });
}

// GISTDA's first value of a day that has just ended is not yet its stable one
// (SCHEMA §12.1): the rebuild waits for the first round from 04:30.
test("yesterday's district value in the sheet asks for no rebuild at 00:59 or 01:59, though those rounds write it and log SUCCESS; 04:59 asks for one, later rounds that day none", () => {
  const h = load({ fetch: gistdaFromDec3(() => true), sheets: { pm25_daily: [HEADER] } });
  h.properties.set("pm25_filled_through", "2026-11");

  runAt(h, "2026-12-03T00:59:00");
  runAt(h, "2026-12-03T01:59:00");
  const beforeHalfPastFour = hookCalls(h);
  const yesterdayRow = valueOf(pm25Rows(h), "2026-12-02", "5406");
  runAt(h, "2026-12-03T04:59:00");
  runAt(h, "2026-12-03T05:59:00");
  runAt(h, "2026-12-03T23:59:00");

  assert.equal(beforeHalfPastFour, 0);
  assert.notEqual(yesterdayRow, undefined);
  assert.equal(hookCalls(h), 1);
  assert.deepEqual(logged(h), [
    ["SUCCESS", "PM2.5 synced up to 2026-12-02"],
    ["INFO", "Rebuild requested (PM2.5)"],
  ]);
});

test("yesterday's district value first written after 04:30 asks for one rebuild in that round; rounds with only older dates do not", () => {
  let withYesterday = false;
  const h = load({ fetch: gistdaFromDec3(() => withYesterday), sheets: { pm25_daily: [HEADER] } });
  h.properties.set("pm25_filled_through", "2026-11");

  runAt(h, "2026-12-03T04:59:00");
  const olderDatesOnly = hookCalls(h);
  withYesterday = true;
  runAt(h, "2026-12-03T05:59:00");
  const firstArrival = hookCalls(h);
  runAt(h, "2026-12-03T06:59:00");

  assert.equal(olderDatesOnly, 0);
  assert.equal(firstArrival, 1);
  assert.equal(hookCalls(h), 1);
});

test("the rebuild waits for a round starting at 04:30: 04:29 asks for none, 04:30 asks for one", () => {
  const h = load({ fetch: gistdaFromDec3(() => true), sheets: { pm25_daily: [HEADER] } });
  h.properties.set("pm25_filled_through", "2026-11");

  runAt(h, "2026-12-03T04:29:00");
  const at0429 = hookCalls(h);
  runAt(h, "2026-12-03T04:30:00");

  assert.equal(at0429, 0);
  assert.equal(hookCalls(h), 1);
});

// The rule reads the sheet, not the round's answer: yesterday's value written
// at 00:59 is enough when GISTDA is down by 04:59.
test("GISTDA down at 04:59 with yesterday's district value written at 00:59 → 04:59 asks for one rebuild", () => {
  let down = false;
  const sync = gistdaFromDec3(() => true);
  const h = load({
    fetch: (url, payload) => (down && url !== HOOK ? { code: 500, body: "" } : sync(url, payload)),
    sheets: { pm25_daily: [HEADER] },
  });
  h.properties.set("pm25_filled_through", "2026-11");

  runAt(h, "2026-12-03T00:59:00");
  down = true;
  runAt(h, "2026-12-03T04:59:00");
  runAt(h, "2026-12-03T05:59:00");

  assert.equal(hookCalls(h), 1);
});

// The day remembered is syncPm25's own: a rebuild another caller asked for
// before 04:30 (the button on /sync, a merge into main) does not stand in.
test("a rebuild the /sync button asked for at 02:30 does not stand in for PM2.5's at 04:59", () => {
  const h = load({ fetch: gistdaFromDec3(() => true), sheets: { pm25_daily: [HEADER] } });
  h.properties.set("pm25_filled_through", "2026-11");

  runAt(h, "2026-12-03T01:59:00");
  h.clock.now = Date.parse("2026-12-03T02:30:00+07:00");
  h.gas.doPost({ postData: { contents: JSON.stringify({ action: "rebuild", reason: "Sync page" }) } });
  runAt(h, "2026-12-03T04:59:00");

  assert.equal(hookCalls(h), 2);
  assert.deepEqual(
    logged(h).filter(([type]) => type === "INFO"),
    [
      ["INFO", "Rebuild requested (Sync page)"],
      ["INFO", "Rebuild requested (PM2.5)"],
    ],
  );
});

test("rebuild quota used up → the hook is not called, one ERROR PM2.5 rebuild not requested (quota), and no retry later that day", () => {
  const h = load({ fetch: gistda(realCsv), sheets: { pm25_daily: [HEADER] } });
  h.properties.set("pm25_filled_through", "2026-11");
  h.properties.set("rebuild_count_2026-12-02", "5");

  runAt(h, "2026-12-02T10:00:00");
  runAt(h, "2026-12-02T11:00:00");

  assert.equal(hookCalls(h), 0);
  assert.deepEqual(logged(h), [
    ["SUCCESS", "PM2.5 synced up to 2026-12-01"],
    ["ERROR", "PM2.5 rebuild not requested (quota)"],
  ]);
});

test("Deploy Hook answers 500 → one ERROR row, the one requestRebuild writes, and no retry later that day", () => {
  const sync = gistda(realCsv);
  const h = load({
    fetch: (url, payload) => (url === HOOK ? { code: 500, body: { success: false } } : sync(url, payload)),
    sheets: { pm25_daily: [HEADER] },
  });
  h.properties.set("pm25_filled_through", "2026-11");

  runAt(h, "2026-12-02T10:00:00");
  runAt(h, "2026-12-02T11:00:00");

  assert.equal(hookCalls(h), 1);
  assert.deepEqual(logged(h), [
    ["SUCCESS", "PM2.5 synced up to 2026-12-01"],
    ["ERROR", "Rebuild failed"],
  ]);
});

// An empty deploy_hook_url turns rebuilds off (SCHEMA §2.1): not an error.
test("deploy_hook_url empty → no rebuild and no ERROR", () => {
  const h = load({
    fetch: gistda(realCsv),
    sheets: { settings: [SETTINGS[0], [1, 2570, 54, 5406, ""]], pm25_daily: [HEADER] },
  });
  h.properties.set("pm25_filled_through", "2026-11");

  runAt(h, "2026-12-02T10:00:00");

  assert.equal(hookCalls(h), 0);
  assert.deepEqual(logged(h), [["SUCCESS", "PM2.5 synced up to 2026-12-01"]]);
});

test("another execution holds the lock → the round is skipped: no GISTDA request, no row and no system_logs", () => {
  const h = load({ fetch: gistda(realCsv), sheets: { pm25_daily: [HEADER] } });
  h.clock.now = Date.parse("2026-12-02T10:00:00+07:00");
  warmSettingsAndResetLock(h);
  h.otherHolder.held = true;

  h.gas.syncPm25();

  assert.equal(h.fetches.length, 0);
  assert.deepEqual(h.sheet("pm25_daily"), [HEADER]);
  assert.equal(h.sheet("system_logs"), null);
  assert.deepEqual({ ...h.lock }, { tryLock: 1, releaseLock: 0, nested: 0 });
});

test("a round takes the script lock once and releases it, the rebuild asked for under it", () => {
  const h = load({ fetch: gistda(realCsv), sheets: { pm25_daily: [HEADER] } });
  h.properties.set("pm25_filled_through", "2026-11");
  h.clock.now = Date.parse("2026-12-02T10:00:00+07:00");
  warmSettingsAndResetLock(h);

  h.gas.syncPm25();

  assert.equal(hookCalls(h), 1);
  assert.deepEqual({ ...h.lock }, { tryLock: 1, releaseLock: 1, nested: 0 });
});

test("system_logs gets a SUCCESS only when the district's latest date moves, and an ERROR only the first time a day for each kind", () => {
  let answer = realCsv;
  const h = load({ fetch: gistda((kind, dt1) => answer(kind, dt1)), sheets: { pm25_daily: [HEADER] } });
  h.properties.set("pm25_filled_through", "2026-11");
  const forbidden = () => ({ code: 403, body: "Forbidden" });
  const ss = h.gas.SpreadsheetApp.getActiveSpreadsheet();

  runAt(h, "2026-12-02T10:00:00"); // 2 Nov–1 Dec: a new day
  runAt(h, "2026-12-02T11:00:00"); // the same values again
  answer = forbidden;
  runAt(h, "2026-12-02T12:00:00");
  runAt(h, "2026-12-02T13:00:00");
  answer = replaceIn("Amphoe", ", PM2.5,", ", PM25,");
  runAt(h, "2026-12-02T14:00:00");
  answer = forbidden;
  runAt(h, "2026-12-03T01:00:00"); // the next day
  ss.deleteSheet(ss.getSheetByName("pm25_daily"));
  const requestsBeforeMissing = gistdaRequests(h).length;
  runAt(h, "2026-12-03T02:00:00");
  runAt(h, "2026-12-03T03:00:00");

  assert.deepEqual(logged(h), [
    ["SUCCESS", "PM2.5 synced up to 2026-12-01"],
    ["INFO", "Rebuild requested (PM2.5)"],
    ["ERROR", "PM2.5 download failed"],
    ["ERROR", "PM2.5 CSV header changed"],
    ["ERROR", "PM2.5 download failed"],
    ["ERROR", "PM2.5 sheet pm25_daily missing"],
  ]);
  assert.equal(h.sheet("system_logs")[1][3], "270 rows written");
  assert.match(h.sheet("system_logs")[3][3], /Amphoe CSV dt1=2026-12-02: HTTP 403/);
  assert.equal(gistdaRequests(h).length, requestsBeforeMissing);
});

test("a write that throws (Sheets timed out) keeps pm25_filled_through, so the month is filled again, and releases the lock", () => {
  const h = load({ fetch: gistda(realCsv), sheets: { pm25_daily: [HEADER] } });
  h.properties.set("pm25_filled_through", "2026-10");
  h.gas.SpreadsheetApp.getActiveSpreadsheet().getSheetByName("pm25_daily").getRange = () => {
    throw new Error("Service Spreadsheets timed out while accessing document");
  };

  assert.throws(() => runAt(h, "2026-12-02T10:00:00"), /timed out/);

  assert.deepEqual(gistdaRequests(h), pairs(["2026-11-30", "2026-12-02"]));
  assert.equal(h.properties.get("pm25_filled_through"), "2026-10");
  assert.equal(h.lock.releaseLock, h.lock.tryLock);
});

// A month that has ended always has values (only 28–29 Jul 2567 are missing,
// SCHEMA §12.1), and a month passed is never asked again: a fill CSV with no
// row is not a pass.
test("a month fill whose CSV has its header but no row fails as a malformed row: pm25_filled_through stays and the month is asked again", () => {
  let empty = true;
  const h = load({
    fetch: gistda((kind, dt1) => {
      const res = madeUpCsv(kind, dt1);
      return empty && kind === "Tambon" && dt1 === "2026-11-30"
        ? { ...res, body: res.body.split("\n")[0] + "\n" }
        : res;
    }),
    sheets: { pm25_daily: [HEADER] },
  });
  h.properties.set("pm25_filled_through", "2026-10");

  const first = rounds(h, ["2026-12-03T01:00:00"]);
  const errors = logged(h).filter(([type]) => type === "ERROR");
  empty = false;
  const second = rounds(h, ["2026-12-03T02:00:00"]);

  assert.deepEqual(first, [{ requests: pairs(["2026-11-30", "2026-12-03"]), filledThrough: "2026-10" }]);
  assert.deepEqual(errors, [["ERROR", "PM2.5 CSV row malformed"]]);
  assert.deepEqual(second, [{ requests: pairs(["2026-11-30", "2026-12-03"]), filledThrough: "2026-11" }]);
});
