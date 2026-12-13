import assert from "node:assert/strict";
import test from "node:test";
import { PM25_LIVE_20261203 } from "./fixtures/pm25-live-20261203";
import { PM25_LIVE_20261205 } from "./fixtures/pm25-live-20261205";
import { isPm25Stale, pm25At, pm25Hour, pm25HourLabel, pm25LiveFeed, pm25When, readPm25Live } from "./pm25-live";

// FEATURES F106: the reader of the home page's ค่าล่าสุด (SPEC §9.2, SCHEMA
// §12.1), with a fetch stub that answers GISTDA's three endpoints from the
// answers GISTDA sent (fixtures/pm25-live-*.ts). Expected values are
// read off those answers by hand and rounded as SCHEMA §12.3 says. Since F111
// (Track R), the one result the parts of the page share (pm25LiveFeed): one
// set of requests for all, and ดึงไม่สำเร็จ, null, in place of an old value.
// Since F120 (Track S), the reader takes the viewer's clock, and a value more
// than 3 hours older than it is a ค่าค้าง (SCHEMA §12.1): each test passes a
// clock set to the time its fixture was read, or to the edge it tests.

// The browser of a viewer in Thailand, where new Date("2026-12-03T13:00:00.000Z") reads 20:00
process.env.TZ = "Asia/Bangkok";

const REST = "https://pm25.gistda.or.th/rest/";
const AMPHOE = `${REST}getPm25byAmphoe?pv_idn=54`;
const HISTORY = `${REST}getPM25byAmphoe24hrs?ap_idn=5406`;
const FORECAST = `${REST}pred/getPM25byAmphoe?ap_idn=5406`;

/** A clock, as Date.now, set to a Thai time "YYYY-MM-DDTHH:MM" */
const clockAt = (thai: string) => () => Date.parse(`${thai}:00+07:00`);
// When GISTDA sent the fixtures' answers: 5 Dec 2569 14:51 (dt 14:00) and 3 Dec 2569 13:00's hour
const READ_1205 = clockAt("2026-12-05T14:51");
const READ_1203 = clockAt("2026-12-03T13:40");

type Answers = { amphoe: unknown; history: unknown; forecast: unknown };
const ENDPOINTS = { amphoe: AMPHOE, history: HISTORY, forecast: FORECAST };

/** How an endpoint answers instead of with its body: an HTTP status and text, a failure to connect, or never (until the request is aborted) */
type Instead = { status: number; text?: string } | "network error" | "no answer";

/**
 * A fetch that answers each endpoint with its body from answers, HTTP 200,
 * unless instead has another answer for it, and records the URLs asked and
 * the signal of each request
 */
function stub(answers: Answers, instead: Partial<Record<keyof Answers, Instead>> = {}) {
  const urls: string[] = [];
  const signals: AbortSignal[] = [];
  const fetch = async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    urls.push(url);
    if (init?.signal) signals.push(init.signal);
    const name = (Object.keys(ENDPOINTS) as (keyof Answers)[]).find((n) => ENDPOINTS[n] === url);
    if (name === undefined) return new Response("not found", { status: 404 });
    const answer = instead[name];
    if (answer === "network error") throw new TypeError("Failed to fetch");
    if (answer === "no answer")
      // As the browser's fetch does: waits until its signal aborts, then rejects
      return new Promise<Response>((_, reject) => {
        init?.signal?.addEventListener("abort", () => reject(init.signal!.reason));
      });
    if (answer) return new Response(answer.text ?? "error", { status: answer.status });
    return Response.json(answers[name]);
  };
  return { fetch: fetch as typeof globalThis.fetch, urls, signals };
}

