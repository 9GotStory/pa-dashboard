"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { BarRect } from "../charts/Bar";
import Pm25Tip, { useTip } from "./Pm25Tip";

/**
 * A column of Pm25Bars: what a screen reader and the tooltip say, the bar's
 * height in % of the column (null = no value, no bar), the classes that
 * paint it (a fill for a bar, a stroke for a dashed one) and whether it is
 * dashed, as a forecast is
 */
type Column = { label: string; height: number | null; paint: string; dashed?: boolean };

/**
 * The bars of the home page's charts (SPEC §9.2): a column a day of the
 * trend, its bar coloured by level, or a column an hour of the ค่าล่าสุด, the
 * hours of forecast dashed; an empty column for a day or an hour without a
 * value. A grid of one Tab stop whose arrow keys, Home and End move between
 * columns, as the ปฏิทินฝุ่น's; each column names its day or hour, and a
 * tooltip shows that name on pointing and on focus, hung inside the plot so it
 * covers no line above it. A bar is 8–10 px wide at 390 px, under the 24 px of
 * a target (SPEC §9.1), so a finger needs no aim: a tap or a horizontal drag
 * anywhere on the plot focuses the nearest column and shows its tooltip, and a
 * vertical swipe still scrolls the page. The chart around draws
 * the axis, the gridlines and the labels and hands over each bar's text and
 * class ready, so the trend, drawn at build time, adds this file alone to the
 * page's JavaScript; gap is the space between the columns, which the labels
 * under them share.
 */
export default function Pm25Bars({ label, bars, gap }: { label: string; bars: Column[]; gap: string }) {
  const grid = useRef<HTMLDivElement>(null);
  // The one column Tab reaches: the first, until a key or a click moves it
  const [stop, setStop] = useState(0);
  const [tip, setTip] = useTip<{ text: string; x: number; y: number }>();

  const cellOf = (target: EventTarget) => (target as Element).closest<HTMLElement>("[data-bar]");
  // focused: shown for the focus on cell, so it stays with the cell when the focus came from the keyboard
  const show = (cell: HTMLElement | null, focused = false) => {
    if (cell === null) return setTip(null);
    const rect = cell.getBoundingClientRect();
    setTip({ text: bars[Number(cell.dataset.bar)].label, x: rect.left + rect.width / 2, y: rect.top }, focused && cell);
  };
  // A finger picks the column nearest it across the plot, the gaps between columns included
  const pick = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "touch") return;
    let cell: HTMLElement | null = null;
    // The distance from the finger to cell's middle, the least so far
    let least = Infinity;
    for (const c of grid.current!.querySelectorAll<HTMLElement>("[data-bar]")) {
      const r = c.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - e.clientX);
      if (d < least) [cell, least] = [c, d];
    }
    cell!.focus({ preventScroll: true });
    // The tooltip again for a column focused already, which a scroll since may have hidden
    show(cell);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number> = { ArrowLeft: stop - 1, ArrowRight: stop + 1, Home: 0, End: bars.length - 1 };
    const next = moves[e.key];
    if (next === undefined || next < 0 || next >= bars.length) return;
    e.preventDefault();
    setStop(next);
    grid.current?.querySelector<HTMLElement>(`[data-bar="${next}"]`)?.focus();
  };
  // The day or hour, then the value (and level) or ไม่มีข้อมูล, as the label joins them
  const [when, ...what] = tip ? tip.text.split(" · ") : [];

  return (
    <>
      <div
        ref={grid}
        role="grid"
        aria-label={label}
        aria-readonly="true"
        onKeyDown={onKeyDown}
        onPointerOver={(e) => e.pointerType !== "touch" && show(cellOf(e.target))}
        onPointerLeave={(e) => e.pointerType !== "touch" && setTip(null)}
        onPointerDown={(e) => {
          // No mouse events after a tap, whose mousedown would move the focus to the column under the finger, or off
          // the grid from a gap
          if (e.pointerType === "touch") e.preventDefault();
          pick(e);
        }}
        onPointerMove={pick}
        // The page took the touch for a scroll: no column stays picked
        onPointerCancel={(e) =>
          e.pointerType === "touch" &&
          grid.current!.contains(document.activeElement) &&
          (document.activeElement as HTMLElement).blur()
        }
        onFocus={(e) => {
          // A column focused by a click or tap becomes the Tab stop too
          const cell = cellOf(e.target);
          if (cell) setStop(Number(cell.dataset.bar));
          show(cell, true);
        }}
        onBlur={() => setTip(null)}
        // A vertical swipe scrolls and a pinch zooms; a horizontal drag stays with the grid
        className="absolute inset-0 touch-pan-y touch-pinch-zoom"
      >
        <div role="row" className={`flex h-full items-end ${gap}`}>
          {bars.map((bar, i) => (
            <span
              key={i}
              role="gridcell"
              data-bar={i}
              tabIndex={i === stop ? 0 : -1}
              aria-label={bar.label}
              className="h-full min-w-0 flex-1 rounded-t-[3px] outline-offset-1 hover:outline-2 hover:outline-dc-brand-deep focus-visible:outline-2 focus-visible:outline-dc-brand-deep pointer-coarse:focus:outline-2 pointer-coarse:focus:outline-dc-brand-deep"
            >
              {bar.height !== null &&
                (bar.dashed ? (
                  // A dashed rect is whole; the padding keeps its stroke, half outside its edges, inside the column
                  <span aria-hidden="true" className="block h-full p-[0.75px]">
                    <svg className="block h-full w-full overflow-visible">
                      <BarRect
                        y={`${100 - bar.height}%`}
                        width="100%"
                        height={`${bar.height}%`}
                        rx="3"
                        className={bar.paint}
                      />
                    </svg>
                  </span>
                ) : (
                  // The rect runs on past the column's foot, where the svg cuts it off: only its top corners are round
                  <svg aria-hidden="true" className="block h-full w-full">
                    <BarRect y={`${100 - bar.height}%`} width="100%" height="100%" rx="3" className={bar.paint} />
                  </svg>
                ))}
            </span>
          ))}
        </div>
      </div>
      {tip && (
        <Pm25Tip at={tip} below>
          <span className="block font-semibold">{when}</span>
          {what.join(" · ")}
        </Pm25Tip>
      )}
    </>
  );
}
