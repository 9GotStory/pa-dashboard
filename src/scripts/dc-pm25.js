/**
 * Data Center, Track P (ADR-0020): PM2.5 รายวัน of the district and its
 * tambons from GISTDA, kept in pm25_daily by an hourly trigger (SCHEMA §2.9,
 * §12.2), read by the prebuild script through ?action=pm25 (SCHEMA §3.11).
 *
 * Shares the Apps Script global scope with รหัส.js (readSettings, logToSheet)
 * and the other dc-*.js files. Read those only inside functions, never at top
 * level: file load order is not guaranteed.
 */

const DC_PM25_SHEET = "pm25_daily";
const DC_PM25_HEADERS = ["date", "area_code", "pm25", "fetched_at"];
// Plain text, so the sheet never turns a date or a code into a date or a
// number (SCHEMA §2.9).
const DC_PM25_TEXT_COLUMNS = ["date", "area_code", "fetched_at"];
// The hourly trigger's function, found by this name in setup=pm25.
const DC_PM25_TRIGGER_FUNCTION = "syncPm25";
// Script property: the last month (YYYY-MM) whose whole-month request
// succeeded (SCHEMA §12.2 step 3); absent = never filled.
const DC_PM25_FILLED_THROUGH = "pm25_filled_through";
// Script property: the yesterday a rebuild was last asked for (step 8).
const DC_PM25_REBUILT_FOR = "pm25_rebuilt_for";
// The rebuild waits for the first round starting at this Bangkok time (HH:mm):
// GISTDA's first value of a day that has just ended comes from fewer than 24
// hours, and was stable by 01:42 on the one night measured (SCHEMA §12.1,
// §12.2 step 8).
const DC_PM25_REBUILD_FROM = "04:30";
// Script property per error kind: the day its ERROR was logged (step 7).
const DC_PM25_ERROR_LOGGED_PREFIX = "pm25_error_logged_";
// The script's time zone (appsscript.json). "Today" is the Bangkok date when
// a round starts, and a date cell the sheet made reads back as the day it
// shows (SCHEMA §3.11, §12.2).
const DC_PM25_TIME_ZONE = "Asia/Bangkok";

// GISTDA's daily CSVs (SCHEMA §12.1): {base}getPM25by1m{kind}AsCSV?dt1=…&id=…
const DC_PM25_CSV_BASE = "https://pm25.gistda.or.th/rest/";
// Each kind's header, every name trimmed, after the BOM.
const DC_PM25_CSV_HEADERS = {
  Amphoe: ["จังหวัด", "อำเภอ", "PM2.5", "วันที่"],
  Tambon: ["จังหวัด", "อำเภอ", "ตำบล", "PM2.5", "วันที่"],
};
// Every row's province and district (step 5).
const DC_PM25_PROVINCE_NAME = "แพร่";
const DC_PM25_DISTRICT_NAME = "สอง";
// GISTDA's daily history starts in January 2567 (SCHEMA §12.1).
const DC_PM25_FIRST_MONTH = "2024-01";
// At most 12 months (24 requests) filled per round (step 3).
const DC_PM25_FILL_MONTHS_PER_ROUND = 12;

// system_logs message of each error kind (step 7).
const DC_PM25_ERROR_MESSAGES = {
  http: "PM2.5 download failed",
  header: "PM2.5 CSV header changed",
  tambon: "PM2.5 tambons do not match tambon_master",
  row: "PM2.5 CSV row malformed",
  sheet: "PM2.5 sheet pm25_daily missing",
  rebuild: "PM2.5 rebuild not requested (quota)",
};

/**
 * The hourly trigger (SCHEMA §12.2): fill the months not yet filled, refresh
 * the last 31 days, write what passed its checks, log, and ask for a rebuild
 * once a day in the first round from 04:30 whose sheet has yesterday's value.
 * Holds the script lock itself with a short wait; when another execution
 * holds it (syncAllData, a POST), the round is skipped without a log and the
 * next one catches up.
 */
