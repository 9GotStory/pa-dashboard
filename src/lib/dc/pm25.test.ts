import assert from "node:assert/strict";
import test from "node:test";
import { PM25_20261203 } from "./fixtures/pm25-20261203";
import { AREAS } from "./fixtures/population-report-20261113";
import {
  homePm25,
  pm25Area,
  pm25Date,
  pm25DayLabel,
  pm25Level,
  pm25LevelName,
  pm25MonthName,
  pm25Over,
  pm25PreviousText,
  pm25Report,
  pm25Round,
  pm25Search,
  pm25Span,
} from "./pm25";
import type { Pm25Query, Pm25Snapshot } from "./types";

// The data layer of รายงาน PM2.5 รายวัน (SPEC §9.4.2, SCHEMA §12.3–12.4) on
// pm25.json cut from GISTDA's CSVs of 3 Dec 2569 (fixtures/pm25-20261203.ts).
// Expected values are SCHEMA §12.5's, counted from the same CSVs with awk and
// again with spreadsheet formulas (ROUND, COUNTIF, AVERAGE, MAX), as the PR
// records; none is computed here the way the code computes it.

test("ระดับคุณภาพอากาศ after rounding as GISTDA does (toFixed(1)): the edges of SCHEMA §12.5, 37.55 → 37.5 not over, 75.05 → 75 level 4", () => {
  const edges: [number, number, number, string, boolean][] = [
    // value → rounded → level → its name (SCHEMA §12.3) → เกินมาตรฐาน
    [15.0, 15, 1, "ดีมาก", false],
    [15.1, 15.1, 2, "ดี", false],
    [37.5, 37.5, 3, "ปานกลาง", false],
    [37.54, 37.5, 3, "ปานกลาง", false],
    [37.55, 37.5, 3, "ปานกลาง", false],
    [37.56, 37.6, 4, "เริ่มมีผลต่อสุขภาพ", true],
    [75.0, 75, 4, "เริ่มมีผลต่อสุขภาพ", true],
    [75.05, 75, 4, "เริ่มมีผลต่อสุขภาพ", true],
    [75.1, 75.1, 5, "มีผลต่อสุขภาพ", true],
  ];
  for (const [value, rounded, level, name, over] of edges) {
    assert.equal(pm25Round(value), rounded, `${value} rounded`);
    assert.equal(pm25Level(value), level, `${value} level`);
    assert.equal(pm25LevelName(value), name, `${value} level name`);
    assert.equal(pm25Over(value), over, `${value} over`);
  }
});

/** pm25Report of the fixture, or of a copy of it, for a query: the whole อำเภอ of the latest year unless it says otherwise */
function report(query: Partial<Pm25Query> = {}, snapshot: Pm25Snapshot = PM25_20261203) {
  return pm25Report(snapshot, { year: "", area: "all", ...query }, AREAS, "5406");
}

/** The fixture as a build of the day after last would have it: every area's days up to last */
function until(last: string): Pm25Snapshot {
  const days = (Date.parse(last) - Date.parse(PM25_20261203.first)) / 864e5 + 1;
  const areas = Object.fromEntries(Object.entries(PM25_20261203.areas).map(([code, v]) => [code, v.slice(0, days)]));
  return { first: PM25_20261203.first, last, areas };
}

test("ปีงบประมาณ 2569 ทั้งอำเภอ: เกินมาตรฐาน 59 จาก 365 วัน, ค่าสูงสุด 114.0 (2 เม.ย. 2569), ติดต่อกันนานสุด 37 วัน (21 มี.ค.–26 เม.ย. 2569), ค่าเฉลี่ย 25.6 of 25.5718", () => {
  const r = report({ year: "2569" });
  assert.equal(r.name, "อำเภอสอง");
  assert.deepEqual(r.query, { year: "2569", area: "all" });
  const { mean, ...stats } = r.stats!;
  assert.deepEqual(stats, { days: 365, over: 59, max: { date: "2026-04-02", value: 114 } });
  assert.equal(mean!.toFixed(4), "25.5718");
  assert.deepEqual(r.streak, { days: 37, from: "2026-03-21", to: "2026-04-26" });
});

