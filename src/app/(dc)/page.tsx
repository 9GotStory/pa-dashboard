import {
  ArrowRight,
  Baby,
  CalendarDays,
  ChevronRight,
  FileText,
  HeartPulse,
  Leaf,
  ScanSearch,
  Smile,
  Syringe,
  Users,
  Wind,
  type LucideIcon,
} from "lucide-react";
import DistrictExplorer from "@/components/dc/DistrictExplorer";
import Hero from "@/components/dc/Hero";
import AirQuality from "@/components/dc/pm25/AirQuality";
import { PressLink } from "@/components/dc/Press";
import { formatBuildTime, formatCount, formatThaiDate } from "@/lib/dc/format";
import { homePm25 } from "@/lib/dc/pm25";
import { homePopulation } from "@/lib/dc/population";
import { registryAsOf } from "@/lib/dc/population-totals";
import { readCatalog, readMeta, readPm25, readPopulation } from "@/lib/dc/snapshot";
import { libraryMains } from "@/lib/dc/values";

// The day public/geo/song-tambon.geojson was downloaded, as public/geo/README.md
// records it (SCHEMA §8); a new download changes both.
const BOUNDARY_DOWNLOADED = "4 พฤศจิกายน 2569";

// One icon per หัวข้อ of hdc_topics (SCHEMA §6), รายงานประชากร's (SPEC §5.6)
// and รายงาน PM2.5's (SPEC §5.7), by cat_id; a หัวข้อ added later gets FALLBACK_TOPIC_ICON until it is
// mapped here.
const TOPIC_ICONS: Record<string, LucideIcon> = {
  population: Users, // ประชากรทะเบียนราษฎร
  "air-quality": Wind, // คุณภาพอากาศ
  "1ed90bc32310b503b7ca9b32af425ae5": Baby, // อนามัยแม่และเด็ก
  "4df360514655f79f13901ef1181ca1c7": Syringe, // การสร้างเสริมภูมิคุ้มกันโรค
  bebf866fceaef84c4078965eaf619565: Leaf, // การเฝ้าระวังด้านส่งเสริมสุขภาพและอนามัยสิ่งแวดล้อม
  "6966b0664b89805a484d7ac96c6edc48": ScanSearch, // การคัดกรอง
  b2b59e64c4e6c92d4b1ec16a599d882b: HeartPulse, // Service Plan สาขาโรคไม่ติดต่อ
  db30e434e30565c12fbac44958e338d5: Smile, // Service Plan สาขาสุขภาพช่องปาก
};
const FALLBACK_TOPIC_ICON = FileText;

