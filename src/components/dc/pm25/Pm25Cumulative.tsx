"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { pm25Area, pm25Date, pm25MonthName, pm25SlotDate } from "@/lib/dc/pm25";
import type { Pm25Report } from "@/lib/dc/types";
import Pm25Tip, { useTip } from "./Pm25Tip";

/** The plot's height in px, and the step of its axis in days */
const HEIGHT = 240;
const STEP = 20;
/** The least space between two end labels, in px, and how near two line ends are, in % of the width, to share it */
const LABEL_GAP = 16;
const NEAR = 30;

/** A year's count on a slot as the tooltip and the slider's value say it: a slot outside the data has none */
const countText = (c: number | null) => (c === null ? "นอกช่วงข้อมูล" : `${c} วัน`);

/**
 * วันที่เกินมาตรฐานสะสม (SPEC §9.4.2): a line a ปีงบประมาณ of the days over
 * counted from 1 ต.ค., on the slots of the year (Pm25Year's cumulative), the
 * year picked dark and the others grey; a year without a day with data has no
 * line. A label at each line's end names its year and days, moved down when
 * it would sit on another's. Pointing or a tap shows a line across the plot
 * and a tooltip of every year on that day; the plot is a slider that the arrow
 * keys, Page Up/Down, Home and End move, its value read out the same way.
 * The text is HTML beside an SVG that stretches to the plot, so the text keeps
 * its size at every width.
 */
