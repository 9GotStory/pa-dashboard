// Data Center types, as SCHEMA §9 gives them.

export type ReportType = "coverage" | "workload";

export type Month = "10" | "11" | "12" | "01" | "02" | "03" | "04" | "05" | "06" | "07" | "08" | "09";
export type Period = "year" | "q1" | "q2" | "q3" | "q4" | `m${Month}`;

/** One row of sync_status */
export interface DcYearStatus {
  b_year: string;
  row_count: number;
  max_date_com: string;
  synced_at: string; // ISO
}

export interface DcReport {
  opendata_id: string; // its real letter case (SCHEMA §3)
  report_name: string;
  source_table: string;
  cat_id: string;
  main_report_id: string;
  subgroup: string; // "" = no group
  order: number | null;
  report_type: ReportType | null;
  goal: number | null;
  col_target: string | null;
  col_result: string | null;
  measure_goals: Record<string, number>;
  catalog_status: "active" | "removed";
  years: DcYearStatus[]; // empty = no data yet
}

export interface DcTopic {
  cat_id: string;
  category_name: string;
  main_report_id: string;
  main_report_name: string;
  order: number | null;
}

/** GAS's raw ?action=catalog answer (unsorted) */
export interface GasCatalog {
  meta: { current_year: string; years: string[]; district_code: string; generated_at: string };
  areas: { id: string; name_th: string }[];
  // hospprefix: "" from a hospitals sheet without the column, missing from GAS before #346 (SCHEMA §3.1)
  hospitals: { hospcode: string; hospname: string; tambon_id: string; hospprefix?: string }[];
  topics: DcTopic[];
  reports: DcReport[];
}

/** catalog.json: sorted and nested by level */
export interface DcCatalog {
  meta: GasCatalog["meta"];
  areas: GasCatalog["areas"];
  hospitals: GasCatalog["hospitals"];
  mains: {
    main_report_id: string;
    main_report_name: string;
    topics: (DcTopic & {
      groups: { subgroup: string; reports: DcReport[] }[]; // subgroup "" last
    })[];
  }[];
}

/** meta.json */
export interface SnapshotMeta {
  built_at: string; // ISO
  current_year: string;
  years: string[];
  report_count: number;
  latest_date_com: string; // "" if there is no data yet
}

/** The properties of a ตำบล in public/geo/song-tambon.geojson that the home page map reads (§8) */
export interface AreaBoundary {
  ADMIN_ID3: string; // 6-digit ตำบล code = areas[].id
}

export type Cell = string | number;

/** GAS's ?action=report answer and the content of reports/{id}.json (same shape) */
export interface DcYearBlock {
  b_year: string;
  headers: string[];
  rows: Cell[][]; // in headers order (id already filtered)
  max_date_com: string;
  sheet_rows: number; // rows read from the sheet before the id filter
  expected_rows: number; // sync_status.row_count
}

export interface DcReportData {
  report: DcReport;
  years: DcYearBlock[]; // oldest year first
}
export type GasReport = DcReportData;

/** /reports/{id} query: accepted values and defaults */
export interface ReportQuery {
  year: string; // 4 digits · default = the latest year whose block has rows ("" if none) · a year without data is kept
  area: "all" | string; // "all" or a 6-digit tambon code · default "all"
  period: Period; // default "year"
  measure: string | null; // measure prefix (M_B tables only) whose รายละเอียด is open · default null (ภาพรวม)
  by: "area" | "hosp"; // default "hosp" · "area" only with ?by=area on area "all"
  domain: number | null; // ด้าน 1–9 of s_aged9 whose รายละเอียด is open · default null (ภาพรวม) · any other value or table = null
}

/** /reports query: accepted values and defaults */
export interface LibraryQuery {
  main: string | null; // main_report_id of a หมวด in catalog.json, or "population" (SPEC §5.6) · default null (every หมวด) · null when cat is set
  cat: string | null; // cat_id of a หัวข้อ in catalog.json, or "population" · default null · wins over main
  q: string; // the search as typed · default ""
} // no page/size: the list is not paged, and an old link with them gets the same query as one without (ADR-0013)