test("ปีงบประมาณ 2568, 2567 (data from 1 Jan 2567) and 2570 up to 2 Dec 2569 (SCHEMA §12.5): days, over, ค่าสูงสุด, the longest run and ค่าเฉลี่ย shown with 1 decimal", () => {
  const expected = [
    ["2568", 365, 76, { date: "2025-03-24", value: 98 }, { days: 22, from: "2025-03-15", to: "2025-04-05" }, 24.3],
    ["2567", 272, 100, { date: "2024-03-07", value: 126.7 }, { days: 46, from: "2024-03-23", to: "2024-05-07" }, 33.7],
    ["2570", 63, 0, { date: "2026-12-01", value: 31.1 }, null, 16.7],
  ] as const;
  for (const [year, days, over, max, streak, mean] of expected) {
    const r = report({ year });
    assert.deepEqual(
      {
        days: r.stats!.days,
        over: r.stats!.over,
        max: r.stats!.max,
        streak: r.streak,
        mean: pm25Round(r.stats!.mean!),
      },
      { days, over, max, streak, mean },
      year,
    );
  }
});

test("ตำบลบ้านหนุน ปีงบประมาณ 2569 (SCHEMA §12.5): 57 of 365 days over, ค่าสูงสุด 111.7, ค่าเฉลี่ย 25.1", () => {
  const r = report({ year: "2569", area: "540601" });
  assert.equal(r.name, "บ้านหนุน");
  assert.deepEqual(r.query, { year: "2569", area: "540601" });
  assert.deepEqual(
    { days: r.stats!.days, over: r.stats!.over, max: r.stats!.max!.value, mean: pm25Round(r.stats!.mean!) },
    { days: 365, over: 57, max: 111.7, mean: 25.1 },
  );
});

test("no query → the ปีงบประมาณ of the last day (2570) and the whole อำเภอ; every ปีงบประมาณ with data, newest first; first and last of the data", () => {
  const r = report();
  assert.deepEqual(r.query, { year: "2570", area: "all" });
  assert.deepEqual(r.years, ["2570", "2569", "2568", "2567"]);
  assert.deepEqual([r.first, r.last], ["2024-01-01", "2026-12-02"]);
});

test("a query not accepted (SPEC §9.4.2): a year not of 4 digits → the latest, an area that is not a ตำบล of areas → the whole อำเภอ; a 4-digit year without data is kept, with no figures", () => {
  for (const year of ["256", "25690", "abc", "2569 "]) assert.equal(report({ year }).query.year, "2570", year);
  for (const area of ["5406", "540609", "54060101", "", "ALL"]) assert.equal(report({ area }).query.area, "all", area);
  const none = report({ year: "2575" });
  assert.equal(none.query.year, "2575");
  assert.deepEqual([none.stats, none.previous, none.streak, none.calendar], [null, null, null, []]);
});

test("การเปลี่ยนแปลงจากปีก่อน (SCHEMA §12.5): the same span of the ปีงบประมาณ before, mid-year and across the partial 2567", () => {
  const cases = [
    // last day of the build, year picked → over, days of the year picked; previous
    ["2026-12-02", "2569", [59, 365], { year: "2568", days: 365, over: 76, partial: false }],
    ["2026-12-02", "2570", [0, 63], { year: "2569", days: 63, over: 0, partial: false }],
    ["2026-03-15", "2569", [19, 166], { year: "2568", days: 166, over: 49, partial: false }],
    ["2025-03-31", "2568", [65, 182], { year: "2567", days: 91, over: 62, partial: true }],
    ["2026-12-02", "2568", [76, 365], { year: "2567", days: 272, over: 100, partial: true }],
  ] as const;
  for (const [last, year, [over, days], previous] of cases) {
    const r = report({ year }, until(last));
    assert.deepEqual([r.stats!.over, r.stats!.days], [over, days], `${year} to ${last}`);
    assert.deepEqual(r.previous, previous, `${year} to ${last}`);
  }
});

test("ปีงบประมาณ 2567, the first with data: ไม่มีปีก่อนให้เทียบ (previous null)", () => {
  assert.equal(report({ year: "2567" }).previous, null);
});

