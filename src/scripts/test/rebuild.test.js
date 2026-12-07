import assert from "node:assert/strict";
import test from "node:test";
import { loadGas } from "./gas-harness.js";

// FEATURES F07 / SCHEMA §3.7.
const HOOK = "https://api.cloudflare.com/client/v4/pages/webhooks/deploy_hooks/5b1f0c2e-9a7d-4e1b";

function settings(deployHookUrl) {
  return [
    ["current_quarter", "current_year", "province_code", "district_code", "deploy_hook_url"],
    [4, 2569, 54, 5406, deployHookUrl],
  ];
}

// s_x is a sync unit through a kpi_master source_sheet, as in storage.test.js.
const KPI_MASTER = [
  ["table_name", "source_sheet"],
  ["s_x_kpi", "s_x"],
];

function load({ hook = HOOK, fetch = () => ({ code: 200, body: { success: true } }) } = {}) {
  return loadGas({ sheets: { settings: settings(hook), kpi_master: KPI_MASTER }, fetch });
}

function post(h, body) {
  return JSON.parse(h.gas.doPost({ postData: { contents: JSON.stringify(body) } }).getContent());
}

// POST rebuild through doPost.
function rebuild(h, reason = "test") {
  return post(h, { action: "rebuild", reason });
}

test("deploy_hook_url empty → error Deploy hook not configured, the hook is not called", () => {
  const h = load({ hook: "" });

  const res = rebuild(h);

  assert.deepEqual(res, { status: "error", message: "Deploy hook not configured" });
  assert.equal(h.fetches.length, 0);
});

test("5 rebuilds in one day succeed (remaining_today 4 → 0); the 6th → Rebuild quota exceeded, the hook is not called", () => {
  const h = load();
  h.clock.now = Date.parse("2026-10-30T10:00:00+07:00");

  const five = Array.from({ length: 5 }, () => rebuild(h));
  const sixth = rebuild(h);

  assert.deepEqual(
    five,
    [4, 3, 2, 1, 0].map((n) => ({ status: "success", remaining_today: n })),
  );
  assert.deepEqual(sixth, { status: "error", message: "Rebuild quota exceeded for today (5/5)" });
  assert.equal(h.fetches.length, 5);
  assert.ok(h.fetches.every((f) => f.url === HOOK && f.method === "post"));
});

test("the next day (from midnight Asia/Bangkok) the count starts again and the previous day's key is deleted", () => {
  const h = load();
  h.clock.now = Date.parse("2026-10-30T10:00:00+07:00");
  for (let i = 0; i < 5; i++) rebuild(h);

  // Still 30 Oct in UTC, already 31 Oct 00:30 in Bangkok.
  h.clock.now = Date.parse("2026-10-30T17:30:00Z");
  const res = rebuild(h);

  assert.deepEqual(res, { status: "success", remaining_today: 4 });
  assert.deepEqual([...h.properties.keys()], ["rebuild_count_2026-10-31"]);
});

test("hook answers 500 → error with the status, not counted against the quota", () => {
  let code = 500;
  const h = load({ fetch: () => ({ code, body: { success: false } }) });

  const failed = rebuild(h);
  code = 200;
  const next = rebuild(h);

  assert.equal(failed.status, "error");
  assert.match(failed.message, /\b500\b/);
  assert.deepEqual(next, { status: "success", remaining_today: 4 });
});

// The hook URL starts a build by itself (no quota), and system_logs is
// readable through diag, so it must not appear in the response or the log.
test("hook request throws (no connection) → error without the hook URL in the response or system_logs, not counted", () => {
  let fail = true;
  const h = load({
    fetch: (url) => {
      if (fail) throw new Error("Address unavailable: " + url);
      return { code: 200, body: { success: true } };
    },
  });

  const failed = rebuild(h);
  fail = false;
  const next = rebuild(h);

  assert.equal(failed.status, "error");
  assert.ok(!failed.message.includes(HOOK), failed.message);
  assert.ok(!JSON.stringify(h.sheet("system_logs")).includes(HOOK));
  assert.deepEqual(next, { status: "success", remaining_today: 4 });
});

test("a successful rebuild logs INFO Rebuild requested ({reason}) to system_logs", () => {
  const h = load();

  rebuild(h, "sync page");

  const logged = h
    .sheet("system_logs")
    .slice(1)
    .map((row) => [row[1], row[2]]);
  assert.deepEqual(logged, [["INFO", "Rebuild requested (sync page)"]]);
});

// readSettings/readKpiMasterConfig (PA code, not changed) take the lock
// themselves on a cache miss (SCHEMA §3). Warm both caches first so the
// counters only see the lock taken by the code under test.
function warmCachesAndResetLock(h) {
  h.gas.readSettings();
  h.gas.readKpiMasterConfig();
  h.lock.tryLock = 0;
  h.lock.releaseLock = 0;
}

