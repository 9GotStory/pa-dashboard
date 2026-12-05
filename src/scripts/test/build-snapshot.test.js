import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import test, { after } from "node:test";
import { PA_20261116 } from "../../lib/pa/fixtures/pa-20261116.ts";
import { HOSPITALS, TAMBON_MASTER } from "./fixtures/master-sheets-20261030.js";
import { AGE_ROWS_6812, ROWS_6712, ROWS_6812 } from "./fixtures/registry-population-20261106.js";
import { VILLAGE_ROWS_6712, VILLAGE_ROWS_6812 } from "./fixtures/registry-population-village-20261111.js";

// FEATURES F14, F26, F46, F82 and F103: build-snapshot.mjs run as a child
// process, the way npm runs prebuild, against a local stub of the GAS web app
// that answers ?action=catalog, ?action=report, ?action=registry_population,
// PA's ?sheet= and ?action=pm25 (CODING_STANDARDS §5).

const SCRIPT = path.resolve(import.meta.dirname, "../build-snapshot.mjs");

// Names, tables and hierarchy ids of the seed reports, from the catalog
// export of 30 Oct 2569 (SCHEMA §5.5).
const EXPORTED = ["subset", "seed"].flatMap((name) => {
  const file = new URL(`./fixtures/hdc-catalog-20261030-${name}.json`, import.meta.url);
  return Object.values(JSON.parse(fs.readFileSync(file, "utf8")).reports).flat();
});

const MCH = "1ed90bc32310b503b7ca9b32af425ae5";
const EPI = "4df360514655f79f13901ef1181ca1c7";
const SURVEILLANCE = "bebf866fceaef84c4078965eaf619565";
const SCREENING = "6966b0664b89805a484d7ac96c6edc48";
const NCD = "b2b59e64c4e6c92d4b1ec16a599d882b";
const DENTAL = "db30e434e30565c12fbac44958e338d5";

// SCHEMA §6: the 6 seed topics with their order, each with its seed reports
// as [opendata_id, subgroup, order].
const SEED = [
  [
    MCH,
    10,
    [
      ["1c1b8e24aff59258a806f122e264031e", "", 10],
      ["bd63b8d99f7054560fcf9c3b96f39c13", "", 20],
      ["1b60d68b1cb5b003fcba38a4a0e4027b", "", 30],
      ["684e99dc7538c8b1a97f19f91a100f08", "", 40],
    ],
  ],
  [
    EPI,
    20,
    [
      ["c88658f4d09acb8c76e6c06ffb58ebaf", "กลุ่มอายุ 1 ปี", 10],
      ["28dd2c7955ce926456240b2ff0100bde", "กลุ่มอายุ 1 ปี", 11],
      ["71e49e4b61aafee17761601c506d5f85", "กลุ่มอายุ 2 ปี", 20],
      ["35f4a8d465e6e1edc05f3d8ab658c551", "กลุ่มอายุ 2 ปี", 21],
      ["267ce09f2a704eb7783997e25d1f18ba", "กลุ่มอายุ 3 ปี", 30],
      ["d1fe173d08e959397adf34b1d77e88d7", "กลุ่มอายุ 3 ปี", 31],
      ["c47283d3c2c1e6528ddcf88c254f21b3", "กลุ่มอายุ 5 ปี", 50],
      ["f033ab37c30201f73f142449d037028d", "กลุ่มอายุ 5 ปี", 51],
    ],
  ],
  [SURVEILLANCE, 30, [["4164a7c49fcb2b8c3ccca67dcdf28bd0", "", 10]]],
  [SCREENING, 40, [["aa86b13e8cb60cae6c3216b7e3e5f151", "", 10]]],
  [
    NCD,
    50,
    [
      ["626c89f6b8d9f7ed90c72c719775eb07", "", 10],
      ["9702fa28cd2ec73ecc6af89d14f46874", "", 20],
      ["e9e461e793e8258f47d46d6956f12832", "", 30],
      ["b57439ff27302ade8c38d1dd189644a4", "", 40],
    ],
  ],
  [
    DENTAL,
    60,
    [
      ["abt2t2k4z4xeqzytwbave", "", 10],
      ["e07a6ff3cd63d34a759be4bff5c1a4c6", "", 20],
      ["1fb6b46f1d1fd42362f97072f4b3b653", "", 30],
    ],
  ],
];
const SEED_IDS = SEED.flatMap(([, , reports]) => reports.map(([id]) => id));

const WINDOW = ["2565", "2566", "2567", "2568", "2569"];

// A DcYearStatus (SCHEMA §9) of 2 rows.
function yearStatus(b_year, max_date_com) {
  return { b_year, row_count: 2, max_date_com, synced_at: "2026-11-02T08:00:00.000Z" };
}

// A DcTopic as ?action=catalog lists it (SCHEMA §3.1).
function topic(catId, order) {
  const exported = EXPORTED.find((r) => r.cat_id === catId);
  return {
    cat_id: catId,
    category_name: exported.category_name,
    main_report_id: exported.main_report_id,
    main_report_name: exported.main_report_name,
    order,
  };
}

// A DcReport as ?action=catalog lists it (SCHEMA §3.1), with data for 2568
// and 2569.
function report(catId, [id, subgroup, order]) {
  const exported = EXPORTED.find((r) => r.cat_id === catId && r.opendata_id === id);
  return {
    opendata_id: id,
    report_name: exported.report_name,
    source_table: exported.source_table,
    cat_id: catId,
    main_report_id: exported.main_report_id,
    subgroup,
    order,
    report_type: "coverage",
    goal: 90,
    col_target: null,
    col_result: null,
    measure_goals: {},
    catalog_status: "active",
    years: [yearStatus("2568", "202609301200"), yearStatus("2569", "202610290900")],
  };
}

// คำนำหน้าหน่วยบริการ as hcode.moph.go.th named them on 22 Nov 2569 (#346):
// these two, and รพ.สต. for the other 15.
const HOSP_PREFIX = { 11170: "รพ.", 10368: "สสช." };

// ?action=catalog after F12: the seed in reverse, since GAS lists topics and
// reports in sheet order, unsorted (SCHEMA §3.1).
function seedCatalog() {
  return {
    meta: { current_year: "2569", years: WINDOW, district_code: "5406", generated_at: "2026-11-03T08:00:00.000Z" },
    areas: TAMBON_MASTER.slice(1).map(([id, name_th]) => ({ id, name_th })),
    hospitals: HOSPITALS.slice(1).map(([hospcode, hospname, tambon_id]) => ({
      hospcode,
      hospname,
      tambon_id,
      hospprefix: HOSP_PREFIX[hospcode] ?? "รพ.สต.",
    })),
    topics: SEED.map(([catId, order]) => topic(catId, order)).reverse(),
    reports: SEED.flatMap(([catId, , reports]) => reports.map((r) => report(catId, r))).reverse(),
  };
}

const HEADERS = ["id", "hospcode", "areacode", "date_com", "b_year", "target", "result"];

// ?action=report's answer for a report of the catalog (SCHEMA §3.2): a
// complete block ปี for each of its years, every row the report's own.
function reportAnswer(report) {
  return {
    report,
    years: report.years.map((y) => ({
      b_year: y.b_year,
      headers: HEADERS,
      rows: Array.from({ length: y.row_count }, (_, i) => [
        report.opendata_id,
        "06413",
        `5406010${i + 1}`,
        y.max_date_com,
        y.b_year,
        10,
        8,
      ]),
      max_date_com: y.max_date_com,
      sheet_rows: y.row_count,
      expected_rows: y.row_count,
    })),
  };
}

// GAS's answer to PA's ?sheet={name} (SCHEMA §7): the response of that name
// in pa, by default the five responses PA read on 16 Nov 2569, and GAS's error
// for a sheet it does not serve.
function paSheetAnswer(name, pa = PA_20261116) {
  const body = name === "registry" ? undefined : (pa[name] ?? pa.registry[name]);
  return body === undefined ? { body: { status: "error", message: `Unknown or forbidden sheet: ${name}` } } : { body };
}

// GAS answering ?action=catalog with catalog, ?action=report with
// answer(report) for each report of it, each ?action=registry_population
// with registry(), by default the answer before any upload (SCHEMA §3.9),
// each ?sheet= of PA with sheet(name), and each ?action=pm25 with pm25(), by
// default the answer before pm25_daily has a row (SCHEMA §3.11).
function gasOf(
  catalog,
  answer = (r) => ({ body: reportAnswer(r) }),
  registry = () => ({ body: { years: [] } }),
  sheet = paSheetAnswer,
  pm25 = () => ({ body: { rows: [], fetched_at: null } }),
) {
  return (params) => {
    if (params.sheet !== undefined) return sheet(params.sheet);
    if (params.action === "catalog") return { body: catalog };
    if (params.action === "registry_population") return registry();
    if (params.action === "pm25") return pm25();
    const r = catalog.reports.find((x) => x.opendata_id === params.id);
    return r ? answer(r) : { body: { status: "error", message: "Unknown report" } };
  };
}

