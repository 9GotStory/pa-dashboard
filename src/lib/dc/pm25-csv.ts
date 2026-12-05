import { csvText } from "./csv";
import { PM25_LEVELS, PM25_REPORT, pm25Area, pm25Date } from "./pm25";
import type { Pm25Report } from "./types";

// รายงาน PM2.5's CSV download, apart from pm25.ts, which values.ts loads on
// every page for PM25_REPORT, so no other page carries csv.ts (SPEC §9.5).
// Pure functions: no React, no DOM, no fetch (CODING_STANDARDS §4).

/**
 * The CSV download of รายงาน PM2.5 รายวัน (SPEC §9.4.2): the header lines
 * (the report, the area, the ปีงบประมาณ, ข้อมูลถึง, the source), then a row a
 * day with a value in the ปีงบประมาณ picked, in date order. Named
 * SHDC-pm25-{ปีงบประมาณ}-{area code}.csv, the district_code for the whole
 * อำเภอ. For a year in the data: the page offers no CSV of one that is not.
 */
export function pm25Csv(report: Pm25Report, districtCode: string): { name: string; text: string } {
  const { query, calendar } = report;
  const area = pm25Area(report);
  return {
    name: `SHDC-pm25-${query.year}-${query.area === "all" ? districtCode : query.area}.csv`,
    text: csvText(
      [
        ["รายงาน", PM25_REPORT.report_name],
        ["พื้นที่", area],
        ["ปีงบประมาณ", query.year],
        ["ข้อมูลถึง", pm25Date(report.last)],
        ["แหล่งข้อมูล", "GISTDA ระบบติดตาม PM2.5 https://pm25.gistda.or.th/"],
      ],
      [
        ["วันที่", "พื้นที่", "PM2.5 รายวัน (µg/m³)", "ระดับคุณภาพอากาศ", "เกินมาตรฐาน"],
        ...calendar.flatMap((month) =>
          month.days.flatMap((d) =>
            d.value === null || d.level === null
              ? []
              : [[d.date, area, d.value.toFixed(1), PM25_LEVELS[d.level - 1].name, d.over ? "ใช่" : "ไม่"]],
          ),
        ),
      ],
    ),
  };
}