test("a last day of 29 Feb ends the span of the year before on 28 Feb", () => {
  // 2567 is the fixture's only year with a 29 Feb and has no year before, so a made-up อำเภอ at 40 every day from 1 Jan 2568 (2025) to 29 Feb 2571 (2028)
  const leap: Pm25Snapshot = { first: "2025-01-01", last: "2028-02-29", areas: { 5406: Array(1155).fill(40) } };
  const r = report({ year: "2571" }, leap);
  // 2571: 1 Oct 2027 to 29 Feb 2028 = 152 days · 2570: 1 Oct 2026 to 28 Feb 2027 = 151 days
  assert.deepEqual([r.stats!.days, r.previous], [152, { year: "2570", days: 151, over: 151, partial: false }]);
});

test("28–29 ก.ค. 2567 have no value: not counted (272 days of 2567) and they end a run of days over", () => {
  // a copy of the fixture with the อำเภอ at 40 from 1 Jun to 31 Aug 2567, where GISTDA's CSVs have no day over: two runs, 1 Jun–27 Jul and 30 Jul–31 Aug, not one of 92 days
  const days = (date: string) => (Date.parse(date) - Date.parse(PM25_20261203.first)) / 864e5;
  const district = PM25_20261203.areas["5406"].map((v, i) =>
    i >= days("2024-06-01") && i <= days("2024-08-31") && v !== null ? 40 : v,
  );
  const r = report({ year: "2567" }, { ...PM25_20261203, areas: { ...PM25_20261203.areas, 5406: district } });
  assert.equal(r.stats!.days, 272);
  assert.equal(r.stats!.over, 100 + 90);
  assert.deepEqual(r.streak, { days: 57, from: "2024-06-01", to: "2024-07-27" });
  const july = r.calendar.find((m) => m.month === "2024-07")!;
  assert.deepEqual(
    july.days.slice(26, 30).map((d) => [d.date, d.value, d.over]),
    [
      ["2024-07-27", 40, true],
      ["2024-07-28", null, false],
      ["2024-07-29", null, false],
      ["2024-07-30", 40, true],
    ],
  );
});

test("ปฏิทินฝุ่น: 12 months ต.ค.–ก.ย., one cell per day of the month, before first and after last a faint ground, a day in range without a value hatched (SCHEMA §12.4)", () => {
  const y2567 = report({ year: "2567" }).calendar;
  assert.deepEqual(
    y2567.map((m) => [m.month, m.days.length]),
    [
      ["2023-10", 31],
      ["2023-11", 30],
      ["2023-12", 31],
      ["2024-01", 31],
      ["2024-02", 29],
      ["2024-03", 31],
      ["2024-04", 30],
      ["2024-05", 31],
      ["2024-06", 30],
      ["2024-07", 31],
      ["2024-08", 31],
      ["2024-09", 30],
    ],
  );
  const cell = (calendar: typeof y2567, date: string) =>
    calendar.find((m) => m.month === date.slice(0, 7))!.days[+date.slice(8) - 1];
  assert.deepEqual(cell(y2567, "2023-12-31"), {
    date: "2023-12-31",
    value: null,
    level: null,
    over: false,
    range: "before",
  });
  assert.deepEqual(cell(y2567, "2024-03-07"), { date: "2024-03-07", value: 126.7, level: 5, over: true, range: "in" });
  assert.deepEqual(cell(y2567, "2024-07-28"), {
    date: "2024-07-28",
    value: null,
    level: null,
    over: false,
    range: "in",
  });
  const y2569 = report({ year: "2569" }).calendar;
  assert.deepEqual(cell(y2569, "2026-04-02"), { date: "2026-04-02", value: 114, level: 5, over: true, range: "in" });
  const y2570 = report({ year: "2570" }).calendar;
  assert.deepEqual(cell(y2570, "2026-12-01"), { date: "2026-12-01", value: 31.1, level: 3, over: false, range: "in" });
  assert.deepEqual(cell(y2570, "2026-12-03"), {
    date: "2026-12-03",
    value: null,
    level: null,
    over: false,
    range: "after",
  });
  assert.deepEqual(y2570.at(-1)!.month, "2027-09");
});