// The stub GAS web app on a local port, closed when test t ends. answer(params)
// is the reply to one GET with those query params: { status = 200, body },
// body JSON-encoded unless it is a string, or "drop" to close the connection
// without a reply. requests: the params of every GET, with the time it came
// in (at), in order.
async function startStub(t, answer) {
  const requests = [];
  const server = http.createServer((req, res) => {
    const params = Object.fromEntries(new URL(req.url, "http://localhost").searchParams);
    requests.push({ ...params, at: Date.now() });
    const reply = answer(params);
    if (reply === "drop") return req.socket.destroy();
    const { status = 200, body } = reply;
    res.statusCode = status;
    res.setHeader("content-type", "application/json");
    res.end(typeof body === "string" ? body : JSON.stringify(body));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  return { url: `http://127.0.0.1:${server.address().port}/exec`, requests };
}

// Every run's working directory, removed at the end.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "build-snapshot-"));
after(() => fs.rmSync(TMP, { recursive: true, force: true }));

// Run build-snapshot.mjs in cwd (a new directory by default), where it writes
// public/data/, with only the given env: none of the caller's own, so no test
// can reach the real GAS. SNAPSHOT_WAIT_SCALE=0 skips the retry waits unless
// a test sets it.
function run(env, cwd = fs.mkdtempSync(path.join(TMP, "run-"))) {
  return new Promise((resolve) => {
    execFile(
      process.execPath,
      [SCRIPT],
      { cwd, env: { SNAPSHOT_WAIT_SCALE: "0", ...env } },
      (error, stdout, stderr) => {
        resolve({ code: error ? error.code : 0, stdout, stderr, cwd });
      },
    );
  });
}

// The files a run wrote under cwd/public/data/, sorted, or null if it has no
// such folder; read(file) parses one.
function snapshot(cwd) {
  const dir = path.join(cwd, "public", "data");
  if (!fs.existsSync(dir)) return null;
  const files = fs
    .readdirSync(dir, { recursive: true })
    .filter((f) => fs.statSync(path.join(dir, f)).isFile())
    .sort();
  return { files, read: (file) => JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")) };
}

test("catalog and every report answered → meta.json, catalog.json, pa.json, population.json, reports/population.json and one reports/{id}.json per active report; the vaccine topic runs กลุ่มอายุ 1 → 2 → 3 → 5 ปี with s_epi1 before fully immunized", async (t) => {
  const gas = await startStub(t, gasOf(seedCatalog()));

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url });

  assert.equal(res.code, 0, res.stderr);
  const snap = snapshot(res.cwd);
  assert.deepEqual(snap.files, [
    "catalog.json",
    "meta.json",
    "pa.json",
    "population.json",
    ...[...SEED_IDS.map((id) => `reports/${id}.json`), "reports/population.json"].sort(),
  ]);
  const vaccine = snap
    .read("catalog.json")
    .mains.flatMap((m) => m.topics)
    .find((tp) => tp.cat_id === EPI);
  assert.deepEqual(
    vaccine.groups.map((g) => [g.subgroup, g.reports.map((r) => `${r.source_table} ${r.opendata_id}`)]),
    [
      ["กลุ่มอายุ 1 ปี", ["s_epi1 c88658f4d09acb8c76e6c06ffb58ebaf", "s_epi_complete 28dd2c7955ce926456240b2ff0100bde"]],
      ["กลุ่มอายุ 2 ปี", ["s_epi2 71e49e4b61aafee17761601c506d5f85", "s_epi_complete 35f4a8d465e6e1edc05f3d8ab658c551"]],
      ["กลุ่มอายุ 3 ปี", ["s_epi3 267ce09f2a704eb7783997e25d1f18ba", "s_epi_complete d1fe173d08e959397adf34b1d77e88d7"]],
      ["กลุ่มอายุ 5 ปี", ["s_epi5 c47283d3c2c1e6528ddcf88c254f21b3", "s_epi_complete f033ab37c30201f73f142449d037028d"]],
    ],
  );
});

test("hospitals with hospprefix blank, not one of รพ. / รพ.สต. / สสช., or missing → one warning per hospcode naming it, exit 0, and catalog.json keeps the rows as GAS sent them", async (t) => {
  const catalog = seedCatalog();
  const at = (code) => catalog.hospitals.find((h) => h.hospcode === code);
  at("06413").hospprefix = "";
  at("06414").hospprefix = "รพ.สต";
  delete at("06415").hospprefix;
  const gas = await startStub(t, gasOf(catalog));

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url });

  assert.equal(res.code, 0, res.stderr);
  const warnings = res.stderr.split("\n").filter((line) => line.includes("warning"));
  assert.deepEqual(
    warnings,
    [
      ["06413", '""'],
      ["06414", '"รพ.สต"'],
      ["06415", '""'],
    ].map(
      ([code, value]) =>
        `build-snapshot: warning: hospitals row ${code} has hospprefix ${value}, not one of รพ. รพ.สต. สสช.; ` +
        "the pages show its hospname without a prefix (SCHEMA §7)",
    ),
  );
  assert.deepEqual(snapshot(res.cwd).read("catalog.json").hospitals, catalog.hospitals);
});

test("the seed listed in reverse → catalog.json has its หมวด, หัวข้อ, กลุ่ม and รายงาน in the order of SCHEMA §6", async (t) => {
  const gas = await startStub(t, gasOf(seedCatalog()));

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url });

  assert.equal(res.code, 0, res.stderr);
  const outline = snapshot(res.cwd)
    .read("catalog.json")
    .mains.map((m) => [
      m.main_report_name,
      m.topics.map((tp) => [tp.cat_id, tp.groups.map((g) => [g.subgroup, g.reports.map((r) => r.source_table)])]),
    ]);
  assert.deepEqual(outline, [
    [
      "ส่งเสริมป้องกัน",
      [
        [MCH, [["", ["s_kpi_anc12", "s_anc5", "s_kpi_childdev4", "s_kpi_childdev2"]]]],
        [
          EPI,
          [
            ["กลุ่มอายุ 1 ปี", ["s_epi1", "s_epi_complete"]],
            ["กลุ่มอายุ 2 ปี", ["s_epi2", "s_epi_complete"]],
            ["กลุ่มอายุ 3 ปี", ["s_epi3", "s_epi_complete"]],
            ["กลุ่มอายุ 5 ปี", ["s_epi5", "s_epi_complete"]],
          ],
        ],
        [SURVEILLANCE, [["", ["s_kpi_food"]]]],
        [SCREENING, [["", ["s_aged9"]]]],
      ],
    ],
    [
      "ข้อมูลตอบสนอง Service Plan",
      [
        [NCD, [["", ["s_dm_screen", "s_ht_screen", "s_ncd_screen_repleate1", "s_ht_screen_follow"]]]],
        [DENTAL, [["", ["s_dental_0_5_cavity_free", "s_kpi_dental28", "s_kpi_dental33"]]]],
      ],
    ],
  ]);
});

test("meta.json counts the reports and has the latest date_com of any block; reports/{id}.json is GAS's answer; catalog.json keeps GAS's meta, areas, hospitals, topics and reports", async (t) => {
  const catalog = seedCatalog();
  const epi1 = catalog.reports.find((r) => r.source_table === "s_epi1");
  // s_epi1's date_com has seconds (SCHEMA §2.5).
  epi1.years[1].max_date_com = "20261031021530";
  const gas = await startStub(t, gasOf(catalog));

  const before = Date.now();
  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url });

  assert.equal(res.code, 0, res.stderr);
  const snap = snapshot(res.cwd);
  const { built_at, ...meta } = snap.read("meta.json");
  assert.deepEqual(meta, { current_year: "2569", years: WINDOW, report_count: 21, latest_date_com: "20261031021530" });
  assert.match(built_at, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/);
  assert.ok(Date.parse(built_at) >= before && Date.parse(built_at) <= Date.now(), built_at);
  assert.deepEqual(snap.read(`reports/${epi1.opendata_id}.json`), reportAnswer(epi1));
  const { mains, ...rest } = snap.read("catalog.json");
  assert.deepEqual(rest, { meta: catalog.meta, areas: catalog.areas, hospitals: catalog.hospitals });
  const { groups, ...vaccine } = mains.flatMap((m) => m.topics).find((tp) => tp.cat_id === EPI);
  assert.deepEqual(vaccine, topic(EPI, 20));
  assert.deepEqual(groups[0].reports[0], epi1);
});

test("no NEXT_PUBLIC_GAS_SCRIPT_URL → exit 1 at once, saying to set it, and nothing written", async () => {
  const res = await run({});

  assert.equal(res.code, 1);
  assert.match(res.stderr, /^build-snapshot: set NEXT_PUBLIC_GAS_SCRIPT_URL/);
  assert.equal(snapshot(res.cwd), null);
});

// A directory with the snapshot of an earlier run: meta.json only.
function withOldSnapshot() {
  const cwd = fs.mkdtempSync(path.join(TMP, "run-"));
  fs.mkdirSync(path.join(cwd, "public", "data"), { recursive: true });
  fs.writeFileSync(path.join(cwd, "public", "data", "meta.json"), '{"built_at":"earlier"}');
  return cwd;
}

// The snapshot of withOldSnapshot, untouched.
function assertOldSnapshot(cwd) {
  const snap = snapshot(cwd);
  assert.deepEqual(snap.files, ["meta.json"]);
  assert.deepEqual(snap.read("meta.json"), { built_at: "earlier" });
}

test("a URL that answers every request with an error → exit 1 naming the catalog and the error; an earlier snapshot is left as it was", async (t) => {
  const gas = await startStub(t, () => ({ body: { status: "error", message: "Sheet not allowed" } }));

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url }, withOldSnapshot());

  assert.equal(res.code, 1);
  assert.match(
    res.stderr,
    /^build-snapshot: cannot get the catalog \(\?action=catalog\): GAS answered: Sheet not allowed/,
  );
  assertOldSnapshot(res.cwd);
});

test("a URL whose answer is JSON but no catalog (another web app) → exit 1 saying to check the URL; nothing written", async (t) => {
  const gas = await startStub(t, () => ({ body: { data: {}, meta: {} } }));

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url });

  assert.equal(res.code, 1);
  assert.match(
    res.stderr,
    /^build-snapshot: \?action=catalog answered without meta, topics and reports; check that NEXT_PUBLIC_GAS_SCRIPT_URL/,
  );
  assert.equal(snapshot(res.cwd), null);
});

