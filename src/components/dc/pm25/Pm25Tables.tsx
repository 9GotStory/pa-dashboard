import type { ReactNode } from "react";
import { pm25Area, pm25LevelsText, pm25MonthYear } from "@/lib/dc/pm25";
import type { Pm25Report, Pm25Stats } from "@/lib/dc/types";
import { Bar } from "../charts/Bar";
import ScrollBox from "../ScrollBox";
import { LEVEL_GROUND } from "./Pm25LevelKey";

const TH = "px-2 py-2 whitespace-nowrap sm:px-3";
const TD = "px-2 py-2 text-right whitespace-nowrap sm:px-3";
// The bar's column: a third of the table, as V0.2's, and wide enough to compare on a phone, as the box scrolls sideways
const BAR = "w-1/3 min-w-40 px-2 py-2 sm:px-3";

/** ค่าเฉลี่ย, ค่าสูงสุด and วันที่เกินมาตรฐาน of a row: "—" for none, a month or ตำบล without a day with data (SPEC §9.4.2 "ไม่แสดงศูนย์") */
function StatCells({ stats }: { stats: Pm25Stats }) {
  const none = stats.days === 0;
  return (
    <>
      <td className={TD}>{none ? "—" : stats.mean!.toFixed(1)}</td>
      <td className={TD}>{none ? "—" : stats.max!.value.toFixed(1)}</td>
      <td className={TD}>{none ? "—" : stats.over}</td>
    </>
  );
}

/** A table of the PM2.5 report: its caption, shown above the box so a phone sees all of it, and the box that scrolls sideways */
function Table({
  id,
  title,
  caption,
  head,
  children,
}: {
  id: string;
  title: string;
  caption: string;
  head: ReactNode;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="min-w-0">
      <h2 id={id} className="font-prompt text-base font-semibold text-dc-brand-deep">
        {title}
      </h2>
      <p aria-hidden="true" className="mt-1 mb-3 text-sm text-dc-text-secondary">
        {caption}
      </p>
      <div className="overflow-hidden rounded-[9px] border border-dc-border-subtle bg-white">
        <ScrollBox label={`ตาราง${title} (เลื่อนดูแนวนอนได้)`} hintClassName="border-t border-dc-border-subtle px-4 py-2">
          <table className="w-full border-collapse text-xs tabular-nums sm:text-[13px]">
            <caption className="sr-only">{caption}</caption>
            <thead className="bg-dc-highlight-soft text-dc-brand-deep">
              <tr>{head}</tr>
            </thead>
            <tbody>{children}</tbody>
          </table>
        </ScrollBox>
      </div>
    </section>
  );
}

/**
 * รายเดือน (SPEC §9.4.2): a row a month of the year picked that has begun,
 * its days with data, mean, max and days over, and a bar of its days split by
 * level, named by its levels' days; a month without a day with data has "—"
 * and no bar.
 */
export function Pm25Months({ report }: { report: Pm25Report }) {
  const { months, query } = report;
  const caption = `PM2.5 รายวันรายเดือน (µg/m³) · ${pm25Area(report)} · ปีงบประมาณ ${query.year}`;
  return (
    <Table
      id="pm25-months"
      title="รายเดือน"
      caption={caption}
      head={
        <>
          <th scope="col" className={`${TH} text-left`}>
            เดือน
          </th>
          <th scope="col" className={`${TH} text-right`}>
            วันที่มีข้อมูล
          </th>
          <th scope="col" className={`${TH} text-right`}>
            ค่าเฉลี่ย
          </th>
          <th scope="col" className={`${TH} text-right`}>
            ค่าสูงสุด
          </th>
          <th scope="col" className={`${TH} text-right`}>
            วันที่เกินมาตรฐาน
          </th>
          <th scope="col" className={`${TH} text-left`}>
            จำนวนวันตามระดับ
          </th>
        </>
      }
    >
      {months.map((m) => (
        <tr key={m.month} className="border-t border-dc-border-subtle">
          <th scope="row" className={`${TH} text-left font-normal`}>
            {pm25MonthYear(m.month)}
          </th>
          <td className={TD}>{m.stats.days}</td>
          <StatCells stats={m.stats} />
          <td className={BAR}>
            {m.stats.days > 0 && (
              <span role="img" aria-label={pm25LevelsText(m.levels)} className="flex h-2.5 gap-0.5">
                {m.levels.map((n, i) =>
                  n === 0 ? null : (
                    <Bar
                      key={i}
                      width={`${(n / m.stats.days) * 100}%`}
                      className={`block h-full rounded-sm ${LEVEL_GROUND[i]}`}
                    />
                  ),
                )}
              </span>
            )}
          </td>
        </tr>
      ))}
    </Table>
  );
}

/**
 * รายตำบล (SPEC §9.4.2): a row a ตำบล in the year picked, by days over, most
 * first, its mean, max and days over and a bar of one colour against the
 * most days over (none at 0); a ตำบล without a day with data has "—" and
 * comes last. The ตำบล picked in the filters is bold.
 */
export function Pm25Tambons({ report }: { report: Pm25Report }) {
  const { tambons, query } = report;
  const top = Math.max(...tambons.map((t) => t.stats.over));
  const caption = `PM2.5 รายวันรายตำบล (µg/m³) · ปีงบประมาณ ${query.year} · เรียงตามวันที่เกินมาตรฐานมากไปน้อย`;
  return (
    <Table
      id="pm25-tambons"
      title="รายตำบล"
      caption={caption}
      head={
        <>
          <th scope="col" className={`${TH} text-left`}>
            ตำบล
          </th>
          <th scope="col" className={`${TH} text-right`}>
            ค่าเฉลี่ย
          </th>
          <th scope="col" className={`${TH} text-right`}>
            ค่าสูงสุด
          </th>
          <th scope="col" className={`${TH} text-right`}>
            วันที่เกินมาตรฐาน
          </th>
          <th scope="col" className={`${TH} text-left`}>
            เทียบวันที่เกินมาตรฐาน
          </th>
        </>
      }
    >
      {tambons.map((t) => (
        <tr
          key={t.code}
          aria-current={t.selected ? "true" : undefined}
          className={`border-t border-dc-border-subtle ${t.selected ? "font-bold text-dc-brand-deep" : ""}`}
        >
          <th scope="row" className={`${TH} text-left ${t.selected ? "" : "font-normal"}`}>
            {t.name}
          </th>
          <StatCells stats={t.stats} />
          <td className={BAR}>
            {t.stats.over > 0 && (
              <span className="block h-2.5">
                <Bar width={`${(t.stats.over / top) * 100}%`} className="block h-full rounded-sm bg-dc-brand-accent" />
              </span>
            )}
          </td>
        </tr>
      ))}
    </Table>
  );
}