function syncPm25() {
  // readSettings takes and releases the lock itself on a cache miss: read it
  // before taking the lock (SCHEMA §3).
  const settings = readSettings();
  const lock = LockService.getScriptLock();
  let hasLock = false;
  try {
    hasLock = lock.tryLock(10000);
  } catch (e) {
    Logger.log("syncPm25: tryLock error: " + e);
  }
  if (!hasLock) {
    Logger.log("syncPm25: another execution holds the lock, round skipped");
    return;
  }
  try {
    dcPm25Round(settings);
  } finally {
    try {
      lock.releaseLock();
    } catch (e) {
      Logger.log("syncPm25: releaseLock error: " + e);
    }
  }
}

/** One round of syncPm25 under its lock (SCHEMA §12.2 steps 2–8). */
function dcPm25Round(settings) {
  const start = new Date();
  const today = Utilities.formatDate(start, DC_PM25_TIME_ZONE, "yyyy-MM-dd");
  const startTime = Utilities.formatDate(start, DC_PM25_TIME_ZONE, "HH:mm");
  const districtCode = settings.district_code;
  if (!SpreadsheetApp.getActiveSpreadsheet().getSheetByName(DC_PM25_SHEET)) {
    dcPm25Error(today, "sheet", "Run ?action=diag&setup=pm25 to create it");
    return;
  }
  const tambonIds = {};
  dcSheetRecords("tambon_master", ["id", "name_th", "district_id"]).forEach(function (t) {
    if (String(t.district_id).trim() === districtCode) tambonIds[String(t.name_th).trim()] = String(t.id).trim();
  });

  // "date|area_code" → pm25 of every pair that passed; a later request wins.
  const values = {};
  const props = PropertiesService.getScriptProperties();
  const filledBefore = props.getProperty(DC_PM25_FILLED_THROUGH);
  let filledThrough = filledBefore;
  let month = filledThrough ? dcPm25AddMonths(filledThrough, 1) : DC_PM25_FIRST_MONTH;
  const lastEndedMonth = dcPm25AddMonths(today.slice(0, 7), -1);
  // A month that fails stops the fill here; the next round starts at it.
  for (let n = 0; n < DC_PM25_FILL_MONTHS_PER_ROUND && month <= lastEndedMonth; n++) {
    if (!dcPm25FetchPair(dcPm25LastDay(month), true, districtCode, tambonIds, today, values)) break;
    filledThrough = month;
    month = dcPm25AddMonths(month, 1);
  }
  dcPm25FetchPair(today, false, districtCode, tambonIds, today, values);

  const written = dcPm25Write(values, today, districtCode);
  // Only after the write: a month whose rows were not written is filled again.
  if (filledThrough !== filledBefore) props.setProperty(DC_PM25_FILLED_THROUGH, filledThrough);
  if (written.latestAfter > written.latestBefore) {
    logToSheet("SUCCESS", "PM2.5 synced up to " + written.latestAfter, written.rowsWritten + " rows written");
  }

  const yesterday = dcPm25AddDays(today, -1);
  if (
    startTime >= DC_PM25_REBUILD_FROM &&
    written.hasYesterday &&
    props.getProperty(DC_PM25_REBUILT_FOR) !== yesterday
  ) {
    // Under this round's lock: requestRebuild does not take it (SCHEMA §3.7).
    const res = requestRebuild("PM2.5", settings);
    // Remembered even when it failed: no retry every hour, the value goes up
    // with the next rebuild.
    props.setProperty(DC_PM25_REBUILT_FOR, yesterday);
    // A failed Deploy Hook is already an ERROR row of requestRebuild's, and an
    // empty deploy_hook_url means rebuilds are off: only the quota is logged
    // here (SCHEMA §3.7 message).
    if (res.status !== "success" && res.message.indexOf("Rebuild quota exceeded") === 0) {
      dcPm25Error(today, "rebuild", res.message);
    }
  }
}

/**
 * Download the district's and the tambons' CSV of one dt1 and add their
 * values to `values` only when both pass (SCHEMA §12.2 step 5). The tambon CSV
 * is not requested when the district's failed. needsRows (a month fill) fails
 * a CSV without rows: a month that has ended always has values, and a month
 * passed is never asked again. Returns whether both passed; a failure is
 * logged as its error kind.
 */
