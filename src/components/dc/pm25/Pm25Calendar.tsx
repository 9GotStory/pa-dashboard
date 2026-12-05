"use client";

import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type PointerEvent } from "react";
import { PM25_LEVELS, pm25Area, pm25Date, pm25DayLabel, pm25LevelName, pm25MonthName } from "@/lib/dc/pm25";
import type { Pm25CalendarMonth, Pm25Report } from "@/lib/dc/types";
import ScrollBox from "../ScrollBox";

type Day = Pm25CalendarMonth["days"][number];

// The ground of a cell by its level, as whole class names so Tailwind finds them (SPEC §9.1)
const LEVEL_GROUND = ["bg-dc-air-1", "bg-dc-air-2", "bg-dc-air-3", "bg-dc-air-4", "bg-dc-air-5"];
// A day in the data without a value: thin stripes on white, as V0.2's hatch. Tailwind has no utility of a
// repeating gradient, so an arbitrary value; its colour is dc-text-secondary at 35%, as /35 writes it, no new colour
const HATCH =
  "bg-white bg-[image:repeating-linear-gradient(45deg,transparent_0_2px,color-mix(in_oklab,var(--color-dc-text-secondary)_35%,transparent)_2px_3px)] ring-1 ring-inset ring-dc-border-subtle";
// Before the first day of the data or after the last: a faint ground
const OUTSIDE = "bg-dc-surface-muted";

function ground(day: Day): string {
  if (day.range !== "in") return OUTSIDE;
  return day.level === null ? HATCH : LEVEL_GROUND[day.level - 1];
}

// Each row: the month, then 31 columns, a square cell a day (V0.2's .cal)
const ROW = "grid grid-cols-[44px_repeat(31,minmax(16px,1fr))] items-center gap-[2px]";

/**
 * ปฏิทินฝุ่น (SPEC §9.4.2): ต.ค.–ก.ย. of the year picked, a row a month and
 * a cell a day, coloured by level, hatched for a day without a value, faint
 * before the data or after its last day; no cell for a day the month lacks.
 * A grid of one Tab stop whose arrow keys, Home and End move between days;
 * each cell names its day, and a tooltip shows it on pointing and on focus.
 * The legend names every level with its range, the hatch and the faint ground.
 */
