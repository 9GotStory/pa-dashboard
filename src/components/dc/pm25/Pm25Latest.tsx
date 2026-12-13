"use client";

import { RotateCw } from "lucide-react";
import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { PULSE, PULSE_TRANSITION, STILL_SHOWN } from "@/lib/dc/motion";
import { PM25_LEVELS } from "@/lib/dc/pm25-level";
import { isPm25Stale, pm25At, pm25When } from "@/lib/dc/pm25-live";
import type { Pm25Live, Pm25Stale } from "@/lib/dc/types";
import { PressButton } from "../Press";
import { LEVEL_GROUND, SWATCH } from "./Pm25LevelKey";
import usePm25Live, { retryPm25Live } from "./usePm25Live";

// The hourly chart's plot height, which ChartSpace keeps before it shows
const PLOT_HEIGHT = "h-28 sm:h-32";
// What a line shows while there is no value yet, so it keeps its height
const BLANK = "\u00a0";
// The ค่าล่าสุด's column: above the trend on a phone, to its left from lg
const COLUMN = "border-b border-dc-border-subtle px-4 py-4 sm:px-5 lg:w-2/5 lg:shrink-0 lg:border-r lg:border-b-0";
// A grey block of the skeleton, as ReportLoading's (F91): a line's, and its boxes' corners for the chart's
const BONE = "rounded bg-dc-surface-muted";

// The hourly chart, in a chunk of its own loaded once GISTDA has answered, so
// the JavaScript the home page's HTML loads keeps within SPEC §9.6, as the
// sections of รายงาน PM2.5 under its ปฏิทินฝุ่น (F104); ChartSpace keeps its
// place until it shows.
const Pm25HourChart = dynamic(() => import("./Pm25HourChart"), { loading: () => <ChartSpace /> });

/**
 * The ค่าล่าสุด of the คุณภาพอากาศ section (SPEC §9.2, ADR-0020), the
 * page's one result of GISTDA's reads (usePm25Live): the ค่าเฉลี่ย 24
 * ชั่วโมง with its level, เกินมาตรฐาน or not and its time, the latest hour,
 * and the hourly chart. Until the first read answers, its place is kept with
 * the same lines left blank under grey blocks that dim and come back (still
 * for a viewer who asks for reduced motion), so the trend does not move when
 * it comes (F111); when a read fails, one line in its place says so and
 * points to GISTDA, and when it finds a ค่าค้าง, one line says since when
 * GISTDA has had no new value and points to GISTDA (F120), no figure, until a
 * later read answers with a value. Either line ends in ลองอีกครั้ง (F121),
 * which reads at once for every part of the page: the line stays while it
 * waits, the button says กำลังโหลด… and a press does nothing, then the
 * result takes the line's place, a screen reader hears it, and focus, lost
 * with the button when a value comes, goes to the ค่าล่าสุด's heading.
 */
export default function Pm25Latest() {
  const live = usePm25Live();
  const [waiting, setWaiting] = useState(false);
  // The result the last ลองอีกครั้ง answered with, which the status region announces while it is still the one shown
  const [answered, setAnswered] = useState<{ result: Pm25Live | Pm25Stale | null | undefined }>();
  const heading = useRef<HTMLHeadingElement>(null);
  // Once a ลองอีกครั้ง answers with a value its button is gone, so focus, unless the viewer moved it, goes to the heading
  useEffect(() => {
    const result = answered?.result;
    if (result && !isPm25Stale(result) && document.activeElement === document.body)
      heading.current?.focus({ preventScroll: true });
  }, [answered]);
  const retry = async () => {
    setWaiting(true);
    // Emptied first, so a result the same as the last is heard again
    setAnswered(undefined);
    const result = await retryPm25Live();
    setAnswered({ result });
    setWaiting(false);
  };
  return (
    <>
      <span role="status" className="sr-only">
        {answered && answered.result === live ? announcement(live) : ""}
      </span>
      {live === null || (live && isPm25Stale(live)) ? (
        <GistdaLine waiting={waiting} onRetry={retry}>
          {gistdaLineText(live)}
        </GistdaLine>
      ) : (
        <Values live={live} heading={heading} />
      )}
    </>
  );
}

/** Why there is no value, as the line in the ค่าล่าสุด's place says it: ดึงไม่สำเร็จ, or a ค่าค้าง since its time */
function gistdaLineText(result: Pm25Stale | null): string {
  return result ? `GISTDA ยังไม่มีค่าใหม่ตั้งแต่ ${pm25When(result.at)}` : "ค่าล่าสุดจาก GISTDA ยังโหลดไม่ได้";
}

/** What a screen reader hears of the result of ลองอีกครั้ง: the value, or the line in its place */
function announcement(result: Pm25Live | Pm25Stale | null | undefined): string {
  if (result && !isPm25Stale(result))
    return `โหลดค่าล่าสุดแล้ว: ค่าเฉลี่ย 24 ชั่วโมง ${result.avg24.toFixed(1)} µg/m³ ${PM25_LEVELS[result.level - 1].name}`;
  return gistdaLineText(result ?? null);
}

