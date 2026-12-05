import type { DcReportData } from "./types";

// The report pages' data in the browser (SPEC §9.5): each file of
// /data/ is fetched once per page load, so changing a filter never asks the
// network again. A failed load is not kept, so asking again retries it. T is
// the file's shape: an HDC report's DcReportData, PopulationReportData for
// reports/population.json, or Pm25Snapshot for pm25.json (SCHEMA §7).
const loads = new Map<string, Promise<unknown>>();

/** /data/{file} */
export function loadData<T>(file: string): Promise<T> {
  let load = loads.get(file) as Promise<T> | undefined;
  if (!load) {
    load = fetch(`/data/${file}`).then((res) => {
      if (!res.ok) throw new Error(`/data/${file}: HTTP ${res.status}`);
      return res.json() as Promise<T>;
    });
    load.catch(() => loads.delete(file));
    loads.set(file, load);
  }
  return load;
}

/** /data/reports/{id}.json */
export function loadReport<T = DcReportData>(id: string): Promise<T> {
  return loadData<T>(`reports/${encodeURIComponent(id)}.json`);
}
