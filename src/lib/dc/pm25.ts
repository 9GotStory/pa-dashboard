import type {
  DcCatalog,
  HomePm25,
  Pm25CalendarMonth,
  Pm25Day,
  Pm25Level,
  Pm25Month,
  Pm25Previous,
  Pm25Query,
  Pm25Report,
  Pm25ReportEntry,
  Pm25Snapshot,
  Pm25Stats,
  Pm25Tambon,
  Pm25Year,
} from "./types";

// PM2.5 from GISTDA (ADR-0020): รายงาน PM2.5's fixed place in the catalog
// (SPEC §5.7), the ระดับคุณภาพอากาศ (SCHEMA §12.3) and the data layer of the
// report (SCHEMA §12.4), which the page calls with pm25.json and the URL's
// query. Pure functions: no React, no DOM, no fetch (CODING_STANDARDS §4).
// values.ts takes PM25_REPORT alone from here, and the CSV lives in
// pm25-csv.ts, so other pages carry none of this.

/** รายงาน PM2.5's หมวด, หัวข้อ and report, fixed in code (SPEC §5.7) */
export const PM25_REPORT: Pm25ReportEntry = {
  id: "pm25",
  report_name: "PM2.5 รายวัน",
  cat_id: "air-quality",
  category_name: "คุณภาพอากาศ",
  main_report_id: "environment",
  main_report_name: "สิ่งแวดล้อม",
  keywords: ["ฝุ่น"],
};

/** ค่ามาตรฐานเฉลี่ย 24 ชั่วโมง of กรมควบคุมมลพิษ, µg/m³ (SCHEMA §12.3) */
export const PM25_STANDARD = 37.5;

/** The ระดับคุณภาพอากาศ, 1 to 5: name, the range as GLOSSARY writes it, and the largest value of each (SCHEMA §12.3) */
export const PM25_LEVELS: { level: Pm25Level; name: string; range: string; max: number }[] = [
  { level: 1, name: "ดีมาก", range: "ไม่เกิน 15", max: 15 },
  { level: 2, name: "ดี", range: "15.1–25", max: 25 },
  { level: 3, name: "ปานกลาง", range: "25.1–37.5", max: PM25_STANDARD },
  { level: 4, name: "เริ่มมีผลต่อสุขภาพ", range: "37.6–75", max: 75 },
  { level: 5, name: "มีผลต่อสุขภาพ", range: "มากกว่า 75", max: Infinity },
];

/**
 * A PM2.5 value with 1 decimal as GISTDA's site rounds it, toFixed on the
 * binary value, so 37.55 (stored 37.5499…) → 37.5 (SCHEMA §12.3); rounding
 * again changes nothing
 */
export function pm25Round(value: number): number {
  return Number(value.toFixed(1));
}

/** The ระดับคุณภาพอากาศ of a value, after rounding (SCHEMA §12.3) */
export function pm25Level(value: number): Pm25Level {
  const rounded = pm25Round(value);
  return PM25_LEVELS.find((l) => rounded <= l.max)!.level;
}

/** The name of the ระดับคุณภาพอากาศ of a value, after rounding (SCHEMA §12.3) */
export function pm25LevelName(value: number): string {
  return PM25_LEVELS[pm25Level(value) - 1].name;
}

/** เกินมาตรฐาน: over 37.5 after rounding (SCHEMA §12.3), so levels 4 and 5 */
export function pm25Over(value: number): boolean {
  return pm25Round(value) > PM25_STANDARD;
}

/** A day as days since 1970-01-01 and back, in UTC so no time zone moves a date */
const dayNumber = (date: string) => Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10)) / 864e5;
const dayDate = (n: number) => new Date(n * 864e5).toISOString().slice(0, 10);

/** The ปีงบประมาณ of a day: + 543 in ม.ค.–ก.ย., + 544 in ต.ค.–ธ.ค. (SCHEMA §12.4) */
function fiscalYear(date: string): number {
  return +date.slice(0, 4) + (+date.slice(5, 7) >= 10 ? 544 : 543);
}

/** 1 ต.ค. and 30 ก.ย. of ปีงบประมาณ year */
const yearStart = (year: number) => `${year - 544}-10-01`;
const yearEnd = (year: number) => `${year - 543}-09-30`;

/** An area's value on each day as a function of the day's number, null outside the data */
function valuesOf(snapshot: Pm25Snapshot, code: string): (day: number) => number | null {
  const values = snapshot.areas[code] ?? [];
  const first = dayNumber(snapshot.first);
  return (day) => values[day - first] ?? null;
}