function dcPm25FetchPair(dt1, needsRows, districtCode, tambonIds, today, values) {
  const amphoe = dcPm25Csv("Amphoe", dt1, needsRows, districtCode, tambonIds);
  const tambon = amphoe.error ? null : dcPm25Csv("Tambon", dt1, needsRows, districtCode, tambonIds);
  const failed = amphoe.error ? amphoe : tambon.error ? tambon : null;
  if (failed) {
    dcPm25Error(today, failed.error, failed.details);
    return false;
  }
  amphoe.rows.concat(tambon.rows).forEach(function (row) {
    values[row[0] + "|" + row[1]] = row[2];
  });
  return true;
}

/**
 * One GISTDA CSV (SCHEMA §12.1) checked whole: HTTP 200, the header of its
 * kind, every row in แพร่/สอง with a YYYY-MM-DD date and a finite non-negative
 * value, no (date, area) twice, and for tambons every name in tambonIds and
 * every date with all of them; with needsRows, at least one row. Returns
 * { rows: [[date, area_code, pm25]] } or { error: kind, details }.
 */
function dcPm25Csv(kind, dt1, needsRows, districtCode, tambonIds) {
  const where = kind + " CSV dt1=" + dt1;
  let res;
  try {
    res = UrlFetchApp.fetch(DC_PM25_CSV_BASE + "getPM25by1m" + kind + "AsCSV?dt1=" + dt1 + "&id=" + districtCode, {
      muteHttpExceptions: true,
    });
  } catch (e) {
    return { error: "http", details: where + ": " + e };
  }
  if (res.getResponseCode() !== 200) return { error: "http", details: where + ": HTTP " + res.getResponseCode() };

  let text = res.getContentText("UTF-8");
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const lines = text.split(/\r?\n/).filter(function (line) {
    return line.trim() !== "";
  });
  const header = DC_PM25_CSV_HEADERS[kind];
  if (dcPm25Fields(lines[0] || "").join(",") !== header.join(",")) {
    return { error: "header", details: where + ": " + (lines[0] || "(empty)") };
  }
  if (needsRows && lines.length < 2) return { error: "row", details: where + ": no rows" };

  const rows = [];
  const seen = {};
  const tambonsOfDate = {};
  for (let i = 1; i < lines.length; i++) {
    const fields = dcPm25Fields(lines[i]);
    const date = fields[fields.length - 1];
    const raw = fields[fields.length - 2];
    const pm25 = Number(raw);
    const malformed = { error: "row", details: where + " line " + (i + 1) + ": " + lines[i] };
    if (fields.length !== header.length || fields[0] !== DC_PM25_PROVINCE_NAME || fields[1] !== DC_PM25_DISTRICT_NAME)
      return malformed;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || raw === "" || !isFinite(pm25) || pm25 < 0) return malformed;
    let areaCode = districtCode;
    if (kind === "Tambon") {
      if (!Object.prototype.hasOwnProperty.call(tambonIds, fields[2])) {
        return { error: "tambon", details: where + ": " + fields[2] + " is not a tambon of " + districtCode };
      }
      areaCode = tambonIds[fields[2]];
      tambonsOfDate[date] = (tambonsOfDate[date] || 0) + 1;
    }
    if (seen[date + "|" + areaCode]) return malformed;
    seen[date + "|" + areaCode] = true;
    rows.push([date, areaCode, pm25]);
  }

  const tambonCount = Object.keys(tambonIds).length;
  const shortDates = Object.keys(tambonsOfDate).filter(function (date) {
    return tambonsOfDate[date] !== tambonCount;
  });
  if (shortDates.length > 0) {
    return {
      error: "tambon",
      details:
        where + ": " + shortDates[0] + " has " + tambonsOfDate[shortDates[0]] + " of " + tambonCount + " tambons",
    };
  }
  return { rows: rows };
}

/** A CSV line's fields, each trimmed. */
function dcPm25Fields(line) {
  return line.split(",").map(function (field) {
    return field.trim();
  });
}

