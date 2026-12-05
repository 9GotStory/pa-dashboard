"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { BarRect } from "../charts/Bar";

/** A day of Pm25DayBars: what a screen reader and the tooltip say, the bar's height in % of the column (null = no value, no bar) and its fill's class */
type DayBar = { label: string; height: number | null; fill: string };

/**
 * The bars of the home page's trend (SPEC §9.2): a column a day, its bar
 * coloured by level, an empty column for a day without a value. A grid of
 * one Tab stop whose arrow keys, Home and End move between days, as the
 * ปฏิทินฝุ่น's; each column names its day, and a tooltip shows that name on
 * pointing and on focus. AirQuality draws the axis, the gridlines and the
 * standard line around it at build time and hands over each bar's text and
 * class ready, so the page's JavaScript gains this file alone; gap is the
 * space between the columns, which the dates under them share.
 */
export default function Pm25DayBars({ label, days, gap }: { label: string; days: DayBar[]; gap: string }) {
  const grid = useRef<HTMLDivElement>(null);
  // The one column Tab reaches: the first day, until a key or a click moves it
  const [stop, setStop] = useState(0);
  const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(null);

  // The tooltip is fixed to the screen: a scroll would leave it behind
  useEffect(() => {
    if (tip === null) return;
    const hide = () => setTip(null);
    window.addEventListener("scroll", hide, { capture: true, passive: true });
    return () => window.removeEventListener("scroll", hide, { capture: true });
  }, [tip]);

  const cellOf = (target: EventTarget) => (target as Element).closest<HTMLElement>("[data-day]");
  const show = (cell: HTMLElement | null) => {
    if (cell === null) return setTip(null);
    const rect = cell.getBoundingClientRect();
    setTip({ text: days[Number(cell.dataset.day)].label, x: rect.left + rect.width / 2, y: rect.top });
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number> = { ArrowLeft: stop - 1, ArrowRight: stop + 1, Home: 0, End: days.length - 1 };
    const next = moves[e.key];
    if (next === undefined || next < 0 || next >= days.length) return;
    e.preventDefault();
    setStop(next);
    grid.current?.querySelector<HTMLElement>(`[data-day="${next}"]`)?.focus();
  };
  // The date, then the value and level or ไม่มีข้อมูล, as pm25DayLabel joins them
  const [date, ...what] = tip ? tip.text.split(" · ") : [];

  return (
    <>
      <div
        ref={grid}
        role="grid"
        aria-label={label}
        aria-readonly="true"
        onKeyDown={onKeyDown}
        onPointerOver={(e) => show(cellOf(e.target))}
        onPointerLeave={() => setTip(null)}
        onFocus={(e) => {
          // A column focused by a click or tap becomes the Tab stop too
          const cell = cellOf(e.target);
          if (cell) setStop(Number(cell.dataset.day));
          show(cell);
        }}
        onBlur={() => setTip(null)}
        className="absolute inset-0"
      >
        <div role="row" className={`flex h-full items-end ${gap}`}>
          {days.map((day, i) => (
            <span
              key={i}
              role="gridcell"
              data-day={i}
              tabIndex={i === stop ? 0 : -1}
              aria-label={day.label}
              className="h-full min-w-0 flex-1 rounded-t-[3px] outline-offset-1 hover:outline-2 hover:outline-dc-brand-deep focus-visible:outline-2 focus-visible:outline-dc-brand-deep"
            >
              {day.height !== null && (
                // The rect runs on past the column's foot, where the svg cuts it off: only its top corners are round
                <svg aria-hidden="true" className="block h-full w-full">
                  <BarRect y={`${100 - day.height}%`} width="100%" height="100%" rx="3" className={day.fill} />
                </svg>
              )}
            </span>
          ))}
        </div>
      </div>
      {tip && (
        // Shows what the column's name says, so screen readers skip it
        <div
          aria-hidden="true"
          style={{ left: Math.min(Math.max(tip.x, 120), window.innerWidth - 120), top: tip.y - 6 }}
          className="pointer-events-none fixed z-20 max-w-[240px] -translate-x-1/2 -translate-y-full rounded-lg bg-dc-brand-deep px-2.5 py-2 text-xs leading-snug text-white shadow-lg"
        >
          <span className="block font-semibold">{date}</span>
          {what.join(" · ")}
        </div>
      )}
    </>
  );
}
