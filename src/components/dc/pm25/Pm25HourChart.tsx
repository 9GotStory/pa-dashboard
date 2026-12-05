import { pm25HourLabel } from "@/lib/dc/pm25-live";
import type { Pm25Live } from "@/lib/dc/types";
import Pm25Bars from "./Pm25Bars";

// The space between the columns, the bars' and the hours' alike, so each hour sits under its bar
const COLUMN_GAP = "gap-px sm:gap-0.5";
// The columns at the right that the label คาดการณ์ can reach across, at 320 px the most
const FORECAST_LABEL_SPAN = 7;

/**
 * The hourly chart: the 24 hours ending on the latest, a gap for an hour
 * GISTDA lacks, then the hours of forecast dashed under the label คาดการณ์;
 * one colour and no standard line, as a ระดับคุณภาพอากาศ is of a ค่าเฉลี่ย 24
 * ชั่วโมง, not of an hour (SPEC §9.1). On a scale from 0 to 50, or to the next
 * 25 above the highest value, with a gridline every 25 and an hour under
 * every fourth column back from the latest. plotHeight is the plot's height,
 * the axis's and the bars' alike.
 */
export default function Pm25HourChart({ live, plotHeight }: { live: Pm25Live; plotHeight: string }) {
  const { hours, forecast } = live;
  const highest = Math.max(0, ...hours.map((h) => h.value ?? 0), ...forecast.map((f) => f.value));
  const top = Math.max(50, Math.ceil(highest / 25) * 25);
  const ticks = Array.from({ length: top / 25 + 1 }, (_, k) => k * 25);
  // A value's height on the scale, in % of the plot
  const percentOf = (v: number) => (v / top) * 100;
  const columns = [
    ...hours.map((h) => ({
      label: pm25HourLabel(h),
      height: h.value === null ? null : percentOf(h.value),
      paint: "fill-dc-brand-accent",
    })),
    ...forecast.map((f) => ({
      label: `คาดการณ์ ${pm25HourLabel(f)}`,
      height: percentOf(f.value),
      paint: "fill-none stroke-dc-brand-accent stroke-[1.5] [stroke-dasharray:3_2]",
      dashed: true,
    })),
  ];
  // คาดการณ์ sits over the tallest of the columns it reaches across, so it covers no bar
  const forecastTop = Math.max(0, ...columns.slice(-FORECAST_LABEL_SPAN).map((c) => c.height ?? 0));
  return (
    <div className="mt-6 grid grid-cols-[auto_minmax(0,1fr)] gap-x-2">
      <div aria-hidden="true" className={`relative w-6 ${plotHeight}`}>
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
      <div className={`relative ${plotHeight}`}>
        {ticks.map((t) => (
          <span
            key={t}
            aria-hidden="true"
            style={{ bottom: `${percentOf(t)}%` }}
            className="absolute inset-x-0 border-t border-dc-border-subtle"
          />
        ))}
        <Pm25Bars gap={COLUMN_GAP} label="PM2.5 รายชั่วโมงของทั้งอำเภอสอง 24 ชั่วโมงล่าสุด และคาดการณ์ 3 ชั่วโมง" bars={columns} />
        {forecast.length > 0 && (
          <span
            aria-hidden="true"
            style={{ bottom: `${forecastTop}%` }}
            className="pointer-events-none absolute right-0 mb-1 bg-dc-surface px-1 text-xs leading-tight text-dc-text-secondary"
          >
            คาดการณ์
          </span>
        )}
      </div>
      <span />
      <div aria-hidden="true" className={`mt-1.5 flex text-xs text-dc-text-secondary ${COLUMN_GAP}`}>
        {columns.map((_, i) => (
          <span key={i} className="flex min-w-0 flex-1 justify-center whitespace-nowrap">
            {i < hours.length && (hours.length - 1 - i) % 4 === 0 ? `${hours[i].at.slice(11, 13)} น.` : ""}
          </span>
        ))}
      </div>
    </div>
  );
}