/**
 * Write `values` before today into pm25_daily (SCHEMA §12.2 step 6): a
 * (date, area_code) already there is updated, the rest inserted, all with
 * this round's fetched_at; rows not in `values` stay. The sheet is kept in
 * order of date then area, so a month filled after the refresh goes in its
 * place and the refresh of a normal round touches only the bottom rows. Only
 * the rows from the first one that changed to the end are written, in one
 * setValues.
 *
 * The caller must hold the script lock (syncPm25): this function never
 * calls LockService (SCHEMA §3).
 *
 * Returns { rowsWritten, latestBefore and latestAfter (the district's latest
 * date, "" if none), hasYesterday (the district has a row for yesterday) },
 * also when there is nothing to write: the rebuild reads the sheet, not the
 * round's answer (SCHEMA §12.2 step 8).
 */
function dcPm25Write(values, today, districtCode) {
  const keys = Object.keys(values).filter(function (key) {
    return key.slice(0, 10) < today;
  });

  const table = dcReadTable(DC_PM25_SHEET, DC_PM25_HEADERS);
  const col = table.col;
  // Every row as { key: "date|area_code", row }, dates the sheet made read
  // back as text.
  const entries = table.rows.map(function (row) {
    row[col.date] = dcPm25Text(row[col.date]);
    row[col.area_code] = dcPm25Text(row[col.area_code]);
    return { key: row[col.date] + "|" + row[col.area_code], row: row };
  });
  const keysBefore = entries.map(function (entry) {
    return entry.key;
  });
  const entryOf = {};
  let latestBefore = "";
  entries.forEach(function (entry) {
    entryOf[entry.key] = entry;
    const areaCode = entry.row[col.area_code];
    if (areaCode === districtCode && entry.row[col.date] > latestBefore) latestBefore = entry.row[col.date];
  });

  const fetchedAt = new Date().toISOString();
  let latestAfter = latestBefore;
  keys.forEach(function (key) {
    let entry = entryOf[key];
    if (!entry) {
      entry = {
        key: key,
        row: table.header.map(function () {
          return "";
        }),
      };
      entryOf[key] = entry;
      entries.push(entry);
    }
    entry.touched = true;
    entry.row[col.date] = key.slice(0, 10);
    entry.row[col.area_code] = key.slice(11);
    entry.row[col.pm25] = values[key];
    entry.row[col.fetched_at] = fetchedAt;
    if (key.slice(11) === districtCode && key.slice(0, 10) > latestAfter) latestAfter = key.slice(0, 10);
  });

  // The YYYY-MM-DD date first, then the code: the district (4 digits) sorts
  // before its tambons (6 digits).
  entries.sort(function (a, b) {
    return a.key < b.key ? -1 : a.key > b.key ? 1 : 0;
  });
  let first = 0;
  while (first < keysBefore.length && !entries[first].touched && entries[first].key === keysBefore[first]) first++;
  const span = entries.slice(first).map(function (entry) {
    return entry.row;
  });
  if (span.length > 0) {
    const sheet = table.sheet;
    const missingRows = entries.length + 1 - sheet.getMaxRows();
    if (missingRows > 0) sheet.insertRowsAfter(sheet.getMaxRows(), missingRows);
    sheet.getRange(1, 1, 1, table.header.length).setValues([table.header]);
    DC_PM25_TEXT_COLUMNS.forEach(function (name) {
      sheet.getRange(first + 2, col[name] + 1, span.length, 1).setNumberFormat("@");
    });
    sheet.getRange(first + 2, 1, span.length, table.header.length).setValues(span);
  }

  return {
    rowsWritten: keys.length,
    latestBefore: latestBefore,
    latestAfter: latestAfter,
    hasYesterday: entryOf[dcPm25AddDays(today, -1) + "|" + districtCode] !== undefined,
  };
}

/**
 * Logger.log every error; system_logs only the first of its kind each day
 * (SCHEMA §12.2 step 7), since that sheet keeps just 500 rows.
 */