test("a report answer without report and years → exit 1 saying to check the URL; nothing written", async (t) => {
  const catalog = seedCatalog();
  const odd = catalog.reports.find((r) => r.source_table === "s_aged9");
  const gas = await startStub(
    t,
    gasOf(catalog, (r) => ({ body: r === odd ? { status: "success" } : reportAnswer(r) })),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url });

  assert.equal(res.code, 1);
  assert.match(
    res.stderr,
    /^build-snapshot: \?action=report&id=aa86b13e8cb60cae6c3216b7e3e5f151 answered without report and years; check that NEXT_PUBLIC_GAS_SCRIPT_URL/,
  );
  assert.equal(snapshot(res.cwd), null);
});

test("a report whose opendata_id is not an HDC id (../escape) → exit 1 naming it, and no file written for it anywhere", async (t) => {
  const catalog = seedCatalog();
  catalog.reports[0].opendata_id = "../../escape";
  const gas = await startStub(t, gasOf(catalog));

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url });

  assert.equal(res.code, 1);
  assert.match(res.stderr, /^build-snapshot: report "\.\.\/\.\.\/escape" \(s_kpi_dental33\) has an opendata_id/);
  assert.equal(snapshot(res.cwd), null);
  assert.deepEqual(fs.readdirSync(res.cwd), []);
});

test("one report that GAS keeps failing → asked 4 times (3 retries), then exit 1 naming it; an earlier snapshot is left as it was", async (t) => {
  const catalog = seedCatalog();
  const broken = catalog.reports.find((r) => r.source_table === "s_aged9");
  const gas = await startStub(
    t,
    gasOf(catalog, (r) => (r === broken ? { status: 500, body: "<html>Error</html>" } : { body: reportAnswer(r) })),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url }, withOldSnapshot());

  assert.equal(res.code, 1);
  assert.match(
    res.stderr,
    /^build-snapshot: cannot get report aa86b13e8cb60cae6c3216b7e3e5f151 \(s_aged9\): GAS answered HTTP 500 \(after 3 retries\)/,
  );
  assert.equal(gas.requests.filter((q) => q.id === broken.opendata_id).length, 4);
  assertOldSnapshot(res.cwd);
});

test("a report whose first 3 answers fail (connection dropped, HTTP 500, not JSON) → asked again each time and written, exit 0", async (t) => {
  const catalog = seedCatalog();
  const flaky = catalog.reports.find((r) => r.source_table === "s_aged9");
  const failures = [
    "drop",
    { status: 500, body: "<html>Error</html>" },
    { body: "<html>Sorry, unable to open the file</html>" },
  ];
  const gas = await startStub(
    t,
    gasOf(catalog, (r) => (r === flaky && failures.length > 0 ? failures.shift() : { body: reportAnswer(r) })),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url });

  assert.equal(res.code, 0, res.stderr);
  assert.equal(gas.requests.filter((q) => q.id === flaky.opendata_id).length, 4);
  assert.deepEqual(snapshot(res.cwd).read(`reports/${flaky.opendata_id}.json`), reportAnswer(flaky));
});

// GAS answering the seed, the ?action=report answer of the report on table
// first passed to change(answer) to edit.
function seedGasWith(table, change) {
  const catalog = seedCatalog();
  const changed = catalog.reports.find((r) => r.source_table === table);
  return gasOf(catalog, (r) => {
    const answer = reportAnswer(r);
    if (r === changed) change(answer);
    return { body: answer };
  });
}

test("a block ปี whose sheet_rows ≠ expected_rows → exit 1 naming the report, the year and both counts; an earlier snapshot is left as it was", async (t) => {
  const gas = await startStub(
    t,
    seedGasWith("s_kpi_dental28", (answer) => {
      answer.years[0].sheet_rows = 1;
    }),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url }, withOldSnapshot());

  assert.equal(res.code, 1);
  assert.match(
    res.stderr,
    /\n {2}e07a6ff3cd63d34a759be4bff5c1a4c6 \(s_kpi_dental28\) 2568: sheet_rows 1 ≠ expected_rows 2/,
  );
  assertOldSnapshot(res.cwd);
});

test("a year of report.years without a block ปี in years (its sheet deleted, SCHEMA §3.2) → exit 1 naming the report and the year; an earlier snapshot is left as it was", async (t) => {
  const gas = await startStub(
    t,
    seedGasWith("s_ht_screen_follow", (answer) => {
      answer.years = answer.years.filter((block) => block.b_year !== "2568");
    }),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url }, withOldSnapshot());

  assert.equal(res.code, 1);
  assert.match(
    res.stderr,
    /\n {2}b57439ff27302ade8c38d1dd189644a4 \(s_ht_screen_follow\) 2568: sync_status has this year but \?action=report has no block for it/,
  );
  assertOldSnapshot(res.cwd);
});

test("a report with 0 rows in the current year's block ปี (no row has its id) → exit 1 naming it; an earlier snapshot is left as it was", async (t) => {
  const gas = await startStub(
    t,
    seedGasWith("s_kpi_food", (answer) => {
      answer.years[1].rows = [];
    }),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url }, withOldSnapshot());

  assert.equal(res.code, 1);
  assert.match(
    res.stderr,
    /\n {2}4164a7c49fcb2b8c3ccca67dcdf28bd0 \(s_kpi_food\) 2569: no row of this report in the current year/,
  );
  assertOldSnapshot(res.cwd);
});

test("a report with no years yet, and one with 0 rows in a past year only → both written, exit 0 (only the current year must have rows)", async (t) => {
  const catalog = seedCatalog();
  const unsynced = catalog.reports.find((r) => r.source_table === "s_anc5");
  unsynced.years = [];
  const pastEmpty = catalog.reports.find((r) => r.source_table === "s_kpi_childdev2");
  const gas = await startStub(
    t,
    gasOf(catalog, (r) => {
      const answer = reportAnswer(r);
      if (r === pastEmpty) answer.years[0].rows = [];
      return { body: answer };
    }),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url });

  assert.equal(res.code, 0, res.stderr);
  const snap = snapshot(res.cwd);
  assert.deepEqual(snap.read(`reports/${unsynced.opendata_id}.json`), { report: unsynced, years: [] });
  assert.deepEqual(snap.read(`reports/${pastEmpty.opendata_id}.json`).years[0].rows, []);
});

test("no active report with rows in the current year (every report has 2568 only, 2569 not synced yet) → exit 1 saying to sync 2569 first; an earlier snapshot is left as it was", async (t) => {
  const catalog = seedCatalog();
  for (const r of catalog.reports) r.years = r.years.filter((y) => y.b_year !== "2569");
  const gas = await startStub(t, gasOf(catalog));

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url }, withOldSnapshot());

  assert.equal(res.code, 1);
  assert.match(res.stderr, /\n {2}no active report has rows in the current year 2569: sync 2569 first/);
  assertOldSnapshot(res.cwd);
});

test("no active report in the catalog → exit 1 saying to tick enabled in hdc_reports; nothing written", async (t) => {
  const gas = await startStub(t, gasOf({ ...seedCatalog(), reports: [] }));

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url });

  assert.equal(res.code, 1);
  assert.match(res.stderr, /^build-snapshot: \?action=catalog lists no active report/);
  assert.equal(snapshot(res.cwd), null);
});

// The waits scaled to 1/200: Busy is asked again after 100 ms, for up to
// 1.5 s, and another failure after 10, 20 and 40 ms.
const SCALED = { SNAPSHOT_WAIT_SCALE: "0.005" };
const BUSY = { body: { status: "error", message: "Busy" } };

test("GAS answers Busy twice for a report, then the report → asked again 100 ms (20 s scaled) after each Busy and written, exit 0", async (t) => {
  const catalog = seedCatalog();
  const locked = catalog.reports.find((r) => r.source_table === "s_dm_screen");
  let busyLeft = 2;
  const gas = await startStub(
    t,
    gasOf(catalog, (r) => (r === locked && busyLeft-- > 0 ? BUSY : { body: reportAnswer(r) })),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url, ...SCALED });

  assert.equal(res.code, 0, res.stderr);
  const asked = gas.requests.filter((q) => q.id === locked.opendata_id).map((q) => q.at);
  assert.equal(asked.length, 3);
  // At least the wait apart, less a few ms for the timer's clock.
  const gaps = asked.slice(1).map((at, i) => at - asked[i]);
  assert.ok(
    gaps.every((ms) => ms >= 95),
    `asked ${gaps.join(", ")} ms apart`,
  );
  assert.deepEqual(snapshot(res.cwd).read(`reports/${locked.opendata_id}.json`), reportAnswer(locked));
});

test("GAS answers Busy to everything → asked again for 1.5 s (5 min scaled), then exit 1 saying another run holds the script lock; nothing written", async (t) => {
  const gas = await startStub(t, () => BUSY);

  const started = Date.now();
  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url, ...SCALED });
  const elapsed = Date.now() - started;

  assert.equal(res.code, 1);
  assert.match(
    res.stderr,
    /^build-snapshot: cannot get the catalog \(\?action=catalog\): GAS still answers Busy after 1\.5 s: another run holds the script lock/,
  );
  // It stops asking once less than one wait (100 ms) is left before the limit,
  // so the run takes at least 1.4 s by its own clock; load only makes it
  // longer. 3 retries of another failure would be over within 70 ms. The
  // requests are not counted: when the first answer takes over 1.4 s under
  // load, it asks only once.
  assert.ok(elapsed >= 1400, `ran for ${elapsed} ms`);
  assert.equal(snapshot(res.cwd), null);
});

// A DcReport of the MCH topic with data for 2569 only, fields overriding
// any of that.
function fakeReport(fields) {
  return {
    ...report(MCH, ["1c1b8e24aff59258a806f122e264031e", "", 10]),
    years: [yearStatus("2569", "202610290900")],
    ...fields,
  };
}