/** A report as the รายงานสุขภาพ page and the home page list it (SPEC §9.2–9.3): one of catalog.json, or รายงานประชากร (SPEC §5.6) */
export interface LibraryReport {
  id: string; // opendata_id, or "population" · its page is /reports/{id}
  report_name: string;
  references: string[]; // searched but not shown (SPEC §9.3): source_table and opendata_id, or POPULATION_REPORT.keywords
  removed: boolean; // catalog_status "removed": HDC ไม่แสดงรายงานนี้แล้ว
  empty: boolean; // ยังไม่มีข้อมูล: years [], or reports/population.json without a year
}

/** หมวด → หัวข้อ → กลุ่ม → report of the รายงานสุขภาพ page and the home page: catalog.json's, with รายงานประชากร first (SPEC §5.6) */
export interface LibraryMain {
  main_report_id: string;
  main_report_name: string;
  topics: (DcTopic & { groups: { subgroup: string; reports: LibraryReport[] }[] })[];
}

/** Every report of the รายงานสุขภาพ page that matches a LibraryQuery */
export interface LibraryList {
  groups: { topic: DcTopic; subgroup: string; reports: LibraryReport[] }[]; // every matching report by หัวข้อ and กลุ่ม, in LibraryMain order
  total: number; // the reports in groups
}

export interface Totals {
  target: number;
  result: number;
  pct: number | null;
}

/** Column family (SCHEMA §4.1) */
export type Family = "ANNUAL" | "Q_A" | "Q_B" | "Q_C" | "M_A" | "M_B" | "OVERRIDE";

/** Totals of one tambon or hospital (SCHEMA §4.4) */
export interface UnitTotals {
  key: string; // 6-digit tambon code or hospcode
  name: string;
  totals: Totals;
}

/** The count of one tambon or hospital, as countsBy gives it (SCHEMA §4.4) */
export interface UnitCount {
  key: string; // 6-digit tambon code or hospcode
  name: string;
  count: number;
}

/** One year of a trend (SCHEMA §4.4) */
export interface TrendPoint {
  b_year: string;
  totals: Totals | null; // null = no usable columns or no data that year (SPEC §9.4), shown as "—"
}

/** How a เปรียบเทียบ section of a report page orders its units (SPEC §9.4, Track L), not in the URL: by code (the default, the order they come in) or by the section's value, the largest first, null last, ties by code · the total row is not ordered */
export type ReportSort = "code" | "value";

/** การเปลี่ยนแปลงจากปีก่อน of ตัวเลขสรุป (SPEC §9.4, Track L): a page's data layer gives it beside the Totals of ตัวเลขสรุป, null for no line */
export interface ReportChange {
  year: string; // the year before = the year picked − 1, for "จากปี …"
  target: PopulationChange; // the count and the ร้อยละ of the old value, shaped and shown as a change of รายงานประชากร (SCHEMA §11.5)
  result: PopulationChange;
  points: number | null; // จุดร้อยละ = the ร้อยละ of the year picked − that of the year before, not rounded · null when either ร้อยละ is null (shown "—")
}

/* ---------- ประชากรทะเบียนราษฎร (phase 2, SCHEMA §2.6–2.8, §3.8–3.9, §11) ---------- */

/** A registry_population row without uploaded_at: the rows of the POST, the GET and population.json */
export interface RegistryPopulationRow {
  yymm: string; // `^\d{2}12$`
  cc: string;
  cc_name: string;
  rcode: string; // 4-digit สำนักทะเบียน
  rcode_name: string;
  tt: string; // 8 digits · the first 6 = areas[].id
  tt_name: string;
  mm: string; // "0"
  mm_name: string; // ""
  male: number;
  female: number;
  total: number;
  house: number;
}

/**
 * A registry_population_village row without uploaded_at (SCHEMA §2.8): the columns and types of RegistryPopulationRow,
 * but mm is the 8-digit หมู่บ้าน code (its first 6 = the first 6 of tt · ending "00" = ไม่ระบุหมู่) and mm_name its name in the file
 */
