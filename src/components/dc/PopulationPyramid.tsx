"use client";

import { Fragment, useState } from "react";
import { bandName, formatCount, formatPct } from "@/lib/dc/format";
import type { AgeProfile, PopulationAgeReport, UnsplitGroup } from "@/lib/dc/types";
import ChangeFlash from "./ChangeFlash";
import ClearPick from "./ClearPick";
import { Bar } from "./charts/Bar";
import { PressButton } from "./Press";
import { useArrowGroup } from "./useArrowGroup";

// The columns of a ช่วงอายุ row and of the header above the rows: ชาย bar,
// ชาย figure, ช่วงอายุ, หญิง figure, หญิง bar. The figures keep their width
// at 320px, so they never hide; the bars take what is left.
const ROW_GRID =
  "grid grid-cols-[minmax(0,1fr)_2.75rem_2.75rem_2.75rem_minmax(0,1fr)] items-center gap-1 sm:grid-cols-[minmax(0,1fr)_3.25rem_3.5rem_3.25rem_minmax(0,1fr)] sm:gap-2";

// The name of each kind of ประชากรที่ไม่แยกอายุ, in the order SCHEMA §11.4
// lists them. Named again here, not taken from population.ts, which holds
// the /sync file reader too and so stays out of the page's JavaScript (SPEC
// §9.6).
const UNSPLIT_NAMES: Record<UnsplitGroup, string> = {
  nonthai: "ไม่ใช่สัญชาติไทย",
  central: "ทะเบียนบ้านกลาง",
  moving: "ระหว่างการย้าย",
  lunar: "เกิดปีจันทรคติ",
};

/**
 * The โครงสร้างประชากร section of the home page (SPEC §9.2): the population
 * pyramid (PyramidRows) of scope, the ตำบล picked or the whole อำเภอ,
 * labelled with source. Beside it on a wide screen, under it on a phone: the
 * people aged 60 and over, their ร้อยละ of those split by age, and the
 * ประชากรที่ไม่แยกอายุ the pyramid leaves out, by kind. The scope line
 * flashes when scope changes and the bars slide to the new values (F93).
 * Every figure but a row's รวม and ร้อยละ comes as computed (AgeProfile).
 * ล้างการเลือก calls onClear, null when no ตำบล is picked. DistrictExplorer
 * renders it, holding the ตำบล picked.
 */
export default function PopulationPyramid({
  scope,
  age,
  source,
  onClear,
}: {
  scope: string;
  age: AgeProfile;
  source: string;
  onClear: (() => void) | null;
}) {
  return (
    <section aria-labelledby="pyramid-title" className="min-w-0">
      <h2 id="pyramid-title" className="font-prompt text-lg font-semibold text-dc-brand-deep">
        โครงสร้างประชากร
      </h2>
      {/* text-pretty alone leaves กรมการปกครอง by itself at 390px, being several words to Chrome: the source
          moves to the next line whole while it fits one (inline-block), and wraps inside it when it does not */}
      <p className="text-sm text-pretty text-dc-text-secondary">
        ช่วงอายุ 5 ปี ชายและหญิง · <span className="inline-block">{source}</span>
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3">
        <p className="relative text-sm font-semibold text-dc-brand-deep">
          <ChangeFlash text={scope} />
        </p>
        <ClearPick onClear={onClear} />
      </div>

      <div className="mt-1 grid gap-4 lg:grid-cols-[minmax(0,1.75fr)_minmax(16rem,0.62fr)]">
        <div className="min-w-0 rounded-[10px] border border-dc-border-subtle bg-dc-surface px-2 py-4 sm:px-5">
          <PyramidRows scope={scope} age={age} source={source} />
        </div>

        {/* As tall as its content beside the pyramid, not stretched to its height */}
        <div className="min-w-0 self-start rounded-[10px] border border-dc-border-subtle bg-dc-surface px-4 py-4 sm:px-5">
          <dl>
            <dt className="text-xs font-semibold text-dc-text-secondary">อายุ 60 ปีขึ้นไป</dt>
            <dd className="mt-1 font-prompt text-[28px] leading-tight font-bold text-dc-brand-deep tabular-nums">
              {formatCount(age.aged60)} <small className="text-sm font-semibold">คน</small>
            </dd>
            <dd className="mt-3 font-prompt text-xl font-bold text-dc-brand-deep tabular-nums">
              ร้อยละ {formatPct(age.aged60_pct)}
            </dd>
            <dd aria-hidden="true" className="mt-2 h-2 overflow-hidden rounded-full bg-dc-surface-muted">
              <Bar width={`${age.aged60_pct}%`} className="block h-full rounded-full bg-dc-brand-accent" />
            </dd>
            <dd className="mt-2 text-xs text-dc-text-secondary tabular-nums">
              ของ {formatCount(age.age_total)} คนที่แยกอายุได้
            </dd>
          </dl>
          <p className="mt-4 border-t border-dc-border-subtle pt-3 text-sm text-dc-text-secondary tabular-nums">
            <UnsplitText unsplit={age.unsplit} />
          </p>
        </div>
      </div>
    </section>
  );
}