test("GISTDA's answers of 5 Dec 2569 14:00 give the values the home page shows, an hour it lacks a gap", async () => {
  const { fetch, urls } = stub(PM25_LIVE_20261205);
  const live = await readPm25Live(fetch, READ_1205);
  assert.deepEqual([...urls].sort(), [AMPHOE, HISTORY, FORECAST].sort());
  assert.deepEqual(live, {
    at: "2026-12-05T14:00",
    avg24: 28.0, // pm25Avg24hr 28.006623694609544
    level: 3, // ปานกลาง: 25.1–37.5
    over: false,
    last_hour: 26.2, // pm25 26.189751417292
    hours: [
      { at: "2026-12-04T15:00", value: 20.3 },
      { at: "2026-12-04T16:00", value: 23.8 },
      { at: "2026-12-04T17:00", value: 18.4 },
      { at: "2026-12-04T18:00", value: 17.7 },
      { at: "2026-12-04T19:00", value: 23.2 },
      { at: "2026-12-04T20:00", value: 35.2 },
      { at: "2026-12-04T21:00", value: 39.3 },
      { at: "2026-12-04T22:00", value: 44.5 },
      { at: "2026-12-04T23:00", value: 32.3 },
      { at: "2026-12-05T00:00", value: 39.6 },
      { at: "2026-12-05T01:00", value: 34.2 },
      { at: "2026-12-05T02:00", value: 28.3 },
      { at: "2026-12-05T03:00", value: 27.5 },
      { at: "2026-12-05T04:00", value: null },
      { at: "2026-12-05T05:00", value: 24.3 },
      { at: "2026-12-05T06:00", value: 20.1 },
      { at: "2026-12-05T07:00", value: null },
      { at: "2026-12-05T08:00", value: 23.6 },
      { at: "2026-12-05T09:00", value: 26.6 },
      { at: "2026-12-05T10:00", value: 27.2 },
      { at: "2026-12-05T11:00", value: null },
      { at: "2026-12-05T12:00", value: 27.7 },
      { at: "2026-12-05T13:00", value: null },
      { at: "2026-12-05T14:00", value: 26.2 },
    ],
    forecast: [
      { at: "2026-12-05T15:00", value: 28.9 },
      { at: "2026-12-05T16:00", value: 27.9 },
      { at: "2026-12-05T17:00", value: 27.4 },
    ],
  });
});

test("3 Dec 2569 13:00: …T13:00:00.000Z shows as 13:00 น., the 3 hours GISTDA lacks are gaps in their places", async () => {
  const live = await readPm25Live(stub(PM25_LIVE_20261203).fetch, READ_1203);
  assert.ok(live && !isPm25Stale(live));
  assert.equal(live.at, "2026-12-03T13:00");
  assert.equal(pm25Hour(live.at), "13:00 น.");
  // The time the Hero and the ค่าล่าสุด give their values, a Thai date (SPEC §9.2)
  assert.equal(pm25At(live.at), "ณ 13:00 น. · 3 ธ.ค. 2569");
  assert.deepEqual(
    { avg24: live.avg24, level: live.level, over: live.over, last_hour: live.last_hour },
    { avg24: 24.5, level: 2, over: false, last_hour: 19.7 },
  );
  // 14:00 of 2 Dec to 13:00 of 3 Dec; 04:00, 08:00 and 12:00 of 3 Dec empty
  assert.deepEqual(
    live.hours.map((h) => `${h.at.slice(8, 10)} ${h.at.slice(11)} ${h.value}`),
    [
      "02 14:00 19.3",
      "02 15:00 18.2",
      "02 16:00 19.1",
      "02 17:00 16.7",
      "02 18:00 19.1",
      "02 19:00 16.6",
      "02 20:00 30.4",
      "02 21:00 38.6",
      "02 22:00 34.5",
      "02 23:00 36.5",
      "03 00:00 24.5",
      "03 01:00 27.7",
      "03 02:00 24.5",
      "03 03:00 24.2",
      "03 04:00 null",
      "03 05:00 19.8",
      "03 06:00 22",
      "03 07:00 25.3",
      "03 08:00 null",
      "03 09:00 26.6",
      "03 10:00 26.7",
      "03 11:00 24.1",
      "03 12:00 null",
      "03 13:00 19.7",
    ],
  );
  assert.deepEqual(live.forecast, [
    { at: "2026-12-03T14:00", value: 21.2 },
    { at: "2026-12-03T15:00", value: 21.8 },
    { at: "2026-12-03T16:00", value: 22.0 },
  ]);
  // What a screen reader and the tooltip say of an hour, a gap and an hour of forecast
  assert.equal(pm25HourLabel(live.hours[23]), "3 ธ.ค. 13:00 น. · 19.7 µg/m³");
  assert.equal(pm25HourLabel(live.hours[22]), "3 ธ.ค. 12:00 น. · ไม่มีข้อมูล");
  assert.equal(pm25HourLabel(live.forecast[2]), "3 ธ.ค. 16:00 น. · 22.0 µg/m³");
});

