// The pages dc-check.mjs opens and the rules it runs on each (#413), with no
// browser, so node:test can check them: fullPlan is the full run's, and
// narrowPlan keeps the pages named on the command line, each with every rule
// the full run gives it, no more and no fewer.

// รายงานประชากร at a ตำบล (SPEC §9.4.1): ห้วยหม้าย has the most หมู่บ้าน, 17,
// and the longest name, so the widest table of หมู่บ้าน × ปีข้อมูล (SCHEMA §11.4)
export const POPULATION_TAMBON = "/reports/population?area=540603";
// รายงานประชากร at a หมู่บ้าน: หมู่ 17 ห้วยหม้ายหล่ายห้วย, the longest name, in
// the หมู่บ้าน <select> and the results' area at 320 px (FEATURES F69)
export const POPULATION_VILLAGE = "/reports/population?area=54060317";

// The full run's plan. builtPaths: the URL paths of the (dc) pages in out/;
// reportPages: the page of each report's source table, by its URL path;
// wideReports: the first report of each source table with a page;
// aged9Reports: the reports of s_aged9.
// - pages: opened at 360 px for the page rules, the group rule (#467) last
//   among them, and the colour pair rule:
//   the built pages, then รายงานประชากร at a ตำบล and a หมู่บ้าน, since only
//   there does the หมู่บ้าน <select> show, and only at a หมู่บ้าน its results
// - wide: opened at the review widths, each URL with the page it is a view
//   of: a report's views compared by ตำบล (by หน่วยบริการ is the default,
//   SPEC §9.4) and the รายละเอียด of AGED9's ด้าน 1, by หน่วยบริการ and by ตำบล,
//   are views of the report
// - chunks: the reports whose chunks are checked, with their table's page
// - contrastOnly: opened for the colour pair rule alone, so not for the group
//   rule: /pa, not /pa/{ปี}, whose components are the same
// - links: /reports's links to every report; home: the population rules
//   and the ค่าล่าสุด rule of /
export function fullPlan({ builtPaths, reportPages, wideReports, aged9Reports }) {
  const wide = [
    "/",
    "/reports",
    "/reports/population",
    POPULATION_TAMBON,
    POPULATION_VILLAGE,
    "/reports/pm25",
    ...wideReports,
  ].map((url) => ({ page: url, url }));
  return {
    pages: [...builtPaths, POPULATION_TAMBON, POPULATION_VILLAGE],
    wide: [
      ...wide,
      ...wideReports.map((page) => ({ page, url: `${page}?by=area` })),
      ...aged9Reports.flatMap((page) => [
        { page, url: `${page}?domain=1` },
        { page, url: `${page}?domain=1&by=area` },
      ]),
    ],
    chunks: reportPages,
    contrastOnly: ["/pa"],
    links: true,
    home: true,
  };
}

// The plan with only the pages asked, by the path and query the full run
// opens them at, each with every rule the full run gives it; the full plan
// when none is asked. Throws, naming the pages the full run opens, when one
// asked is not among them.
export function narrowPlan(plan, asked) {
  if (asked.length === 0) return plan;
  const opened = [...plan.pages, ...plan.contrastOnly];
  const unknown = asked.filter((page) => !opened.includes(page));
  if (unknown.length > 0)
    throw new Error(
      [`the full run does not open ${unknown.join(", ")}; it opens:`, ...opened.map((page) => `  ${page}`)].join("\n"),
    );
  const keep = new Set(asked);
  return {
    pages: plan.pages.filter((page) => keep.has(page)),
    wide: plan.wide.filter((w) => keep.has(w.page)),
    chunks: new Map([...plan.chunks].filter(([page]) => keep.has(page))),
    contrastOnly: plan.contrastOnly.filter((page) => keep.has(page)),
    links: keep.has("/reports"),
    home: keep.has("/"),
  };
}

// The last line of a run with paths: how many pages of the full run's it
// checked, and that it is not the evidence of a PR; null for the full run.
export function partialLine(plan, full) {
  if (plan === full) return null;
  const count = (p) => p.pages.length + p.contrastOnly.length;
  return `partial run: ${count(plan)} of ${count(full)} page(s) checked; not the evidence of a PR, which is a full run (npm run dc:check with no path) on the commit the PR carries`;
}