export default function Pm25Calendar({ report }: { report: Pm25Report }) {
  const { calendar, query } = report;
  const grid = useRef<HTMLDivElement>(null);
  // The one cell Tab reaches: the first day in the data, until a key moves it
  const [stop, setStop] = useState(() => calendar.flatMap((m) => m.days).find((d) => d.range === "in")!.date);
  const [tip, setTip] = useState<{ day: Day; x: number; y: number } | null>(null);

  // The tooltip is fixed to the screen: a scroll would leave it behind
  useEffect(() => {
    if (tip === null) return;
    const hide = () => setTip(null);
    window.addEventListener("scroll", hide, { capture: true, passive: true });
    return () => window.removeEventListener("scroll", hide, { capture: true });
  }, [tip]);

  const days = new Map(calendar.flatMap((m) => m.days.map((d) => [d.date, d] as const)));
  const show = (el: HTMLElement | null) => {
    const date = el?.dataset.date;
    if (el === null || date === undefined) return setTip(null);
    const rect = el.getBoundingClientRect();
    setTip({ day: days.get(date)!, x: rect.left + rect.width / 2, y: rect.top });
  };
  const cellOf = (target: EventTarget) => (target as Element).closest<HTMLElement>("[data-date]");

  // The day a key moves to from date: a day either side (across months), the same day a month up or down
  // (or that month's last), or the month's first or last day
  const moveTo = (date: string, key: string): string | null => {
    const m = calendar.findIndex((month) => month.month === date.slice(0, 7));
    const d = +date.slice(8) - 1;
    const flat = calendar.flatMap((month) => month.days);
    const at = flat.findIndex((day) => day.date === date);
    const row = (i: number) => calendar[i]?.days;
    switch (key) {
      case "ArrowLeft":
        return flat[at - 1]?.date ?? null;
      case "ArrowRight":
        return flat[at + 1]?.date ?? null;
      case "ArrowUp":
      case "ArrowDown": {
        const next = row(key === "ArrowUp" ? m - 1 : m + 1);
        return next ? next[Math.min(d, next.length - 1)].date : null;
      }
      case "Home":
        return calendar[m].days[0].date;
      case "End":
        return calendar[m].days.at(-1)!.date;
      default:
        return null;
    }
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const next = moveTo(stop, e.key);
    if (next === null) return;
    e.preventDefault();
    setStop(next);
    grid.current?.querySelector<HTMLElement>(`[data-date="${next}"]`)?.focus();
  };

  return (
    <section aria-labelledby="pm25-calendar">
      <h2 id="pm25-calendar" className="font-prompt text-base font-semibold text-dc-brand-deep">
        ปฏิทินฝุ่น
      </h2>
      <p className="mt-1 mb-3 text-sm text-dc-text-secondary">
        {pm25Area(report)} ปีงบประมาณ {query.year} หนึ่งช่องคือหนึ่งวัน สีคือระดับของ PM2.5 รายวัน ชี้หรือโฟกัสที่ช่องเพื่อดูค่า
      </p>
      <Legend />
      <ScrollBox
        label={`ปฏิทินฝุ่น ปีงบประมาณ ${query.year}`}
        className="mt-3 pb-1"
        hintClassName="mt-1"
        hint="ปัดปฏิทินซ้ายหรือขวาเพื่อดูวันอื่น"
      >
        <div
          ref={grid}
          role="grid"
          aria-label={`ปฏิทินฝุ่นของ${pm25Area(report)} ปีงบประมาณ ${query.year}`}
          aria-readonly="true"
          onKeyDown={onKeyDown}
          onPointerOver={(e: PointerEvent<HTMLDivElement>) => show(cellOf(e.target))}
          onPointerLeave={() => setTip(null)}
          onFocus={(e: FocusEvent<HTMLDivElement>) => {
            // A cell focused by a click becomes the Tab stop too
            const cell = cellOf(e.target);
            if (cell?.dataset.date) setStop(cell.dataset.date);
            show(cell);
          }}
          onBlur={() => setTip(null)}
          className="flex max-w-[860px] min-w-[620px] flex-col gap-[2px]"
        >
          {/* The day of the month over its column, every fifth: each cell's name has its date */}
          <div aria-hidden="true" className={ROW}>
            <span />
            {Array.from({ length: 31 }, (_, i) => (
              <span key={i} className="text-center text-xs text-dc-text-secondary tabular-nums">
                {i === 0 || (i + 1) % 5 === 0 ? i + 1 : ""}
              </span>
            ))}
          </div>
          {calendar.map((month) => (
            <div key={month.month} role="row" className={ROW}>
              <span role="rowheader" className="text-xs text-dc-text-secondary">
                {pm25MonthName(month.month)}
              </span>
              {month.days.map((day) => (
                <span
                  key={day.date}
                  role="gridcell"
                  data-date={day.date}
                  tabIndex={day.date === stop ? 0 : -1}
                  aria-label={pm25DayLabel(day)}
                  className={`aspect-square rounded-[3px] outline-offset-1 hover:outline-2 hover:outline-dc-brand-deep focus-visible:outline-2 focus-visible:outline-dc-brand-deep ${ground(day)}`}
                />
              ))}
            </div>
          ))}
        </div>
      </ScrollBox>
      {tip && (
        // Shows what the cell's name says, so screen readers skip it
        <div
          aria-hidden="true"
          style={{ left: Math.min(Math.max(tip.x, 120), window.innerWidth - 120), top: tip.y - 6 }}
          className="pointer-events-none fixed z-20 max-w-[240px] -translate-x-1/2 -translate-y-full rounded-lg bg-dc-brand-deep px-2.5 py-2 text-xs leading-snug text-white shadow-lg"
        >
          <TipText day={tip.day} />
        </div>
      )}
    </section>
  );
}

/** The tooltip of a cell: the date, then the value in µg/m³ and its level, or why there is none */
function TipText({ day }: { day: Day }) {
  return (
    <>
      <span className="block font-semibold">{pm25Date(day.date)}</span>
      {day.range !== "in" ? (
        "นอกช่วงข้อมูล"
      ) : day.value === null || day.level === null ? (
        "ไม่มีข้อมูล"
      ) : (
        <>
          <span className="font-prompt text-sm font-semibold tabular-nums">{day.value.toFixed(1)}</span> µg/m³ ·{" "}
          {pm25LevelName(day.value)}
        </>
      )}
    </>
  );
}

/** คำอธิบายสี: each level's colour with its name and range, the hatch and the faint ground */
function Legend() {
  const swatch = "size-3 shrink-0 rounded-[3px]";
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-dc-text-secondary">
      {PM25_LEVELS.map((l, i) => (
        <li key={l.level} className="flex items-center gap-1.5">
          <span aria-hidden="true" className={`${swatch} ${LEVEL_GROUND[i]}`} />
          {l.name} ({l.range})
        </li>
      ))}
      <li className="flex items-center gap-1.5">
        <span aria-hidden="true" className={`${swatch} ${HATCH}`} />
        ไม่มีข้อมูล
      </li>
      <li className="flex items-center gap-1.5">
        <span aria-hidden="true" className={`${swatch} ${OUTSIDE}`} />
        นอกช่วงข้อมูล
      </li>
    </ul>
  );
}