for (const name of Object.keys(ENDPOINTS) as (keyof Answers)[]) {
  test(`${name} answering HTTP 500 or 404, or not reached, is ดึงไม่สำเร็จ`, async () => {
    for (const instead of [{ status: 500 }, { status: 404 }, "network error"] as const) {
      assert.equal(
        await readPm25Live(stub(PM25_LIVE_20261205, { [name]: instead }).fetch, READ_1205),
        null,
        String(instead),
      );
    }
  });

  test(`${name} not answering for 10 seconds is ดึงไม่สำเร็จ: its request is aborted then`, async (t) => {
    t.mock.timers.enable({ apis: ["setTimeout"] });
    const { fetch, signals } = stub(PM25_LIVE_20261205, { [name]: "no answer" });
    const pending = readPm25Live(fetch, READ_1205);
    assert.equal(signals.length, 3);
    t.mock.timers.tick(9_999);
    assert.ok(signals.every((s) => !s.aborted));
    t.mock.timers.tick(1);
    assert.ok(signals.every((s) => s.aborted));
    assert.equal(await pending, null);
  });
}

/** 5 Dec's answers with one change, made on a copy */
function changed(change: (answers: typeof PM25_LIVE_20261205) => void) {
  const answers = structuredClone(PM25_LIVE_20261205);
  change(answers);
  return answers;
}

/** The row of อำเภอสอง (ap_idn 5406) in an answer of getPm25byAmphoe */
const songRow = (a: typeof PM25_LIVE_20261205) => a.amphoe.data.find((r) => r.ap_idn === 5406)!;

test("without the row of 5406 in getPm25byAmphoe, the read is ดึงไม่สำเร็จ", async () => {
  const answers = changed((a) => {
    a.amphoe.data = a.amphoe.data.filter((r) => r.ap_idn !== 5406);
  });
  assert.equal(await readPm25Live(stub(answers).fetch, READ_1205), null);
});

