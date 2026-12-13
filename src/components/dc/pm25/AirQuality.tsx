import { ArrowRight } from "lucide-react";
import { PM25_STANDARD, pm25DayLabel, pm25MonthName, pm25Span } from "@/lib/dc/pm25";
import type { HomePm25 } from "@/lib/dc/types";
import { PressLink } from "../Press";
import Pm25Advice from "./Pm25Advice";
import Pm25Bars from "./Pm25Bars";
import Pm25Latest from "./Pm25Latest";
import Pm25LevelKey from "./Pm25LevelKey";

// The plot's height, the axis's and the bars' alike
const PLOT_HEIGHT = "h-36 sm:h-48";
// The space between the columns, the bars' and the dates' alike, so each date sits under its bar
const COLUMN_GAP = "gap-[2px] sm:gap-1";
// The bars' colours by level, the SVG fill of Pm25LevelKey's grounds
const LEVEL_FILL = ["fill-dc-air-1", "fill-dc-air-2", "fill-dc-air-3", "fill-dc-air-4", "fill-dc-air-5"];

/**
 * The คุณภาพอากาศ section of the home page (SPEC §9.2, ADR-0020), rendered at
 * build time from HomePm25, the whole อำเภอ always: the heading and the line
 * that says the values are GISTDA's satellite estimate and that the levels
 * and the standard go by the 24-hour average (F122), the ค่าล่าสุด that
 * Pm25Latest reads from GISTDA in the browser, then the trend of
 * PM2.5 รายวัน over the 30 days ending on the snapshot's last day, as bars
 * coloured by level with the standard line, the key and the line that says
 * what the standard and µg/m³ are (F122), the days over in
 * those 30 days and in the ปีงบประมาณ so far against the same span of the
 * year before, and the link to รายงาน PM2.5; under both, the คำแนะนำสุขภาพ of
 * the ค่าล่าสุด's level that Pm25Advice shows (F113).
 */
export default function AirQuality({ home }: { home: HomePm25 }) {
  const span = pm25Span(home.days[0].date, home.last);
  const figure = "font-semibold text-dc-brand-deep";
  return (
    <section aria-labelledby="air-title" className="mt-8 sm:mt-10">
      <h2 id="air-title" className="font-prompt text-2xl font-bold text-dc-brand-deep sm:text-[32px]">
        คุณภาพอากาศ อำเภอสอง
      </h2>
      <p className="text-sm text-pretty text-dc-text-secondary">
        ค่าประมาณ PM2.5 จากดาวเทียม (GISTDA) เป็นค่าประมาณของทั้งพื้นที่ ไม่ใช่ค่าจากเครื่องวัดในอำเภอ ระดับและค่ามาตรฐานคิดจากค่าเฉลี่ย 24
        ชั่วโมง ไม่ใช่ค่าของชั่วโมงเดียว
      </p>
      <div className="mt-3 rounded-[10px] border border-dc-border-subtle bg-dc-surface">
        {/* The ค่าล่าสุด before the trend: to its left from lg, above it on a phone; one line when its read fails, the trend as wide */}
        <div className="flex flex-col lg:flex-row">
          <Pm25Latest />
          <div className="min-w-0 flex-1 px-4 py-4 sm:px-5">
            <h3 className="font-prompt text-base font-semibold text-dc-brand-deep">
              30 วันล่าสุด <span className="ml-1 font-dc text-xs font-normal text-dc-text-secondary">{span}</span>
            </h3>
            <p className="text-sm text-dc-text-secondary tabular-nums">
              เกินมาตรฐาน <b className={figure}>{home.recent.over}</b> วัน จาก {home.recent.days} วันที่มีข้อมูล
            </p>
            <DayChart home={home} span={span} />
            <div className="mt-3">
              <Pm25LevelKey />
            </div>
            <p className="mt-2 text-sm text-pretty text-dc-text-secondary">
              มาตรฐาน {PM25_STANDARD} µg/m³ (ไมโครกรัมต่อลูกบาศก์เมตร) คือค่ามาตรฐานเฉลี่ย 24 ชั่วโมงของกรมควบคุมมลพิษ
            </p>
            <p className="mt-4 border-t border-dc-border-subtle pt-3 text-sm text-dc-text-secondary tabular-nums">
              ปีงบประมาณ {home.year} ตั้งแต่ 1 ต.ค. {Number(home.year) - 1}: เกินมาตรฐาน{" "}
              <b className={figure}>{home.year_to_date.over}</b> วัน จาก {home.year_to_date.days} วันที่มีข้อมูล
              {home.previous && (
                <>
                  {" "}
                  · ช่วงเดียวกันของปีก่อน <b className={figure}>{home.previous.over}</b> วัน
                </>
              )}
            </p>
            <PressLink
              href="/reports/pm25"
              className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-dc-brand-primary hover:underline"
            >
              เปิดรายงาน PM2.5
              <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
            </PressLink>
          </div>
        </div>
        <Pm25Advice />
      </div>
    </section>
  );
}

