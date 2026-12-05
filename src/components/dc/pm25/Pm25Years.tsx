import { pm25Area, pm25MonthName, pm25YearText } from "@/lib/dc/pm25";
import type { Pm25Report } from "@/lib/dc/types";
import { PressButton } from "../Press";
import { dayGround } from "./Pm25Calendar";

// Each row of a small calendar: the month, then 31 columns, a square cell a day (V0.2's .years .cal)
const ROW = "grid grid-cols-[2rem_repeat(31,minmax(0,1fr))] items-center gap-px";

/**
 * เทียบทุกปี (SPEC §9.4.2): a small ปฏิทินฝุ่น of every ปีงบประมาณ with data,
 * for the area picked, with its เกินมาตรฐาน X วัน จาก N วัน (ไม่มีข้อมูล for a
 * year without a day with data). Each year is a button that opens that year
 * in the same area (onOpen), as แสดงผล does; the year picked stands out. Its
 * cells use the calendar's grounds, hatch and faint ground included; the
 * button's name is the year and its line, so the cells are hidden from
 * screen readers.
 */
export default function Pm25Years({ report, onOpen }: { report: Pm25Report; onOpen: (year: string) => void }) {
  const { by_year, query } = report;
  return (
    <section aria-labelledby="pm25-years">
      <h2 id="pm25-years" className="font-prompt text-base font-semibold text-dc-brand-deep">
        เทียบทุกปี
      </h2>
      <p className="mt-1 mb-3 text-sm text-dc-text-secondary">
        ฤดูฝุ่นของ{pm25Area(report)}ในแต่ละปีงบประมาณ เรียงเดือน ต.ค. ถึง ก.ย. เหมือนกันทุกปี กดที่ปีเพื่อเปิดปีนั้น
      </p>
      <ul className="grid gap-3 lg:grid-cols-2">
        {by_year.map((y) => {
          const picked = y.year === query.year;
          return (
            <li key={y.year} className="min-w-0">
              <PressButton
                type="button"
                wide
                onClick={() => onOpen(y.year)}
                className={`block w-full rounded-lg border px-3 py-2.5 text-left transition-colors ${picked ? "border-dc-brand-primary bg-dc-highlight-soft" : "border-dc-border-subtle bg-white hover:border-dc-brand-accent"}`}
              >
                <span className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-prompt text-sm font-semibold text-dc-brand-deep">
                    ปีงบประมาณ {y.year}
                    {picked && " (ที่เลือก)"}
                  </span>
                  <span className="text-[13px] text-dc-text-secondary">{pm25YearText(y.stats)}</span>
                </span>
                <span aria-hidden="true" className="mt-2 flex flex-col gap-px">
                  {y.calendar.map((month) => (
                    <span key={month.month} className={ROW}>
                      <span className="text-xs leading-none text-dc-text-secondary">{pm25MonthName(month.month)}</span>
                      {month.days.map((day) => (
                        <span key={day.date} className={`aspect-square rounded-[2px] ${dayGround(day)}`} />
                      ))}
                    </span>
                  ))}
                </span>
              </PressButton>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
