// Data Center page check (CODING_STANDARDS §4–5, FEATURES F16). After
// npm run build, opens every built page of /, /reports, /reports/population,
// /reports/pm25 and /reports/[id] in out/, and /reports/population at a ตำบล
// and at a หมู่บ้าน, at 360 px wide and exits 1, naming the page, when
// a page breaks a rule that shows on the rendered page. The home page,
// /reports, /reports/population (and at a ตำบล and a หมู่บ้าน), /reports/pm25 and a report of each source table with a page
// of its own (src/lib/dc/tables/index.ts) are opened at V7.6's review widths
// as well, and the check exits 1, naming the width, when one scrolls sideways
// at one (SPEC §9.1), measured again after a second to rule out a page still
// settling, and naming the outermost elements past the edge. A report that loads the chunk of another table's page
// exits 1, naming the report and the page (SPEC §9.4, §9.6); รายงานประชากร
// and รายงาน PM2.5 have no table page, so they have no such check. On every page at 360 px, and
// on those reports, the same compared by ตำบล and AGED9's ด้าน 1 at the
// review widths, the check exits 1, naming the width, when a name of a unit
// bar chart is cut off or runs into its bar (SPEC §9.4). On every page at
// 360 px, and on those opened at the review widths at each of them, the
// check exits 1, naming the width, the size and the text, when text of the
// site shows smaller than 12 px (SPEC §9.1). On every page at 360 px, on
// those opened at the review widths at 1440 px, and on /pa, opened for this
// rule alone at 360 and 1440 px with its requests to script.google.com
// aborted, the check exits 1, naming the pages, the widths, the texts, the
// two colours, the ratio and the threshold, when the colour pair of a text
// as the URL opens the page is below WCAG AA, or names the element when a
// text's ground is a picture or a gradient it cannot measure (SPEC §9.1). A
// control that cannot be used is exempt (WCAG 1.4.3); graphics and the
// states after a click are not measured. /reports as built, before any
// JavaScript runs, must link every report on the site, รายงานประชากร among
// them, and the check exits 1 naming each one it lacks (SPEC §9.3). A
// รายงานที่รอวิเคราะห์ (its source table has no page) is not on the site: the
// check warns, naming the report and the table, and goes on (SPEC §5.2). The
// home page is opened wide once more, and the check exits 1, naming the area,
// when its population figures disagree, the figures by the bars of the ตำบล
// chart among them (SPEC §9.2). No page depends on GISTDA (F106): every page
// opened gets GISTDA's answers from fixtures/pm25-live-20261205.ts instead,
// their times moved to the page's own hour so the value is not a ค่าค้าง
// (F120), so the home page's ค่าล่าสุด shows in every check above, and the
// home page is opened three times more at 360 px: answered, the check exits 1
// when the ค่าล่าสุด does not show; with GISTDA's requests aborted, when it is
// still on the page, the one line that says it has not loaded and links to
// GISTDA is not, a page error comes up or the console shows an error other
// than the browser's own line for an aborted request to GISTDA (SPEC §9.2,
// F111); answered with the fixture's own times, a ค่าค้าง, when the ค่าล่าสุด,
// its hourly chart, the คำแนะนำสุขภาพ or the Hero's ค่าชั่วโมงล่าสุด is on the
// page, the one line that says since when GISTDA has had no new value and
// links to GISTDA is not, or a page error or console error comes up (SPEC
// §9.2, F120).
// It is opened once more with Playwright's fake clock, and the check exits 1,
// naming the state, the reads of GISTDA and those expected, when the
// ค่าล่าสุด is not read again every 60 minutes as SPEC §9.2 says: none at 59
// minutes, one at 60, none while the tab is hidden and one at once on a
// return after 60 minutes, none on a return before; or when a read GISTDA
// does not answer leaves it on the page or does not show the one line in its
// place, or the next one does not bring it back (#417, F111); or a read that
// finds a ค่าค้าง after a value does not show the line of a ค่าค้าง in its
// place, or the next read of a value does not bring it back (F120). Its last
// line gives the reads of each state.
// Last on every page at 360 px, /pa not among them, it clicks with the mouse
// the first item that is not the Tab stop of every group of one Tab stop it
// finds in the DOM (SPEC §9.1), as the URL opens the page and after ตาราง of
// รูปแบบการแสดง, and exits 1, naming the page and the group, when the item
// focused draws an outline, the group's one Tab stop is not the item
// clicked, or a group in the DOM could never be clicked (#467). Its last
// line gives the groups clicked on each page.
// Given paths (npm run dc:check -- /reports/pm25 /), it checks only those
// pages, each with every rule above that the full run gives it
// (dc-check-pages.mjs), and its last line says the run was partial, N of M
// pages, and is not the evidence of a PR, which is the full run on the
// commit the PR carries (#413). A path the full run does not open exits 1,
// listing the pages it does, before a browser starts.
// The pages are opened with playwright-core in the installed Google Chrome,
// the one dependency CODING_STANDARDS §3 allows a node script.
import fs from "node:fs";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { chromium } from "playwright-core";
import { PM25_LIVE_20261205 } from "../lib/dc/fixtures/pm25-live-20261205.ts";
import { TABLE_PAGES, awaitingWarnings, catalogReports, shownCatalog, tablePage } from "../lib/dc/tables/index.ts";
import { POPULATION_TAMBON, POPULATION_VILLAGE, fullPlan, narrowPlan, partialLine } from "./dc-check-pages.mjs";
import { failingPairs, formatPairs, groupPairs, measureLoaded } from "./dc-contrast.mjs";
import { serve } from "./dc-serve.mjs";