/** วันที่มีข้อมูล, วันที่เกินมาตรฐาน, ค่าสูงสุด and ค่าเฉลี่ย of from to to (SCHEMA §12.4) */
function statsOf(value: (day: number) => number | null, from: string, to: string): Pm25Stats {
  let days = 0;
  let over = 0;
  let sum = 0;
  let max: Pm25Stats["max"] = null;
  for (let d = dayNumber(from); d <= dayNumber(to); d++) {
    const v = value(d);
    if (v === null) continue;
    days++;
    sum += v;
    if (pm25Over(v)) over++;
    if (max === null || v > max.value) max = { date: dayDate(d), value: v };
  }
  return { days, over, max, mean: days > 0 ? sum / days : null };
}

/** เกินมาตรฐานติดต่อกันนานสุด in from to to: a day without a value ends a run, the first of a tie (SCHEMA §12.4) */
function streakOf(value: (day: number) => number | null, from: string, to: string): Pm25Report["streak"] {
  let best: Pm25Report["streak"] = null;
  let start = -1;
  for (let d = dayNumber(from); d <= dayNumber(to) + 1; d++) {
    const v = d <= dayNumber(to) ? value(d) : null;
    if (v !== null && pm25Over(v)) {
      if (start < 0) start = d;
    } else if (start >= 0) {
      if (best === null || d - start > best.days) best = { days: d - start, from: dayDate(start), to: dayDate(d - 1) };
      start = -1;
    }
  }
  return best;
}

/**
 * Every value of รายงาน PM2.5 รายวัน for the URL's query (SPEC §9.4.2, SCHEMA
 * §12.4): the query with what is not accepted replaced, and the figures of
 * that ปีงบประมาณ and area. areas: catalog.json's ตำบล · districtCode:
 * catalog.json's district_code, the key of the whole อำเภอ in pm25.json.
 */
export function pm25Report(
  snapshot: Pm25Snapshot,
  query: Pm25Query,
  areas: DcCatalog["areas"],
  districtCode: string,
): Pm25Report {
  const latest = fiscalYear(snapshot.last);
  const years: string[] = [];
  for (let y = latest; y >= fiscalYear(snapshot.first); y--) years.push(String(y));
  const year = /^\d{4}$/.test(query.year) ? query.year : String(latest);
  const tambon = /^\d{6}$/.test(query.area) ? areas.find((a) => a.id === query.area) : undefined;
  const base = {
    first: snapshot.first,
    last: snapshot.last,
    years,
    query: { year, area: tambon ? tambon.id : "all" },
    name: tambon ? tambon.name_th : "อำเภอสอง",
  };
  if (!years.includes(year))
    return { ...base, stats: null, previous: null, streak: null, calendar: [], by_year: [], months: [], tambons: [] };
  const value = valuesOf(snapshot, tambon ? tambon.id : districtCode);
  const from = yearStart(+year);
  const to = spanEnd(snapshot, +year);
  const by_year = years.map((y) => yearOf(snapshot, value, +y));
  const { stats, calendar } = by_year.find((y) => y.year === year)!;
  return {
    ...base,
    stats,
    previous: previousOf(snapshot, value, +year, to),
    streak: streakOf(value, from, to),
    calendar,
    by_year,
    months: monthsOf(calendar, value, to),
    tambons: tambonsOf(snapshot, areas, from, to, base.query.area),
  };
}

/**
 * ตารางรายตำบล: each ตำบล's figures from from to to, by วันที่เกินมาตรฐาน,
 * most first, a tie by code; a ตำบล without a day with data last, several by
 * code (SCHEMA §12.4); picked is the area of the query
 */
function tambonsOf(
  snapshot: Pm25Snapshot,
  areas: DcCatalog["areas"],
  from: string,
  to: string,
  picked: string,
): Pm25Tambon[] {
  return areas
    .map((a) => ({
      code: a.id,
      name: a.name_th,
      stats: statsOf(valuesOf(snapshot, a.id), from, to),
      selected: a.id === picked,
    }))
    .sort(
      (a, b) =>
        Number(a.stats.days === 0) - Number(b.stats.days === 0) ||
        b.stats.over - a.stats.over ||
        (a.code < b.code ? -1 : 1),
    );
}

/** The last day of ปีงบประมาณ year's span: 30 ก.ย., or last when that comes first (SCHEMA §12.4) */
function spanEnd(snapshot: Pm25Snapshot, year: number): string {
  return yearEnd(year) < snapshot.last ? yearEnd(year) : snapshot.last;
}

/**
 * A ปีงบประมาณ of เทียบทุกปี and วันที่เกินมาตรฐานสะสม: its figures up to
 * last, its ปฏิทินฝุ่น, and its days over counted from 1 ต.ค., a slot a day
 * of the year, null before first and after last (SCHEMA §12.4)
 */