/** The ค่าล่าสุด with its values, or, before the first read answers, its lines left blank under the skeleton */
function Values({ live, heading }: { live: Pm25Live | undefined; heading: RefObject<HTMLHeadingElement | null> }) {
  return (
    <div aria-hidden={live ? undefined : true} className={`relative ${COLUMN}`}>
      {!live && <Skeleton />}
      <div className={live ? undefined : "invisible"}>
        {/* Each line keeps to one line, so the blank lines before the first read are as tall as the lines after it */}
        <h3
          ref={heading}
          tabIndex={-1}
          className="flex flex-col font-prompt text-base font-semibold text-dc-brand-deep sm:flex-row sm:items-baseline sm:gap-2"
        >
          ค่าเฉลี่ย 24 ชั่วโมง
          <span className="font-dc text-xs font-normal whitespace-nowrap text-dc-text-secondary">
            {live ? pm25At(live.at) : BLANK}
          </span>
        </h3>
        <p className="mt-2 font-prompt text-[48px] leading-none font-bold whitespace-nowrap text-dc-brand-deep tabular-nums sm:text-[56px]">
          {live ? live.avg24.toFixed(1) : BLANK}{" "}
          <small className="font-dc text-sm font-medium text-dc-text-secondary">µg/m³</small>
        </p>
        <p className="mt-2 flex items-center gap-1.5 text-sm whitespace-nowrap text-dc-text-secondary">
          <span aria-hidden="true" className={`${SWATCH} ${live ? LEVEL_GROUND[live.level - 1] : ""}`} />
          <span>
            <b className="font-semibold text-dc-brand-deep">{live ? PM25_LEVELS[live.level - 1].name : BLANK}</b>
            {live && ` · ${live.over ? "เกินมาตรฐาน" : "ไม่เกินมาตรฐาน"}`}
          </span>
        </p>
        <p className="mt-1 text-sm whitespace-nowrap text-dc-text-secondary tabular-nums">
          ชั่วโมงล่าสุด <b className="font-semibold text-dc-brand-deep">{live ? live.last_hour.toFixed(1) : BLANK}</b> µg/m³
        </p>
        <h4 className="mt-5 font-prompt text-sm font-semibold text-dc-brand-deep">
          รายชั่วโมง{" "}
          <span className="ml-1 font-dc text-xs font-normal text-dc-text-secondary">
            24 ชั่วโมงล่าสุด และคาดการณ์ 3 ชั่วโมง
          </span>
        </h4>
        {live ? <Pm25HourChart live={live} plotHeight={PLOT_HEIGHT} /> : <ChartSpace />}
      </div>
    </div>
  );
}

/**
 * The one line in the ค่าล่าสุด's place when there is no value to show,
 * saying why, then a link to GISTDA's site, then ลองอีกครั้ง (F121): while
 * waiting it says กำลังโหลด…, as wide, and a press does nothing;
 * aria-disabled, not disabled, so focus stays on it
 */
function GistdaLine({ children, waiting, onRetry }: { children: ReactNode; waiting: boolean; onRetry: () => void }) {
  return (
    <div className={`text-sm ${COLUMN}`}>
      <p className="inline text-dc-text-secondary">
        {children} · ดูที่{" "}
        <a
          href="https://pm25.gistda.or.th/"
          className="text-dc-brand-primary underline underline-offset-2 transition-colors hover:text-dc-brand-accent active:text-dc-brand-deep"
        >
          pm25.gistda.or.th
        </a>
      </p>{" "}
      {/* Not a link in a sentence, so it takes SPEC §9.1's targets, 24px and 44px on touch; set off from the link, so its focus ring clears it */}
      <PressButton
        type="button"
        aria-disabled={waiting}
        onClick={waiting ? undefined : onRetry}
        className={`ml-1.5 inline-flex min-h-6 items-center gap-1 font-bold whitespace-nowrap pointer-coarse:min-h-11 ${waiting ? "cursor-progress text-dc-text-secondary" : "text-dc-brand-primary transition-colors hover:text-dc-brand-accent hover:underline active:text-dc-brand-deep"}`}
      >
        <RotateCw aria-hidden="true" className="size-3.5 shrink-0" />
        {/* Both labels in one cell, so the button is as wide as the longer one whichever shows */}
        <span className="grid">
          <span className={`col-start-1 row-start-1 ${waiting ? "invisible" : ""}`}>ลองอีกครั้ง</span>
          <span className={`col-start-1 row-start-1 ${waiting ? "" : "invisible"}`}>กำลังโหลด…</span>
        </span>
      </PressButton>
    </div>
  );
}

/**
 * The grey blocks over the blank lines before the first read, in the rough
 * shape of the lines and the chart: laid over them, so the place they keep
 * is as tall as the lines with values
 */
function Skeleton() {
  const reduce = useReducedMotion();
  return (
    // Shown in the HTML at the first keyframe, opacity 1, and pulse once Motion's features load, as ReportLoading
    <m.div
      animate={reduce ? STILL_SHOWN : PULSE}
      transition={reduce ? undefined : PULSE_TRANSITION}
      className="absolute inset-0 flex flex-col px-4 py-4 sm:px-5"
    >
      <div className={`h-5 w-40 ${BONE}`} />
      <div className={`mt-3 h-12 w-44 sm:h-14 ${BONE}`} />
      <div className={`mt-3 h-4 w-48 ${BONE}`} />
      <div className={`mt-2 h-4 w-40 ${BONE}`} />
      <div className={`mt-6 h-4 w-56 max-w-full ${BONE}`} />
      <div className="mt-4 min-h-0 flex-1 rounded-[9px] bg-dc-surface-muted" />
    </m.div>
  );
}

/** The space of the hourly chart before it shows: its plot and its line of hours, as tall as Pm25HourChart's */
function ChartSpace() {
  return (
    <div aria-hidden="true" className="mt-6">
      <div className={PLOT_HEIGHT} />
      <div className="mt-1.5 text-xs">{BLANK}</div>
    </div>
  );
}