// The Data Center home page (SPEC §9.2), built from catalog.json, meta.json,
// population.json and pm25.json at build time: the Hero, the
// ประชากรทะเบียนราษฎร of the อำเภอ, the ตำบล on a map with their หน่วยบริการ,
// population and population pyramid, the อำเภอ's คุณภาพอากาศ, a row per
// หัวข้อ into the report library (รายงานประชากร's first), and the sources with
// the latest data date. The client gets the population and the PM2.5 as
// computed (HomePopulation, HomePm25), never the rows; without population
// data the page is as in phase 1, under the Hero, and without pm25.json it
// has no คุณภาพอากาศ section and no GISTDA among the sources.
export default function Home() {
  const { areas, hospitals, mains, meta } = readCatalog();
  const { built_at, latest_date_com } = readMeta();
  const population = homePopulation(readPopulation(), areas);
  const pm25 = readPm25();
  // The label of the ภาพรวมประชากร and of the ตำบล table, one text so the two match
  // (SPEC §9.2). Made here, not in the client: population.ts holds the /sync
  // file reader too.
  const source = population ? `ทะเบียนราษฎร ${registryAsOf(population.yymm)} · กรมการปกครอง` : "";
  const topics = libraryMains(mains, { population: population !== null, pm25: pm25 !== null }).flatMap((main) =>
    main.topics.map((topic) => ({ topic, count: topic.groups.reduce((n, g) => n + g.reports.length, 0) })),
  );

  return (
    <>
      <Hero hasComparison={population !== null} hasPm25={pm25 !== null} />

      {/* The อำเภอ's population and its เขตการปกครอง, read-only text in one strip; without population, the เขตการปกครอง alone as in phase 1.
          From 360px to sm a 2×2 (F126): ชาย and หญิง go after เขตการปกครอง by order alone, so the DOM and a screen reader keep
          theirs. Narrower, ประชากรทั้งหมด's figure would break inside the 2×2, so the four stay stacked */}
      <section aria-labelledby="overview-title" className="mb-8 sm:mb-10">
        <div className="mb-4 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <h2 id="overview-title" className="font-prompt text-2xl font-bold text-dc-brand-deep sm:text-[32px]">
            {population ? "ภาพรวมประชากรอำเภอสอง" : "ภาพรวมอำเภอสอง"}
          </h2>
          {population && (
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-dc-text-secondary">
              <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
              {source}
            </p>
          )}
        </div>
        <dl
          className={`grid overflow-hidden rounded-[20px] bg-dc-surface ${population ? "min-[360px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-[1.55fr_1fr_1fr_0.8fr]" : "sm:w-fit"}`}
        >
          {population && (
            <>
              <div className="min-w-0 px-5 py-5 min-[360px]:px-4 sm:col-span-3 sm:px-8 sm:py-7 lg:col-span-1">
                <dt className="text-xs font-semibold text-dc-text-secondary">ประชากรทั้งหมด</dt>
                <dd className="mt-2 font-prompt text-[40px] leading-none font-bold text-dc-brand-deep tabular-nums sm:text-[52px]">
                  {formatCount(population.district.totals.total)}{" "}
                  <small className="text-sm font-medium text-dc-text-secondary">คน</small>
                </dd>
              </div>
              {(
                [
                  ["ประชากรชาย", population.district.totals.male, "bg-dc-pyramid-male"],
                  ["ประชากรหญิง", population.district.totals.female, "bg-dc-pyramid-female"],
                ] as const
              ).map(([label, count, dot]) => (
                <div
                  key={label}
                  className="min-w-0 border-t border-dc-border-subtle px-5 py-5 min-[360px]:order-1 min-[360px]:px-4 sm:order-none sm:border-t-0 sm:px-7 sm:py-7"
                >
                  <dt className="flex items-center gap-2 text-xs font-semibold text-dc-text-secondary">
                    <span aria-hidden="true" className={`size-2.5 rounded-full ${dot}`} />
                    {label}
                  </dt>
                  <dd className="mt-3 font-prompt text-[32px] leading-none font-bold text-dc-brand-deep tabular-nums sm:text-[38px]">
                    {formatCount(count)} <small className="text-xs font-medium text-dc-text-secondary">คน</small>
                  </dd>
                </div>
              ))}
            </>
          )}
          <div
            className={`min-w-0 border-t border-dc-border-subtle px-5 py-5 first:border-t-0 min-[360px]:border-t-0 sm:px-7 sm:py-7 ${population ? "min-[360px]:px-4" : ""}`}
          >
            <dt className="text-xs font-semibold text-dc-text-secondary">เขตการปกครอง</dt>
            <dd className="mt-3 font-prompt text-[32px] leading-none font-bold text-dc-brand-deep tabular-nums sm:text-[38px]">
              {areas.length} <small className="text-xs font-medium text-dc-text-secondary">ตำบล</small>
            </dd>
            <dd className="mt-2 text-xs text-dc-text-secondary">อำเภอสอง · จังหวัดแพร่</dd>
          </div>
        </dl>
      </section>

      <DistrictExplorer areas={areas} hospitals={hospitals} population={population} source={source} />

      {pm25 && <AirQuality home={homePm25(pm25, meta.district_code)} />}

      {/* One plain link row per หัวข้อ, no numbering and no card per row; the focus ring is inset so the list's rounded clip keeps it */}
      <section aria-labelledby="topics-title" className="mt-8 sm:mt-10">
        <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="topics-title" className="font-prompt text-2xl font-bold text-dc-brand-deep sm:text-[32px]">
              รายงานตามหัวข้อ
            </h2>
            <p className="text-sm text-dc-text-secondary">เลือกหัวข้อเพื่อดูรายงานในหน้ารายงานสุขภาพ</p>
          </div>
          <PressLink
            href="/reports"
            className="inline-flex min-h-11 items-center gap-1.5 self-start text-xs font-bold text-dc-brand-primary hover:underline sm:self-auto"
          >
            ดูรายงานทั้งหมด
            <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
          </PressLink>
        </div>
        <ul className="grid overflow-hidden rounded-[10px] border border-dc-border-subtle bg-dc-surface md:grid-cols-2">
          {topics.map(({ topic, count }) => {
            const Icon = TOPIC_ICONS[topic.cat_id] ?? FALLBACK_TOPIC_ICON;
            return (
              <li
                key={topic.cat_id}
                className="min-w-0 border-t border-dc-border-subtle first:border-t-0 md:even:border-l md:nth-2:border-t-0"
              >
                <PressLink
                  href={`/reports?cat=${topic.cat_id}`}
                  wide
                  className="group flex h-full min-h-11 items-center gap-3 px-4 py-3.5 transition-colors hover:bg-dc-canvas focus-visible:-outline-offset-3 sm:gap-4 sm:px-5"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-dc-surface-muted text-dc-brand-primary"
                  >
                    <Icon className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block leading-snug font-semibold text-dc-brand-deep group-hover:underline">
                      {topic.category_name}
                    </span>
                    <span className="mt-0.5 block text-xs text-dc-text-secondary">
                      {topic.main_report_name} · <span className="tabular-nums">{count}</span> รายงาน
                    </span>
                  </span>
                  <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-dc-text-secondary" />
                </PressLink>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Compact: one paragraph of sources under a rule, not a card */}
      <section
        aria-labelledby="sources-title"
        className="mt-8 flex flex-col gap-1 border-t border-dc-border-subtle pt-5 text-xs text-dc-brand-deep sm:mt-10 sm:flex-row sm:gap-4"
      >
        {/* The one small heading of the page, on one line: nowrap is !important, as the layout's text-balance
            on every heading is the more specific rule and sets text-wrap-mode back to wrap (F125) */}
        <h2 id="sources-title" className="font-prompt font-semibold whitespace-nowrap! text-dc-brand-deep">
          ที่มาของข้อมูล
        </h2>
        <p>
          รายงาน:{" "}
          <a
            href="https://opendata.moph.go.th"
            className="text-dc-brand-primary underline underline-offset-2 transition-colors hover:text-dc-brand-accent active:text-dc-brand-deep"
          >
            HDC Open Data
          </a>{" "}
          กระทรวงสาธารณสุข ข้อมูลล่าสุด {formatThaiDate(latest_date_com) || "—"} ·{" "}
          {population && (
            <>
              ประชากร:{" "}
              <a
                href="https://stat.bora.dopa.go.th/"
                className="text-dc-brand-primary underline underline-offset-2 transition-colors hover:text-dc-brand-accent active:text-dc-brand-deep"
              >
                stat.bora
              </a>{" "}
              กรมการปกครอง ·{" "}
            </>
          )}
          {pm25 && (
            <>
              คุณภาพอากาศ:{" "}
              <a
                href="https://pm25.gistda.or.th/"
                className="text-dc-brand-primary underline underline-offset-2 transition-colors hover:text-dc-brand-accent active:text-dc-brand-deep"
              >
                GISTDA
              </a>{" "}
              ·{" "}
            </>
          )}
          ขอบเขตตำบล:{" "}
          <a
            href="https://pherportal.moph.go.th/arcgis/rest/services/MOPH_DATA/tambon/MapServer/0"
            className="text-dc-brand-primary underline underline-offset-2 transition-colors hover:text-dc-brand-accent active:text-dc-brand-deep"
          >
            MOPH GIS
          </a>{" "}
          ดาวน์โหลด {BOUNDARY_DOWNLOADED} · แผนที่พื้นหลัง:{" "}
          <a
            href="https://www.openstreetmap.org/copyright"
            className="text-dc-brand-primary underline underline-offset-2 transition-colors hover:text-dc-brand-accent active:text-dc-brand-deep"
          >
            OpenStreetMap
          </a>{" "}
          · สร้างหน้าเว็บ <time dateTime={built_at}>{formatBuildTime(built_at)}</time>
        </p>
      </section>
    </>
  );
}