/**
 * The ประชากรที่ไม่แยกอายุ that the pyramid leaves out, as the home page and
 * รายงานประชากร say them: "ไม่รวมประชากรที่ไม่แยกอายุ 165 คน (ไม่ใช่สัญชาติไทย 81
 * · …)", each kind by name without a kind of 0
 */
export function UnsplitText({ unsplit }: { unsplit: Record<UnsplitGroup, number> }) {
  const kinds = (Object.keys(UNSPLIT_NAMES) as UnsplitGroup[]).filter((group) => unsplit[group] > 0);
  const total = Object.values(unsplit).reduce((sum, count) => sum + count, 0);
  return (
    <>
      ไม่รวมประชากรที่ไม่แยกอายุ {formatCount(total)} คน
      {kinds.length > 0 &&
        ` (${kinds.map((group) => `${UNSPLIT_NAMES[group]} ${formatCount(unsplit[group])}`).join(" · ")})`}
    </>
  );
}

// The outline of a ช่วงอายุ's bar in the first year (SPEC §9.4.1): in the text
// color, over the bar, so it shows by its line, not its color alone.
const OUTLINE = "absolute inset-y-0 rounded-sm border-2 border-dc-brand-deep";

/**
 * The pyramid itself, of the home page's โครงสร้างประชากร and of รายงานประชากร's
 * โครงสร้างอายุ: a button per ช่วงอายุ of age, the oldest at the top, ชาย to
 * the left and หญิง to the right on one scale, each figure by its bar. The
 * rows are a group of one Tab stop (SPEC §9.1, useArrowGroup). Under the row
 * pressed or focused, its รวม and ร้อยละ of those split by age (F117); a
 * screen reader hears the same in one live line under the rows, which shows
 * the hint until a row is pressed. With first, each bar has the outline of
 * that year's ช่วงอายุ on the same scale, which a line of text explains.
 */