test("an answer not as SCHEMA §12.1 says is ดึงไม่สำเร็จ", async () => {
  for (const name of Object.keys(ENDPOINTS) as (keyof Answers)[]) {
    const notJson = stub(PM25_LIVE_20261205, { [name]: { status: 200, text: "<html>blocked</html>" } });
    assert.equal(await readPm25Live(notJson.fetch, READ_1205), null, `${name} not JSON`);
  }
  const cases: [string, Answers][] = [
    ["amphoe status 500", changed((a) => (a.amphoe.status = 500))],
    ["history status 500", changed((a) => (a.history.status = 500))],
    ["forecast status 500", changed((a) => (a.forecast.status = 500))],
    ["amphoe a JSON string", { ...PM25_LIVE_20261205, amphoe: "<html>" }],
    ["amphoe without data", changed((a) => Reflect.deleteProperty(a.amphoe, "data"))],
    ["ap_idn a string", changed((a) => Object.assign(songRow(a), { ap_idn: "5406" }))],
    ["pm25Avg24hr a string", changed((a) => Object.assign(songRow(a), { pm25Avg24hr: "28.0" }))],
    ["pm25Avg24hr missing", changed((a) => Reflect.deleteProperty(songRow(a), "pm25Avg24hr"))],
    ["pm25 null", changed((a) => Object.assign(songRow(a), { pm25: null }))],
    ["pm25 below 0", changed((a) => Object.assign(songRow(a), { pm25: -1 }))],
    ["dt without its time", changed((a) => Object.assign(songRow(a), { dt: "2026-12-05" }))],
    ["dt not on the hour", changed((a) => Object.assign(songRow(a), { dt: "2026-12-05T14:30:00.000Z" }))],
    ["dt a day that does not exist", changed((a) => Object.assign(songRow(a), { dt: "2026-02-30T14:00:00.000Z" }))],
    ["graphHistory24hrs missing", changed((a) => Reflect.deleteProperty(a.history, "graphHistory24hrs"))],
    ["an hour's value a string", changed((a) => (a.history.graphHistory24hrs[3][0] = "17.7"))],
    ["an hour's time another form", changed((a) => (a.history.graphHistory24hrs[3][1] = "2026-12-04 18:00"))],
    ["an hour not a pair", changed((a) => (a.history.graphHistory24hrs[3] = [17.7] as unknown as [number, string]))],
    ["graphPredictByHrs an object", changed((a) => Object.assign(a.forecast, { graphPredictByHrs: {} }))],
    ["a forecast below 0", changed((a) => (a.forecast.graphPredictByHrs[0][0] = -0.5))],
  ];
  for (const [what, answers] of cases) assert.equal(await readPm25Live(stub(answers).fetch, READ_1205), null, what);
});

test("a value exactly 3 hours old is not a ค่าค้าง; a millisecond more is, given by its time alone", async () => {
  const { fetch } = stub(PM25_LIVE_20261205);
  // dt 14:00 of 5 Dec 2569, Thai time though it ends in Z (SCHEMA §12.1)
  const atThree = await readPm25Live(fetch, clockAt("2026-12-05T17:00"));
  assert.ok(atThree && !isPm25Stale(atThree));
  assert.equal(atThree.avg24, 28.0);
  const past = await readPm25Live(fetch, () => Date.parse("2026-12-05T17:00:00.001+07:00"));
  assert.deepEqual(past, { stale: true, at: "2026-12-05T14:00" });
  // As the line of a ค่าค้าง gives its time (SPEC §9.2)
  assert.equal(pm25When(past.at), "14:00 น. · 5 ธ.ค. 2569");
});

test("a value whose time is after the viewer's clock, a clock that runs slow, is not a ค่าค้าง", async () => {
  const live = await readPm25Live(stub(PM25_LIVE_20261205).fetch, clockAt("2026-12-05T09:00"));
  assert.ok(live && !isPm25Stale(live));
  assert.equal(live.at, "2026-12-05T14:00");
});

test("the ค่าค้าง is the same whatever time zone the viewer's machine is set to: GISTDA's Z is Thai time", async () => {
  // 17:30 Thai time is 3.5 hours after dt; read as UTC, dt would be 21:00 Thai time, after the clock
  const clock = clockAt("2026-12-05T17:30");
  const zone = process.env.TZ;
  try {
    for (const tz of ["Asia/Bangkok", "UTC", "America/Los_Angeles"]) {
      process.env.TZ = tz;
      assert.deepEqual(
        await readPm25Live(stub(PM25_LIVE_20261205).fetch, clock),
        { stale: true, at: "2026-12-05T14:00" },
        tz,
      );
    }
  } finally {
    process.env.TZ = zone;
  }
});

/** A page for pm25LiveFeed, its tab shown unless set otherwise */
function tab() {
  return Object.assign(new EventTarget(), { visibilityState: "visible" as DocumentVisibilityState });
}