// A DcTopic of หมวด main ([main_report_id, main_report_name]).
function fakeTopic(catId, [mainId, mainName], name, order) {
  return { cat_id: catId, category_name: name, main_report_id: mainId, main_report_name: mainName, order };
}

test("หัวข้อ by order then Thai name, an empty order last; หมวด by their smallest topic order then name; topics and หมวด without an active report left out", async (t) => {
  const plan = ["main-plan", "ข้อมูลตอบสนอง Service Plan"];
  const thai = ["main-thai", "การแพทย์แผนไทย"];
  const prevention = ["main-prevention", "ส่งเสริมป้องกัน"];
  const other = ["main-other", "ข้อมูลอื่น"];
  const unused = ["main-unused", "ก่อนทุกหมวด"];
  const topics = [
    fakeTopic("topic-care", plan, "ความครอบคลุม", 10),
    fakeTopic("topic-zone", plan, "เขตสุขภาพ", 10),
    fakeTopic("topic-screen", plan, "การคัดกรอง", null),
    fakeTopic("topic-mother", prevention, "แม่และเด็ก", 20),
    fakeTopic("topic-dental", prevention, "ทันตกรรม", 5),
    fakeTopic("topic-herbs", thai, "สมุนไพร", 20),
    fakeTopic("topic-misc", other, "อื่น ๆ", null),
    fakeTopic("topic-food", unused, "โภชนาการ", 1),
  ];
  // One report in each topic but topic-dental and topic-food.
  const reports = ["topic-care", "topic-zone", "topic-screen", "topic-mother", "topic-herbs", "topic-misc"].map(
    (catId) => fakeReport({ opendata_id: `report-${catId}`, cat_id: catId }),
  );
  const gas = await startStub(t, gasOf({ ...seedCatalog(), topics, reports }));

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url });

  assert.equal(res.code, 0, res.stderr);
  const outline = snapshot(res.cwd)
    .read("catalog.json")
    .mains.map((m) => [m.main_report_id, m.topics.map((tp) => tp.cat_id)]);
  assert.deepEqual(outline, [
    ["main-plan", ["topic-zone", "topic-care", "topic-screen"]],
    ["main-thai", ["topic-herbs"]],
    ["main-prevention", ["topic-mother"]],
    ["main-other", ["topic-misc"]],
  ]);
});

test("กลุ่ม by the smallest order of their reports then name, the reports without a group last; รายงาน by order then Thai name, an empty order last", async (t) => {
  const reports = [
    ["report-a", "กลุ่ม ก", 30, "ก"],
    ["report-b", "กลุ่ม ข", 25, "ก"],
    ["report-c", "กลุ่ม ข", 20, "ความครอบคลุม"],
    ["report-d", "กลุ่ม ข", 20, "เขตสุขภาพ"],
    ["report-e", "กลุ่ม ข", null, "การคัดกรอง"],
    ["report-f", "", 1, "ก"],
    ["report-g", "กลุ่ม ค", null, "ก"],
    ["report-h", "กลุ่ม ง", 20, "ก"],
  ].map(([id, subgroup, order, name]) => fakeReport({ opendata_id: id, subgroup, order, report_name: name }));
  const gas = await startStub(t, gasOf({ ...seedCatalog(), reports }));

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url });

  assert.equal(res.code, 0, res.stderr);
  const [
    {
      topics: [mch],
    },
  ] = snapshot(res.cwd).read("catalog.json").mains;
  assert.deepEqual(
    mch.groups.map((g) => [g.subgroup, g.reports.map((r) => r.opendata_id)]),
    [
      ["กลุ่ม ข", ["report-d", "report-c", "report-b", "report-e"]],
      ["กลุ่ม ง", ["report-h"]],
      ["กลุ่ม ก", ["report-a"]],
      ["กลุ่ม ค", ["report-g"]],
      ["", ["report-f"]],
    ],
  );
});

// The seed, with a cell of bytes ASCII characters in s_aged9's 2569 block,
// so its reports/{id}.json is just over that size.
function seedGasWithBulkyAged9(bytes) {
  return seedGasWith("s_aged9", (answer) => {
    answer.years[1].rows[0][1] = "x".repeat(bytes);
  });
}
const AGED9_FILE = "reports/aa86b13e8cb60cae6c3216b7e3e5f151.json";

test("a reports/{id}.json over its 500 KB limit (SPEC §6.1) → exit 1 naming the file and its size; an earlier snapshot is left as it was", async (t) => {
  const gas = await startStub(t, seedGasWithBulkyAged9(520 * 1024));

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url }, withOldSnapshot());

  assert.equal(res.code, 1);
  assert.match(
    res.stderr,
    /\n {2}reports\/aa86b13e8cb60cae6c3216b7e3e5f151\.json is 521\.\d KB, over its 500 KB limit/,
  );
  assertOldSnapshot(res.cwd);
});

test("a reports/{id}.json at 88% of its limit → written with one warning naming it, exit 0; the last line names it as the largest file", async (t) => {
  const gas = await startStub(t, seedGasWithBulkyAged9(440 * 1024));

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url });

  assert.equal(res.code, 0, res.stderr);
  assert.ok(snapshot(res.cwd).files.includes(AGED9_FILE));
  const warnings = res.stderr.split("\n").filter((line) => line.includes("warning"));
  assert.equal(warnings.length, 1, res.stderr);
  assert.match(
    warnings[0],
    /^build-snapshot: warning: reports\/aa86b13e8cb60cae6c3216b7e3e5f151\.json is 441\.\d KB, 88% of its 500 KB limit \(SPEC §6\.1\)$/,
  );
  assert.match(
    res.stdout.trimEnd().split("\n").at(-1),
    /^build-snapshot: wrote 21 reports to public\/data in \d+\.\d s; the largest file is reports\/aa86b13e8cb60cae6c3216b7e3e5f151\.json, 441\.\d KB$/,
  );
});

test("an earlier snapshot with the file of a report no longer active → replaced as a whole, that file gone", async (t) => {
  const cwd = withOldSnapshot();
  fs.mkdirSync(path.join(cwd, "public", "data", "reports"));
  fs.writeFileSync(path.join(cwd, "public", "data", "reports", "0123456789abcdef0123456789abcdef.json"), "{}");
  const gas = await startStub(t, gasOf(seedCatalog()));

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url }, cwd);

  assert.equal(res.code, 0, res.stderr);
  assert.deepEqual(snapshot(cwd).files, [
    "catalog.json",
    "meta.json",
    "pa.json",
    "population.json",
    ...[...SEED_IDS.map((id) => `reports/${id}.json`), "reports/population.json"].sort(),
  ]);
});

// The counts of a registry_population_age row (SCHEMA §2.7): m0, f0 … m101,
// f101, then each group the age file does not count by age, as _m, _f, _t.
const AGE_COUNTS = [
  ...Array.from({ length: 102 }, (_, age) => [`m${age}`, `f${age}`]).flat(),
  ...["lunar", "central", "nonthai", "moving", "total"].flatMap((group) => [`${group}_m`, `${group}_f`, `${group}_t`]),
];

// The registry_population_age row of a ตำบล's population row, with every
// column as GAS answers it (SCHEMA §3.9): all its people aged 40.
function ageRow(row) {
  return {
    yymm: row.yymm,
    rcode: row.rcode,
    tt: row.tt,
    tt_name: row.tt_name,
    ...Object.fromEntries(AGE_COUNTS.map((column) => [column, 0])),
    m40: row.male,
    f40: row.female,
    total_m: row.male,
    total_f: row.female,
    total_t: row.total,
  };
}

// GAS answering the seed, and each ?action=registry_population with registry().
const seedGasWithRegistry = (registry) => gasOf(seedCatalog(), undefined, registry);

test("registry_population of 2567 and 2568, both with age rows → population.json has both years' population rows as GAS sent them, and the age rows of 2568 only; reports/population.json has every row of both years (SCHEMA §7)", async (t) => {
  const answer = {
    years: [
      { yymm: "6712", population: ROWS_6712, village: [], age: ROWS_6712.map(ageRow) },
      { yymm: "6812", population: ROWS_6812, village: [], age: ROWS_6812.map(ageRow) },
    ],
  };
  const gas = await startStub(
    t,
    seedGasWithRegistry(() => ({ body: answer })),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url });

  assert.equal(res.code, 0, res.stderr);
  assert.deepEqual(snapshot(res.cwd).read("population.json"), {
    years: [
      { yymm: "6712", population: ROWS_6712, village: [], age: [] },
      { yymm: "6812", population: ROWS_6812, village: [], age: ROWS_6812.map(ageRow) },
    ],
  });
  assert.deepEqual(snapshot(res.cwd).read("reports/population.json"), answer);
});

test("2568 with population rows but no age rows yet, 2567 with both → age [] in both years of population.json: the age rows are the latest year's or none; reports/population.json keeps those of 2567", async (t) => {
  const answer = {
    years: [
      { yymm: "6712", population: ROWS_6712, village: [], age: ROWS_6712.map(ageRow) },
      { yymm: "6812", population: ROWS_6812, village: [], age: [] },
    ],
  };
  const gas = await startStub(
    t,
    seedGasWithRegistry(() => ({ body: answer })),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url });

  assert.equal(res.code, 0, res.stderr);
  assert.deepEqual(snapshot(res.cwd).read("population.json"), {
    years: [
      { yymm: "6712", population: ROWS_6712, village: [], age: [] },
      { yymm: "6812", population: ROWS_6812, village: [], age: [] },
    ],
  });
  assert.deepEqual(snapshot(res.cwd).read("reports/population.json"), answer);
});

