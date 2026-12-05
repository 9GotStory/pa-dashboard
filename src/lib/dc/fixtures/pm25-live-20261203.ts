// The answers of GISTDA's three live endpoints (SCHEMA §12.1) for อำเภอสอง on
// 3 Dec 2569 at dt 13:00, the case of FEATURES F106's acceptance check, as V0.2
// (docs/reference/pm25-v0-2/) embedded GISTDA's answers of that hour: each
// value rounded to 1 decimal and each time cut to YYYY-MM-DDTHH:MM there,
// written back here in GISTDA's form; amphoe has the row of 5406 alone, with
// the fields of pm25-live-20261205.ts's. graphHistory24hrs has 21 of 24 hours,
// 04:00, 08:00 and 12:00 of 3 Dec missing.

export const PM25_LIVE_20261203 = {
  amphoe: {"status":200,"errMsg":"","data":[{"ap_tn":"สอง","ap_en":"Song","ap_idn":5406,"pm25":19.7,"dt":"2026-12-03T13:00:00.000Z","pm25Avg24hr":24.5}]},
  history: {"status":200,"errMsg":"","graphHistory24hrs":[[19.3,"2026-12-02T14:00:00.000Z"],[18.2,"2026-12-02T15:00:00.000Z"],[19.1,"2026-12-02T16:00:00.000Z"],[16.7,"2026-12-02T17:00:00.000Z"],[19.1,"2026-12-02T18:00:00.000Z"],[16.6,"2026-12-02T19:00:00.000Z"],[30.4,"2026-12-02T20:00:00.000Z"],[38.6,"2026-12-02T21:00:00.000Z"],[34.5,"2026-12-02T22:00:00.000Z"],[36.5,"2026-12-02T23:00:00.000Z"],[24.5,"2026-12-03T00:00:00.000Z"],[27.7,"2026-12-03T01:00:00.000Z"],[24.5,"2026-12-03T02:00:00.000Z"],[24.2,"2026-12-03T03:00:00.000Z"],[19.8,"2026-12-03T05:00:00.000Z"],[22.0,"2026-12-03T06:00:00.000Z"],[25.3,"2026-12-03T07:00:00.000Z"],[26.6,"2026-12-03T09:00:00.000Z"],[26.7,"2026-12-03T10:00:00.000Z"],[24.1,"2026-12-03T11:00:00.000Z"],[19.7,"2026-12-03T13:00:00.000Z"]]},
  forecast: {"status":200,"errMsg":"","graphPredictByHrs":[[21.2,"2026-12-03T14:00:00.000Z"],[21.8,"2026-12-03T15:00:00.000Z"],[22.0,"2026-12-03T16:00:00.000Z"]]},
};