export function PyramidRows({
  scope,
  age,
  source,
  first = null,
}: {
  scope: string;
  age: AgeProfile;
  source: string;
  first?: PopulationAgeReport["first"];
}) {
  // The ช่วงอายุ shown, by label, so it stays when another ตำบล is picked.
  const [shown, setShown] = useState<string | null>(null);
  const band = age.bands.find((b) => b.label === shown);
  const bandTotal = band ? band.male + band.female : 0;
  const bandPct = formatPct((bandTotal / age.age_total) * 100);
  const oldestFirst = [...age.bands].reverse();
  const rows = useArrowGroup(
    oldestFirst.map((b) => b.label),
    shown,
  );
  const firstOf = (label: string) => first?.bands.find((b) => b.label === label);
  const top = Math.max(...[...age.bands, ...(first?.bands ?? [])].flatMap((b) => [b.male, b.female]));
  // A bar's width as a percentage of its half: the largest count fills it.
  const barWidth = (count: number) => `${(count / top) * 100}%`;

  return (
    <div className="mx-auto max-w-3xl">
      <p
        aria-hidden="true"
        className={`${ROW_GRID} border-b border-dc-border-subtle px-1 pb-2 text-xs font-bold text-dc-brand-deep sm:px-2`}
      >
        <span className="inline-flex items-center justify-end gap-1.5">
          <i className="inline-block size-2.5 rounded-sm bg-dc-pyramid-male" />
          ชาย
        </span>
        <span className="text-right font-normal text-dc-text-secondary">คน</span>
        <span className="text-center">อายุ</span>
        <span className="font-normal text-dc-text-secondary">คน</span>
        <span className="inline-flex items-center gap-1.5">
          หญิง
          <i className="inline-block size-2.5 rounded-sm bg-dc-pyramid-female" />
        </span>
      </p>
      <div
        role="group"
        aria-label={`พีระมิดประชากร ${scope} · ${source}${first ? ` · เส้นขอบคือปี ${first.year}` : ""}`}
        className="mt-1 grid gap-px"
        {...rows.group}
      >
        {oldestFirst.map((b) => {
          const was = firstOf(b.label);
          const pressed = b.label === shown;
          return (
            <Fragment key={b.label}>
              <PressButton
                wide
                type="button"
                aria-pressed={pressed}
                aria-label={
                  `ช่วงอายุ ${bandName(b.label)} ชาย ${formatCount(b.male)} คน หญิง ${formatCount(b.female)} คน · ${scope}` +
                  (first && was
                    ? ` · ปี ${first.year} ชาย ${formatCount(was.male)} คน หญิง ${formatCount(was.female)} คน`
                    : "")
                }
                onClick={() => setShown(b.label)}
                onFocus={() => setShown(b.label)}
                {...rows.item(b.label)}
                className={`${ROW_GRID} min-h-7 rounded-md px-1 text-xs tabular-nums transition-colors sm:px-2 pointer-coarse:min-h-11 ${
                  pressed ? "rounded-b-none bg-dc-highlight-soft" : "hover:bg-dc-canvas"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="relative flex h-3.5 justify-end overflow-hidden rounded-sm bg-dc-surface-muted"
                >
                  <Bar width={barWidth(b.male)} className="block h-full bg-dc-pyramid-male" />
                  {was && <Bar width={barWidth(was.male)} className={`${OUTLINE} right-0`} />}
                </span>
                <span className="text-right font-semibold text-dc-brand-deep">{formatCount(b.male)}</span>
                <span className="text-center text-dc-text-secondary">{b.label}</span>
                <span className="text-left font-semibold text-dc-brand-deep">{formatCount(b.female)}</span>
                <span aria-hidden="true" className="relative flex h-3.5 overflow-hidden rounded-sm bg-dc-surface-muted">
                  <Bar width={barWidth(b.female)} className="block h-full bg-dc-pyramid-female" />
                  {was && <Bar width={barWidth(was.female)} className={`${OUTLINE} left-0`} />}
                </span>
              </PressButton>
              {/* Joined to the row above it (-mt-px over the group's gap); the live line below says it aloud */}
              {pressed && (
                <p
                  aria-hidden="true"
                  className="-mt-px rounded-b-md bg-dc-highlight-soft px-3 pt-0.5 pb-2 text-center text-sm text-dc-brand-deep tabular-nums"
                >
                  รวม {formatCount(bandTotal)} คน · ร้อยละ {bandPct} ของผู้ที่แยกอายุได้
                </p>
              )}
            </Fragment>
          );
        })}
      </div>
      {first && (
        <p className="mt-2 flex items-center gap-1.5 text-sm text-dc-text-secondary">
          <i aria-hidden="true" className="inline-block h-2.5 w-4 shrink-0 rounded-sm border-2 border-dc-brand-deep" />
          เส้นขอบคือปี {first.year} ปีข้อมูลแรกที่มีข้อมูลอายุ ให้เห็นว่าโครงสร้างเปลี่ยนไปอย่างไร
        </p>
      )}
      <p
        aria-live="polite"
        className={
          band ? "sr-only" : "mt-3 rounded-md bg-dc-surface-muted px-3 py-2 text-sm text-dc-brand-deep tabular-nums"
        }
      >
        {band
          ? `${scope} · ช่วงอายุ ${bandName(band.label)} รวม ${formatCount(bandTotal)} คน ร้อยละ ${bandPct} ของผู้ที่แยกอายุได้`
          : "เลือกช่วงอายุเพื่อดูยอดรวมและร้อยละ"}
      </p>
    </div>
  );
}