test("6812's population rows deleted by hand, its age rows left → 6812 is no year of population.json or reports/population.json, and 2567, now the latest year with population rows, keeps its age rows", async (t) => {
  const answer = {
    years: [
      { yymm: "6712", population: ROWS_6712, village: [], age: ROWS_6712.map(ageRow) },
      { yymm: "6812", population: [], village: [], age: ROWS_6812.map(ageRow) },
    ],
  };
  const gas = await startStub(
    t,
    seedGasWithRegistry(() => ({ body: answer })),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url });

  assert.equal(res.code, 0, res.stderr);
  const only6712 = { years: [{ yymm: "6712", population: ROWS_6712, village: [], age: ROWS_6712.map(ageRow) }] };
  assert.deepEqual(snapshot(res.cwd).read("population.json"), only6712);
  assert.deepEqual(snapshot(res.cwd).read("reports/population.json"), only6712);
});

test("no registry sheet yet (years: []) → population.json and reports/population.json are { years: [] } and the build goes on, exit 0", async (t) => {
  const gas = await startStub(
    t,
    seedGasWithRegistry(() => ({ body: { years: [] } })),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url });

  assert.equal(res.code, 0, res.stderr);
  assert.deepEqual(snapshot(res.cwd).read("population.json"), { years: [] });
  assert.deepEqual(snapshot(res.cwd).read("reports/population.json"), { years: [] });
  assert.match(res.stdout, /\nbuild-snapshot: \?action=registry_population has no population rows yet/);
});

test("GAS answers Busy twice to registry_population, then its rows → asked again after each Busy and written, exit 0", async (t) => {
  let busyLeft = 2;
  const answer = { years: [{ yymm: "6812", population: ROWS_6812, village: [], age: [] }] };
  const gas = await startStub(
    t,
    seedGasWithRegistry(() => (busyLeft-- > 0 ? BUSY : { body: answer })),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url, ...SCALED });

  assert.equal(res.code, 0, res.stderr);
  assert.equal(gas.requests.filter((q) => q.action === "registry_population").length, 3);
  assert.deepEqual(snapshot(res.cwd).read("population.json"), answer);
});

test("registry_population answered with an error every time → asked 4 times (3 retries), then exit 1 naming it; an earlier snapshot is left as it was", async (t) => {
  const gas = await startStub(
    t,
    seedGasWithRegistry(() => ({ body: { status: "error", message: "Exception: Service Spreadsheets timed out" } })),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url }, withOldSnapshot());

  assert.equal(res.code, 1);
  assert.match(
    res.stderr,
    /^build-snapshot: cannot get the registry population \(\?action=registry_population\): GAS answered: Exception: Service Spreadsheets timed out \(after 3 retries\)/,
  );
  assert.equal(gas.requests.filter((q) => q.action === "registry_population").length, 4);
  assertOldSnapshot(res.cwd);
});

test("a population.json over its 100 KB limit (SPEC §6.1) → exit 1 naming it and its size; an earlier snapshot is left as it was", async (t) => {
  // One cell of 110 KB: rows are copied as GAS sends them.
  const bulky = [{ ...ROWS_6812[0], cc_name: "x".repeat(110 * 1024) }, ...ROWS_6812.slice(1)];
  const gas = await startStub(
    t,
    seedGasWithRegistry(() => ({ body: { years: [{ yymm: "6812", population: bulky, village: [], age: [] }] } })),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url }, withOldSnapshot());

  assert.equal(res.code, 1);
  assert.match(res.stderr, /\n {2}population\.json is 112\.\d KB, over its 100 KB limit/);
  assertOldSnapshot(res.cwd);
});

test("a registry_population answer of the wrong shape (SCHEMA §7) → exit 1 naming what is wrong; an earlier snapshot is left as it was", async (t) => {
  const year = (fields) => ({
    yymm: "6812",
    population: ROWS_6812,
    village: [],
    age: ROWS_6812.map(ageRow),
    ...fields,
  });
  // A row without one column: GAS leaves out a column the sheet lacks and a
  // count that is blank or no number (SCHEMA §3.9).
  const without = (row, column) => Object.fromEntries(Object.entries(row).filter(([key]) => key !== column));
  const cases = [
    [
      "no years (another web app)",
      { status: "success" },
      /^build-snapshot: \?action=registry_population answered without years; check that NEXT_PUBLIC_GAS_SCRIPT_URL/,
    ],
    [
      "a yymm not of December",
      { years: [year({ yymm: "6811" })] },
      /^build-snapshot: \?action=registry_population answered a year with yymm "6811"/,
    ],
    [
      "a year with a blank yymm, from a row whose yymm cell was cleared (SCHEMA §3.9)",
      { years: [year({ yymm: "", population: ROWS_6812.slice(0, 1), age: [] }), year()] },
      /^build-snapshot: \?action=registry_population answered a year with yymm "", not the figures at 31 Dec \(YY12\); fix the yymm column of registry_population, registry_population_village and registry_population_age in PA-Data/,
    ],
    [
      "the same yymm twice",
      { years: [year(), year()] },
      /^build-snapshot: \?action=registry_population answered yymm 6812 twice/,
    ],
    [
      "age rows that are not a list",
      { years: [year({ age: {} })] },
      /^build-snapshot: \?action=registry_population answered 6812 without a list of age rows/,
    ],
    [
      "a year without village, as GAS answered before Track I (SCHEMA §3.9)",
      { years: [without(year(), "village")] },
      /^build-snapshot: \?action=registry_population answered 6812 without a list of village rows \(registry_population_village\)/,
    ],
    [
      "a village row without mm_name",
      { years: [year({ village: VILLAGE_ROWS_6812.map((row, i) => (i === 1 ? without(row, "mm_name") : row)) })] },
      /^build-snapshot: \?action=registry_population answered row 2 of 6812 in registry_population_village without mm_name/,
    ],
    [
      "a population row without house",
      { years: [year({ population: ROWS_6812.map((row, i) => (i === 3 ? without(row, "house") : row)) })] },
      /^build-snapshot: \?action=registry_population answered row 4 of 6812 in registry_population without house/,
    ],
    [
      "an age row without f101",
      { years: [year({ age: ROWS_6812.map((row, i) => (i === 0 ? without(ageRow(row), "f101") : ageRow(row))) })] },
      /^build-snapshot: \?action=registry_population answered row 1 of 6812 in registry_population_age without f101/,
    ],
  ];
  for (const [name, answer, message] of cases) {
    await t.test(name, async (t) => {
      const gas = await startStub(
        t,
        seedGasWithRegistry(() => ({ body: answer })),
      );

      const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url }, withOldSnapshot());

      assert.equal(res.code, 1);
      assert.match(res.stderr, message);
      assertOldSnapshot(res.cwd);
    });
  }
});

test("age rows of a year that do not match its population rows (SCHEMA §7) → exit 1 naming the year, the sheet and the row; an earlier snapshot is left as it was", async (t) => {
  // The real age rows with the row of 54060400 changed.
  const withAgeRow3 = (fields) => AGE_ROWS_6812.map((row, i) => (i === 3 ? { ...row, ...fields } : row));
  const cases = [
    [
      "a ตำบล without its age row",
      { age: AGE_ROWS_6812.slice(1) },
      /\n {2}registry_population_age has no row for rcode 5406 tt 54060100, which registry_population has/,
    ],
    [
      "an age row of a ตำบล without population rows",
      // ตำบลห้วยหม้าย is in สำนักทะเบียน 5406 only.
      { age: [...AGE_ROWS_6812, { ...AGE_ROWS_6812[2], rcode: "5489" }] },
      /\n {2}registry_population_age has a row for rcode 5489 tt 54060300, which registry_population does not have/,
    ],
    [
      "the same (rcode, tt) twice in the population rows, its age row once",
      { population: [...ROWS_6812, ROWS_6812[9]] },
      /\n {2}registry_population has 2 rows for rcode 5489 tt 54060200/,
    ],
    [
      "the same (rcode, tt) twice in the age rows, its population row once",
      { age: [...AGE_ROWS_6812, AGE_ROWS_6812[9]] },
      /\n {2}registry_population_age has 2 rows for rcode 5489 tt 54060200/,
    ],
    [
      "total_t 7993 against total 7992",
      { age: withAgeRow3({ total_t: 7993 }) },
      /\n {2}registry_population_age has total_t 7993 for rcode 5406 tt 54060400, but registry_population has total 7992/,
    ],
    [
      "total_m 3904 against male 3903",
      { age: withAgeRow3({ total_m: 3904 }) },
      /\n {2}registry_population_age has total_m 3904 for rcode 5406 tt 54060400, but registry_population has male 3903/,
    ],
    [
      "total_f 4090 against female 4089",
      { age: withAgeRow3({ total_f: 4090 }) },
      /\n {2}registry_population_age has total_f 4090 for rcode 5406 tt 54060400, but registry_population has female 4089/,
    ],
  ];
  for (const [name, fields, line] of cases) {
    await t.test(name, async (t) => {
      const answer = { years: [{ yymm: "6812", population: ROWS_6812, village: [], age: AGE_ROWS_6812, ...fields }] };
      const gas = await startStub(
        t,
        seedGasWithRegistry(() => ({ body: answer })),
      );

      const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url }, withOldSnapshot());

      assert.equal(res.code, 1);
      assert.match(res.stderr, /^build-snapshot: the age rows of 6812 do not match its population rows/m);
      assert.match(res.stderr, line);
      assert.match(
        res.stderr,
        /\nFix those rows in PA-Data, or delete the 6812 rows of registry_population_age and upload both of that year's files again on \/sync \(SCHEMA §3\.8\)/,
      );
      assertOldSnapshot(res.cwd);
    });
  }
});