test("วันที่ไทย of a day as the page writes it: 2 เม.ย. 2569, 1 ม.ค. 2567, 30 ก.ย. 2568", () => {
  assert.equal(pm25Date("2026-04-02"), "2 เม.ย. 2569");
  assert.equal(pm25Date("2024-01-01"), "1 ม.ค. 2567");
  assert.equal(pm25Date("2025-09-30"), "30 ก.ย. 2568");
  assert.equal(pm25Date("2025-12-15"), "15 ธ.ค. 2568");
});

test("the area as the page and CSV name it: ทั้งอำเภอสอง or ตำบล{name}", () => {
  assert.equal(pm25Area(report()), "ทั้งอำเภอสอง");
  assert.equal(pm25Area(report({ area: "540606" })), "ตำบลสะเอียบ");
});

test("การเปลี่ยนแปลงจากปีก่อน as the page writes it (SPEC §9.4.2): ลดลง 17 วัน, เท่าเดิม, เพิ่มขึ้น 3 วัน with ปี 2567's note, ไม่มีปีก่อนให้เทียบ", () => {
  assert.equal(pm25PreviousText(report({ year: "2569" })), "ช่วงเดียวกันของปีก่อน 76 วัน (ลดลง 17 วัน)");
  assert.equal(pm25PreviousText(report({ year: "2570" })), "ช่วงเดียวกันของปีก่อน 0 วัน (เท่าเดิม)");
  assert.equal(
    pm25PreviousText(report({ year: "2568" }, until("2025-03-31"))),
    "ช่วงเดียวกันของปีก่อน 62 วัน (เพิ่มขึ้น 3 วัน) · ปี 2567 มีข้อมูลตั้งแต่ 1 ม.ค. 2567",
  );
  assert.equal(pm25PreviousText(report({ year: "2567" })), "ไม่มีปีก่อนให้เทียบ");
});

test("a span of days as the page writes it: the year once when both days are in it", () => {
  assert.equal(pm25Span("2026-03-21", "2026-04-26"), "21 มี.ค. – 26 เม.ย. 2569");
  assert.equal(pm25Span("2025-12-30", "2026-01-02"), "30 ธ.ค. 2568 – 2 ม.ค. 2569");
});

test("a Pm25Query → ?year=&area=, which pm25Report reads back as the same query", () => {
  assert.equal(pm25Search({ year: "2569", area: "540601" }), "?year=2569&area=540601");
  const back = new URLSearchParams(pm25Search({ year: "2568", area: "all" }));
  assert.deepEqual(report({ year: back.get("year")!, area: back.get("area")! }).query, { year: "2568", area: "all" });
});

test("a cell of the ปฏิทินฝุ่น as a screen reader and the tooltip name it: วันที่, ค่า and ระดับ, ไม่มีข้อมูล, or นอกช่วงข้อมูล; a row by its month", () => {
  const y2567 = report({ year: "2567" }).calendar;
  const day = (date: string) => y2567.find((m) => m.month === date.slice(0, 7))!.days[+date.slice(8) - 1];
  assert.equal(pm25DayLabel(day("2024-03-07")), "7 มี.ค. 2567 · 126.7 µg/m³ · มีผลต่อสุขภาพ");
  assert.equal(pm25DayLabel(day("2024-07-28")), "28 ก.ค. 2567 · ไม่มีข้อมูล");
  assert.equal(pm25DayLabel(day("2023-10-01")), "1 ต.ค. 2566 · นอกช่วงข้อมูล");
  assert.deepEqual(
    y2567.map((m) => pm25MonthName(m.month)),
    ["ต.ค.", "พ.ย.", "ธ.ค.", "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย."],
  );
});

/** The highest PM2.5 รายวัน of a run of days and its date, the first of a tie */
function highest(days: { date: string; value: number | null }[]) {
  return days.reduce<{ date: string; value: number } | null>(
    (top, d) => (d.value !== null && (top === null || d.value > top.value) ? { date: d.date, value: d.value } : top),
    null,
  );
}