export type RegistryPopulationVillageRow = RegistryPopulationRow;

/** The kinds of ประชากรที่ไม่แยกอายุ, by the age file's last columns (SCHEMA §2.7) */
export type UnsplitGroup = "lunar" | "central" | "nonthai" | "moving";

/** A registry_population_age row without uploaded_at · m0 … m101 and f0 … f101 = men and women by year of age (101 = over 100) */
export type RegistryPopulationAgeRow = {
  yymm: string;
  rcode: string;
  tt: string;
  tt_name: string;
} & { [age: `m${number}` | `f${number}`]: number } & {
  [column in `${UnsplitGroup | "total"}_${"m" | "f" | "t"}`]: number;
};

export interface RegistryPopulationYear {
  yymm: string;
  population: RegistryPopulationRow[];
  village: RegistryPopulationVillageRow[];
  age: RegistryPopulationAgeRow[];
}

/** population.json (SCHEMA §7) */
export interface PopulationSnapshot {
  years: RegistryPopulationYear[]; // years with population rows, oldest first · [] = no data yet · age and village only in the last year, [] in the others
}
/** GAS's ?action=registry_population answer (SCHEMA §3.9): the same shape, but every yymm of the three sheets and the age and village rows of every year */
export type GasRegistryPopulation = PopulationSnapshot;

/** GAS's answer to a request that failed (SCHEMA §3): message, the reason, is always there */
export interface GasError {
  status: "error";
  message: string;
}

/** One sync_status row with all its columns (SCHEMA §2.4), as ?action=sync_status answers it · DcYearStatus is the part reports[].years uses */
export interface SyncStatusRow extends DcYearStatus {
  table: string;
  sheet: string;
}

/** GAS's ?action=sync_status answer (SCHEMA §3.10, Track M): the rows of the years in the window, in sheet order · [] = no rows yet */
export interface GasSyncStatus {
  rows: SyncStatusRow[];
}

/** The counts save_catalog answers for one topic (SCHEMA §3.4): reports added, updated and set removed, and rows skipped */
export interface SaveCatalogCounts {
  added: number;
  updated: number;
  removed: number;
  skipped: number;
}

/** GAS's answer to POST save_catalog (SCHEMA §3.4) */
export type GasSaveCatalogAnswer = ({ status: "success" } & SaveCatalogCounts) | GasError;

/** One topic of hdc_topics in a รีเฟรชแค็ตตาล็อก from /sync (SPEC §12.1, Track M): saved, with save_catalog's counts (SCHEMA §3.4), skipped before save_catalog, or failed at save_catalog, with the reason · name = category_name, or cat_id while it is blank */
export type CatalogTopicResult = { cat_id: string; name: string } & (
  ({ outcome: "saved" } & SaveCatalogCounts) | { outcome: "skipped" | "failed"; reason: string }
);

/** The end of a รีเฟรชแค็ตตาล็อก from /sync: how many topics were saved, skipped and failed, and each topic's result in hdc_topics order */
export interface CatalogRefreshSummary {
  saved: number;
  skipped: number;
  failed: number;
  topics: CatalogTopicResult[];
}

/** GAS's POST answers, as far as the /sync upload reads them (SCHEMA §3.7, §3.8) */
export type GasUploadAnswer = { status: "success"; count?: number; remaining_today?: number } | GasError;

/** A file the admin picked in the /sync upload, read and checked (SCHEMA §11.2): the district's rows of its kind, which save_registry_population takes as is (SCHEMA §3.8), or why it is refused */
export type RegistryFileRead = { name: string } & (
  | {
      ok: true;
      kind: "population";
      yymm: string;
      rows: RegistryPopulationRow[];
      villages: RegistryPopulationVillageRow[];
    } // stat_m: rows = ตำบล rows (kind population) · villages = หมู่บ้าน rows (kind village)
  | { ok: true; kind: "age"; yymm: string; rows: RegistryPopulationAgeRow[] }
  | { ok: false; reason: string }
);

