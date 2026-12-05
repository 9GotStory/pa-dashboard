// The reader of the home page's ค่าล่าสุด (SPEC §9.2, ADR-0020): the three
// endpoints of GISTDA's open data list (SCHEMA §12.1), read straight from the
// browser, as the values the page shows. The one module of src/lib/dc/ that
// fetches from another site (CODING_STANDARDS §4); fetch comes in from the
// caller, so tests pass a stub. No React, no DOM.

import { pm25Level, pm25MonthName, pm25Over, pm25Round } from "./pm25-level";
import type { Pm25Live } from "./types";

const REST = "https://pm25.gistda.or.th/rest/";
// อำเภอสอง as GISTDA numbers it (ap_idn), and its จังหวัด แพร่ (pv_idn)
const DISTRICT = 5406;
const PROVINCE = 54;
// How long a request may take, answer included, before the reader gives up
const TIMEOUT_MS = 10_000;

/** The hour before at, "YYYY-MM-DDTHH:MM", by date arithmetic in UTC, so no time zone moves it */
const hourBefore = (at: string, hours: number) =>
  new Date(Date.parse(`${at}:00Z`) - hours * 36e5).toISOString().slice(0, 16);

/** Thrown when an answer is not as SCHEMA §12.1 says; readPm25Live turns it into null */
function malformed(what: string): never {
  throw new Error(`malformed answer: ${what}`);
}

/**
 * A time of GISTDA's, on the hour, as "YYYY-MM-DDTHH:MM" (SCHEMA §12.1): Thai
 * time though it ends in "Z", so cut, never parsed as UTC; a day that does
 * not exist is malformed too
 */
function thaiTime(dt: unknown): string {
  const at = typeof dt === "string" ? /^(\d{4}-\d{2}-\d{2}T\d{2}:00):00\.000Z$/.exec(dt)?.[1] : undefined;
  // A day that does not exist, such as 30 Feb, parses as a later one, so it does not come back as itself
  if (at === undefined || !(Date.parse(`${at}:00Z`) >= 0) || hourBefore(at, 0) !== at) malformed(`time ${dt}`);
  return at;
}

/** A PM2.5 value of GISTDA's, a finite number not below 0, rounded (SCHEMA §12.3) */
function valueOf(v: unknown): number {
  if (typeof v !== "number" || !Number.isFinite(v) || v < 0) malformed(`value ${v}`);
  return pm25Round(v);
}

/** The [value, time] pairs of graphHistory24hrs or graphPredictByHrs */
function pairsOf(list: unknown): { at: string; value: number }[] {
  if (!Array.isArray(list)) malformed("no list of hours");
  return list.map((pair) => {
    if (!Array.isArray(pair) || pair.length !== 2) malformed(`hour ${pair}`);
    return { at: thaiTime(pair[1]), value: valueOf(pair[0]) };
  });
}

/**
 * GISTDA's ค่าล่าสุด of อำเภอสอง: the ค่าเฉลี่ย 24 ชั่วโมง, the latest hour,
 * the 24 hours ending on it and the 3 hours of forecast; or null, to hide
 * them, when a request fails or an answer is not as SCHEMA §12.1 says. Never
 * throws.
 */
export async function readPm25Live(fetch: typeof globalThis.fetch): Promise<Pm25Live | null> {
  try {
    return await read(fetch);
  } catch {
    return null;
  }
}

/** The JSON of an endpoint; throws when the request fails, is aborted, or the answer is not 2xx or not GISTDA's status 200 */
async function answer(fetch: typeof globalThis.fetch, path: string, signal: AbortSignal) {
  const res = await fetch(REST + path, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const body = await res.json();
  if (body?.status !== 200) malformed(`status ${body?.status}`);
  return body;
}

async function read(fetch: typeof globalThis.fetch): Promise<Pm25Live> {
  // The three requests start together, so one deadline gives each its 10 seconds (SPEC §9.2)
  const deadline = new AbortController();
  const timer = setTimeout(() => deadline.abort(), TIMEOUT_MS);
  let amphoe, history, forecast;
  try {
    [amphoe, history, forecast] = await Promise.all(
      [
        `getPm25byAmphoe?pv_idn=${PROVINCE}`,
        `getPM25byAmphoe24hrs?ap_idn=${DISTRICT}`,
        `pred/getPM25byAmphoe?ap_idn=${DISTRICT}`,
      ].map((path) => answer(fetch, path, deadline.signal)),
    );
  } finally {
    clearTimeout(timer);
  }
  if (!Array.isArray(amphoe.data)) malformed("no data");
  const row = amphoe.data.find((r: { ap_idn?: unknown } | null) => r?.ap_idn === DISTRICT);
  if (!row) malformed(`no row of ${DISTRICT}`);
  const at = thaiTime(row.dt);
  const avg24 = valueOf(row.pm25Avg24hr);
  const last_hour = valueOf(row.pm25);
  // A pair whose time is not one of the 24 hours is left out (SCHEMA §12.1)
  const byHour = new Map(pairsOf(history.graphHistory24hrs).map((h) => [h.at, h.value]));
  return {
    at,
    avg24,
    level: pm25Level(avg24),
    over: pm25Over(avg24),
    last_hour,
    hours: Array.from({ length: 24 }, (_, i) => {
      const hour = hourBefore(at, 23 - i);
      return { at: hour, value: byHour.get(hour) ?? null };
    }),
    forecast: pairsOf(forecast.graphPredictByHrs),
  };
}

/** The hour of a time of Pm25Live as the page writes it, "13:00 น." */
export function pm25Hour(at: string): string {
  return `${at.slice(11, 16)} น.`;
}

/**
 * An hour of the hourly chart as its accessible name and tooltip say it: the
 * day and the hour, then the value, or ไม่มีข้อมูล for an hour GISTDA lacks,
 * "3 ธ.ค. 13:00 น. · 19.7 µg/m³"
 */
export function pm25HourLabel({ at, value }: { at: string; value: number | null }): string {
  const day = `${+at.slice(8, 10)} ${pm25MonthName(at.slice(0, 7))}`;
  return `${day} ${pm25Hour(at)} · ${value === null ? "ไม่มีข้อมูล" : `${value.toFixed(1)} µg/m³`}`;
}