test("the real rows of 6812: 10 population rows and 10 age rows, 54060100 and 54060200 under both สำนักทะเบียน → they match, written as GAS sent them, exit 0", async (t) => {
  const answer = { years: [{ yymm: "6812", population: ROWS_6812, village: [], age: AGE_ROWS_6812 }] };
  const gas = await startStub(
    t,
    seedGasWithRegistry(() => ({ body: answer })),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url });

  assert.equal(res.code, 0, res.stderr);
  assert.deepEqual(snapshot(res.cwd).read("population.json"), answer);
});

test("age rows of 2567 that do not match its population rows, 2568 the year the home page shows matching → exit 1 naming 6712: every year is checked, not only the latest (SCHEMA §7); an earlier snapshot is left as it was", async (t) => {
  const answer = {
    years: [
      { yymm: "6712", population: ROWS_6712, village: [], age: ROWS_6712.slice(1).map(ageRow) },
      { yymm: "6812", population: ROWS_6812, village: [], age: AGE_ROWS_6812 },
    ],
  };
  const gas = await startStub(
    t,
    seedGasWithRegistry(() => ({ body: answer })),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url }, withOldSnapshot());

  assert.equal(res.code, 1);
  assert.match(res.stderr, /^build-snapshot: the age rows of 6712 do not match its population rows/m);
  assert.match(
    res.stderr,
    /\n {2}registry_population_age has no row for rcode 5406 tt 54060100, which registry_population has/,
  );
  assert.doesNotMatch(res.stderr, /6812/);
  assertOldSnapshot(res.cwd);
});

test("registry_population of 2567 and 2568, both with village rows → population.json has the village rows of 2568 only, as GAS sent them, and village [] in 2567 (SCHEMA §7)", async (t) => {
  const answer = {
    years: [
      { yymm: "6712", population: ROWS_6712, village: VILLAGE_ROWS_6712, age: [] },
      { yymm: "6812", population: ROWS_6812, village: VILLAGE_ROWS_6812, age: AGE_ROWS_6812 },
    ],
  };
  const gas = await startStub(
    t,
    seedGasWithRegistry(() => ({ body: answer })),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url });

  assert.equal(res.code, 0, res.stderr);
  assert.deepEqual(snapshot(res.cwd).read("population.json"), {
    years: [
      { yymm: "6712", population: ROWS_6712, village: [], age: [] },
      { yymm: "6812", population: ROWS_6812, village: VILLAGE_ROWS_6812, age: AGE_ROWS_6812 },
    ],
  });
  assert.match(
    res.stdout,
    /\nbuild-snapshot: \?action=registry_population has population rows for 2 years, the latest 6812 with 10 age rows and 94 village rows/,
  );
});

test("2568 with population rows but no village rows yet, 2567 with both → village [] in both years and the build goes on, exit 0: the home page hides the หมู่บ้าน", async (t) => {
  const answer = {
    years: [
      { yymm: "6712", population: ROWS_6712, village: VILLAGE_ROWS_6712, age: [] },
      { yymm: "6812", population: ROWS_6812, village: [], age: [] },
    ],
  };
  const gas = await startStub(
    t,
    seedGasWithRegistry(() => ({ body: answer })),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url });

  assert.equal(res.code, 0, res.stderr);
  assert.deepEqual(
    snapshot(res.cwd)
      .read("population.json")
      .years.map((year) => year.village),
    [[], []],
  );
});

test("village rows of a year that do not match its population rows (SCHEMA §7) → exit 1 naming the year, the sheet and (rcode, tt); an earlier snapshot is left as it was", async (t) => {
  // The real village rows with the row of หมู่ 1 หนุนเหนือ (5406) changed.
  const withVillageRow0 = (fields) => VILLAGE_ROWS_6812.map((row, i) => (i === 0 ? { ...row, ...fields } : row));
  const cases = [
    [
      "ตำบลทุ่งน้าว of 5406 without its village rows",
      VILLAGE_ROWS_6812.filter((row) => row.tt !== "54060800"),
      /\n {2}registry_population_village has no row for rcode 5406 tt 54060800, which registry_population has/,
    ],
    [
      "a village row of ตำบลห้วยหม้าย under 5489, which has no ตำบลห้วยหม้าย row",
      VILLAGE_ROWS_6812.map((row) => (row.mm === "54060301" ? { ...row, rcode: "5489" } : row)),
      /\n {2}registry_population_village has rows for rcode 5489 tt 54060300, which registry_population does not have/,
    ],
    [
      "หมู่ 1 หนุนเหนือ of 5406 twice",
      [...VILLAGE_ROWS_6812, VILLAGE_ROWS_6812[0]],
      /\n {2}registry_population_village has 2 rows for rcode 5406 mm 54060101/,
    ],
    [
      "one more ชาย",
      withVillageRow0({ male: 230 }),
      /\n {2}registry_population_village adds up to male 2137 for rcode 5406 tt 54060100, but registry_population has male 2136/,
    ],
    [
      "one more หญิง",
      withVillageRow0({ female: 250 }),
      /\n {2}registry_population_village adds up to female 2401 for rcode 5406 tt 54060100, but registry_population has female 2400/,
    ],
    [
      "one more รวม",
      withVillageRow0({ total: 479 }),
      /\n {2}registry_population_village adds up to total 4537 for rcode 5406 tt 54060100, but registry_population has total 4536/,
    ],
    [
      "one more บ้าน",
      withVillageRow0({ house: 225 }),
      /\n {2}registry_population_village adds up to house 2164 for rcode 5406 tt 54060100, but registry_population has house 2163/,
    ],
  ];
  for (const [name, village, line] of cases) {
    await t.test(name, async (t) => {
      const answer = { years: [{ yymm: "6812", population: ROWS_6812, village, age: AGE_ROWS_6812 }] };
      const gas = await startStub(
        t,
        seedGasWithRegistry(() => ({ body: answer })),
      );

      const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url }, withOldSnapshot());

      assert.equal(res.code, 1);
      assert.match(res.stderr, /^build-snapshot: the village rows of 6812 do not match its population rows/m);
      assert.match(res.stderr, line);
      assert.match(
        res.stderr,
        /\nUpload stat_m68\.txt again on \/sync, or fix those rows of registry_population_village in PA-Data \(SCHEMA §3\.8\)/,
      );
      assertOldSnapshot(res.cwd);
    });
  }
});

test("village rows of 2567 that do not match its population rows, 2568 matching → exit 1 naming 6712 and stat_m67.txt (SCHEMA §7); an earlier snapshot is left as it was", async (t) => {
  const answer = {
    years: [
      { yymm: "6712", population: ROWS_6712, village: VILLAGE_ROWS_6712.slice(1), age: [] },
      { yymm: "6812", population: ROWS_6812, village: VILLAGE_ROWS_6812, age: [] },
    ],
  };
  const gas = await startStub(
    t,
    seedGasWithRegistry(() => ({ body: answer })),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url }, withOldSnapshot());

  assert.equal(res.code, 1);
  assert.match(res.stderr, /^build-snapshot: the village rows of 6712 do not match its population rows/m);
  assert.match(res.stderr, /\n {2}registry_population_village adds up to \w+ \d+ for rcode 5406 tt 54060100/);
  assert.match(res.stderr, /\nUpload stat_m67\.txt again on \/sync/);
  assert.doesNotMatch(res.stderr, /6812/);
  assertOldSnapshot(res.cwd);
});

test("age rows of 2567 and village rows of 2568 that do not match → exit 1 naming both years, each with its sheet; an earlier snapshot is left as it was", async (t) => {
  const answer = {
    years: [
      { yymm: "6712", population: ROWS_6712, village: VILLAGE_ROWS_6712, age: ROWS_6712.slice(1).map(ageRow) },
      { yymm: "6812", population: ROWS_6812, village: VILLAGE_ROWS_6812.slice(1), age: AGE_ROWS_6812 },
    ],
  };
  const gas = await startStub(
    t,
    seedGasWithRegistry(() => ({ body: answer })),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url }, withOldSnapshot());

  assert.equal(res.code, 1);
  assert.match(res.stderr, /^build-snapshot: the age rows of 6712 do not match its population rows/m);
  assert.match(res.stderr, /^the village rows of 6812 do not match its population rows/m);
  assertOldSnapshot(res.cwd);
});

test("2564–2568 with population rows, age and village rows in 2565 and 2567 only → every year in reports/population.json as GAS sent it, a year without age or village rows with []; population.json as before; exit 0", async (t) => {
  // The 2567 rows as another year's
  const rowsOf = (yymm, rows) => rows.map((row) => ({ ...row, yymm }));
  const year = (yymm, population, withAgeAndVillage) => ({
    yymm,
    population,
    village: withAgeAndVillage ? rowsOf(yymm, VILLAGE_ROWS_6712) : [],
    age: withAgeAndVillage ? population.map(ageRow) : [],
  });
  const answer = {
    years: [
      year("6412", rowsOf("6412", ROWS_6712), false),
      year("6512", rowsOf("6512", ROWS_6712), true),
      year("6612", rowsOf("6612", ROWS_6712), false),
      year("6712", ROWS_6712, true),
      year("6812", ROWS_6812, false),
    ],
  };
  const gas = await startStub(
    t,
    seedGasWithRegistry(() => ({ body: answer })),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url });

  assert.equal(res.code, 0, res.stderr);
  assert.deepEqual(snapshot(res.cwd).read("reports/population.json"), answer);
  assert.deepEqual(snapshot(res.cwd).read("population.json"), {
    years: answer.years.map((y) => ({ ...y, village: [], age: [] })),
  });
});