/** ชาย หญิง รวม and บ้าน of one area (SCHEMA §11.3) */
export interface PopulationTotals {
  male: number;
  female: number;
  total: number;
  house: number;
}

/** One ช่วงอายุ of the pyramid (SCHEMA §11.3) */
export interface AgeBand {
  label: string; // "0–4" … "75–79", "80+"
  male: number;
  female: number;
}

/** The age structure of one area (SCHEMA §11.3) */
export interface AgeProfile {
  bands: AgeBand[]; // 17, youngest first
  age_total: number; // the counts by year of age, ชาย and หญิง (m0…m101 + f0…f101)
  aged60: number; // aged 60 and over, ชาย and หญิง
  aged60_pct: number; // aged60 ÷ age_total × 100, not rounded
  unsplit: Record<UnsplitGroup, number>; // ประชากรที่ไม่แยกอายุ by kind, adding up to totals.total − age_total
}

/** One หมู่บ้าน in the ตำบล panel (SCHEMA §11.3): its village rows of one code added up across สำนักทะเบียน */
export interface VillagePopulation {
  code: string; // the 8-digit หมู่บ้าน code (mm)
  moo: number | null; // หมู่ที่ = the code's last 2 digits · null = ไม่ระบุหมู่ (a code ending "00")
  name: string; // mm_name as in the file · not shown when moo is null
  totals: PopulationTotals;
}

/** The หมู่บ้าน of one area (SCHEMA §11.3) */
export interface AreaVillages {
  count: number; // how many หมู่บ้าน, ไม่ระบุหมู่ not counted · the อำเภอ = the sum of its ตำบล
  list: VillagePopulation[]; // a ตำบล: by หมู่ที่, ไม่ระบุหมู่ last · the อำเภอ: [], as the panel shows only the count
}

/** The อำเภอ or one ตำบล in the population part of the home page */
export interface AreaPopulation {
  key: string; // "all" = the whole อำเภอ, or a 6-digit ตำบล code (= areas[].id)
  name: string;
  totals: PopulationTotals;
  age: AgeProfile | null; // null = the year shown has no age rows (the pyramid is hidden)
  villages: AreaVillages | null; // null = the year shown has no village rows (the list and count of หมู่บ้าน are hidden)
}

/** The population part of the home page that the server component hands the client (SPEC §9.2) · null = no population data */
export interface HomePopulation {
  yymm: string; // the year shown (SCHEMA §11.3)
  district: AreaPopulation; // key "all"
  areas: AreaPopulation[]; // the ตำบล, by code
}

/* ---------- รายงานประชากร (Track K, ADR-0016, SPEC §5.6, §9.4.1, SCHEMA §11.5) ---------- */

/** reports/population.json (SCHEMA §7): population.json's shape, but every year has its own age and village rows ([] when it has none) · years [] = no data yet */
export type PopulationReportData = PopulationSnapshot;

/** รายงานประชากร in the catalog (SPEC §5.6), fixed in code as POPULATION_REPORT of the data layer, not in catalog.json */
export interface PopulationReportEntry {
  id: "population"; // no 32-hex opendata_id, so it never clashes with one
  report_name: string;
  cat_id: "population";
  category_name: string;
  main_report_id: "population";
  main_report_name: string;
  keywords: string[]; // searched as the reference data of SPEC §9.3, like source_table: ["ผู้สูงอายุ"]
}

/** The query of /reports/population: accepted values and defaults (SPEC §9.4.1) */
export interface PopulationQuery {
  year: string; // ปีข้อมูล, 4 digits, e.g. "2568" (yymm "6812") · default = the latest ("" without any year) · a year not in the snapshot is kept, so the page says ไม่มีข้อมูลปี … ในระบบ
  area: "all" | string; // "all", a 6-digit ตำบล code of areas, or an 8-digit หมู่บ้าน code with rows in some year, not ending "00" · another 8-digit code gives its ตำบล when its first 6 are in areas, else "all" · anything else gives "all"
}

/** The change of one value (SCHEMA §11.5) */
export interface PopulationChange {
  count: number; // new − old
  pct: number | null; // count ÷ old × 100, not rounded · null when old is 0 (shown "—")
}

