import type { ReactNode } from "react";
import { PM25_LEVELS } from "@/lib/dc/pm25-level";

// The ระดับคุณภาพอากาศ's colours (SPEC §9.1), shared by the ปฏิทินฝุ่น of
// รายงาน PM2.5 and the home page's trend. No "use client": the home page
// renders the key at build time, the calendar in the browser.

/** The ground of a cell or bar by its level, 1 to 5, as whole class names so Tailwind finds them (SPEC §9.1) */
export const LEVEL_GROUND = ["bg-dc-air-1", "bg-dc-air-2", "bg-dc-air-3", "bg-dc-air-4", "bg-dc-air-5"];

/** The swatch of an item of the key */
export const SWATCH = "size-3 shrink-0 rounded-[3px]";

/** คำอธิบายสี: each level's colour with its name and range, never colour alone (SPEC §9.1), then children, items of the same list */
export default function Pm25LevelKey({ children }: { children?: ReactNode }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-dc-text-secondary">
      {PM25_LEVELS.map((l, i) => (
        <li key={l.level} className="flex items-center gap-1.5">
          <span aria-hidden="true" className={`${SWATCH} ${LEVEL_GROUND[i]}`} />
          {l.name} ({l.range})
        </li>
      ))}
      {children}
    </ul>
  );
}
