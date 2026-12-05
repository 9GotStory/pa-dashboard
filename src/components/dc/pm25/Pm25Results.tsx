"use client";

import dynamic from "next/dynamic";
import { useState, type ReactNode } from "react";
import { pm25Area, pm25Date, pm25LevelName, pm25PreviousText, pm25Report, pm25Search, pm25Span } from "@/lib/dc/pm25";
import { pm25Csv } from "@/lib/dc/pm25-csv";
import type { DcCatalog, Pm25Query, Pm25Report, Pm25Snapshot, Pm25Stats } from "@/lib/dc/types";
import { PressButton } from "../Press";
import ReportActions from "../report/ReportActions";
import ReportLoader from "../report/ReportLoader";
import ReportLoading from "../report/ReportLoading";
import ReportStatus from "../report/ReportStatus";
import ResultsFade from "../report/ResultsFade";
import ResultsHeader from "../report/ResultsHeader";
import { useUrlQuery } from "../report/useUrlQuery";
import Pm25Calendar from "./Pm25Calendar";

type Areas = DcCatalog["areas"];

// The sections under the ปฏิทินฝุ่น, below the fold, in a chunk of their own
// loaded once the data is in, so the JavaScript the page's HTML loads keeps
// within SPEC §9.6, as รายงานประชากร's (F70). Here in a Client Component,
// since a Server Component's dynamic import of a Client Component is not code
// split (ADR-0015).
const Pm25Breakdown = dynamic(() => import("./Pm25Breakdown"), {
  loading: () => <ReportLoading frame={false}>กำลังโหลดส่วนเทียบทุกปีและตาราง…</ReportLoading>,
});

/**
 * ผลรายงาน of รายงาน PM2.5 รายวัน (SPEC §9.4.2): pm25.json loaded in the
 * browser, the ปีงบประมาณ and พื้นที่ form, then the four ตัวเลขด้านบน, the
 * ปฏิทินฝุ่น, เทียบทุกปี, วันที่เกินมาตรฐานสะสม and the รายเดือน and รายตำบล
 * tables of the year and area picked, all from pm25Report (SCHEMA §12.4),
 * with the CSV of its days.
 */
export default function Pm25Results({ areas, districtCode }: { areas: Areas; districtCode: string }) {
  return (
    <ReportLoader<Pm25Snapshot> file="pm25.json">
      {(data) => <Results data={data} areas={areas} districtCode={districtCode} />}
    </ReportLoader>
  );
}

function Results({ data, areas, districtCode }: { data: Pm25Snapshot; areas: Areas; districtCode: string }) {
  const {
    query: asked,
    search,
    apply,
    applyCount,
    heading,
  } = useUrlQuery<Pm25Query>(
    (params) => ({ year: params.get("year") ?? "", area: params.get("area") ?? "all" }),
    pm25Search,
  );
  const report = pm25Report(data, asked, areas, districtCode);
  const { query, stats } = report;
  // A ตำบล GISTDA gave no day of the year: pm25.json still has its key (SCHEMA §7)
  const shown = stats !== null && stats.days > 0;

  return (
    <>
      {/* Remounted when the query changes (แสดงผล, back, forward), so the form shows what the results show */}
      <Pm25Filters key={search} report={report} areas={areas} onApply={apply} />
      <ResultsHeader heading={heading} summary={`${pm25Area(report)} · ปีงบประมาณ ${query.year}`} dateCom={null}>
        <ReportActions csv={shown ? () => pm25Csv(report, districtCode) : null} />
      </ResultsHeader>
      <ResultsFade applyCount={applyCount}>
        {stats === null ? (
          <ReportStatus>ไม่มีข้อมูลปีงบประมาณ {query.year} ในระบบ</ReportStatus>
        ) : !shown ? (
          <ReportStatus>
            ไม่มีข้อมูลของ{pm25Area(report)}ในปีงบประมาณ {query.year}
          </ReportStatus>
        ) : (
          <div className="space-y-6 px-4 pb-6 sm:px-6">
            <Figures report={report} stats={stats} />
            {/* Keyed on the year, so its Tab stop is a day of the year shown */}
            <Pm25Calendar key={query.year} report={report} />
            <Pm25Breakdown report={report} onOpen={(year) => apply({ year, area: query.area })} />
          </div>
        )}
      </ResultsFade>
    </>
  );
}

/**
 * The form of SPEC §9.4.2: ปีงบประมาณ, every year with data, newest first,
 * and พื้นที่, the whole อำเภอ or one of its ตำบล, then แสดงผล. A year not in
 * the data (?year=2575) is not in the list: the form offers the latest.
 */