const OUT = path.resolve("out");
const WIDTH = 360;
// The widths V7.6 reviews the home page at (design.md §3.3), and V1.4 /reports.
const REVIEW_WIDTHS = [320, 390, 768, 1440, 1920];
// The smallest text the site shows, in px (SPEC §9.1 "ขนาดตัวอักษร").
const MIN_TEXT = 12;
// The review width the colour pair rule reads at as well as WIDTH: some text
// shows only on a wide screen, as the home page's Hero.
const CONTRAST_WIDE = 1440;
// The width the population rules read the home page at: a desktop's, with
// the map and the panel side by side.
const POPULATION_WIDTH = 1280;
// The อำเภอ as the panel names it before any ตำบล is picked.
const DISTRICT = "ภาพรวมอำเภอสอง";
// The label of the home page's ตำบล <select> (SPEC §9.2).
const PICKER = "เลือกตำบล";
// The ช่วงอายุ of a pyramid (SCHEMA §11.3).
const AGE_BANDS = 17;
// How long a ตำบล picked in เลือกตำบล may take to show on the pyramid, in ms.
// The first pick may land before the page has hydrated.
const PICK_TIMEOUT = 15_000;
// The name each table page's view gives itself in its chunk, as its root's
// data-table-page attribute (src/components/dc/tables/*Page.tsx).
const PAGE_MARK = /"data-table-page":"([^"]+)"/g;
// GISTDA's site, which the home page's ค่าล่าสุด reads from (SCHEMA §12.1).
const GISTDA_HOST = "pm25.gistda.or.th";
// The answers of GISTDA's three endpoints, by path, as GISTDA sent them on
// 5 Dec 2569 at 14:00 (the fixture of pm25-live.test.ts): a ค่าค้าง on any
// clock past 17:00 that day (SCHEMA §12.1).
const GISTDA_ANSWERS = {
  "/rest/getPm25byAmphoe": PM25_LIVE_20261205.amphoe,
  "/rest/getPM25byAmphoe24hrs": PM25_LIVE_20261205.history,
  "/rest/pred/getPM25byAmphoe": PM25_LIVE_20261205.forecast,
};
// The fixture's dt, Thai time written with a Z (SCHEMA §12.1), so read as UTC
// it is Thai time as if it were UTC
const GISTDA_DT = Date.parse(PM25_LIVE_20261205.amphoe.data.find((r) => r.ap_idn === 5406).dt);
const HOUR_MS = 3_600_000;
// GISTDA_ANSWERS with every time in them moved by whole hours, so the dt is
// the hour of ms, a Date.now(), in Thai time: a value of the hour, which is
// no ค่าค้าง (F120).
function gistdaAnswersAt(ms) {
  const shift = Math.floor((ms + 7 * HOUR_MS) / HOUR_MS) * HOUR_MS - GISTDA_DT;
  return JSON.parse(
    JSON.stringify(GISTDA_ANSWERS).replace(/"(\d{4}-\d{2}-\d{2}T\d{2}:00:00\.000Z)"/g, (_, time) =>
      JSON.stringify(new Date(Date.parse(time) + shift).toISOString()),
    ),
  );
}
// The name of the ค่าล่าสุด's hourly chart (Pm25HourChart.tsx), which shows
// once GISTDA has answered.
const HOUR_CHART = "PM2.5 รายชั่วโมง";
// The line in the ค่าล่าสุด's place once a read has failed, and its link (SPEC §9.2, F111)
const FAILED_LINE = "ค่าล่าสุดจาก GISTDA ยังโหลดไม่ได้";
const GISTDA_LINK = "https://pm25.gistda.or.th/";
// The line in the ค่าล่าสุด's place when GISTDA answers GISTDA_ANSWERS as they
// are, a ค่าค้าง, whole: no figure but its time (SPEC §9.2, F120)
const STALE_LINE = "GISTDA ยังไม่มีค่าใหม่ตั้งแต่ 14:00 น. · 5 ธ.ค. 2569 · ดูที่ pm25.gistda.or.th";
// The Hero's ค่าชั่วโมงล่าสุด and the คำแนะนำสุขภาพ's heading, neither on the page with a ค่าค้าง (F120)
const HERO_LATEST = "PM2.5 ชั่วโมงล่าสุด";
const ADVICE_HEADING = "คำแนะนำสุขภาพ";
// Roles a person operates; each needs a label (CODING_STANDARDS §4). The
// CamelCase ones are Chrome's own roles for native date, time and colour
// inputs and <summary>.
const CONTROL_ROLES = new Set([
  "button",
  "link",
  "textbox",
  "searchbox",
  "combobox",
  "listbox",
  "checkbox",
  "radio",
  "switch",
  "slider",
  "spinbutton",
  "tab",
  "menuitem",
  "menuitemcheckbox",
  "menuitemradio",
  "Date",
  "DateTime",
  "InputTime",
  "ColorWell",
  "DisclosureTriangle",
]);

function fail(message) {
  console.error(`dc-check: ${message}`);
  process.exit(1);
}

// URL paths of the (dc) pages in out/: /, /reports and every page under
// /reports/, /reports/population and /reports/{id}. A build always has them,
// since the prebuild fails with no active report.
function dcPages() {
  const reports = path.join(OUT, "reports");
  const ids = fs.existsSync(reports)
    ? fs
        .readdirSync(reports)
        .filter((f) => f.endsWith(".html"))
        .sort()
    : [];
  if (
    !fs.existsSync(path.join(OUT, "index.html")) ||
    !fs.existsSync(path.join(OUT, "reports.html")) ||
    ids.length === 0
  ) {
    fail("out/ lacks /, /reports or any /reports/{id} page: run npm run build first");
  }
  return ["/", "/reports", ...ids.map((f) => `/reports/${f.replace(/\.html$/, "")}`)];
}

// The year the home page shows (SPEC §9.2): the last one of this build's
// population.json, undefined when it has none.
function populationYearShown() {
  const file = path.join(OUT, "data", "population.json");
  if (!fs.existsSync(file)) fail("out/ lacks data/population.json: run npm run build first");
  return JSON.parse(fs.readFileSync(file, "utf8")).years.at(-1);
}

// The rules that the DOM shows. Runs inside the page, so it uses nothing from
// this module.
function domRules() {
  const found = [];
  const snippet = (el) => el.outerHTML.slice(0, 80);
  for (const table of document.querySelectorAll("table")) {
    if (!table.caption?.textContent.trim()) found.push(`table without a <caption>: ${snippet(table)}`);
  }
  for (const svg of document.querySelectorAll("svg")) {
    // Hidden by itself or an ancestor, or part of an outer svg: nothing to name.
    if (svg.closest('[aria-hidden="true"]') || svg.parentElement?.closest("svg")) continue;
    // One that holds buttons, as the map's ตำบล are (SPEC §9.2), is a group of
    // them, not a picture whose parts a screen reader skips.
    const role = svg.querySelector('[role="button"]') ? "group" : "img";
    if (svg.getAttribute("role") !== role || !svg.getAttribute("aria-label")?.trim()) {
      found.push(`svg without aria-hidden="true" or role="${role}" + aria-label: ${snippet(svg)}`);
    }
  }
  // Every number comes from HDC (SPEC §9.1), so no wording of R6's mock data,
  // in any text of the page, shown at 360 px or not, or in the attributes a
  // screen reader reads.
  const body = document.body.cloneNode(true);
  body.querySelectorAll("script, style, template, noscript").forEach((el) => el.remove());
  const attrs = ["aria-label", "alt", "title", "placeholder"];
  const text = [
    document.title,
    body.textContent,
    ...[...document.querySelectorAll(attrs.map((a) => `[${a}]`).join(","))].flatMap((el) =>
      attrs.map((a) => el.getAttribute(a) ?? ""),
    ),
  ].join("\n");
  for (const word of ["จำลอง", "ตัวอย่าง"]) {
    const at = text.indexOf(word);
    if (at >= 0)
      found.push(
        `word "${word}" in "${text
          .slice(Math.max(0, at - 20), at + word.length + 20)
          .replace(/\s+/g, " ")
          .trim()}"`,
      );
  }
  return found;
}

// The unit bar charts' rule (SPEC §9.4): the name of each ตำบล or หน่วยบริการ
// shows whole inside its chart and clear of its bar, on the phone's list and
// on the SVG alike. A chart is an element marked data-unit-chart, its rows
// its g or li children, each with its name first and its bar second; a chart
// hidden at this width has nothing to show. Runs inside the page, so it uses
// nothing from this module; returns the problems and the rows it measured.
function unitChartRule() {
  const problems = [];
  let rows = 0;
  for (const chart of document.querySelectorAll("[data-unit-chart]")) {
    if (!chart.checkVisibility()) continue;
    const box = chart.getBoundingClientRect();
    const title = chart.getAttribute("aria-label").split(":")[0];
    for (const row of chart.querySelectorAll(":scope > g, :scope > li")) {
      rows++;
      const [name, bar] = row.children;
      const n = name.getBoundingClientRect();
      const b = bar.getBoundingClientRect();
      const named = `"${name.textContent.trim()}" in ${title}`;
      // Half a pixel for the rounding of fractional layouts.
      if (n.left < box.left - 0.5 || n.right > box.right + 0.5)
        problems.push(
          `${named} is cut off: ${Math.round(n.left)}–${Math.round(n.right)}px in a chart of ${Math.round(box.left)}–${Math.round(box.right)}px`,
        );
      if (n.left < b.right && b.left < n.right && n.top < b.bottom && b.top < n.bottom)
        problems.push(
          `${named} runs into its bar: the name ends at ${Math.round(n.right)}px, the bar starts at ${Math.round(b.left)}px`,
        );
    }
  }
  return { problems, rows };
}

