"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { PM25_LEVELS, pm25Date } from "@/lib/dc/pm25-level";
import { pm25Hour, readPm25Live } from "@/lib/dc/pm25-live";
import type { Pm25Live } from "@/lib/dc/types";
import { LEVEL_GROUND, SWATCH } from "./Pm25LevelKey";

// How often the ค่าล่าสุด is read again while the tab shows; a return to the
// tab reads at once when the last read is older than this (SPEC §9.2)
const REFRESH_MS = 60 * 60 * 1000;
// The hourly chart's plot height, which ChartSpace keeps before it shows
const PLOT_HEIGHT = "h-28 sm:h-32";
// What a line shows while there is no value yet, so it keeps its height
const BLANK = "\u00a0";

// The hourly chart, in a chunk of its own loaded once GISTDA has answered, so
// the JavaScript the home page's HTML loads keeps within SPEC §9.6, as the
// sections of รายงาน PM2.5 under its ปฏิทินฝุ่น (F104); ChartSpace keeps its
// place until it shows.
const Pm25HourChart = dynamic(() => import("./Pm25HourChart"), { loading: () => <ChartSpace /> });

/**
 * The ค่าล่าสุด of the คุณภาพอากาศ section (SPEC §9.2, ADR-0020), read from
 * GISTDA in the browser by pm25-live.ts: when the page opens, every 60
 * minutes while the tab shows, and at once on a return to the tab after 60
 * minutes. The ค่าเฉลี่ย 24 ชั่วโมง with its level, เกินมาตรฐาน or not and
 * its time, the latest hour, and the hourly chart. Until the first read
 * answers, its place is kept with the same lines left blank, so the trend
 * does not move when it comes; when a read fails it is gone, the trend
 * filling the row, until a later read answers.
 */
export default function Pm25Latest() {
  // undefined while the first read is on its way, null while hidden
  const [live, setLive] = useState<Pm25Live | null>();
  useEffect(() => {
    let gone = false;
    let readAt = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const read = () => {
      readAt = Date.now();
      clearTimeout(timer);
      // The next read in 60 minutes if the tab shows then; a hidden tab reads on its return
      timer = setTimeout(() => document.visibilityState === "visible" && read(), REFRESH_MS);
      void readPm25Live(fetch).then((answer) => !gone && setLive(answer));
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible" && Date.now() - readAt >= REFRESH_MS) read();
    };
    read();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      gone = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  if (live === null) return null;
  return (
    <div
      aria-hidden={live ? undefined : true}
      className={`border-b border-dc-border-subtle px-4 py-4 sm:px-5 lg:w-2/5 lg:shrink-0 lg:border-r lg:border-b-0${live ? "" : " invisible"}`}
    >
      {/* Each line keeps to one line, so the blank lines before the first read are as tall as the lines after it */}
      <h3 className="flex flex-col font-prompt text-base font-semibold text-dc-brand-deep sm:flex-row sm:items-baseline sm:gap-2">
        ค่าเฉลี่ย 24 ชั่วโมง
        <span className="font-dc text-xs font-normal whitespace-nowrap text-dc-text-secondary">
          {live ? `ณ ${pm25Hour(live.at)} · ${pm25Date(live.at.slice(0, 10))}` : BLANK}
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
        <span className="ml-1 font-dc text-xs font-normal text-dc-text-secondary">24 ชั่วโมงล่าสุด และคาดการณ์ 3 ชั่วโมง</span>
      </h4>
      {live ? <Pm25HourChart live={live} plotHeight={PLOT_HEIGHT} /> : <ChartSpace />}
    </div>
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