test("a reports/population.json over its 500 KB limit (SPEC §6.1) → exit 1 naming it and its size; an earlier snapshot is left as it was", async (t) => {
  // 6 years of the 2567 rows before 2568, each with a village cell of 90 KB, and
  // about 28 KB of village rows in each of the 7 years, some 750 KB in all:
  // every year's village rows go to reports/population.json, and only those of
  // 2568, the latest year, to population.json.
  const bulky = (yymm) => ({
    yymm,
    population: ROWS_6712.map((row) => ({ ...row, yymm })),
    village: VILLAGE_ROWS_6712.map((row, i) => ({ ...row, yymm, ...(i === 0 && { cc_name: "x".repeat(90 * 1024) }) })),
    age: [],
  });
  const answer = {
    years: [
      ...["6212", "6312", "6412", "6512", "6612", "6712"].map(bulky),
      { yymm: "6812", population: ROWS_6812, village: VILLAGE_ROWS_6812, age: [] },
    ],
  };
  const gas = await startStub(
    t,
    seedGasWithRegistry(() => ({ body: answer })),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url }, withOldSnapshot());

  assert.equal(res.code, 1);
  assert.match(res.stderr, /\n {2}reports\/population\.json is 7\d\d\.\d KB, over its 500 KB limit/);
  assert.doesNotMatch(res.stderr, /\n {2}population\.json is/);
  assertOldSnapshot(res.cwd);
});

// GAS answering the seed, and each ?sheet= of PA with sheet(name).
const seedGasWithPa = (sheet) => gasOf(seedCatalog(), undefined, undefined, sheet);

// PA's BATCH_ALL of 16 Nov 2569 without meta.registry, as GAS answered before
// the KPI registry manifest (undefined: JSON leaves the key out).
const BATCH_ALL_WITHOUT_REGISTRY = {
  ...PA_20261116.BATCH_ALL,
  meta: { ...PA_20261116.BATCH_ALL.meta, registry: undefined },
};

test("PA's five responses answered → pa.json has them as GAS sent them, keyed by the sheet GET, registry with one key per tab of meta.registry (SCHEMA §7)", async (t) => {
  const gas = await startStub(t, gasOf(seedCatalog()));

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url });

  assert.equal(res.code, 0, res.stderr);
  assert.deepEqual(snapshot(res.cwd).read("pa.json"), PA_20261116);
  assert.deepEqual(
    gas.requests.filter((q) => q.sheet !== undefined).map((q) => q.sheet),
    ["BATCH_ALL", "hospitals", "tambon_master", "kpi_master", "kpi_epi"],
  );
});

test("GAS answers Busy twice to ?sheet=BATCH_ALL, then BATCH_ALL → asked again after each Busy and pa.json written, exit 0", async (t) => {
  let busyLeft = 2;
  const gas = await startStub(
    t,
    seedGasWithPa((name) => (name === "BATCH_ALL" && busyLeft-- > 0 ? BUSY : paSheetAnswer(name))),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url, ...SCALED });

  assert.equal(res.code, 0, res.stderr);
  assert.equal(gas.requests.filter((q) => q.sheet === "BATCH_ALL").length, 3);
  assert.deepEqual(snapshot(res.cwd).read("pa.json"), PA_20261116);
});

test("GAS answers Busy to every ?sheet= of PA → asked again for 1.5 s (5 min scaled), then exit 1 naming BATCH_ALL; an earlier snapshot is left as it was, no pa.json", async (t) => {
  const gas = await startStub(
    t,
    seedGasWithPa(() => BUSY),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url, ...SCALED }, withOldSnapshot());

  assert.equal(res.code, 1);
  assert.match(
    res.stderr,
    /^build-snapshot: cannot get PA's BATCH_ALL \(\?sheet=BATCH_ALL\): GAS still answers Busy after 1\.5 s: another run holds the script lock/,
  );
  assertOldSnapshot(res.cwd);
});

test("a registry tab answered with an error every time → asked 4 times (3 retries), then exit 1 naming the tab; an earlier snapshot is left as it was, no pa.json", async (t) => {
  const gas = await startStub(
    t,
    seedGasWithPa((name) =>
      name === "kpi_epi"
        ? { body: { status: "error", message: "Exception: Service Spreadsheets timed out" } }
        : paSheetAnswer(name),
    ),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url }, withOldSnapshot());

  assert.equal(res.code, 1);
  assert.match(
    res.stderr,
    /^build-snapshot: cannot get PA's kpi_epi \(\?sheet=kpi_epi\): GAS answered: Exception: Service Spreadsheets timed out \(after 3 retries\)/,
  );
  assert.equal(gas.requests.filter((q) => q.sheet === "kpi_epi").length, 4);
  assertOldSnapshot(res.cwd);
});

test("a PA response of the wrong shape (SCHEMA §7) → exit 1 naming the sheet and what is wrong; an earlier snapshot is left as it was, no pa.json", async (t) => {
  const withBatch = (batch) => ({ ...PA_20261116, BATCH_ALL: batch });
  const cases = [
    [
      "BATCH_ALL without meta.registry, as GAS answered before the KPI registry manifest",
      withBatch(BATCH_ALL_WITHOUT_REGISTRY),
      /^build-snapshot: \?sheet=BATCH_ALL answered without the KPI registry tabs in meta\.registry, so this GAS is older than the manifest \(kpi_registry\); deploy GAS from main \(docs\/agents\/gas-deploy\.md\)/,
    ],
    [
      "BATCH_ALL with meta.registry []",
      withBatch({ ...PA_20261116.BATCH_ALL, meta: { ...PA_20261116.BATCH_ALL.meta, registry: [] } }),
      /^build-snapshot: \?sheet=BATCH_ALL answered without the KPI registry tabs in meta\.registry/,
    ],
    [
      "BATCH_ALL without data (another web app)",
      withBatch({ meta: PA_20261116.BATCH_ALL.meta }),
      /^build-snapshot: \?sheet=BATCH_ALL answered without an object of data; check that NEXT_PUBLIC_GAS_SCRIPT_URL/,
    ],
    [
      "BATCH_ALL with data a list",
      withBatch({ ...PA_20261116.BATCH_ALL, data: [] }),
      /^build-snapshot: \?sheet=BATCH_ALL answered without an object of data/,
    ],
    [
      "hospitals not a list of rows",
      { ...PA_20261116, hospitals: { status: "success" } },
      /^build-snapshot: \?sheet=hospitals answered something other than a list of rows; check that NEXT_PUBLIC_GAS_SCRIPT_URL/,
    ],
    [
      "tambon_master not a list of rows",
      { ...PA_20261116, tambon_master: {} },
      /^build-snapshot: \?sheet=tambon_master answered something other than a list of rows/,
    ],
    [
      "the registry tab kpi_epi not a list of rows",
      { ...PA_20261116, registry: { ...PA_20261116.registry, kpi_epi: { kpi: [] } } },
      /^build-snapshot: \?sheet=kpi_epi answered something other than a list of rows/,
    ],
  ];
  for (const [name, pa, message] of cases) {
    await t.test(name, async (t) => {
      const gas = await startStub(
        t,
        seedGasWithPa((sheet) => paSheetAnswer(sheet, pa)),
      );

      const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url }, withOldSnapshot());

      assert.equal(res.code, 1);
      assert.match(res.stderr, message);
      assertOldSnapshot(res.cwd);
    });
  }
});

test("BATCH_ALL without meta.registry → kpi_master and kpi_epi are not asked for in its place (SPEC §6.2)", async (t) => {
  const pa = { ...PA_20261116, BATCH_ALL: BATCH_ALL_WITHOUT_REGISTRY };
  const gas = await startStub(
    t,
    seedGasWithPa((sheet) => paSheetAnswer(sheet, pa)),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url });

  assert.equal(res.code, 1);
  assert.deepEqual(
    gas.requests.filter((q) => q.sheet === "kpi_master" || q.sheet === "kpi_epi"),
    [],
  );
});

test("a pa.json over its 500 KB limit (SPEC §6.1) → exit 1 naming it and its size; an earlier snapshot is left as it was, no pa.json", async (t) => {
  // One cell of 520 KB: responses are copied as GAS sends them.
  const [first, ...rest] = PA_20261116.hospitals;
  const pa = { ...PA_20261116, hospitals: [{ ...first, hospname: "x".repeat(520 * 1024) }, ...rest] };
  const gas = await startStub(
    t,
    seedGasWithPa((sheet) => paSheetAnswer(sheet, pa)),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url }, withOldSnapshot());

  assert.equal(res.code, 1);
  assert.match(res.stderr, /\n {2}pa\.json is 56\d\.\d KB, over its 500 KB limit/);
  assertOldSnapshot(res.cwd);
});

// pm25_daily's rows of 27 and 30 Jul 2567 as ?action=pm25 answers them
// (SCHEMA §3.11): sorted by date then area, each value as GISTDA's CSV of
// July 2567 has it, not rounded. 28–29 Jul 2567 have no row (SCHEMA §12.1).
const PM25_ROWS = [
  ["2024-07-27", "5406", 8.265233442421035],
  ["2024-07-27", "540601", 8.019384615384615],
  ["2024-07-27", "540602", 8.137230769230769],
  ["2024-07-27", "540603", 7.984846153846155],
  ["2024-07-27", "540604", 8.172769230769232],
  ["2024-07-27", "540605", 7.674769230769231],
  ["2024-07-27", "540606", 8.488384615384614],
  ["2024-07-27", "540607", 8.078692307692307],
  ["2024-07-27", "540608", 8.357307692307693],
  ["2024-07-30", "5406", 9.560582705068938],
  ["2024-07-30", "540601", 8.747105172500309],
  ["2024-07-30", "540602", 8.8405968933842],
  ["2024-07-30", "540603", 8.631328394855077],
  ["2024-07-30", "540604", 9.42320845399856],
  ["2024-07-30", "540605", 8.729591399784617],
  ["2024-07-30", "540606", 10.245608515746879],
  ["2024-07-30", "540607", 8.54881687356968],
  ["2024-07-30", "540608", 8.684551549300052],
].map(([date, area_code, pm25]) => ({ date, area_code, pm25 }));
const PM25_ANSWER = { rows: PM25_ROWS, fetched_at: "2026-12-04T07:59:12.000Z" };