// The type size rule (SPEC §9.1 "ขนาดตัวอักษร"): no text of the site shows
// smaller than min px. The size is the one on screen, so text in an SVG
// counts at its size after the SVG's viewBox scales it. Text the page shows
// counts, and so does the text of a closed <details>, opened for the measure
// and closed again; text hidden at this width does not. Leaflet's zoom
// buttons and attribution are Leaflet's, not the site's, so they do not count.
// Runs inside the page, so it uses nothing from this module; returns a
// problem for each text and size, naming both.
function smallTextRule(min) {
  const closed = [...document.querySelectorAll("details:not([open])")];
  closed.forEach((d) => (d.open = true));
  const found = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const el = node.parentElement;
    const text = node.textContent.replace(/\s+/g, " ").trim();
    if (!text || el.closest("script, style, template, noscript, .leaflet-control-container")) continue;
    if (!el.checkVisibility({ visibilityProperty: true })) continue;
    let size = parseFloat(getComputedStyle(el).fontSize);
    // The scale of the SVG's user units to screen pixels, 1 without a viewBox
    const m = el instanceof SVGGraphicsElement ? el.getScreenCTM() : null;
    if (m) size *= Math.sqrt(Math.abs(m.a * m.d - m.b * m.c));
    // A hundredth of a pixel for the rounding of a scale
    if (size < min - 0.01) found.add(`text at ${Math.round(size * 10) / 10}px, under ${min}px: "${text.slice(0, 60)}"`);
  }
  closed.forEach((d) => (d.open = false));
  return [...found];
}

// Controls whose name, as Chrome computes it for screen readers, is empty or
// comes from a placeholder alone, which goes once the field has text.
async function unlabelledControls(page) {
  const cdp = await page.context().newCDPSession(page);
  const { nodes } = await cdp.send("Accessibility.getFullAXTree");
  const found = [];
  for (const node of nodes) {
    if (node.ignored || !CONTROL_ROLES.has(node.role?.value)) continue;
    const source = node.name?.sources?.find((s) => !s.superseded && s.value?.value);
    if (node.name?.value?.trim() && source?.attribute !== "placeholder") continue;
    const { outerHTML } = await cdp.send("DOM.getOuterHTML", { backendNodeId: node.backendDOMNodeId });
    found.push(`${node.role.value} without a label: ${outerHTML.slice(0, 80)}`);
  }
  await cdp.detach();
  return found;
}

// How many requests to GISTDA answerGistda has answered
let gistdaAnswered = 0;

// A new page whose requests to GISTDA get GISTDA_ANSWERS, so no check depends
// on GISTDA (CODING_STANDARDS §5): while gistda() is "answered", as it is
// unless the caller says otherwise, with their times moved to the hour of the
// page's own clock, fake or not; while it is "stale", as they are, a ค่าค้าง
// (F120); while it is "down", as when GISTDA is down, every request is
// aborted, which the page shows as a console error, and so is a path
// GISTDA_ANSWERS lacks.
async function newStubbedPage(browser, options, gistda = () => "answered") {
  const page = await browser.newPage(options);
  await page.route(
    (u) => u.hostname === GISTDA_HOST,
    async (route) => {
      const state = gistda();
      const path = new URL(route.request().url()).pathname;
      if (!GISTDA_ANSWERS[path] || state === "down") return route.abort();
      // The page's clock; this machine's when the page is going away mid-request
      const now = await page.evaluate(() => Date.now()).catch(() => Date.now());
      const answers = state === "stale" ? GISTDA_ANSWERS : gistdaAnswersAt(now);
      gistdaAnswered++;
      return route.fulfill({ json: answers[path], headers: { "access-control-allow-origin": "*" } });
    },
  );
  return page;
}

// The groups groupProblems has clicked, each with the path of its page
const groupsClicked = [];

// The URL paths of the scripts a page requests are added to scripts.
async function checkPage(browser, url, scripts) {
  const problems = [];
  const page = await newStubbedPage(browser, { viewport: { width: WIDTH, height: 800 } });
  try {
    page.on("request", (req) => {
      const { pathname } = new URL(req.url());
      if (pathname.endsWith(".js")) scripts.add(pathname);
    });
    page.on("pageerror", (err) => problems.push(`error: ${err.message}`));
    page.on("console", (msg) => msg.type() === "error" && problems.push(`error: ${msg.text()}`));
    // Aborted, so a page that breaks the rule never reaches the production GAS.
    await page.route(
      (u) => u.hostname === "script.google.com",
      (route) => {
        problems.push(`request to script.google.com: ${route.request().url()}`);
        return route.abort();
      },
    );
    await page.goto(url, { waitUntil: "networkidle" });
    const wide = await page.evaluate(sideways);
    problems.push(
      ...(wide ? [`page scrolls sideways: ${wide}`] : []),
      ...(await page.evaluate(domRules)),
      ...(await unitChartProblems(page)),
      ...(await smallTextProblems(page, WIDTH)),
      ...(await unlabelledControls(page)),
    );
    // Last, as its clicks change the page
    const groups = await groupProblems(page);
    problems.push(...groups.problems);
    groupsClicked.push(...groups.clicked.map((name) => ({ page: pathOf(url), name })));
  } finally {
    await page.close();
  }
  return problems;
}

// The group rule (SPEC §9.1 "กลุ่มที่ Tab เข้าครั้งเดียว", #467): a click on
// an item of a group that is not its Tab stop shows no focus box, and the
// item clicked becomes the group's one Tab stop. A group is found from the
// DOM, not from a list: the element useArrowGroup marks (GROUP_SELECTOR) or a
// role="grid"; its items are the buttons the group's arrows move between
// and a grid's cells (ITEM_SELECTOR). Each group is clicked once, with the mouse, on
// the first item that is not its Tab stop and shows, at a point where that
// item is the element hit; the pointer then moves off, so a hover outline
// is not read as a focus box. Groups as the URL opens the page first, then
// those an opener of GROUP_OPENERS shows; a group in the DOM that neither
// could click fails, naming it, so a group hidden behind another button
// needs its opener added there. Runs last on its page, as a click changes
// the page. Returns the problems, each naming the group, and the names of
// the groups clicked.
// The attributes are GROUP_MARK and GROUP_KEY of src/components/dc/useArrowGroup.ts
const GROUP_SELECTOR = "[data-arrow-group], [role='grid']";
const ITEM_SELECTOR = "[data-group-key]:not(:disabled), [role='gridcell']";
// The buttons that show a group hidden as the URL opens the page, each by
// the name of its group of buttons and its own: the comparison's table rows
// behind ตาราง of รูปแบบการแสดง (F116)
const GROUP_OPENERS = [{ within: "รูปแบบการแสดง", button: "ตาราง" }];
// How long an item may take to show at a point after it is scrolled to, and
// the page to settle after a click, in ms
const GROUP_TIMEOUT = 5000;