/** The ค่าเฉลี่ย 24 ชั่วโมง of the feed's result, undefined unless it is a Pm25Live */
const avg24 = (feed: ReturnType<typeof pm25LiveFeed>) => {
  const live = feed.get();
  return live && !isPm25Stale(live) ? live.avg24 : undefined;
};

/** The next change pm25LiveFeed tells a listener of */
const nextChange = (feed: ReturnType<typeof pm25LiveFeed>) =>
  new Promise<void>((resolve) => {
    const stop = feed.subscribe(() => {
      stop();
      resolve();
    });
  });

test("two parts of the page that show the ค่าล่าสุด get one result, from one set of GISTDA's three requests", async () => {
  const { fetch, urls } = stub(PM25_LIVE_20261205);
  const feed = pm25LiveFeed(fetch, tab(), READ_1205);
  const told = { hero: 0, section: 0 };
  const hero = feed.subscribe(() => told.hero++);
  const section = feed.subscribe(() => told.section++);
  try {
    assert.equal(feed.get(), undefined, "nothing before the first read answers");
    await nextChange(feed);
    assert.deepEqual([...urls].sort(), [AMPHOE, HISTORY, FORECAST].sort());
    assert.equal(avg24(feed), 28.0);
    assert.deepEqual(told, { hero: 1, section: 1 });
  } finally {
    hero();
    section();
  }
});

test("a read 60 minutes later that GISTDA does not answer leaves ดึงไม่สำเร็จ, not the old value; the next that it answers brings the value back", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"], now: READ_1205() });
  let down = false;
  const answering = stub(PM25_LIVE_20261205).fetch;
  const failing = stub(PM25_LIVE_20261205, { amphoe: "network error" }).fetch;
  const fetch: typeof globalThis.fetch = (input, init) => (down ? failing : answering)(input, init);
  const feed = pm25LiveFeed(fetch, tab(), () => Date.now());
  const section = feed.subscribe(() => {});
  try {
    await nextChange(feed);
    assert.equal(avg24(feed), 28.0);
    down = true;
    const failed = nextChange(feed);
    t.mock.timers.tick(60 * 60 * 1000);
    await failed;
    assert.equal(feed.get(), null);
    down = false;
    const answered = nextChange(feed);
    t.mock.timers.tick(60 * 60 * 1000);
    await answered;
    assert.equal(avg24(feed), 28.0);
  } finally {
    section();
  }
});

test("the page opened again, all its parts gone and back within 60 minutes, reads at once; the earlier read answering last does not replace the new value", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"], now: READ_1205() });
  // The first read's requests never answer, so its 10-second deadline makes it ดึงไม่สำเร็จ; every later read answers
  const silent = stub(PM25_LIVE_20261205, { amphoe: "no answer" }).fetch;
  const answering = stub(PM25_LIVE_20261205);
  let sent = 0;
  const fetch: typeof globalThis.fetch = (input, init) => (sent++ < 3 ? silent : answering.fetch)(input, init);
  const feed = pm25LiveFeed(fetch, tab(), () => Date.now());
  feed.subscribe(() => {})();
  const section = feed.subscribe(() => {});
  try {
    assert.equal(answering.urls.length, 3, "a second set of requests on opening again");
    await nextChange(feed);
    assert.equal(avg24(feed), 28.0);
    t.mock.timers.tick(10_000);
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(avg24(feed), 28.0, "the first read's failure came after the second read's value");
  } finally {
    section();
  }
});

