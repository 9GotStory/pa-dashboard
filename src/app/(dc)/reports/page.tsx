import type { Metadata } from "next";
import ReportLibrary from "@/components/dc/ReportLibrary";
import ReportsHero from "@/components/dc/ReportsHero";
import { readCatalog, readPm25, readPopulationReport } from "@/lib/dc/snapshot";
import { libraryMains } from "@/lib/dc/values";

export const metadata: Metadata = { title: "รายงานสุขภาพ | Song Health Data Center" };

// รายงานสุขภาพ (SPEC §9.3): catalog.json, with รายงานประชากร first (SPEC
// §5.6) and รายงาน PM2.5 second (SPEC §5.7), is read at build time and handed to the client component. Its static
// HTML lists every report; in the browser it picks and searches them by the
// URL's query.
export default function ReportsPage() {
  const mains = libraryMains(readCatalog().mains, {
    population: readPopulationReport().years.length > 0,
    pm25: readPm25() !== null,
  });
  return (
    <>
      <ReportsHero />
      <ReportLibrary mains={mains} />
    </>
  );
}