test("POST rebuild takes the script lock once and releases it; requestRebuild alone never calls tryLock", () => {
  const h = load();
  warmCachesAndResetLock(h);

  assert.equal(rebuild(h).status, "success");
  assert.deepEqual({ ...h.lock }, { tryLock: 1, releaseLock: 1, nested: 0 });

  assert.equal(h.gas.requestRebuild("test").status, "success");
  assert.deepEqual({ ...h.lock }, { tryLock: 1, releaseLock: 1, nested: 0 });
});

// MOPH and the hook behind one UrlFetchApp: s_x answers with sxRows, every
// other sync unit with an empty envelope (not saved).
function syncFetch(sxRows) {
  return (url, payload) => {
    if (url === HOOK) return { code: 200, body: { success: true } };
    const rows = payload.tableName === "s_x" ? sxRows : [];
    return { code: 201, body: { data: rows, total: String(rows.length) } };
  };
}

const SX_ROWS = ["54060101", "54060201", "54010101"].map((areacode) => ({
  hospcode: "10678",
  areacode,
  date_com: "202610300930",
  b_year: "2569",
  target: 10,
  result: 8,
}));

test("syncAllData that saved a table → one rebuild at the end, logged as Rebuild requested (daily sync), under its one lock", () => {
  const h = load({ fetch: syncFetch(SX_ROWS) });
  warmCachesAndResetLock(h);

  h.gas.syncAllData();

  assert.equal(h.fetches.filter((f) => f.url === HOOK).length, 1);
  assert.equal(h.fetches.at(-1).url, HOOK);
  const logged = h
    .sheet("system_logs")
    .slice(1)
    .map((row) => [row[1], row[2]]);
  assert.deepEqual(logged.at(-1), ["INFO", "Rebuild requested (daily sync)"]);
  assert.deepEqual({ ...h.lock }, { tryLock: 1, releaseLock: 1, nested: 0 });
});

// #341: s_kpi_anc12, the first sync unit, throws while its sheet is created;
// s_x comes after it.
test("syncAllData where saving s_kpi_anc12 throws → s_x is still saved, ERROR Save failed s_kpi_anc12 2569, and one rebuild", () => {
  const h = load({
    fetch: (url, payload) => {
      if (url === HOOK) return { code: 200, body: { success: true } };
      const rows = ["s_kpi_anc12", "s_x"].includes(payload.tableName) ? SX_ROWS : [];
      return { code: 201, body: { data: rows, total: String(rows.length) } };
    },
  });
  const ss = h.gas.SpreadsheetApp.getActiveSpreadsheet();
  const insertSheet = ss.insertSheet;
  ss.insertSheet = (name) => {
    if (name === "s_kpi_anc12") throw new Error("Service Spreadsheets timed out while accessing document");
    return insertSheet(name);
  };

  h.gas.syncAllData();

  assert.equal(h.sheet("s_x").length, 1 + 2);
  const logged = h
    .sheet("system_logs")
    .slice(1)
    .map((row) => [row[1], row[2]]);
  assert.deepEqual(
    logged.filter(([type]) => type === "ERROR"),
    [["ERROR", "Save failed s_kpi_anc12 2569"]],
  );
  assert.equal(h.fetches.filter((f) => f.url === HOOK).length, 1);
  assert.deepEqual(logged.at(-1), ["INFO", "Rebuild requested (daily sync)"]);
});

test("syncAllData that saved no table → the hook is not called", () => {
  const h = load({ fetch: syncFetch([]) });

  h.gas.syncAllData();

  assert.equal(h.fetches.filter((f) => f.url === HOOK).length, 0);
  assert.ok(h.fetches.length > 0, "expected MOPH fetches");
});

// #415: syncAllData fetches no new sync unit once its round has run past
// 4 minutes. The sync units of load(), in the order syncAllData fetches them.
const UNITS = [
  "s_kpi_anc12",
  "s_anc5",
  "s_kpi_food",
  "s_kpi_childdev4",
  "s_kpi_childdev2",
  "s_aged9",
  "s_dm_screen",
  "s_ht_screen",
  "s_ncd_screen_repleate1",
  "s_ht_screen_follow",
  "s_dental_0_5_cavity_free",
  "s_kpi_dental28",
  "s_kpi_dental33",
  "s_epi2",
  "s_epi3",
  "s_epi5",
  "s_epi_complete",
  "s_x",
];

// MOPH behind the harness clock: answers[table] is the code and rows MOPH
// gives that table and the seconds each request takes (default: 201, no
// rows, no time).
function clockedFetch(h, answers) {
  return (url, payload) => {
    if (url === HOOK) return { code: 200, body: { success: true } };
    const { code = 201, rows = [], seconds = 0 } = answers[payload.tableName] || {};
    h.clock.now += seconds * 1000;
    return { code, body: { data: rows, total: String(rows.length) } };
  };
}