/** An area's totals in one ปีข้อมูล */
export interface PopulationPoint {
  year: string; // ปีข้อมูล, 4 digits
  totals: PopulationTotals | null; // null = the area has no rows that year, shown "—", never 0
}

/** One unit of the เปรียบเทียบ section (SCHEMA §11.5) */
export interface PopulationUnit {
  key: string; // a 6-digit ตำบล code or an 8-digit หมู่บ้าน code
  name: string; // the ตำบล's name, or "หมู่ {หมู่ที่} {its name in the year picked}", or "ไม่ระบุหมู่"
  unspecified: boolean; // ไม่ระบุหมู่: last in every order, no bar, not pickable
  totals: (number | null)[]; // people, in the order of PopulationReport.years · null = no rows that year
  change: PopulationChange | null; // from the unit's first year with rows to the year picked · null when the year picked has no rows or is the unit's first
}

/** The age section of รายงานประชากร for the อำเภอ or a ตำบล (SCHEMA §11.5) */
export interface PopulationAgeReport {
  shown: AgeProfile | null; // the year picked (SCHEMA §11.3) · null = that year has no age rows
  first: { year: string; bands: AgeBand[] } | null; // the pyramid's outline: the first ปีข้อมูล with age rows · null when it is the year picked, or no year has age rows
  aged60: { year: string; pct: number | null }[]; // ร้อยละ aged 60 and over in every ปีข้อมูล, not rounded · null = no age rows that year
  bands: { label: string; totals: (number | null)[] }[]; // 17 ช่วงอายุ × ปีข้อมูล, ชาย and หญิง together · null = no age rows that year
  sex_ratio: number | null; // ชาย per 100 หญิง in the year picked, not rounded · null when shown is
  stages: { child: number; working: number; aged: number } | null; // ร้อยละ of วัยเด็ก 0–14, วัยทำงาน 15–59 and วัยสูงอายุ 60 and over in the year picked, not rounded (GLOSSARY "วัย")
}

/** How the เปรียบเทียบ section orders its units (SCHEMA §11.5): by code, by people in the year picked, or by change.pct */
export type PopulationSort = "code" | "count" | "change";

/** Every value the รายงานประชากร page shows, from the one data-layer function (SPEC §9.5) */
export interface PopulationReport {
  years: string[]; // ปีข้อมูล, 4 digits, oldest first · [] = no data yet
  query: PopulationQuery; // with what is not accepted replaced
  level: "district" | "tambon" | "village";
  name: string; // "อำเภอสอง", the ตำบล's name, or "หมู่ 4 ศรีมูลเรือง"
  parent: { key: string; name: string } | null; // the larger area: the อำเภอ of a ตำบล, the ตำบล of a หมู่บ้าน · null for the อำเภอ
  villages: { key: string; name: string }[]; // the second <select>: the หมู่บ้าน of the ตำบล picked (or of the หมู่บ้าน's ตำบล) by หมู่ที่, no ไม่ระบุหมู่ · [] for the อำเภอ
  shown: PopulationTotals | null; // the year picked · null = that year is not in the snapshot, or the area has no rows that year
  change: Record<keyof PopulationTotals, PopulationChange> | null; // from the year before (SCHEMA §11.5) · null when that year is not in the snapshot, or the year picked is not
  share: number | null; // ร้อยละ of parent's people in the year picked, not rounded · null for the อำเภอ
  trend: PopulationPoint[]; // every ปีข้อมูล
  units: PopulationUnit[] | null; // the เปรียบเทียบ section, by code (ไม่ระบุหมู่ last) · null for a หมู่บ้าน
  partial: boolean; // a unit has no rows in some year (a note under the table)
  age: PopulationAgeReport | null; // null for a หมู่บ้าน
}

