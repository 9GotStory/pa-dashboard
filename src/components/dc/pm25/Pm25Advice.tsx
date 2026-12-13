"use client";

import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { PULSE, PULSE_TRANSITION, STILL_SHOWN } from "@/lib/dc/motion";
import { AIR4THAI_ADVICE, pm25Advice } from "@/lib/dc/pm25-advice";
import { PM25_LEVELS } from "@/lib/dc/pm25-level";
import { isPm25Stale } from "@/lib/dc/pm25-live";
import { PressA } from "../Press";
import usePm25Live from "./usePm25Live";

// The row: the frame's last, its full width, under the ค่าล่าสุด and the trend
const ROW = "border-t border-dc-border-subtle px-4 py-4 sm:px-5";
// A grey line of the skeleton, as Pm25Latest's (F91)
const BONE = "h-4 rounded bg-dc-surface-muted";

/**
 * The คำแนะนำสุขภาพ of the คุณภาพอากาศ section (SPEC §9.2, ADR-0020, F113):
 * กรมควบคุมมลพิษ's words for the ระดับคุณภาพอากาศ of the ค่าเฉลี่ย 24
 * ชั่วโมง in the page's one result of GISTDA's reads (usePm25Live), so it
 * changes when the value changes level; ประชาชนทั่วไป's, then ประชาชนกลุ่มเสี่ยง's,
 * side by side from sm. The level keeps GISTDA's name. Two grey lines until
 * the first read answers (still for a viewer who asks for reduced motion);
 * no row when a read fails or finds a ค่าค้าง (F120).
 */
export default function Pm25Advice() {
  const live = usePm25Live();
  const reduce = useReducedMotion();
  if (live === null || (live && isPm25Stale(live))) return null;
  if (live === undefined)
    return (
      <div aria-hidden="true" className={ROW}>
        {/* Shown in the HTML at the first keyframe, opacity 1, and pulse once Motion's features load, as Pm25Latest's */}
        <m.div animate={reduce ? STILL_SHOWN : PULSE} transition={reduce ? undefined : PULSE_TRANSITION}>
          <div className={`w-40 ${BONE}`} />
          <div className={`mt-3 w-full max-w-md ${BONE}`} />
        </m.div>
      </div>
    );
  const groups = pm25Advice(live.level);
  return (
    <div className={ROW}>
      <h3 className="font-prompt text-base font-semibold text-dc-brand-deep">
        คำแนะนำสุขภาพเมื่อคุณภาพอากาศ{PM25_LEVELS[live.level - 1].name}{" "}
        {/* Not a link in a sentence, so it takes SPEC §9.1's targets, 24px and 44px on touch, and shrinks while pressed */}
        <span className="font-dc text-xs font-normal text-dc-text-secondary">
          (
          <PressA
            href={AIR4THAI_ADVICE}
            className="inline-flex min-h-6 items-center text-dc-brand-primary underline underline-offset-2 transition-colors hover:text-dc-brand-accent active:text-dc-brand-deep pointer-coarse:min-h-11"
          >
            กรมควบคุมมลพิษ
          </PressA>
          )
        </span>
      </h3>
      {/* text-pretty: without it, at 390px, มีผลต่อสุขภาพ's second line ends with PM2.5 alone on a line (F125) */}
      <div
        className={`mt-2 grid gap-x-6 gap-y-3 text-sm text-pretty text-dc-text-secondary ${groups.length > 1 ? "sm:grid-cols-2" : ""}`}
      >
        {groups.map((group) => (
          <div key={group.who ?? ""}>
            {group.who && <p className="font-semibold text-dc-brand-deep">{group.who}</p>}
            {group.lines.length === 1 ? (
              <p>{group.lines[0]}</p>
            ) : (
              <ul className="list-disc pl-5">
                {group.lines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