function yearOf(snapshot: Pm25Snapshot, value: (day: number) => number | null, year: number): Pm25Year {
  const first = dayNumber(snapshot.first);
  const last = dayNumber(snapshot.last);
  const cumulative: (number | null)[] = [];
  let over = 0;
  for (let d = dayNumber(yearStart(year)); d <= dayNumber(yearEnd(year)); d++) {
    const v = value(d);
    if (v !== null && pm25Over(v)) over++;
    cumulative.push(d < first || d > last ? null : over);
  }
  return {
    year: String(year),
    stats: statsOf(value, yearStart(year), spanEnd(snapshot, year)),
    calendar: calendarOf(snapshot, value, year),
    cumulative,
  };
}

/** ตารางรายเดือน: the months of the calendar begun by to, the last day of the year's span, each with its figures and the days of each level (SCHEMA §12.4) */
function monthsOf(calendar: Pm25CalendarMonth[], value: (day: number) => number | null, to: string): Pm25Month[] {
  return calendar
    .filter((m) => m.days[0].date <= to)
    .map((m) => {
      const levels: Pm25Month["levels"] = [0, 0, 0, 0, 0];
      for (const day of m.days) if (day.level !== null) levels[day.level - 1]++;
      const end = m.days.at(-1)!.date;
      return { month: m.month, stats: statsOf(value, m.days[0].date, end < to ? end : to), levels };
    });
}

/** ปฏิทินฝุ่น: ต.ค.–ก.ย. of ปีงบประมาณ year, a cell per day of each month (SCHEMA §12.4) */
function calendarOf(snapshot: Pm25Snapshot, value: (day: number) => number | null, year: number): Pm25CalendarMonth[] {
  const months: Pm25CalendarMonth[] = [];
  for (let m = 0; m < 12; m++) {
    const month = dayDate(Date.UTC(year - 544, 9 + m, 1) / 864e5).slice(0, 7);
    const length = new Date(Date.UTC(+month.slice(0, 4), +month.slice(5), 0)).getUTCDate();
    const days = Array.from({ length }, (_, i): Pm25CalendarMonth["days"][number] => {
      const date = `${month}-${String(i + 1).padStart(2, "0")}`;
      const range = date < snapshot.first ? "before" : date > snapshot.last ? "after" : "in";
      return { ...dayOf(value, date), range };
    });
    months.push({ month, days });
  }
  return months;
}

/**
 * การเปลี่ยนแปลงจากปีก่อน: 1 ต.ค. of the ปีงบประมาณ before to the day and
 * month of to a year earlier, 29 Feb → 28 Feb; null without a day with data
 * (SCHEMA §12.4)
 */
function previousOf(
  snapshot: Pm25Snapshot,
  value: (day: number) => number | null,
  year: number,
  to: string,
): Pm25Previous | null {
  const from = yearStart(year - 1);
  const monthDay = to.slice(5) === "02-29" ? "02-28" : to.slice(5);
  const { days, over } = statsOf(value, from, `${+to.slice(0, 4) - 1}-${monthDay}`);
  return days > 0 ? { year: String(year - 1), days, over, partial: from < snapshot.first } : null;
}

/** A day of a chart or the ปฏิทินฝุ่น: its value (null outside the data), ระดับคุณภาพอากาศ and whether it is over (SCHEMA §12.3) */
function dayOf(value: (day: number) => number | null, date: string): Pm25Day {
  const v = value(dayNumber(date));
  return { date, value: v, level: v === null ? null : pm25Level(v), over: v !== null && pm25Over(v) };
}

/**
 * The values of the home page's trend (SPEC §9.2, SCHEMA §12.4), the whole
 * อำเภอ always: the 30 days ending on last, with their วันที่มีข้อมูล and
 * วันที่เกินมาตรฐาน, and those of the ปีงบประมาณ of last from 1 ต.ค. with
 * the same span of the year before. districtCode: catalog.json's
 * district_code, the key of the whole อำเภอ in pm25.json.
 */
export function homePm25(snapshot: Pm25Snapshot, districtCode: string): HomePm25 {
  const value = valuesOf(snapshot, districtCode);
  const from = dayNumber(snapshot.last) - 29;
  const recent = statsOf(value, dayDate(from), snapshot.last);
  const year = fiscalYear(snapshot.last);
  const toDate = statsOf(value, yearStart(year), snapshot.last);
  return {
    last: snapshot.last,
    days: Array.from({ length: 30 }, (_, i) => dayOf(value, dayDate(from + i))),
    recent: { days: recent.days, over: recent.over },
    year: String(year),
    year_to_date: { days: toDate.days, over: toDate.over },
    previous: previousOf(snapshot, value, year, snapshot.last),
  };
}

const MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];

/** A day (YYYY-MM-DD) as a Thai date, "2 เม.ย. 2569" (SPEC §9.4.2) */
export function pm25Date(date: string): string {
  return `${+date.slice(8)} ${MONTHS[+date.slice(5, 7) - 1]} ${+date.slice(0, 4) + 543}`;
}

/** A month (YYYY-MM) as the ปฏิทินฝุ่น names its row, "ต.ค." */
export function pm25MonthName(month: string): string {
  return MONTHS[+month.slice(5, 7) - 1];
}

/** A month (YYYY-MM) as the รายเดือน table names its row, "ต.ค. 2568" */
export function pm25MonthYear(month: string): string {
  return `${pm25MonthName(month)} ${+month.slice(0, 4) + 543}`;
}

/** The days of each level of a month as the bar of the รายเดือน table names them, levels without a day left out: "ดีมาก 24 วัน, ดี 7 วัน" */
export function pm25LevelsText(levels: Pm25Month["levels"]): string {
  return PM25_LEVELS.filter((_, i) => levels[i] > 0)
    .map((l) => `${l.name} ${levels[l.level - 1]} วัน`)
    .join(", ");
}

/** The line of a year of เทียบทุกปี (SPEC §9.4.2): เกินมาตรฐาน X วัน จาก N วัน, or ไม่มีข้อมูล for a year without a day with data */
export function pm25YearText(stats: Pm25Stats): string {
  return stats.days > 0 ? `เกินมาตรฐาน ${stats.over} วัน จาก ${stats.days} วัน` : "ไม่มีข้อมูล";
}

/** The day of slot i of ปีงบประมาณ year in Pm25Year's cumulative: 1 ต.ค. + i days */
export function pm25SlotDate(year: string, slot: number): string {
  return dayDate(dayNumber(yearStart(+year)) + slot);
}

/**
 * A cell of the ปฏิทินฝุ่น or a bar of the home page's trend as its
 * accessible name and tooltip say it (SPEC §9.2, §9.4.2): the date, then the
 * value and its level, ไม่มีข้อมูล for a day in the data without a value, or
 * นอกช่วงข้อมูล before first and after last; a bar's day has no range, as
 * the trend has only days of the data
 */
export function pm25DayLabel(day: Pm25Day & { range?: Pm25CalendarMonth["days"][number]["range"] }): string {
  const what =
    (day.range ?? "in") !== "in"
      ? "นอกช่วงข้อมูล"
      : day.value === null || day.level === null
        ? "ไม่มีข้อมูล"
        : `${day.value.toFixed(1)} µg/m³ · ${pm25LevelName(day.value)}`;
  return `${pm25Date(day.date)} · ${what}`;
}

/** The area of a report as the page and the CSV name it: ทั้งอำเภอสอง or ตำบล{name} */
export function pm25Area(report: Pm25Report): string {
  return report.query.area === "all" ? `ทั้ง${report.name}` : `ตำบล${report.name}`;
}

/** A span of days, "21 มี.ค. – 26 เม.ย. 2569": the year once when both days are in it */
export function pm25Span(from: string, to: string): string {
  const start = pm25Date(from);
  return `${from.slice(0, 4) === to.slice(0, 4) ? start.slice(0, start.lastIndexOf(" ")) : start} – ${pm25Date(to)}`;
}

/**
 * การเปลี่ยนแปลงจากปีก่อน as the page writes it under วันที่เกินมาตรฐาน
 * (SPEC §9.4.2): the days over in the same span of the year before, then
 * เพิ่มขึ้น/ลดลง k วัน or เท่าเดิม in words, never colour alone, and a note
 * when that span starts before the data does
 */
export function pm25PreviousText(report: Pm25Report): string {
  const { previous, stats } = report;
  if (previous === null || stats === null) return "ไม่มีปีก่อนให้เทียบ";
  const k = stats.over - previous.over;
  const change = k > 0 ? `เพิ่มขึ้น ${k} วัน` : k < 0 ? `ลดลง ${-k} วัน` : "เท่าเดิม";
  const note = previous.partial ? ` · ปี ${previous.year} มีข้อมูลตั้งแต่ ${pm25Date(report.first)}` : "";
  return `ช่วงเดียวกันของปีก่อน ${previous.over} วัน (${change})${note}`;
}

/** The URL query of a Pm25Query, which pm25Report reads back: ?year=&area= (SPEC §9.4.2) */
export function pm25Search(query: Pm25Query): string {
  return `?${new URLSearchParams({ year: query.year, area: query.area })}`;
}