// GAS answering the seed, and each ?action=pm25 with pm25().
const seedGasWithPm25 = (pm25) => gasOf(seedCatalog(), undefined, undefined, undefined, pm25);

test("pm25_daily's rows of 27 and 30 Jul 2567 → pm25.json from the first day to the last, one array per area rounded with toFixed(1), null for 28–29 Jul (SCHEMA §7)", async (t) => {
  const gas = await startStub(
    t,
    seedGasWithPm25(() => ({ body: PM25_ANSWER })),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url });

  assert.equal(res.code, 0, res.stderr);
  // Each value rounded by hand from the CSV's
  assert.deepEqual(snapshot(res.cwd).read("pm25.json"), {
    first: "2024-07-27",
    last: "2024-07-30",
    areas: {
      5406: [8.3, null, null, 9.6],
      540601: [8.0, null, null, 8.7],
      540602: [8.1, null, null, 8.8],
      540603: [8.0, null, null, 8.6],
      540604: [8.2, null, null, 9.4],
      540605: [7.7, null, null, 8.7],
      540606: [8.5, null, null, 10.2],
      540607: [8.1, null, null, 8.5],
      540608: [8.4, null, null, 8.7],
    },
  });
  assert.match(res.stdout, /build-snapshot: \?action=pm25 has 18 rows of 9 areas, 2024-07-27 to 2024-07-30\n/);
});

test("pm25_daily with rows of the อำเภอ only → pm25.json has a key of nulls for every ตำบล of catalog.json.areas (SCHEMA §7)", async (t) => {
  const district = PM25_ROWS.filter((row) => row.area_code === "5406");
  const gas = await startStub(
    t,
    seedGasWithPm25(() => ({ body: { ...PM25_ANSWER, rows: district } })),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url });

  assert.equal(res.code, 0, res.stderr);
  const { areas } = snapshot(res.cwd).read("pm25.json");
  assert.deepEqual(Object.keys(areas), [
    "5406",
    "540601",
    "540602",
    "540603",
    "540604",
    "540605",
    "540606",
    "540607",
    "540608",
  ]);
  assert.deepEqual(areas["540603"], [null, null, null, null]);
});

test("PM2.5 rounded as GISTDA rounds it, toFixed(1) on the binary value (SCHEMA §12.3): 37.55 → 37.5 and 75.05 → 75, not 37.6 and 75.1", async (t) => {
  const rows = [
    { date: "2026-03-01", area_code: "5406", pm25: 37.55 },
    { date: "2026-03-02", area_code: "5406", pm25: 75.05 },
    { date: "2026-03-03", area_code: "5406", pm25: 37.56 },
  ];
  const gas = await startStub(
    t,
    seedGasWithPm25(() => ({ body: { ...PM25_ANSWER, rows } })),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url });

  assert.equal(res.code, 0, res.stderr);
  assert.deepEqual(snapshot(res.cwd).read("pm25.json").areas["5406"], [37.5, 75, 37.6]);
});

test("pm25_daily without a row yet (rows: []) → no pm25.json, the build goes on, exit 0, saying the pages show no PM2.5", async (t) => {
  const gas = await startStub(t, gasOf(seedCatalog()));

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url });

  assert.equal(res.code, 0, res.stderr);
  assert.ok(!snapshot(res.cwd).files.includes("pm25.json"));
  assert.match(res.stdout, /build-snapshot: \?action=pm25 has no rows yet, so no pm25.json/);
  assert.deepEqual(gas.requests.filter((q) => q.action === "pm25").length, 1);
});

test("GAS answers Busy twice to ?action=pm25, then its rows → asked again after each Busy and pm25.json written, exit 0", async (t) => {
  let busyLeft = 2;
  const gas = await startStub(
    t,
    seedGasWithPm25(() => (busyLeft-- > 0 ? BUSY : { body: PM25_ANSWER })),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url, ...SCALED });

  assert.equal(res.code, 0, res.stderr);
  assert.equal(gas.requests.filter((q) => q.action === "pm25").length, 3);
  assert.equal(snapshot(res.cwd).read("pm25.json").last, "2024-07-30");
});

test("GAS answers Busy to every ?action=pm25 → asked again for 1.5 s (5 min scaled), then exit 1 naming it; an earlier snapshot is left as it was, no pm25.json", async (t) => {
  const gas = await startStub(
    t,
    seedGasWithPm25(() => BUSY),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url, ...SCALED }, withOldSnapshot());

  assert.equal(res.code, 1);
  assert.match(
    res.stderr,
    /^build-snapshot: cannot get PM2\.5 \(\?action=pm25\): GAS still answers Busy after 1\.5 s: another run holds the script lock/,
  );
  assertOldSnapshot(res.cwd);
});

test("a GAS without ?action=pm25 (before F102's deploy) answers an error every time → asked 4 times (3 retries), then exit 1 naming it; an earlier snapshot is left as it was, no pm25.json", async (t) => {
  // SCHEMA §3.11: GAS before the action falls through to its ?sheet= branch
  const gas = await startStub(
    t,
    seedGasWithPm25(() => ({ body: { status: "error", message: 'Missing "sheet" parameter' } })),
  );

  const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url }, withOldSnapshot());

  assert.equal(res.code, 1);
  assert.match(
    res.stderr,
    /^build-snapshot: cannot get PM2\.5 \(\?action=pm25\): GAS answered: Missing "sheet" parameter \(after 3 retries\)/,
  );
  assert.equal(gas.requests.filter((q) => q.action === "pm25").length, 4);
  assertOldSnapshot(res.cwd);
});

test("a ?action=pm25 answer of the wrong shape, a malformed row, a (date, area) twice or an area code of neither the อำเภอ nor its ตำบล (SCHEMA §7) → exit 1 naming the row to fix; an earlier snapshot is left as it was, no pm25.json", async (t) => {
  const withRow = (i, row) => PM25_ROWS.map((r, j) => (j === i ? row : r));
  const cases = [
    [
      "rows not a list",
      { fetched_at: null },
      /^build-snapshot: \?action=pm25 answered without a list of rows; check that NEXT_PUBLIC_GAS_SCRIPT_URL/,
    ],
    [
      "a date not YYYY-MM-DD, as the sheet's date format writes it",
      withRow(2, { ...PM25_ROWS[2], date: "27/7/2024" }),
      /^build-snapshot: \?action=pm25 answered row 3 \(date "27\/7\/2024", area_code "540602"\) with a date that is not a day as YYYY-MM-DD; fix that row of pm25_daily in PA-Data \(SCHEMA §2\.9\)/,
    ],
    [
      "a date that is no day, 30 Feb",
      withRow(0, { ...PM25_ROWS[0], date: "2024-02-30" }),
      /^build-snapshot: \?action=pm25 answered row 1 \(date "2024-02-30", area_code "5406"\) with a date that is not a day as YYYY-MM-DD/,
    ],
    [
      "no pm25, which GAS leaves out of a blank or non-number cell",
      withRow(9, { date: "2024-07-30", area_code: "5406" }),
      /^build-snapshot: \?action=pm25 answered row 10 \(date "2024-07-30", area_code "5406"\) with pm25 undefined, not a number of 0 or more; fix that row of pm25_daily in PA-Data \(SCHEMA §2\.9\)/,
    ],
    [
      "a negative pm25",
      withRow(9, { ...PM25_ROWS[9], pm25: -1 }),
      /^build-snapshot: \?action=pm25 answered row 10 \(date "2024-07-30", area_code "5406"\) with pm25 -1, not a number of 0 or more/,
    ],
    [
      "pm25 as text",
      withRow(9, { ...PM25_ROWS[9], pm25: "9.56" }),
      /^build-snapshot: \?action=pm25 answered row 10 \(date "2024-07-30", area_code "5406"\) with pm25 "9\.56", not a number of 0 or more/,
    ],
    [
      "a (date, area) twice",
      [...PM25_ROWS, { ...PM25_ROWS[10], pm25: 8.8 }],
      /^build-snapshot: \?action=pm25 answered rows 11 and 19 for the same date "2024-07-30" and area_code "540601"; delete one of them from pm25_daily in PA-Data \(SCHEMA §2\.9\)/,
    ],
    [
      "an area code of another อำเภอ",
      withRow(4, { ...PM25_ROWS[4], area_code: "540701" }),
      /^build-snapshot: \?action=pm25 answered row 5 \(date "2024-07-27", area_code "540701"\) with an area_code that is neither district_code 5406 nor a ตำบล of catalog\.json's areas; fix that row of pm25_daily in PA-Data \(SCHEMA §2\.9\)/,
    ],
    [
      "an area code the sheet made a number",
      withRow(0, { ...PM25_ROWS[0], area_code: 5406 }),
      /^build-snapshot: \?action=pm25 answered row 1 \(date "2024-07-27", area_code 5406\) with an area_code that is neither district_code 5406 nor a ตำบล/,
    ],
  ];
  for (const [name, answer, message] of cases) {
    await t.test(name, async (t) => {
      const body = Array.isArray(answer) ? { ...PM25_ANSWER, rows: answer } : answer;
      const gas = await startStub(
        t,
        seedGasWithPm25(() => ({ body })),
      );

      const res = await run({ NEXT_PUBLIC_GAS_SCRIPT_URL: gas.url }, withOldSnapshot());

      assert.equal(res.code, 1);
      assert.match(res.stderr, message);
      assertOldSnapshot(res.cwd);
    });
  }
});