export default function Pm25Cumulative({ report }: { report: Pm25Report }) {
  const { by_year, query } = report;
  const plot = useRef<HTMLDivElement>(null);
  const lines = by_year
    .filter((y) => y.stats.days > 0)
    .map((y) => {
      const end = y.cumulative.findLastIndex((c) => c !== null);
      return { year: y.year, picked: y.year === query.year, cumulative: y.cumulative, end, total: y.stats.over };
    });
  const pickedYear = by_year.find((y) => y.year === query.year)!;
  // 366 when a year has 29 ก.พ.: every line on the same slots, 1 ต.ค. at the left
  const slots = Math.max(...by_year.map((y) => y.cumulative.length));
  const axisMax = Math.max(STEP, Math.ceil(Math.max(...lines.map((l) => l.total)) / STEP) * STEP);
  const xOf = (slot: number) => (slot / (slots - 1)) * 100;
  const yOf = (count: number) => (1 - count / axisMax) * 100;
  const ticks = Array.from({ length: axisMax / STEP + 1 }, (_, k) => k * STEP);
  // The first slot of every other month of the year picked, ต.ค. first
  const months = pickedYear.calendar
    .map((m, i) => ({ month: m.month, slot: pickedYear.calendar.slice(0, i).reduce((n, p) => n + p.days.length, 0) }))
    .filter((_, i) => i % 2 === 0);

  // End labels from the top down, each at least LABEL_GAP below one whose line ends near it
  const labels: { year: string; picked: boolean; total: number; left: number; top: number }[] = [];
  for (const l of [...lines].sort((a, b) => b.total - a.total)) {
    const want = (yOf(l.total) / 100) * HEIGHT;
    const near = labels.filter((p) => Math.abs(p.left - xOf(l.end)) < NEAR).map((p) => p.top + LABEL_GAP);
    labels.push({ ...l, left: xOf(l.end), top: Math.max(want, ...near) });
  }

  // The slot the slider is on: the last day with data of the year picked, until pointing or a key moves it
  const pickedEnd = lines.find((l) => l.picked)?.end ?? 0;
  const [slot, setSlot] = useState(pickedEnd);
  const [tip, setTip] = useTip<{ slot: number; x: number; y: number }>();
  const last = pickedYear.cumulative.length - 1;
  // focused: the slider, when its focus showed the tooltip, which then stays with it if the focus came from the keyboard
  const show = (s: number, focused?: Element) => {
    const rect = plot.current!.getBoundingClientRect();
    setTip({ slot: s, x: rect.left + (xOf(s) / 100) * rect.width, y: rect.top }, focused);
  };
  // The lines that have slot s: a year of 365 days has no 366th
  const linesAt = (s: number) => lines.filter((l) => s < l.cumulative.length);
  const readout = (s: number) =>
    `${pm25Date(pm25SlotDate(query.year, s))} วันที่ ${s + 1} ของปีงบประมาณ: ` +
    linesAt(s)
      .map((l) => `ปี ${l.year} ${countText(l.cumulative[s])}`)
      .join(", ");

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const s = Math.min(last, Math.max(0, Math.round(((e.clientX - rect.left) / rect.width) * (slots - 1))));
    setSlot(s);
    show(s);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number> = {
      ArrowLeft: slot - 1,
      ArrowDown: slot - 1,
      ArrowRight: slot + 1,
      ArrowUp: slot + 1,
      PageDown: slot - 30,
      PageUp: slot + 30,
      Home: 0,
      End: last,
    };
    if (!(e.key in moves)) return;
    e.preventDefault();
    const s = Math.min(last, Math.max(0, moves[e.key]));
    setSlot(s);
    show(s, e.currentTarget);
  };

  return (
    <section aria-labelledby="pm25-cumulative">
      <h2 id="pm25-cumulative" className="font-prompt text-base font-semibold text-dc-brand-deep">
        วันที่เกินมาตรฐานสะสม
      </h2>
      <p className="mt-1 mb-3 max-w-[70ch] text-sm text-dc-text-secondary">
        วันที่เกินมาตรฐานของ{pm25Area(report)} นับตั้งแต่ 1 ต.ค. ของแต่ละปีงบประมาณ เส้นที่ชันคือช่วงที่เกินมาตรฐานติดกันหลายวัน
        เส้นที่ขึ้นเร็วกว่าคือปีที่ฤดูฝุ่นมาเร็วกว่า ชี้หรือโฟกัสที่กราฟแล้วใช้ปุ่มลูกศรเพื่อดูค่าของแต่ละวัน
      </p>
      <div className="grid max-w-[860px] grid-cols-[1.75rem_minmax(0,1fr)_5.75rem] pt-2">
        <div aria-hidden="true" className="relative" style={{ height: HEIGHT }}>
          {ticks.map((t) => (
            <span
              key={t}
              style={{ top: `${yOf(t)}%` }}
              className="absolute right-1.5 -translate-y-1/2 text-xs text-dc-text-secondary tabular-nums"
            >
              {t}
            </span>
          ))}
        </div>
        <div ref={plot} className="relative" style={{ height: HEIGHT }}>
          <svg
            role="img"
            aria-label={`วันที่เกินมาตรฐานสะสมของ${pm25Area(report)}: ${lines.map((l) => `ปีงบประมาณ ${l.year} ${l.total} วัน`).join(", ")}`}
            viewBox={`0 0 ${slots - 1} 100`}
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full overflow-visible"
          >
            {ticks.map((t) => (
              <line
                key={t}
                x1="0"
                x2={slots - 1}
                y1={yOf(t)}
                y2={yOf(t)}
                vectorEffect="non-scaling-stroke"
                className="stroke-dc-border-subtle"
              />
            ))}
            {/* The year picked last, over the others */}
            {[...lines]
              .sort((a, b) => Number(a.picked) - Number(b.picked))
              .map((l) => (
                <polyline
                  key={l.year}
                  points={l.cumulative.flatMap((c, i) => (c === null ? [] : [`${i},${yOf(c)}`])).join(" ")}
                  fill="none"
                  strokeWidth={l.picked ? 2.5 : 2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  className={l.picked ? "stroke-dc-brand-deep" : "stroke-dc-text-secondary"}
                />
              ))}
          </svg>
          {lines.map((l) => (
            <span
              key={l.year}
              aria-hidden="true"
              style={{ left: `${xOf(l.end)}%`, top: `${yOf(l.total)}%` }}
              className={`absolute size-2 -translate-1/2 rounded-full ring-2 ring-white ${l.picked ? "bg-dc-brand-deep" : "bg-dc-text-secondary"}`}
            />
          ))}
          {labels.map((l) => (
            <span
              key={l.year}
              aria-hidden="true"
              style={{ left: `calc(${l.left}% + 8px)`, top: l.top }}
              className={`absolute -translate-y-1/2 rounded-sm bg-white/85 px-0.5 text-xs whitespace-nowrap tabular-nums ${l.picked ? "font-bold text-dc-brand-deep" : "text-dc-text-secondary"}`}
            >
              {l.year} · {l.total} วัน
            </span>
          ))}
          {tip && (
            <span
              aria-hidden="true"
              style={{ left: `${xOf(tip.slot)}%` }}
              className="pointer-events-none absolute inset-y-0 w-px bg-dc-brand-deep"
            />
          )}
          <div
            role="slider"
            tabIndex={0}
            aria-label={`อ่านวันที่เกินมาตรฐานสะสมรายวัน ปีงบประมาณ ${query.year}`}
            aria-valuemin={1}
            aria-valuemax={last + 1}
            aria-valuenow={slot + 1}
            aria-valuetext={readout(slot)}
            onPointerMove={onPointerMove}
            onPointerDown={onPointerMove}
            onPointerLeave={() => setTip(null)}
            onFocus={(e) => show(slot, e.currentTarget)}
            onBlur={() => setTip(null)}
            onKeyDown={onKeyDown}
            className="absolute inset-0 rounded-sm outline-offset-2 focus-visible:outline-2 focus-visible:outline-dc-brand-deep"
          />
        </div>
        <div />
        <div />
        <div aria-hidden="true" className="relative mt-1.5 h-5">
          {months.map((m) => (
            <span
              key={m.month}
              style={{ left: `${xOf(m.slot)}%` }}
              className="absolute text-xs whitespace-nowrap text-dc-text-secondary"
            >
              {pm25MonthName(m.month)}
            </span>
          ))}
        </div>
      </div>
      {tip && (
        <Pm25Tip at={tip}>
          <span className="block font-semibold">
            {pm25Date(pm25SlotDate(query.year, tip.slot))} (วันที่ {tip.slot + 1} ของปีงบประมาณ)
          </span>
          {linesAt(tip.slot).map((l) => (
            <span key={l.year} className="flex items-center gap-1.5 whitespace-nowrap">
              <span className={`h-0.5 w-3 shrink-0 ${l.picked ? "bg-white" : "bg-white/50"}`} />
              ปี {l.year} · {countText(l.cumulative[tip.slot])}
            </span>
          ))}
        </Pm25Tip>
      )}
    </section>
  );
}