/* ---------- PM2.5 from GISTDA (Track P, ADR-0020, SPEC §5.7, §9.2, §9.4.2, SCHEMA §12) ----------
   Every date is "YYYY-MM-DD", the Christian year in Thai time · a ปีงบประมาณ is 4 Buddhist-era digits · every PM2.5 value is rounded as SCHEMA §12.3
   F103 builds the ตัวเลขด้านบน and the ปฏิทินฝุ่น; F104 adds by_year, months and tambons */

/** public/data/pm25.json (SCHEMA §7) · no file when the sheet has no row yet */
export interface Pm25Snapshot {
  first: string; // the first day with a row
  last: string; // the last day with a row (ข้อมูลถึง)
  areas: Record<string, (number | null)[]>; // key = district_code or a 6-digit ตำบล code · item i = first + i days · rounded · null = no value
}

/** ระดับคุณภาพอากาศ, 1 ดีมาก to 5 มีผลต่อสุขภาพ (SCHEMA §12.3) */
export type Pm25Level = 1 | 2 | 3 | 4 | 5;

/** รายงาน PM2.5 in the catalog (SPEC §5.7), fixed in code as PM25_REPORT of pm25.ts, not in catalog.json */
export interface Pm25ReportEntry {
  id: "pm25"; // no 32-hex opendata_id, so it never clashes with one
  report_name: string; // "PM2.5 รายวัน"
  cat_id: "air-quality";
  category_name: string; // "คุณภาพอากาศ"
  main_report_id: "environment";
  main_report_name: string; // "สิ่งแวดล้อม"
  keywords: string[]; // searched as the reference data of SPEC §9.3: ["ฝุ่น"]
}

/** The query of /reports/pm25: accepted values and defaults (SPEC §9.4.2) */
export interface Pm25Query {
  year: string; // ปีงบประมาณ, 4 digits, e.g. "2569" · default = the ปีงบประมาณ of last ("" without data) · a 4-digit year without data is kept, so the page says ไม่มีข้อมูลปีงบประมาณ … ในระบบ · anything else gives the default
  area: "all" | string; // "all" or a 6-digit ตำบล code of areas · anything else gives "all"
}

/** A day of a chart or the ปฏิทินฝุ่น */
export interface Pm25Day {
  date: string;
  value: number | null; // PM2.5 รายวัน · null = no value (hatched in the ปฏิทินฝุ่น, a gap in a chart)
  level: Pm25Level | null; // null when value is
  over: boolean; // value > 37.5 · false when value is null
}

/** The figures of a span of days (SCHEMA §12.4) */
export interface Pm25Stats {
  days: number; // วันที่มีข้อมูล
  over: number; // วันที่เกินมาตรฐาน
  max: { date: string; value: number } | null; // ค่าสูงสุด, the first day of a tie · null when days is 0
  mean: number | null; // the mean of the rounded values, not rounded (the page shows it as SCHEMA §12.3) · null when days is 0
}

/** การเปลี่ยนแปลงจากปีก่อน: the same span of the ปีงบประมาณ before (SCHEMA §12.4) */
export interface Pm25Previous {
  year: string; // the ปีงบประมาณ before
  days: number;
  over: number;
  partial: boolean; // that span starts before first: the page says ปี {year} มีข้อมูลตั้งแต่ {first}
}

/** A month of the ปฏิทินฝุ่น, ต.ค.–ก.ย. */
export interface Pm25CalendarMonth {
  month: string; // "YYYY-MM"
  days: (Pm25Day & { range: "before" | "in" | "after" })[]; // one per day of the month · before/after = before first or after last (a faint ground)
}

/** A ปีงบประมาณ of the เทียบทุกปี section and the วันที่เกินมาตรฐานสะสม chart (F104) */
export interface Pm25Year {
  year: string;
  stats: Pm25Stats; // the whole ปีงบประมาณ up to last
  calendar: Pm25CalendarMonth[]; // 12 months
  cumulative: (number | null)[]; // slot i = 1 ต.ค. + i days, as long as the ปีงบประมาณ · วันที่เกินมาตรฐาน from 1 ต.ค. · null before first and after last
}