/**
 * The bars of the 30 days on a scale from 0 to 50, or to the next 25 above
 * the highest value, with a gridline every 25, the line "มาตรฐาน 37.5" over
 * the bars and a date under every seventh day back from the last. The axis,
 * the lines and the dates are drawn here; Pm25Bars, in the browser, adds
 * the tooltip and the keys. A screen reader reads the days from the bars'
 * names, so it skips the rest.
 */
function DayChart({ home, span }: { home: HomePm25; span: string }) {
  const top = Math.max(50, Math.ceil(Math.max(PM25_STANDARD, ...home.days.map((d) => d.value ?? 0)) / 25) * 25);
  const ticks = Array.from({ length: top / 25 + 1 }, (_, k) => k * 25);
  // A value's height on the scale, in % of the plot
  const percentOf = (v: number) => (v / top) * 100;
  return (
    <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-2">
      <div aria-hidden="true" className={`relative w-6 ${PLOT_HEIGHT}`}>
        {ticks.map((t) => (
          <span
            key={t}
            style={{ bottom: `${percentOf(t)}%` }}
            className="absolute right-0 translate-y-1/2 text-xs leading-none text-dc-text-secondary tabular-nums"
          >
            {t}
          </span>
        ))}
      </div>
      <div className={`relative ${PLOT_HEIGHT}`}>
        {ticks.map((t) => (
          <span
            key={t}
            aria-hidden="true"
            style={{ bottom: `${percentOf(t)}%` }}
            className="absolute inset-x-0 border-t border-dc-border-subtle"
          />
        ))}
        <Pm25Bars
          gap={COLUMN_GAP}
          label={`PM2.5 รายวันของทั้งอำเภอสอง ${span} · มาตรฐาน ${PM25_STANDARD} µg/m³`}
          bars={home.days.map((day) => ({
            label: pm25DayLabel(day),
            height: day.value === null ? null : percentOf(day.value),
            paint: day.level === null ? "" : LEVEL_FILL[day.level - 1],
          }))}
        />
        <span
          aria-hidden="true"
          style={{ bottom: `${percentOf(PM25_STANDARD)}%` }}
          className="pointer-events-none absolute inset-x-0 border-t border-dc-brand-deep"
        />
        {/* Its own ground, so a bar under it never changes its colour pair */}
        <span
          aria-hidden="true"
          style={{ bottom: `${percentOf(PM25_STANDARD)}%` }}
          className="pointer-events-none absolute right-0 mb-1 bg-dc-surface px-1 text-xs leading-tight font-semibold text-dc-brand-deep"
        >
          มาตรฐาน {PM25_STANDARD}
        </span>
      </div>
      <span />
      <div aria-hidden="true" className={`mt-1.5 flex ${COLUMN_GAP}`}>
        {home.days.map((day, i) => (
          <span
            key={day.date}
            className={`flex min-w-0 flex-1 text-xs whitespace-nowrap text-dc-text-secondary ${i === home.days.length - 1 ? "justify-end" : "justify-center"}`}
          >
            {(home.days.length - 1 - i) % 7 === 0
              ? `${Number(day.date.slice(8))} ${pm25MonthName(day.date.slice(0, 7))}`
              : ""}
          </span>
        ))}
      </div>
    </div>
  );
}