async function groupProblems(page) {
  const problems = [];
  const clicked = [];
  // Marks each group on the page not yet marked with its number and its name,
  // that of the nearest element around its first item with an aria-label (the
  // map's: its svg's); how many groups are marked
  const markGroups = () =>
    page.evaluate(
      ({ GROUP_SELECTOR, ITEM_SELECTOR }) => {
        let n = document.querySelectorAll("[data-check-group]").length;
        for (const g of document.querySelectorAll(GROUP_SELECTOR)) {
          if (g.hasAttribute("data-check-group")) continue;
          g.dataset.checkGroup = n++;
          const named = g.querySelector(ITEM_SELECTOR)?.parentElement.closest("[aria-label]") ?? g;
          g.dataset.checkName = named.getAttribute("aria-label") ?? g.outerHTML.slice(0, 80);
        }
        return n;
      },
      { GROUP_SELECTOR, ITEM_SELECTOR },
    );
  // Clicks each group marked and not clicked yet whose first item that is not its Tab stop shows
  const clickGroups = async (count) => {
    for (let n = 0; n < count; n++) {
      const name = await page.evaluate(
        ({ n, ITEM_SELECTOR }) => {
          const group = document.querySelector(`[data-check-group="${n}"]`);
          if (!group || group.hasAttribute("data-check-clicked")) return null;
          const item = [...group.querySelectorAll(ITEM_SELECTOR)].find(
            (i) => i.getAttribute("tabindex") === "-1" && i.checkVisibility(),
          );
          if (!item) return null;
          // The group, not the item: scrolling to a ตำบล would scroll the map's frame, whose overflow Leaflet hides
          group.scrollIntoView({ block: "center", inline: "nearest" });
          item.dataset.checkItem = "";
          return group.dataset.checkName;
        },
        { n, ITEM_SELECTOR },
      );
      if (name === null) continue;
      // A point on the item that hits the item itself, once the item has kept its place for a frame
      const point = await page
        .waitForFunction(
          () => {
            const item = document.querySelector("[data-check-item]");
            const r = item.getBoundingClientRect();
            const place = `${r.x} ${r.y} ${r.width} ${r.height}`;
            const moved = item.dataset.checkPlace !== place;
            item.dataset.checkPlace = place;
            if (moved) return null;
            for (let i = 1; i < 10; i++)
              for (let j = 1; j < 10; j++) {
                const [x, y] = [r.x + (r.width * i) / 10, r.y + (r.height * j) / 10];
                const hit = document.elementFromPoint(x, y);
                if (hit && item.contains(hit)) return { x, y };
              }
            return null;
          },
          null,
          { timeout: GROUP_TIMEOUT },
        )
        .then((handle) => handle.jsonValue())
        .catch(() => null);
      if (!point) {
        await page.evaluate(() => {
          const item = document.querySelector("[data-check-item]");
          item.removeAttribute("data-check-item");
          item.removeAttribute("data-check-place");
        });
        continue;
      }
      await page.mouse.click(point.x, point.y);
      await page.mouse.move(0, 0);
      // The state once the group has had the click: settled when its one Tab stop is the item clicked and the focus draws no outline
      const state = () =>
        page.evaluate(
          ({ n, ITEM_SELECTOR }) => {
            const group = document.querySelector(`[data-check-group="${n}"]`);
            const item = document.querySelector("[data-check-item]");
            const focused = document.activeElement;
            const nameOf = (el) => (el.getAttribute("aria-label") ?? el.textContent).trim().slice(0, 40);
            const style = getComputedStyle(focused);
            const stops = [...group.querySelectorAll(ITEM_SELECTOR)].filter((i) => i.getAttribute("tabindex") === "0");
            return {
              outline:
                style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0
                  ? `${style.outlineStyle} ${style.outlineWidth}`
                  : null,
              stops: stops.length,
              stopIsClicked: stops.length === 1 && stops[0] === item,
              // What the item clicked and the Tab stop are called, for the problem
              clickedName: nameOf(item),
              stopName: stops.length === 1 ? nameOf(stops[0]) : null,
            };
          },
          { n, ITEM_SELECTOR },
        );
      const deadline = Date.now() + GROUP_TIMEOUT;
      let after = await state();
      while ((after.outline || !after.stopIsClicked) && Date.now() < deadline) {
        await sleep(100);
        after = await state();
      }
      await page.evaluate((n) => {
        const item = document.querySelector("[data-check-item]");
        item.removeAttribute("data-check-item");
        item.removeAttribute("data-check-place");
        document.querySelector(`[data-check-group="${n}"]`).dataset.checkClicked = "";
      }, n);
      clicked.push(name);
      const where = `group "${name}": a click on an item that is not its Tab stop`;
      if (after.outline) problems.push(`${where} shows a focus box (outline ${after.outline})`);
      if (after.stops !== 1) problems.push(`${where} leaves ${after.stops} Tab stops in the group, not 1`);
      else if (!after.stopIsClicked)
        problems.push(
          `${where} does not make it the group's Tab stop: clicked "${after.clickedName}", the Tab stop is "${after.stopName}"`,
        );
    }
  };
  await clickGroups(await markGroups());
  for (const { within, button } of GROUP_OPENERS) {
    const openers = page
      .getByRole("group", { name: within, exact: true })
      .getByRole("button", { name: button, exact: true });
    for (const opener of await openers.all()) {
      await opener.click();
      await clickGroups(await markGroups());
    }
  }
  const unclicked = await page.evaluate(() =>
    [...document.querySelectorAll("[data-check-group]:not([data-check-clicked])")].map((g) => g.dataset.checkName),
  );
  for (const name of unclicked)
    problems.push(
      `group "${name}" is in the DOM, but no item of it that is not its Tab stop could be clicked as the URL opens the page${GROUP_OPENERS.map((o) => ` or after "${o.button}" of "${o.within}"`).join("")}: add the button that shows it to GROUP_OPENERS`,
    );
  return { problems, clicked };
}

// Aborts the map's tile requests, so a check never depends on the tile server.
function blockTiles(page) {
  return page.route(
    (u) => u.hostname === "tile.openstreetmap.org",
    (route) => route.abort(),
  );
}

// How many rows of unit bar charts unitChartRule has measured, a row once
// for each page and width it is measured at
let unitChartMeasures = 0;
async function unitChartProblems(page) {
  const { problems, rows } = await page.evaluate(unitChartRule);
  unitChartMeasures += rows;
  return problems;
}

// A wide table scrolls inside its own box (SPEC §9.1), never the page. Runs
// inside the page: null when the page does not scroll sideways, or how wide
// it is and the outermost elements past the edge. A page found wide is
// measured again once its fonts, a second and two frames have passed:
// /reports once measured 441px at 360 under load 15 and passed when run again
// (F116, Track R retro).
async function sideways() {
  const root = document.documentElement;
  if (root.scrollWidth <= root.clientWidth) return null;
  await document.fonts.ready;
  await new Promise((settle) => setTimeout(settle, 1000));
  await new Promise((settle) => requestAnimationFrame(() => requestAnimationFrame(settle)));
  if (root.scrollWidth <= root.clientWidth) return null;
  const past = [...document.querySelectorAll("body *")].filter(
    (el) => el.getBoundingClientRect().right > root.clientWidth + 0.5,
  );
  const outermost = past
    .filter((el) => !past.includes(el.parentElement))
    .slice(0, 3)
    .map((el) => {
      const name = `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}${[...el.classList]
        .slice(0, 3)
        .map((c) => `.${c}`)
        .join("")}`;
      return `${name} to ${Math.round(el.getBoundingClientRect().right)}px`;
    });
  return `${root.scrollWidth}px wide at ${root.clientWidth}px${outermost.length ? `; past the edge: ${outermost.join(", ")}` : ""}`;
}

// smallTextRule's problems on the page as shown at width px, each naming it
async function smallTextProblems(page, width) {
  return (await page.evaluate(smallTextRule, MIN_TEXT)).map((problem) => `at ${width}px wide: ${problem}`);
}

// The widths of REVIEW_WIDTHS at which a page scrolls sideways, a name of a
// unit bar chart does not show whole or text shows under MIN_TEXT px, as
// problems naming the width; domRules, unitChartRule and smallTextRule check
// the same at WIDTH. At CONTRAST_WIDE it measures the colour pairs as well.
async function overflowProblems(browser, url) {
  const problems = [];
  const page = await newStubbedPage(browser);
  try {
    await blockTiles(page);
    for (const width of REVIEW_WIDTHS) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(url, { waitUntil: "networkidle" });
      const wide = await page.evaluate(sideways);
      if (wide) problems.push(`page scrolls sideways at ${width}px wide: ${wide}`);
      for (const problem of await unitChartProblems(page)) problems.push(`at ${width}px wide: ${problem}`);
      problems.push(...(await smallTextProblems(page, width)));
      if (width === CONTRAST_WIDE) await measureContrast(page, `${pathOf(url)} ${width}px`);
    }
  } finally {
    await page.close();
  }
  return problems;
}

// The colour pair rule (SPEC §9.1): the text of every page, as its URL opens
// it, against WCAG AA, by dc-contrast.mjs's measure; the run fails on each
// pair failingPairs names, a disabled control exempt. Graphics and the
// states after a click are not measured (docs/agents/page-checks.md).
// The rows of the texts measured, of every page and width
const contrastRows = [];
// How many pages, each at one width, measureContrast has read
let contrastLoads = 0;
// How many requests to script.google.com the pages opened by contrastPage aborted
let gasAborted = 0;

