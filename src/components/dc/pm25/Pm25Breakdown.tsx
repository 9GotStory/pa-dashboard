"use client";

import type { Pm25Report } from "@/lib/dc/types";
import Pm25Cumulative from "./Pm25Cumulative";
import { Pm25Months, Pm25Tambons } from "./Pm25Tables";
import Pm25Years from "./Pm25Years";

/**
 * The sections of รายงาน PM2.5 รายวัน under the ปฏิทินฝุ่น (SPEC §9.4.2,
 * F104): เทียบทุกปี, whose years open in the same area (onOpen),
 * วันที่เกินมาตรฐานสะสม, and the รายเดือน and รายตำบล tables. One module,
 * so Pm25Results loads them in one chunk with next/dynamic.
 */
export default function Pm25Breakdown({ report, onOpen }: { report: Pm25Report; onOpen: (year: string) => void }) {
  return (
    <>
      <Pm25Years report={report} onOpen={onOpen} />
      {/* Keyed on the year, so its slider starts on a day of the year shown */}
      <Pm25Cumulative key={report.query.year} report={report} />
      <Pm25Months report={report} />
      <Pm25Tambons report={report} />
    </>
  );
}
