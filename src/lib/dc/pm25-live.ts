// The reader of the home page's ค่าล่าสุด (SPEC §9.2, ADR-0020): the three
// endpoints of GISTDA's open data list (SCHEMA §12.1), read straight from the
// browser, as the values the page shows, and the one result of those reads
// that every part of the page showing them shares. The one module of
// src/lib/dc/ that fetches from another site (CODING_STANDARDS §4); fetch,
// the page whose tab it watches and the viewer's clock come in from the
// caller, so tests pass stubs.
// No React.

import { pm25Date, pm25Level, pm25MonthName, pm25Over, pm25Round } from "./pm25-level";
import type { Pm25Live, Pm25Stale } from "./types";

const REST = "https://pm25.gistda.or.th/rest/";
// อำเภอสอง as GISTDA numbers it (ap_idn), and its จังหวัด แพร่ (pv_idn)
const DISTRICT = 5406;
const PROVINCE = 54;
// How long a request may take, answer included, before the reader gives up
const TIMEOUT_MS = 10_000;
// How much older than the viewer's clock a value may be before it is a ค่าค้าง (SCHEMA §12.1, ADR-0020)
const STALE_MS = 3 * 60 * 60 * 1000;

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

// How often the ค่าล่าสุด is read again while the tab shows; a return to the
// tab reads at once when the last read is older than this (SPEC §9.2)
const REFRESH_MS = 60 * 60 * 1000;

/**
 * GISTDA's ค่าล่าสุด of อำเภอสอง: the ค่าเฉลี่ย 24 ชั่วโมง, the latest hour,
 * the 24 hours ending on it and the 3 hours of forecast; a ค่าค้าง, its time
 * alone, when that time is more than 3 hours before now(), the viewer's clock
 * as Date.now gives it (SCHEMA §12.1); or null, ดึงไม่สำเร็จ, when a request
 * fails or an answer is not as SCHEMA §12.1 says. Never throws.
 */
export async function readPm25Live(
  fetch: typeof globalThis.fetch,
  now: () => number,
): Promise<Pm25Live | Pm25Stale | null> {
  let live: Pm25Live;
  try {
    live = await read(fetch);
  } catch {
    return null;
  }
  // GISTDA's time is Thai time, UTC+7, so the two compare as instants whatever zone the machine is set to
  const age = now() - Date.parse(`${live.at}:00+07:00`);
  return age > STALE_MS ? { stale: true, at: live.at } : live;
}

/**
 * The ค่าล่าสุด of a page, read by readPm25Live for all its parts at once, so
 * one opening of the page sends GISTDA one set of requests (SPEC §9.2): on
 * the first subscribe, again after the last listener went (the page opened
 * again), every 60 minutes while page's tab shows, and at once
 * on a return to the tab after 60 minutes, by now(), the viewer's clock as
 * Date.now gives it. A read that fails puts null in place of the value it
 * had, and one that finds a ค่าค้าง puts that in its place; the next that
 * answers with a value puts the value back. Only the latest read's answer
 * counts.
 * get(): undefined until the first read answers, then the last read's
 * result. subscribe(): the first listener starts the reads, the last one's
 * removal stops them. retry(), while subscribed: ลองอีกครั้ง (F121), a read
 * at once, from which the 60 minutes count again; resolves once the
 * listeners are told of its answer, or of a later read's.
 */
export function pm25LiveFeed(
  fetch: typeof globalThis.fetch,
  page: EventTarget & { visibilityState: DocumentVisibilityState },
  now: () => number,
) {
  let state: Pm25Live | Pm25Stale | null | undefined;
  let readAt = 0;
  // The reads started, so the answer of an earlier one that comes late is dropped
  let reads = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const listeners = new Set<() => void>();
  // The resolves of the retries waiting for the next answer the listeners are told of
  let retries: (() => void)[] = [];
  const visible = () => page.visibilityState === "visible";
  // A read due in 60 minutes happens if the tab shows then; a hidden tab reads on its return
  const due = () => visible() && read();
  const read = () => {
    readAt = now();
    clearTimeout(timer);
    timer = setTimeout(due, REFRESH_MS);
    const mine = ++reads;
    void readPm25Live(fetch, now).then((answer) => {
      if (mine !== reads) return;
      state = answer;
      for (const listener of listeners) listener();
      const answered = retries;
      retries = [];
      for (const resolve of answered) resolve();
    });
  };
  const onVisibility = () => {
    if (visible() && now() - readAt >= REFRESH_MS) read();
  };
  return {
    get: () => state,
    retry: () =>
      new Promise<void>((resolve) => {
        retries.push(resolve);
        read();
      }),
    subscribe(listener: () => void) {
      listeners.add(listener);
      if (listeners.size === 1) {
        page.addEventListener("visibilitychange", onVisibility);
        // The page opened, or opened again after a visit to another page of the site
        read();
      }
      return () => {
        listeners.delete(listener);
        if (listeners.size > 0) return;
        clearTimeout(timer);
        page.removeEventListener("visibilitychange", onVisibility);
      };
    },
  };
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

/** Whether a result of the reader is a ค่าค้าง, not a value (SCHEMA §12.1) */
export function isPm25Stale(result: Pm25Live | Pm25Stale): result is Pm25Stale {
  return "stale" in result;
}

/** The hour of a time of Pm25Live as the page writes it, "13:00 น." */
export function pm25Hour(at: string): string {
  return `${at.slice(11, 16)} น.`;
}

/** The hour and Thai date of a time of Pm25Live, "13:00 น. · 3 ธ.ค. 2569", as the line of a ค่าค้าง gives it (SPEC §9.2) */
export function pm25When(at: string): string {
  return `${pm25Hour(at)} · ${pm25Date(at.slice(0, 10))}`;
}

/**
 * The time of a value of Pm25Live as the Hero and the ค่าล่าสุด give it (SPEC
 * §9.2), "ณ 13:00 น. · 3 ธ.ค. 2569"
 */
export function pm25At(at: string): string {
  return `ณ ${pm25When(at)}`;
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
