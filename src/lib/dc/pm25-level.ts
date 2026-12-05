import type { Pm25Level } from "./types";

// The ระดับคุณภาพอากาศ and the rounding of PM2.5 (SCHEMA §12.3) and the Thai
// names of its days, apart from pm25.ts, which passes them on, so the home
// page's ค่าล่าสุด (pm25-live.ts, Pm25Latest) carries these alone into the
// browser, not the report's data layer (SPEC §9.6). Pure functions: no
// React, no DOM, no fetch.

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

const MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];

/** A day (YYYY-MM-DD) as a Thai date, "2 เม.ย. 2569" (SPEC §9.4.2) */
export function pm25Date(date: string): string {
  return `${+date.slice(8)} ${MONTHS[+date.slice(5, 7) - 1]} ${+date.slice(0, 4) + 543}`;
}

/** A month (YYYY-MM) as the ปฏิทินฝุ่น names its row, "ต.ค." */
export function pm25MonthName(month: string): string {
  return MONTHS[+month.slice(5, 7) - 1];
}