test("หน้าแรก, last day 2 ธ.ค. 2569 (SCHEMA §12.5): the 30 days 3 พ.ย.–2 ธ.ค. 2569 of the whole อำเภอ, เกินมาตรฐาน 0 จาก 30 วันที่มีข้อมูล, ค่าสูงสุด 31.1", () => {
  const home = homePm25(PM25_20261203, "5406");
  assert.equal(home.last, "2026-12-02");
  assert.equal(home.days.length, 30);
  assert.deepEqual([home.days[0].date, home.days[29].date], ["2026-11-03", "2026-12-02"]);
  assert.deepEqual(home.recent, { days: 30, over: 0 });
  assert.deepEqual(highest(home.days), { date: "2026-12-01", value: 31.1 });
  assert.deepEqual(home.days[28], { date: "2026-12-01", value: 31.1, level: 3, over: false });
});

test("หน้าแรก, last day 2 ธ.ค. 2569 (SCHEMA §12.5): ปีงบประมาณ 2570 from 1 ต.ค. เกินมาตรฐาน 0 จาก 63 วันที่มีข้อมูล, the same span of 2569 0 days", () => {
  const home = homePm25(PM25_20261203, "5406");
  assert.equal(home.year, "2570");
  assert.deepEqual(home.year_to_date, { days: 63, over: 0 });
  assert.deepEqual(home.previous, { year: "2569", days: 63, over: 0, partial: false });
});

test("หน้าแรก mid dust season, last day 15 มี.ค. 2569 (SCHEMA §12.5): 14 ก.พ.–15 มี.ค. เกินมาตรฐาน 15 จาก 30 วัน ค่าสูงสุด 80.1 (4 มี.ค.); ปีงบประมาณ 2569 19 จาก 166 วัน, the same span of 2568 49 days", () => {
  const home = homePm25(until("2026-03-15"), "5406");
  assert.deepEqual([home.days[0].date, home.days[29].date], ["2026-02-14", "2026-03-15"]);
  assert.deepEqual(home.recent, { days: 30, over: 15 });
  assert.equal(home.days.filter((d) => d.over).length, 15);
  assert.deepEqual(highest(home.days), { date: "2026-03-04", value: 80.1 });
  assert.equal(home.year, "2569");
  assert.deepEqual(home.year_to_date, { days: 166, over: 19 });
  assert.deepEqual(home.previous, { year: "2568", days: 166, over: 49, partial: false });
});

test("หน้าแรก, last day 10 ส.ค. 2567 (SCHEMA §12.5): 12 ก.ค.–10 ส.ค. has 28 วันที่มีข้อมูล, 28–29 ก.ค. a gap in place, ค่าสูงสุด 11.2; ปีงบประมาณ 2566 has no data, so no previous", () => {
  const home = homePm25(until("2024-08-10"), "5406");
  assert.equal(home.days.length, 30);
  assert.deepEqual([home.days[0].date, home.days[29].date], ["2024-07-12", "2024-08-10"]);
  assert.deepEqual(home.recent, { days: 28, over: 0 });
  assert.deepEqual(home.days.slice(16, 18), [
    { date: "2024-07-28", value: null, level: null, over: false },
    { date: "2024-07-29", value: null, level: null, over: false },
  ]);
  assert.equal(highest(home.days)!.value, 11.2);
  assert.equal(home.year, "2567");
  assert.equal(home.previous, null);
});

test("a bar of the home page's trend as a screen reader and the tooltip name it: วันที่, ค่า and ระดับ, or ไม่มีข้อมูล for a day without a value", () => {
  assert.equal(pm25DayLabel(homePm25(PM25_20261203, "5406").days[28]), "1 ธ.ค. 2569 · 31.1 µg/m³ · ปานกลาง");
  const gap = homePm25(until("2024-08-10"), "5406").days;
  assert.equal(pm25DayLabel(gap[16]), "28 ก.ค. 2567 · ไม่มีข้อมูล");
  assert.equal(pm25DayLabel(gap[0]), "12 ก.ค. 2567 · 9.7 µg/m³ · ดีมาก");
});