function dcPm25Error(today, kind, details) {
  Logger.log("syncPm25: " + kind + ": " + details);
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty(DC_PM25_ERROR_LOGGED_PREFIX + kind) === today) return;
  props.setProperty(DC_PM25_ERROR_LOGGED_PREFIX + kind, today);
  logToSheet("ERROR", DC_PM25_ERROR_MESSAGES[kind], details);
}

/** date (YYYY-MM-DD) moved by n days. */
function dcPm25AddDays(date, n) {
  const parts = date.split("-").map(Number);
  return new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + n)).toISOString().slice(0, 10);
}

/** month (YYYY-MM) moved by n months. */
function dcPm25AddMonths(month, n) {
  const parts = month.split("-").map(Number);
  return new Date(Date.UTC(parts[0], parts[1] - 1 + n, 1)).toISOString().slice(0, 7);
}

/** The last day (YYYY-MM-DD) of month (YYYY-MM). */
function dcPm25LastDay(month) {
  return dcPm25AddDays(dcPm25AddMonths(month, 1) + "-01", -1);
}

/**
 * setup=pm25 (SCHEMA §3.6): create pm25_daily with its header and the hourly
 * syncPm25 trigger, each only if missing, so it can be re-run. A new sheet
 * also forgets pm25_filled_through, so the history is filled again from
 * January 2567. Nothing is fetched here: the trigger's first rounds fill it.
 *
 * An error is logged to system_logs and rethrown, so handleDiag still
 * answers "error: …" (same as setup=datacenter).
 */
function dcSetupPm25() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheetCreated = false;
    if (!ss.getSheetByName(DC_PM25_SHEET)) {
      ss.insertSheet(DC_PM25_SHEET).getRange(1, 1, 1, DC_PM25_HEADERS.length).setValues([DC_PM25_HEADERS]);
      PropertiesService.getScriptProperties().deleteProperty(DC_PM25_FILLED_THROUGH);
      sheetCreated = true;
    }
    const hasTrigger = ScriptApp.getProjectTriggers().some(function (t) {
      return t.getHandlerFunction() === DC_PM25_TRIGGER_FUNCTION;
    });
    if (!hasTrigger) ScriptApp.newTrigger(DC_PM25_TRIGGER_FUNCTION).timeBased().everyHours(1).create();
    return { sheet_created: sheetCreated, trigger_created: !hasTrigger };
  } catch (e) {
    logToSheet("ERROR", "setup=pm25 failed", String(e));
    throw e;
  }
}

/**
 * ?action=pm25 (SCHEMA §3.11): every row of pm25_daily in sheet order as
 * { date, area_code, pm25 }, and the latest fetched_at. date and area_code
 * are strings even when the admin's typing made the sheet turn them into a
 * date or a number; a blank or non-number pm25 is left out of its row, so the
 * prebuild fails loudly instead of showing 0.
 * { rows: [], fetched_at: null } before the sheet exists or has a row.
 *
 * The caller must hold the script lock (doGet): this function never calls
 * LockService (SCHEMA §3).
 */
function dcGetPm25() {
  const rows = [];
  let fetchedAt = null;
  dcSheetRecords(DC_PM25_SHEET, DC_PM25_HEADERS).forEach(function (record) {
    const row = { date: dcPm25Text(record.date), area_code: dcPm25Text(record.area_code) };
    if (typeof record.pm25 === "number" && isFinite(record.pm25)) row.pm25 = record.pm25;
    rows.push(row);
    const at = dcPm25Iso(record.fetched_at);
    if (at !== "" && (fetchedAt === null || at > fetchedAt)) fetchedAt = at;
  });
  return { rows: rows, fetched_at: fetchedAt };
}

/** A date or code cell as text: a date the sheet made → YYYY-MM-DD. */
function dcPm25Text(v) {
  if (Object.prototype.toString.call(v) === "[object Date]") {
    return Utilities.formatDate(v, DC_PM25_TIME_ZONE, "yyyy-MM-dd");
  }
  return String(v == null ? "" : v).trim();
}

/** A fetched_at cell as ISO text ("" if blank), whether text or a date. */
function dcPm25Iso(v) {
  if (Object.prototype.toString.call(v) === "[object Date]") return v.toISOString();
  return String(v == null ? "" : v).trim();
}
