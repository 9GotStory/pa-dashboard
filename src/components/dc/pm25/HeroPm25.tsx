"use client";

import { ChevronRight } from "lucide-react";
import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import type { ReactNode } from "react";
import { PULSE, PULSE_TRANSITION, STILL_SHOWN } from "@/lib/dc/motion";
import { isPm25Stale, pm25At } from "@/lib/dc/pm25-live";
import { PressA } from "../Press";
import usePm25Live from "./usePm25Live";

// What a line shows while there is no value yet, so it keeps its height
const BLANK = "\u00a0";
// A grey block of the skeleton, on the Hero's dark ground
const BONE = "rounded bg-dc-highlight-soft/20";

/**
 * The ค่าชั่วโมงล่าสุด of PM2.5 in the Hero's art (SPEC §9.2, ADR-0020 as
 * changed on 9 Dec 2569), from the page's one result of GISTDA's reads
 * (usePm25Live), with its time and a link to the คุณภาพอากาศ section: a
 * short line in the strip of art below lg, a block in place of the tagline
 * (fallback) from lg. No level, colour or advice. Until the first read
 * answers, its place is kept with grey blocks that dim and come back (still
 * for a viewer who asks for reduced motion); when a read fails or finds a
 * ค่าค้าง (F120), the Hero is as before: the tagline, and no text in the
 * strip.
 */
export default function HeroPm25({ fallback }: { fallback: ReactNode }) {
  const live = usePm25Live();
  if (live === null || (live && isPm25Stale(live))) return fallback;
  return (
    <div aria-hidden={live ? undefined : true} className="relative lg:mt-4">
      {!live && <Skeleton />}
      {/* On the art's own ground, so no dot of its pattern lies under a letter (WCAG AA, dc:check) */}
      <div
        className={`flex flex-wrap items-center gap-x-4 bg-dc-brand-dark-surface text-[13px] leading-[1.6] text-dc-highlight-soft lg:block ${live ? "" : "invisible"}`}
      >
        <p className="tabular-nums">
          <span className="text-dc-highlight-soft/75 lg:block">PM2.5 ชั่วโมงล่าสุด</span>{" "}
          <span className="whitespace-nowrap lg:block">
            <b className="font-prompt font-bold lg:text-[40px] lg:leading-[1.3]">
              {live ? live.last_hour.toFixed(1) : BLANK}
            </b>{" "}
            <span className="text-dc-highlight-soft/75">µg/m³</span>
          </span>
          <span className="block whitespace-nowrap text-dc-highlight-soft/75">{live ? pm25At(live.at) : BLANK}</span>
        </p>
        {/* Its focus ring in Selection Mint: the site's Leaf Accent ring is 1.8:1 on Hero Forest, under 3:1 */}
        <PressA
          href="#air-title"
          className="inline-flex min-h-11 items-center gap-1 font-bold hover:underline focus-visible:outline-dc-highlight-soft lg:mt-1"
        >
          ดูคุณภาพอากาศ
          <ChevronRight aria-hidden="true" className="size-4" />
        </PressA>
      </div>
    </div>
  );
}

/** The grey blocks over the blank lines before the first read, in the rough shape of the lines with values */
function Skeleton() {
  const reduce = useReducedMotion();
  return (
    // Shown in the HTML at the first keyframe, opacity 1, and pulse once Motion's features load, as Pm25Latest's
    <m.div
      animate={reduce ? STILL_SHOWN : PULSE}
      transition={reduce ? undefined : PULSE_TRANSITION}
      className="absolute inset-0 flex flex-col gap-1.5 pt-0.5 lg:gap-3"
    >
      <div className={`h-4 w-48 lg:w-32 ${BONE}`} />
      <div className={`hidden h-10 w-40 lg:block ${BONE}`} />
      <div className={`h-4 w-36 ${BONE}`} />
    </m.div>
  );
}