function Pm25Filters(props: { report: Pm25Report; areas: Areas; onApply: (q: Pm25Query) => void }) {
  const { report, areas, onApply } = props;
  const [year, setYear] = useState(report.stats ? report.query.year : report.years[0]);
  const [area, setArea] = useState(report.query.area);
  const select =
    "h-11 w-full min-w-0 rounded-md border border-dc-border-subtle bg-white px-2 text-[13px] text-dc-brand-deep";
  return (
    <section
      aria-labelledby="filters-title"
      className="border-b border-dc-border-subtle bg-dc-highlight-soft/50 px-4 py-5 sm:px-6 print:hidden"
    >
      <h2 id="filters-title" className="font-prompt text-[15px] font-semibold text-dc-brand-deep">
        ตัวกรองรายงาน
      </h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onApply({ year, area });
        }}
        className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end"
      >
        <div className="flex min-w-0 flex-col gap-1 sm:w-44">
          <label htmlFor="filter-year" className="text-xs font-bold text-dc-brand-deep">
            ปีงบประมาณ
          </label>
          <select
            id="filter-year"
            name="year"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className={select}
          >
            {report.years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
        <div className="flex min-w-0 flex-col gap-1 sm:w-52">
          <label htmlFor="filter-area" className="text-xs font-bold text-dc-brand-deep">
            พื้นที่
          </label>
          <select
            id="filter-area"
            name="area"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            className={select}
          >
            <option value="all">ทั้งอำเภอสอง</option>
            {areas.map((a) => (
              <option key={a.id} value={a.id}>
                ตำบล{a.name_th}
              </option>
            ))}
          </select>
        </div>
        <PressButton
          type="submit"
          className="h-11 rounded-md bg-dc-brand-primary px-5 font-semibold text-white transition-colors hover:bg-dc-brand-deep"
        >
          แสดงผล
        </PressButton>
      </form>
    </section>
  );
}

/**
 * One of the ตัวเลขด้านบน: its name, the value in large type with its unit,
 * and the lines under it; span is the columns it takes below lg.
 */
function Figure(props: {
  label: string;
  value: string;
  unit: string;
  lead?: boolean;
  span?: string;
  children: ReactNode;
}) {
  const { label, value, unit, lead = false, span = "", children } = props;
  return (
    <div className={`min-w-0 rounded-lg border border-dc-border-subtle bg-dc-canvas/40 px-4 py-3 ${span}`}>
      <dt className="text-xs text-dc-text-secondary">{label}</dt>
      <dd
        className={`font-prompt font-semibold text-dc-brand-deep tabular-nums ${lead ? "text-[40px] leading-tight" : "text-[28px] leading-tight"}`}
      >
        {value} <span className="text-xs font-normal text-dc-text-secondary">{unit}</span>
      </dd>
      {children}
    </div>
  );
}

/**
 * ตัวเลขด้านบน (SPEC §9.4.2): วันที่เกินมาตรฐาน of the days with data and
 * the change from the same span of the year before, ค่าสูงสุด with its day
 * and level, เกินมาตรฐานติดต่อกันนานสุด with its days, and ค่าเฉลี่ยของปี.
 * For a year with at least one day with data, so max and mean are there.
 */
function Figures({ report, stats }: { report: Pm25Report; stats: Pm25Stats }) {
  const { streak } = report;
  const note = "mt-1 text-xs text-dc-text-secondary";
  return (
    <section aria-labelledby="pm25-summary">
      <h2 id="pm25-summary" className="mb-2 font-prompt text-base font-semibold text-dc-brand-deep">
        ตัวเลขสรุป
      </h2>
      {/* A phone: the lead, two side by side, the mean; sm: the lead, then three; lg: one row */}
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <Figure
          label="วันที่เกินมาตรฐาน"
          value={String(stats.over)}
          unit={`วัน จาก ${stats.days} วันที่มีข้อมูล`}
          lead
          span="col-span-2 sm:col-span-3 lg:col-span-1"
        >
          <dd className={note}>{pm25PreviousText(report)}</dd>
        </Figure>
        <Figure label="ค่าสูงสุด" value={stats.max!.value.toFixed(1)} unit="µg/m³">
          <dd className={note}>
            {pm25Date(stats.max!.date)} · {pm25LevelName(stats.max!.value)}
          </dd>
        </Figure>
        <Figure label="เกินมาตรฐานติดต่อกันนานสุด" value={String(streak?.days ?? 0)} unit="วัน">
          <dd className={note}>{streak ? pm25Span(streak.from, streak.to) : "ไม่มีวันที่เกินมาตรฐาน"}</dd>
        </Figure>
        <Figure label="ค่าเฉลี่ยของปี" value={stats.mean!.toFixed(1)} unit="µg/m³" span="col-span-2 sm:col-span-1">
          <dd className={note}>เฉลี่ยจาก PM2.5 รายวัน {stats.days} วัน</dd>
        </Figure>
      </dl>
    </section>
  );
}