test("a read whose value has gone over 3 hours old replaces the value with the ค่าค้าง; a later read of a new value brings values back", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"], now: READ_1205() });
  let answers = PM25_LIVE_20261205;
  const fetch: typeof globalThis.fetch = (input, init) => stub(answers).fetch(input, init);
  const feed = pm25LiveFeed(fetch, tab(), () => Date.now());
  const section = feed.subscribe(() => {});
  try {
    await nextChange(feed);
    assert.equal(avg24(feed), 28.0);
    // Reads at 15:51 and 16:51 still give 14:00's value; the one at 17:51 finds it 3 hours 51 minutes old
    for (let i = 0; i < 2; i++) {
      const read = nextChange(feed);
      t.mock.timers.tick(60 * 60 * 1000);
      await read;
      assert.equal(avg24(feed), 28.0, `read ${i + 2}`);
    }
    const stale = nextChange(feed);
    t.mock.timers.tick(60 * 60 * 1000);
    await stale;
    assert.deepEqual(feed.get(), { stale: true, at: "2026-12-05T14:00" });
    // GISTDA has 18:00's value by 18:51
    answers = changed((a) => Object.assign(songRow(a), { dt: "2026-12-05T18:00:00.000Z" }));
    const fresh = nextChange(feed);
    t.mock.timers.tick(60 * 60 * 1000);
    await fresh;
    assert.equal(avg24(feed), 28.0);
    assert.equal(feed.get()?.at, "2026-12-05T18:00");
  } finally {
    section();
  }
});

test("ลองอีกครั้ง after ดึงไม่สำเร็จ reads at once, one set of GISTDA's three requests for every part, and its value replaces the line", async () => {
  let down = true;
  const failing = stub(PM25_LIVE_20261205, { amphoe: "network error" });
  const answering = stub(PM25_LIVE_20261205);
  const fetch: typeof globalThis.fetch = (input, init) => (down ? failing : answering).fetch(input, init);
  const feed = pm25LiveFeed(fetch, tab(), READ_1205);
  const told = { hero: 0, section: 0 };
  const hero = feed.subscribe(() => told.hero++);
  const section = feed.subscribe(() => told.section++);
  try {
    await nextChange(feed);
    assert.equal(feed.get(), null);
    down = false;
    await feed.retry();
    assert.deepEqual([...answering.urls].sort(), [AMPHOE, HISTORY, FORECAST].sort());
    assert.equal(avg24(feed), 28.0);
    assert.deepEqual(told, { hero: 2, section: 2 });
  } finally {
    hero();
    section();
  }
});

test("the 60 minutes count again from ลองอีกครั้ง: no read 60 minutes after the opening, the next 60 minutes after the press", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"], now: READ_1205() });
  const { fetch, urls } = stub(PM25_LIVE_20261205, { amphoe: "network error" });
  const feed = pm25LiveFeed(fetch, tab(), () => Date.now());
  const section = feed.subscribe(() => {});
  try {
    await nextChange(feed);
    t.mock.timers.tick(20 * 60 * 1000);
    await feed.retry();
    assert.equal(urls.length, 6, "the press sends one set of three requests");
    t.mock.timers.tick(40 * 60 * 1000);
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(urls.length, 6, "no read 60 minutes after the opening");
    const read = nextChange(feed);
    t.mock.timers.tick(20 * 60 * 1000);
    await read;
    assert.equal(urls.length, 9, "a read 60 minutes after the press");
  } finally {
    section();
  }
});

test("ลองอีกครั้ง that GISTDA does not answer ends after 10 seconds with ดึงไม่สำเร็จ again, so the line and its button come back", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"], now: READ_1205() });
  const { fetch } = stub(PM25_LIVE_20261205, { amphoe: "no answer" });
  const feed = pm25LiveFeed(fetch, tab(), () => Date.now());
  const section = feed.subscribe(() => {});
  try {
    const first = nextChange(feed);
    t.mock.timers.tick(10_000);
    await first;
    let ended = false;
    const retried = feed.retry().then(() => (ended = true));
    t.mock.timers.tick(9_999);
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(ended, false, "still waiting before its 10 seconds");
    t.mock.timers.tick(1);
    await retried;
    assert.equal(feed.get(), null);
  } finally {
    section();
  }
});