// The path and query of a URL, as the rule names a page
const pathOf = (url) => {
  const { pathname, search } = new URL(url);
  return pathname + search;
};

// Measures the colour pairs of a page as it is, once it has loaded its data
// (measureLoaded), adding its rows to contrastRows, each naming where (its
// path and width); throws naming where when it cannot.
async function measureContrast(page, where) {
  try {
    contrastRows.push(...(await measureLoaded(page, where)));
  } catch (err) {
    throw new Error(`${where}: colour pair rule: ${err.message}`);
  }
  contrastLoads++;
}

// Opens a page at width px on its own and measures it: map tiles blocked, so
// the text on the map (Leaflet's attribution, on a translucent ground) is read
// against the same ground every run, not against a tile that may or may not
// have loaded, and any request to script.google.com aborted, so /pa keeps its
// build's numbers (useKPIData) and never reaches the production GAS. Not on
// checkPage's page: it loads the tiles, as a blocked tile is a console error
// there.
async function contrastPage(browser, url, width) {
  const page = await newStubbedPage(browser, { viewport: { width, height: 800 } });
  try {
    await blockTiles(page);
    await page.route(
      (u) => u.hostname === "script.google.com",
      (route) => {
        gasAborted++;
        return route.abort();
      },
    );
    const response = await page.goto(url, { waitUntil: "networkidle" });
    if (!response?.ok()) throw new Error(`${pathOf(url)}: HTTP ${response?.status()} for the colour pair rule`);
    await measureContrast(page, `${pathOf(url)} ${width}px`);
  } finally {
    await page.close();
  }
}

// The problems of the colour pair rule once every page is measured: a pair
// a problem, naming the pages and widths, the texts, the two colours, the
// ratio and the threshold, or what could not be measured.
function contrastProblems() {
  return formatPairs(failingPairs(groupPairs(contrastRows))).map((line) => `colour pair (SPEC §9.1): ${line}`);
}

