"use client";

import { useSyncExternalStore } from "react";
import { pm25LiveFeed } from "@/lib/dc/pm25-live";
import type { Pm25Live, Pm25Stale } from "@/lib/dc/types";

// The page's one feed of the ค่าล่าสุด, made on first use in the browser
let feed: ReturnType<typeof pm25LiveFeed> | undefined;
const shared = () => (feed ??= pm25LiveFeed(fetch, document, Date.now));
const subscribe = (listener: () => void) => shared().subscribe(listener);
const get = () => shared().get();
/**
 * ลองอีกครั้ง of the ค่าล่าสุด (SPEC §9.2, F121): the page's one feed reads
 * GISTDA at once for every part, and the 60 minutes count again from it;
 * resolves to the result every part shows once it answers.
 */
export const retryPm25Live = () => shared().retry().then(get);
// The HTML built has no ค่าล่าสุด (SPEC §9.2), so it renders as before the first read
const atBuild = () => undefined;

/**
 * The ค่าล่าสุด of the home page (SPEC §9.2), the one result every part of
 * the page that shows it shares, so one opening of the page reads GISTDA
 * once (F111): undefined until the first read answers, null when the last
 * read failed (ดึงไม่สำเร็จ), a Pm25Stale when it found a ค่าค้าง (F120).
 */
export default function usePm25Live(): Pm25Live | Pm25Stale | null | undefined {
  return useSyncExternalStore(subscribe, get, atBuild);
}