/** A month of the รายเดือน table (F104) */
export interface Pm25Month {
  month: string; // "YYYY-MM", a month begun only
  stats: Pm25Stats; // days = 0 → "—"
  levels: [number, number, number, number, number]; // the days of each level, 1 to 5
}

/** A ตำบล of the รายตำบล table (F104) */
export interface Pm25Tambon {
  code: string; // the ตำบล's 6-digit code
  name: string;
  stats: Pm25Stats; // the year's span · days = 0 → "—", last in the table
  selected: boolean; // the ตำบล picked in the filters (bold)
}

/** Every value the รายงาน PM2.5 page shows, from the one data-layer function (SPEC §9.5) */
export interface Pm25Report {
  first: string;
  last: string;
  years: string[]; // ปีงบประมาณ with data, newest first · [] = no data yet
  query: Pm25Query; // with what is not accepted replaced
  name: string; // "อำเภอสอง" or the ตำบล's name
  stats: Pm25Stats | null; // the year and area picked · null = that year is not in the data
  previous: Pm25Previous | null; // null when the same span of the year before has no day with data (ไม่มีปีก่อนให้เทียบ)
  streak: { days: number; from: string; to: string } | null; // เกินมาตรฐานติดต่อกันนานสุด, the first of a tie · null without a day over
  calendar: Pm25CalendarMonth[]; // the year picked, 12 months · [] when stats is null
  by_year: Pm25Year[]; // every ปีงบประมาณ with data, of the area picked, in the order of years (F104)
  months: Pm25Month[]; // the year and area picked (F104)
  tambons: Pm25Tambon[]; // the 8 ตำบล in the year picked, by over, most first, a tie by code · days = 0 last (F104)
}

/** The values of the home page's trend (SPEC §9.2), computed at build time, the whole อำเภอ always */
export interface HomePm25 {
  last: string;
  days: Pm25Day[]; // the 30 days ending on last, by date
  recent: { days: number; over: number }; // of those 30 days
  year: string; // the ปีงบประมาณ of last
  year_to_date: { days: number; over: number }; // ปีงบประมาณ year from 1 ต.ค. to last
  previous: Pm25Previous | null; // the same span of the year before (SCHEMA §12.4)
}

/** The ค่าล่าสุด from GISTDA that pm25-live.ts returns (SPEC §9.2, SCHEMA §12.1) · the reader returns null = ดึงไม่สำเร็จ (SPEC §9.2: one line pointing to GISTDA since Track R, hidden before) · a ค่าค้าง comes back as Pm25Stale instead (Track S) */
export interface Pm25Live {
  at: string; // "YYYY-MM-DDTHH:MM", the Thai time of dt (its "Z" and milliseconds cut off, no time zone applied)
  avg24: number; // pm25Avg24hr, rounded
  level: Pm25Level; // of avg24
  over: boolean; // avg24 > 37.5
  last_hour: number; // pm25 of the latest hour (the hour of at), rounded
  hours: { at: string; value: number | null }[]; // 24 slots, the last the hour of at, back an hour each · null = GISTDA has no value
  forecast: { at: string; value: number }[]; // 3 slots in time order
}

/** A ค่าค้าง (GLOSSARY) that pm25-live.ts returns in place of Pm25Live when the value's time is more than 3 hours older than the viewer's clock (SCHEMA §12.1, SPEC §9.2, Track S F120) · its time alone, since the page shows no figure of a ค่าค้าง */
export interface Pm25Stale {
  stale: true;
  at: string; // the value's time, as Pm25Live.at (the line of a ค่าค้าง, SPEC §9.2)
}

/** One group's part of the คำแนะนำสุขภาพ of a ระดับคุณภาพอากาศ that pm25-advice.ts returns (SPEC §9.2, F113): กรมควบคุมมลพิษ's words */
export interface Pm25AdviceGroup {
  who: string | null; // the group as กรมควบคุมมลพิษ names it: "ประชาชนทั่วไป", "ประชาชนกลุ่มเสี่ยง", "ประชาชนทุกคน" · null where the text names it (ดีมาก)
  lines: string[]; // its lines, each a "- " item of Air4Thai's, or its one sentence
}