// This build's catalog.json, รายงานที่รอวิเคราะห์ included.
function readBuiltCatalog() {
  const file = path.join(OUT, "data", "catalog.json");
  if (!fs.existsSync(file)) fail("out/ lacks data/catalog.json: run npm run build first");
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

// The table pages whose chunk one of the scripts holds: the views name
// themselves in it (PAGE_MARK).
const marks = new Map();
function pagesIn(scripts) {
  return new Set(
    [...scripts].flatMap((src) => {
      if (!marks.has(src)) {
        const file = path.join(OUT, src);
        const text = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
        marks.set(
          src,
          [...text.matchAll(PAGE_MARK)].map((m) => m[1]),
        );
      }
      return marks.get(src);
    }),
  );
}

// The problems of a report that loads the chunk of a table page not its own
// table's, each naming that page: a report loads its own table's page only
// (SPEC §9.4).
function foreignChunkProblems(page, scripts) {
  return [...pagesIn(scripts)]
    .filter((other) => other !== page)
    .map((other) => `loads the chunk of the ${other} page, which is not the page of its source table (${page})`);
}

// The reports on the site, by id, that out/reports.html, as built, has no
// /reports/{id} link to, as problems naming the report: the static HTML lists
// every report, and the browser filters it once loaded (SPEC §9.3), so a page
// whose list needs JavaScript fails here.
function missingReportLinks(ids) {
  const html = fs.readFileSync(path.join(OUT, "reports.html"), "utf8");
  const linked = new Set([...html.matchAll(/href="\/reports\/([^"?#/]+)"/g)].map((m) => m[1]));
  return ids
    .filter((id) => !linked.has(id))
    .map((id) => `no link to /reports/${id} in the HTML as built, before JavaScript runs`);
}

// What the population rules compare, as the home page shows it (SPEC §9.2): a
// figure the page does not have is null, a list it does not have is empty.
// Runs inside the page, so it uses nothing from this module; picker is PICKER.
function shownPopulation(picker) {
  const parseCount = (text) => {
    const digits = text?.trim().match(/^[\d,]+/)?.[0];
    return digits ? Number(digits.replaceAll(",", "")) : null;
  };
  const listedCount = (scope, label) =>
    parseCount(
      [...document.querySelectorAll(`${scope} dt`)].find((dt) => dt.textContent.trim() === label)?.nextElementSibling
        ?.textContent,
    );
  // The table and the chart of the ตำบล are both on the page, one of them hidden (SPEC §9.2).
  const table = [...document.querySelectorAll("table")].find((t) => t.caption?.textContent.includes("ประชากรรายตำบล"));
  const chart = document.querySelector('[role="group"][aria-label^="กราฟประชากรรายตำบล"]');
  const columns = [...(table?.tHead?.rows[0]?.cells ?? [])].map((cell) => cell.textContent.trim());
  const tambons = [...(table?.tBodies[0]?.rows ?? [])];
  const districtRow = [...(table?.tFoot?.rows ?? [])].find((row) => row.textContent.includes("รวมทั้งอำเภอ"));
  // The ช่วงอายุ rows: a button each, its ชาย figure second and its หญิง figure fourth.
  const pyramid = document.querySelector('[role="group"][aria-label^="พีระมิดประชากร "]');
  const select = [...document.querySelectorAll("select")].find((s) => s.labels[0]?.textContent.trim() === picker);
  return {
    figures: [
      ["ประชากรทั้งหมด", "รวม (คน)"],
      ["ประชากรชาย", "ชาย (คน)"],
      ["ประชากรหญิง", "หญิง (คน)"],
    ].map(([label, column]) => {
      const at = columns.indexOf(column);
      return {
        label,
        column,
        overview: listedCount('section[aria-labelledby="overview-title"]', label),
        district: parseCount(districtRow?.cells[at]?.textContent),
        tambons: tambons.map((row) => parseCount(row.cells[at]?.textContent)),
      };
    }),
    tambonNames: tambons.map((row) => row.cells[0]?.textContent.trim()),
    bars: [...(chart?.querySelectorAll("button") ?? [])].map((bar) => ({
      name: bar.firstElementChild?.textContent.trim(),
      count: parseCount(bar.lastElementChild?.textContent),
    })),
    pickable: [...(select?.options ?? [])].filter((option) => option.value).map((option) => option.textContent.trim()),
    panel: listedCount('section[aria-labelledby="area-title"]', "ประชากรทั้งหมด"),
    // What a screen reader hears of the panel: F126's review found the district's total there after the dt was gone.
    panelStatus: [...document.querySelectorAll('section[aria-labelledby="area-title"] [role="status"]')]
      .map((status) => status.textContent.trim())
      .join(" · "),
    bands: [...(pyramid?.querySelectorAll("button") ?? [])].flatMap((row) => [
      parseCount(row.children[1]?.textContent),
      parseCount(row.children[3]?.textContent),
    ]),
    unsplit: parseCount(pyramid?.closest("section")?.textContent.match(/ไม่รวมประชากรที่ไม่แยกอายุ ([\d,]+) คน/)?.[1]),
  };
}

// [] when the two figures are the same number, else the problem, naming area.
function mismatchProblems(area, nameA, a, nameB, b) {
  if (a !== null && a === b) return [];
  const shown = (n) => (n === null ? "not on the page" : n.toLocaleString("en-US"));
  return [`${area}: ${nameA} ${shown(a)} ≠ ${nameB} ${shown(b)}`];
}

// The totals rule: the ภาพรวมประชากร, the รวมทั้งอำเภอ row and the sum of the ตำบล rows agree.
function totalsProblems(figures) {
  return figures.flatMap(({ label, column, overview, district, tambons }) => {
    const sum = tambons.length > 0 && !tambons.includes(null) ? tambons.reduce((a, b) => a + b) : null;
    return [
      ...mismatchProblems(DISTRICT, `ภาพรวมประชากร ${label}`, overview, `รวมทั้งอำเภอ ${column}`, district),
      ...mismatchProblems(DISTRICT, `รวมทั้งอำเภอ ${column}`, district, `sum of the ตำบล rows ${column}`, sum),
    ];
  });
}

// The chart rule: the figure by each ตำบล's bar is its รวม (คน) in the
// table, and every ตำบล of the table has a bar.
function chartProblems({ figures, tambonNames, bars }) {
  if (bars.length === 0) return [`${DISTRICT}: no bars in the ตำบล chart`];
  const totals = figures.find((f) => f.column === "รวม (คน)").tambons;
  const inTable = new Map(tambonNames.map((name, i) => [name, totals[i]]));
  const charted = new Set(bars.map((bar) => bar.name));
  return [
    ...bars.flatMap(({ name, count }) =>
      mismatchProblems(
        `ตำบล${name}`,
        "the figure by its bar",
        count,
        "รวม (คน) in the table",
        inTable.get(name) ?? null,
      ),
    ),
    ...tambonNames.filter((name) => !charted.has(name)).map((name) => `ตำบล${name}: no bar in the ตำบล chart`),
  ];
}

// The pyramid rule: ชาย and หญิง of every ช่วงอายุ on the pyramid, plus the
// ประชากรที่ไม่แยกอายุ, are the area's ประชากรทั้งหมด: for a ตำบล in the
// panel, for the อำเภอ in the ภาพรวมประชากร, the one place of its total (F126).
function pyramidProblems(area, { bands, unsplit, panel, figures }) {
  if (bands.length !== AGE_BANDS * 2) return [`${area}: the pyramid shows ${bands.length / 2} of ${AGE_BANDS} ช่วงอายุ`];
  const counted = unsplit === null || bands.includes(null) ? null : bands.reduce((a, b) => a + b) + unsplit;
  const [where, total] =
    area === DISTRICT
      ? ["the ภาพรวมประชากร", figures.find((f) => f.label === "ประชากรทั้งหมด").overview]
      : ["the panel", panel];
  return mismatchProblems(area, "pyramid + ประชากรที่ไม่แยกอายุ", counted, `ประชากรทั้งหมด in ${where}`, total);
}

// The panel rule: before a ตำบล is picked, the panel shows no population and
// its status says none, as the ภาพรวมประชากร is the one place of the อำเภอ's
// total (F126).
function panelProblems({ panel, panelStatus }) {
  return [
    ...(panel === null ? [] : [`${DISTRICT}: the panel shows ประชากรทั้งหมด ${panel} before a ตำบล is picked`]),
    ...(panelStatus.includes("ประชากร")
      ? [`${DISTRICT}: the panel's status says "${panelStatus}" before a ตำบล is picked`]
      : []),
  ];
}

// Picks a ตำบล by its name in เลือกตำบล and waits for the pyramid to name
// it, false if it never does. A pick before the page has hydrated does
// nothing, and one that fails costs only this try, so this picks until the
// pick shows; picking the ตำบล on show changes nothing.
async function pickTambon(page, name) {
  const select = page.getByLabel(PICKER, { exact: true });
  const pyramid = page.locator(`[role="group"][aria-label^="พีระมิดประชากร ตำบล${name} "]`);
  const deadline = Date.now() + PICK_TIMEOUT;
  while (Date.now() < deadline) {
    const shown = await select
      .selectOption({ label: name }, { timeout: 1000 })
      .then(() => pyramid.waitFor({ timeout: 500 }))
      .then(
        () => true,
        () => false,
      );
    if (shown) return true;
  }
  return false;
}

// The population rules of the home page (SPEC §9.2), on a wide page of its
// own: the totals, chart and panel rules, and the pyramid rule when the year shown has age rows.
async function checkPopulation(browser, url, hasAge) {
  const problems = [];
  let area = DISTRICT;
  // Reduced motion, so the map's move does not hold up the next pick.
  const page = await newStubbedPage(browser, {
    viewport: { width: POPULATION_WIDTH, height: 800 },
    reducedMotion: "reduce",
  });
  try {
    // pageerror but not console: picking a ตำบล loads new map tiles, and each
    // tile that fails is a console error.
    page.on("pageerror", (err) => problems.push(`${area}: error: ${err.message}`));
    await blockTiles(page);
    await page.goto(url, { waitUntil: "networkidle" });
    const district = await page.evaluate(shownPopulation, PICKER);
    problems.push(...totalsProblems(district.figures), ...chartProblems(district), ...panelProblems(district));
    if (hasAge) {
      problems.push(...pyramidProblems(area, district));
      if (district.pickable.length === 0) problems.push(`${area}: no ตำบล to pick in ${PICKER}`);
      for (const name of district.pickable) {
        area = `ตำบล${name}`;
        if (await pickTambon(page, name))
          problems.push(...pyramidProblems(area, await page.evaluate(shownPopulation, PICKER)));
        else problems.push(`${area}: the pyramid does not show it after picking it in ${PICKER}`);
      }
    }
  } finally {
    await page.close();
  }
  return problems;
}

// Where the home page's ค่าล่าสุด is, read from the page: chart, its hourly
// chart shows, which it does once a read has answered; heading, its heading
// ค่าเฉลี่ย 24 ชั่วโมง is on the page, which it is not once a read has failed;
// failed, the one line in its place once a read has failed shows, with its
// link to GISTDA and no figure (F111); stale, the one line in its place once
// a read has found a ค่าค้าง shows, STALE_LINE whole with its link to GISTDA;
// hero, the Hero's ค่าชั่วโมงล่าสุด is on the page; advice, the คำแนะนำสุขภาพ
// is (F120).
function latestOnPage(page) {
  return page.evaluate(
    ([chart, line, link, staleLine, heroLatest, adviceHeading]) => ({
      chart: !!document.querySelector(`[role="grid"][aria-label^="${chart}"]`)?.checkVisibility(),
      heading: [...document.querySelectorAll("h3")].some((h) => h.textContent.startsWith("ค่าเฉลี่ย 24 ชั่วโมง")),
      failed: [...document.querySelectorAll("p")].some(
        (p) =>
          p.textContent.startsWith(line) &&
          // No figure: the site's name is the line's only text with a digit
          !/\d/.test(p.textContent.replaceAll("pm25", "")) &&
          p.querySelector(`a[href="${link}"]`) !== null &&
          p.checkVisibility(),
      ),
      stale: [...document.querySelectorAll("p")].some(
        (p) => p.textContent === staleLine && p.querySelector(`a[href="${link}"]`) !== null && p.checkVisibility(),
      ),
      hero: document.body.textContent.includes(heroLatest),
      advice: [...document.querySelectorAll("h3")].some((h) => h.textContent.startsWith(adviceHeading)),
    }),
    [HOUR_CHART, FAILED_LINE, GISTDA_LINK, STALE_LINE, HERO_LATEST, ADVICE_HEADING],
  );
}

// The ค่าล่าสุด rule of the home page (SPEC §9.2, F106), at WIDTH: with
// GISTDA answered by GISTDA_ANSWERS, the ค่าล่าสุด shows, its hourly chart
// once loaded; with GISTDA's requests aborted, as when GISTDA is down, it is
// not on the page, the one line with its link to GISTDA and no figure is in
// its place (F111), no page error comes up, and the console shows no error
// but the browser's own "Failed to load resource" for each aborted request to
// GISTDA, which no page can keep from the console; answered with a ค่าค้าง,
// the ค่าล่าสุด, its hourly chart, the Hero's ค่าชั่วโมงล่าสุด and the
// คำแนะนำสุขภาพ are not on the page, STALE_LINE is in its place, and no page
// error or console error comes up (F120).
async function latestProblems(browser, url) {
  const problems = [];
  const answered = await newStubbedPage(browser, { viewport: { width: WIDTH, height: 800 } });
  try {
    await blockTiles(answered);
    await answered.goto(url, { waitUntil: "networkidle" });
    if (!(await latestOnPage(answered)).chart) problems.push("the ค่าล่าสุด does not show when GISTDA answers");
  } finally {
    await answered.close();
  }
  const blocked = await browser.newPage({ viewport: { width: WIDTH, height: 800 } });
  try {
    blocked.on("pageerror", (err) => problems.push(`with GISTDA blocked: error: ${err.message}`));
    blocked.on("console", (msg) => {
      const fromGistda = new URL(msg.location().url || "about:blank").hostname === GISTDA_HOST;
      const aborted = fromGistda && msg.text().startsWith("Failed to load resource");
      if (msg.type() === "error" && !aborted && !msg.location().url.includes("tile.openstreetmap.org"))
        problems.push(`with GISTDA blocked: error: ${msg.text()}`);
    });
    await blockTiles(blocked);
    await blocked.route(
      (u) => u.hostname === GISTDA_HOST,
      (route) => route.abort(),
    );
    await blocked.goto(url, { waitUntil: "networkidle" });
    const latest = await latestOnPage(blocked);
    if (latest.heading) problems.push("with GISTDA blocked, the ค่าล่าสุด is still on the page");
    if (!latest.failed)
      problems.push(`with GISTDA blocked, no line "${FAILED_LINE}" with its link to ${GISTDA_LINK} and no figure`);
  } finally {
    await blocked.close();
  }
  const stale = await newStubbedPage(browser, { viewport: { width: WIDTH, height: 800 } }, () => "stale");
  try {
    stale.on("pageerror", (err) => problems.push(`with a ค่าค้าง: error: ${err.message}`));
    stale.on("console", (msg) => {
      if (msg.type() === "error" && !msg.location().url.includes("tile.openstreetmap.org"))
        problems.push(`with a ค่าค้าง: error: ${msg.text()}`);
    });
    await blockTiles(stale);
    await stale.goto(url, { waitUntil: "networkidle" });
    const latest = await latestOnPage(stale);
    for (const [shown, what] of [
      [latest.heading || latest.chart, "the ค่าล่าสุด"],
      [latest.hero, "the Hero's ค่าชั่วโมงล่าสุด"],
      [latest.advice, "the คำแนะนำสุขภาพ"],
    ])
      if (shown) problems.push(`with a ค่าค้าง, ${what} is on the page`);
    if (!latest.stale) problems.push(`with a ค่าค้าง, no line "${STALE_LINE}" with its link to ${GISTDA_LINK}`);
  } finally {
    await stale.close();
  }
  return problems;
}

// How long a read due on the fake clock may take to reach GISTDA's route, or
// its answer to show on the page, in real ms
const READ_TIMEOUT = 5_000;
// How long, in real ms, a step waits once its reads are answered: for a read
// it does not expect, as a read due starts inside runFor, so its request
// reaches the route within this; and for the page to take in the answers
const QUIET_MS = 500;
// The reads of the ค่าล่าสุด in each state of refreshProblems, as "state n"
const refreshCounts = [];

// The rule of reading the ค่าล่าสุด again (SPEC §9.2, #417), on a home page of
// its own at WIDTH with Playwright's fake clock and GISTDA_ANSWERS: no read 59
// minutes after a read; one at 60 minutes, the ค่าล่าสุด still showing; none
// while the tab is hidden past 60 minutes, then one at once on its return;
// none on a return before 60 minutes from the last read; a read GISTDA does
// not answer takes the ค่าล่าสุด off the page and shows the one line in its
// place (F111), and the next one that it answers brings it back; a read that
// finds a ค่าค้าง takes it off the page and shows the line of a ค่าค้าง in its
// place, and the next read of a value brings it back (F120). A read is
// counted by its request for the อำเภอ's latest value, one of the three it
// sends together (pm25-live.ts). A problem names the state, the reads and the
// reads expected. The clock is paused once the page has read on opening, so a
// step stops at the time it asks and a read due starts inside it; the return
// to the tab then reads at a known time, and each step after it ends exactly
// when its read is due, before the read's 10-second deadline (SPEC §9.2)
// aborts the request on the fake clock. The tab is hidden and shown by
// overriding document.visibilityState and sending visibilitychange, which is
// what pm25LiveFeed reads.
async function refreshProblems(browser, url) {
  const problems = [];
  // How GISTDA answers, as newStubbedPage takes it
  let gistda = "answered";
  let reads = 0;
  // GISTDA's requests answered or aborted
  let settled = 0;
  const page = await newStubbedPage(browser, { viewport: { width: WIDTH, height: 800 } }, () => gistda);
  const isGistda = (req) => new URL(req.url()).hostname === GISTDA_HOST;
  page.on("request", (req) => isGistda(req) && new URL(req.url()).pathname === "/rest/getPm25byAmphoe" && reads++);
  page.on("requestfinished", (req) => isGistda(req) && settled++);
  page.on("requestfailed", (req) => isGistda(req) && settled++);
  // Polls in real time until check() is true or READ_TIMEOUT passes; whether it is
  const until = async (check) => {
    const deadline = Date.now() + READ_TIMEOUT;
    while (!(await check()) && Date.now() < deadline) await sleep(100);
    return check();
  };
  const setVisibility = (state) =>
    page.evaluate((state) => {
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => state });
      document.dispatchEvent(new Event("visibilitychange"));
    }, state);
  // Runs act, then counts the reads it brings, expected of them: waits for
  // those expected, for GISTDA's routes to answer or abort each request (a
  // read sends three) before the clock moves again, then QUIET_MS.
  const step = async (state, expected, act) => {
    const before = reads;
    await act();
    await until(() => reads - before >= expected);
    if (!(await until(() => settled === reads * 3)))
      problems.push(`the ค่าล่าสุด's reads: ${state}: ${reads * 3 - settled} request(s) to GISTDA never answered`);
    await sleep(QUIET_MS);
    const count = reads - before;
    refreshCounts.push(`${state} ${count}`);
    if (count !== expected) problems.push(`the ค่าล่าสุด's reads: ${state}: ${count} read(s), expected ${expected}`);
  };
  // Whether the ค่าล่าสุด's chart shows (want "value"), or its heading is off the page and the line of a failed read (want "failed") or of a ค่าค้าง ("stale") shows, the problem naming state if not
  const expectLatest = async (state, want) => {
    const shows = async () => {
      const latest = await latestOnPage(page);
      return want === "value" ? latest.chart : !latest.heading && latest[want];
    };
    if (!(await until(shows)))
      problems.push(
        `the ค่าล่าสุด's reads: ${state}: ${want === "value" ? "the ค่าล่าสุด does not show" : `the ค่าล่าสุด is still on the page or no line "${want === "failed" ? FAILED_LINE : STALE_LINE}"`}`,
      );
  };
  const minutes = (n) => n * 60_000;
  try {
    await blockTiles(page);
    await page.clock.install();
    await step("on opening", 1, () => page.goto(url, { waitUntil: "networkidle" }));
    await expectLatest("on opening", "value");
    await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
    await step("hidden 61 minutes", 0, async () => {
      await setVisibility("hidden");
      await page.clock.runFor(minutes(61));
    });
    await step("back after 61 minutes hidden", 1, () => setVisibility("visible"));
    await step("59 minutes after a read", 0, () => page.clock.runFor(minutes(59)));
    await step("60 minutes after a read", 1, () => page.clock.runFor(minutes(1)));
    await expectLatest("60 minutes after a read", "value");
    await step("back after 10 minutes hidden", 0, async () => {
      await setVisibility("hidden");
      await page.clock.runFor(minutes(10));
      await setVisibility("visible");
    });
    gistda = "down";
    await step("a read GISTDA does not answer", 1, () => page.clock.runFor(minutes(50)));
    await expectLatest("a read GISTDA does not answer", "failed");
    gistda = "answered";
    await step("the next read, answered", 1, () => page.clock.runFor(minutes(60)));
    await expectLatest("the next read, answered", "value");
    gistda = "stale";
    await step("a read that finds a ค่าค้าง", 1, () => page.clock.runFor(minutes(60)));
    await expectLatest("a read that finds a ค่าค้าง", "stale");
    gistda = "answered";
    await step("the next read, a value", 1, () => page.clock.runFor(minutes(60)));
    await expectLatest("the next read, a value", "value");
  } finally {
    await page.close();
  }
  return problems;
}

const urlPaths = dcPages();
const shownYear = populationYearShown();
const hasAge = shownYear?.age.length > 0;
// The home page has a คุณภาพอากาศ section, and so the ค่าล่าสุด, only when the build has pm25.json (SPEC §9.2)
const hasPm25 = fs.existsSync(path.join(OUT, "data", "pm25.json"));
const catalog = readBuiltCatalog();
for (const warning of awaitingWarnings(catalog)) console.warn(`dc-check: warning: ${warning}`);
// The reports on the site: those of a source table with a page
const reports = catalogReports(shownCatalog(catalog));
// รายงานประชากร's and รายงาน PM2.5's ids (SPEC §5.6, §5.7), which are not in catalog.json
const unlinked = missingReportLinks(["population", "pm25", ...reports.map((r) => r.opendata_id)]);
// The page of each report's source table, by its URL path
const reportPages = new Map(reports.map((r) => [`/reports/${r.opendata_id}`, tablePage(r.source_table)]));
// The first report of each source table with a page, opened at every review width
const wideReports = Object.keys(TABLE_PAGES)
  .map((table) => reports.find((r) => r.source_table === table))
  .filter(Boolean)
  .map((r) => `/reports/${r.opendata_id}`);
// The pages and rules of the full run, then those of the paths asked, if any
const full = fullPlan({
  builtPaths: urlPaths,
  reportPages,
  wideReports,
  aged9Reports: reports.filter((r) => r.source_table === "s_aged9").map((r) => `/reports/${r.opendata_id}`),
});
let plan;
try {
  plan = narrowPlan(full, process.argv.slice(2));
} catch (err) {
  fail(err.message);
}
const partial = partialLine(plan, full);
const server = await serve(OUT);
const origin = `http://127.0.0.1:${server.address().port}`;
const problems = [];
let browser;
try {
  browser = await chromium.launch({ channel: "chrome" });
  for (const urlPath of plan.pages) {
    const scripts = new Set();
    for (const problem of await checkPage(browser, origin + urlPath, scripts)) problems.push(`${urlPath}: ${problem}`);
    if (plan.chunks.has(urlPath)) {
      for (const problem of foreignChunkProblems(plan.chunks.get(urlPath), scripts))
        problems.push(`${urlPath}: ${problem}`);
    }
  }
  for (const { url: urlPath } of plan.wide) {
    for (const problem of await overflowProblems(browser, origin + urlPath)) problems.push(`${urlPath}: ${problem}`);
  }
  for (const urlPath of plan.pages) await contrastPage(browser, origin + urlPath, WIDTH);
  for (const urlPath of plan.contrastOnly)
    for (const width of [WIDTH, CONTRAST_WIDE]) await contrastPage(browser, origin + urlPath, width);
  problems.push(...contrastProblems());
  if (plan.links) for (const problem of unlinked) problems.push(`/reports: ${problem}`);
  if (plan.home && shownYear) {
    for (const problem of await checkPopulation(browser, origin + "/", hasAge)) problems.push(`/: ${problem}`);
  }
  if (plan.home && hasPm25) {
    for (const problem of await latestProblems(browser, origin + "/")) problems.push(`/: ${problem}`);
    for (const problem of await refreshProblems(browser, origin + "/")) problems.push(`/: ${problem}`);
  }
} catch (err) {
  // Playwright messages end in a multi-line call log; the first line names the failure.
  fail(err.message.split("\n")[0] + (partial ? `; ${partial}` : ""));
} finally {
  await browser?.close();
  server.close();
}
if (problems.length > 0) {
  problems.forEach((problem) => console.error(`dc-check: ${problem}`));
  fail(
    partial
      ? `${problems.length} problem(s); the rules are in CODING_STANDARDS §4–5; ${partial}`
      : `${problems.length} problem(s) on ${plan.pages.length} page(s) checked; the rules are in CODING_STANDARDS §4–5`,
  );
}
const populationResult = !shownYear
  ? "no population data, so no population rules"
  : hasAge
    ? "population totals, the ตำบล chart and pyramids agree, and the panel shows no population before a pick"
    : "population totals and the ตำบล chart agree, and the panel shows no population before a pick";
const latestResult = hasPm25
  ? `the home page's ค่าล่าสุด shows with GISTDA answered, is one line linking to GISTDA, with no error, with GISTDA blocked, and is the line of a ค่าค้าง, with no Hero value or advice, with a ค่าค้าง (${gistdaAnswered} request(s) to ${GISTDA_HOST} answered from the fixture)`
  : "no pm25.json, so no ค่าล่าสุด rule";
const refreshResult = hasPm25
  ? `the ค่าล่าสุด is read again as SPEC §9.2 says on Playwright's fake clock, its reads by state: ${refreshCounts.join(", ")}`
  : "no pm25.json, so no rule of reading the ค่าล่าสุด again";
const contrastResult =
  `${contrastRows.length} text(s) measured on ${contrastLoads} page(s) and width(s), ` +
  `${groupPairs(contrastRows).length} pair(s), disabled controls exempt; ${gasAborted} request(s) to script.google.com aborted`;
const unitChartResult = `the names of unit bar charts show whole (${unitChartMeasures} row(s) measured) and clear of their bars at every width checked`;
const smallTextResult = `no text shows under ${MIN_TEXT} px at any width checked`;
// The pages whose groups were clicked, each with how many
const groupPages = Object.entries(Object.groupBy(groupsClicked, (g) => g.page)).map(
  ([page, groups]) => `${groups.length} on ${page}`,
);
const groupResult =
  groupsClicked.length > 0
    ? `a click on an item of a group that is not its Tab stop shows no focus box and makes it the group's one Tab stop (${groupsClicked.length} group(s) clicked: ${groupPages.join(", ")})`
    : "no group of one Tab stop on the pages checked";
const linksResult = "/reports links every report, รายงานประชากร and รายงาน PM2.5 among them, before JavaScript runs";
if (partial) {
  // A run with paths names the pages each rule it ran checked, then that it is partial, last
  const wideUrls = plan.wide.map((w) => w.url);
  const pagesOpened = plan.pages.length + wideUrls.length > 0;
  const results = [
    plan.pages.length > 0 && `${plan.pages.join(", ")} pass at ${WIDTH} px wide`,
    wideUrls.length > 0 && `${wideUrls.join(", ")} do not scroll sideways at ${REVIEW_WIDTHS.join(", ")} px`,
    plan.chunks.size > 0 && `${[...plan.chunks.keys()].join(", ")} load their own table's page only`,
    pagesOpened && unitChartResult,
    pagesOpened && smallTextResult,
    plan.pages.length > 0 && groupResult,
    plan.links && linksResult,
    plan.home && populationResult,
    plan.home && latestResult,
    plan.home && refreshResult,
    `the colour pairs of text pass WCAG AA (${contrastResult})`,
  ];
  console.log(`dc-check: ${results.filter(Boolean).join("; ")}`);
  console.log(`dc-check: ${partial}`);
} else {
  console.log(
    `dc-check: ${plan.pages.length} page(s) pass at ${WIDTH} px wide; /, /reports, /reports/population, ${POPULATION_TAMBON}, ${POPULATION_VILLAGE}, /reports/pm25 and a report of each of ${wideReports.length} table(s) ` +
      `with a page do not scroll sideways at ${REVIEW_WIDTHS.join(", ")} px; each report loads its own table's page only; ` +
      `${unitChartResult}; ${smallTextResult}; ${groupResult}; ` +
      `${linksResult}; ${populationResult}; ${latestResult}; ${refreshResult}; ` +
      `the colour pairs of text pass WCAG AA on every page at ${WIDTH} px, on those opened at the review widths at ${CONTRAST_WIDE} px ` +
      `and on /pa at ${WIDTH} and ${CONTRAST_WIDE} px (${contrastResult})`,
  );
}