function loadClocked(answers) {
  let moph;
  const h = load({ fetch: (...args) => moph(...args) });
  moph = clockedFetch(h, answers);
  return h;
}

function mophTables(h) {
  return [...new Set(h.fetches.filter((f) => f.url !== HOOK).map((f) => f.payload.tableName))];
}

function logRows(h, message) {
  return h
    .sheet("system_logs")
    .slice(1)
    .filter((row) => row[2] === message)
    .map((row) => [row[1], row[2], row[3]]);
}

test("syncAllData where a table fails slowly past 4 minutes → the rest are not fetched, one Sync stopped early row names them in order, one rebuild", () => {
  const h = loadClocked({
    s_kpi_anc12: { rows: SX_ROWS, seconds: 10 },
    s_anc5: { rows: SX_ROWS, seconds: 10 },
    // 3 attempts of 429, 100 s each: the round passes 4 minutes inside it.
    s_kpi_food: { code: 429, seconds: 100 },
  });

  h.gas.syncAllData();

  assert.deepEqual(mophTables(h), ["s_kpi_anc12", "s_anc5", "s_kpi_food"]);
  assert.deepEqual(logRows(h, "Sync stopped early"), [
    ["WARNING", "Sync stopped early", "Not fetched: " + UNITS.slice(3).join(", ")],
  ]);
  assert.equal(h.fetches.filter((f) => f.url === HOOK).length, 1);
});

test("syncAllData stopped early with no table saved → a Sync stopped early row, the hook is not called", () => {
  const h = loadClocked({ s_kpi_anc12: { code: 429, seconds: 100 } });

  h.gas.syncAllData();

  assert.deepEqual(mophTables(h), ["s_kpi_anc12"]);
  assert.deepEqual(logRows(h, "Sync stopped early"), [
    ["WARNING", "Sync stopped early", "Not fetched: " + UNITS.slice(1).join(", ")],
  ]);
  assert.equal(h.fetches.filter((f) => f.url === HOOK).length, 0);
});

test("syncAllData: a table started at 4 minutes is fetched and saved though it ends after; the next is not fetched", () => {
  const h = loadClocked({
    s_kpi_anc12: { rows: SX_ROWS, seconds: 240 },
    s_anc5: { rows: SX_ROWS, seconds: 77 },
  });

  h.gas.syncAllData();

  assert.deepEqual(mophTables(h), ["s_kpi_anc12", "s_anc5"]);
  assert.equal(h.sheet("s_anc5").length, 1 + 2);
  assert.deepEqual(logRows(h, "Sync stopped early"), [
    ["WARNING", "Sync stopped early", "Not fetched: " + UNITS.slice(2).join(", ")],
  ]);
  assert.equal(h.fetches.filter((f) => f.url === HOOK).length, 1);
});

test("syncAllData where every table answers fast → every sync unit is fetched, no Sync stopped early row", () => {
  const h = loadClocked(Object.fromEntries(UNITS.map((table) => [table, { rows: SX_ROWS, seconds: 13 }])));

  h.gas.syncAllData();

  assert.deepEqual(mophTables(h), UNITS);
  assert.deepEqual(logRows(h, "Sync stopped early"), []);
  assert.equal(h.fetches.filter((f) => f.url === HOOK).length, 1);
});

// The function onOpen binds to the "Rebuild Website" menu item, called the
// way Apps Script calls a menu function: by name, without arguments.
function rebuildMenuItem(h) {
  h.gas.onOpen();
  const item = h.menus.flatMap((menu) => menu.items).find((i) => i.caption === "Rebuild Website");
  assert.ok(item, "onOpen has no Rebuild Website item");
  assert.equal(typeof h.gas[item.functionName], "function", item.functionName + " is not a function");
  return () => h.gas[item.functionName]();
}

test("menu Rebuild Website with cold caches: one rebuild, the lock never nested and released, remaining shown in a toast", () => {
  const h = load();
  const runMenu = rebuildMenuItem(h);

  runMenu();

  assert.equal(h.fetches.length, 1);
  assert.equal(h.lock.nested, 0);
  assert.equal(h.lock.releaseLock, h.lock.tryLock);
  assert.match(h.toasts.at(-1).message, /\b4\b/);
});

test("menu Rebuild Website when it fails → the error message in a toast", () => {
  const h = load({ hook: "" });
  const runMenu = rebuildMenuItem(h);

  runMenu();

  assert.equal(h.fetches.length, 0);
  assert.match(h.toasts.at(-1).message, /Deploy hook not configured/);
});
