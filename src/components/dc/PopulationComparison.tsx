"use client";

import { ChartBar, Table } from "lucide-react";
import * as m from "motion/react-m";
import { useState } from "react";
import { formatCount } from "@/lib/dc/format";
import { areasByPopulation } from "@/lib/dc/population-totals";
import type { AreaPopulation, HomePopulation } from "@/lib/dc/types";
import { useArrowGroup } from "./useArrowGroup";
import { Bar } from "./charts/Bar";
import { PressButton, usePress } from "./Press";
import ScrollBox from "./ScrollBox";
import Segmented from "./Segmented";

type View = "chart" | "table";
type Sort = "code" | "population";

const VIEWS: [View, string, typeof ChartBar][] = [
  ["chart", "กราฟ", ChartBar],
  ["table", "ตาราง", Table],
];
const SORTS: [Sort, string][] = [
  ["code", "ตามลำดับตำบล"],
  ["population", "ตามจำนวนประชากร"],
];
// The ตำบล picked, the same in the chart and the table.
const PICKED = "bg-dc-highlight-soft font-bold";
// A ตำบล that cannot be picked: dimmed, with no hover (F95).
const DISABLED = "cursor-not-allowed opacity-50";

/**
 * The เปรียบเทียบประชากรรายตำบล section of the home page (SPEC §9.2): รวม
 * ชาย หญิง and บ้าน of each ตำบล, รวม first so a phone shows it without
 * scrolling the table (F126), every สำนักทะเบียน added up, labelled with
 * source as the summary is. A bar chart of รวม with the figure by each bar,
 * or a table with the อำเภอ's total, one at a time: both are on the page and
 * the one not shown is hidden. The ตำบล go by population with ties by
 * code, as the page opens (F116), or by code. A sort keeps the chart's rows
 * in place and slides each bar from its old length to the new one's (F93):
 * a row is keyed by its place, not by its ตำบล, as rows that move are
 * layout animation (SPEC §9.1). A bar or a row picks its ตำบล through
 * onPick, for the ตำบล that are pickable: one that catalog.json's areas
 * lacks has no map area to pick. The bars, and the table's rows, are each a
 * group of one Tab stop (SPEC §9.1). On a wide screen a bar's figure
 * follows its end. selected marks the ตำบล picked anywhere.
 * DistrictExplorer renders it, holding the ตำบล picked.
 */
export default function PopulationComparison({
  population,
  source,
  selected,
  pickable,
  onPick,
}: {
  population: HomePopulation;
  source: string;
  selected: string | null;
  pickable: (id: string) => boolean;
  onPick: (id: string) => void;
}) {
  const [view, setView] = useState<View>("chart");
  const [sort, setSort] = useState<Sort>("population");
  const pressRow = usePress(true);
  const { district } = population;
  // population.areas is by code already.
  const areas: AreaPopulation[] = sort === "code" ? population.areas : areasByPopulation(population.areas);
  const top = Math.max(...areas.map((a) => a.totals.total));
  const pickableKeys = areas.filter((a) => pickable(a.key)).map((a) => a.key);
  const bars = useArrowGroup(pickableKeys, selected);
  const rows = useArrowGroup(pickableKeys, selected);

  return (
    <section id="comparison" aria-labelledby="comparison-title" className="min-w-0">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 id="comparison-title" className="font-prompt text-2xl font-bold text-dc-brand-deep sm:text-[32px]">
            เปรียบเทียบประชากรรายตำบล
          </h2>
          <p className="text-sm text-pretty text-dc-text-secondary">รวมส่วนที่อยู่ในเขตเทศบาลแล้ว · {source}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Segmented label="รูปแบบการแสดง" options={VIEWS} value={view} onChange={setView} />
          <Segmented label="เรียงตำบล" options={SORTS} value={sort} onChange={setSort} />
        </div>
      </div>

      <div className="mt-3 overflow-hidden rounded-[10px] border border-dc-border-subtle bg-dc-surface">
        <div hidden={view !== "chart"} className="px-2 py-3 sm:px-4">
          <p className="px-2 pb-2 text-sm text-pretty text-dc-text-secondary">
            ประชากรรวมของแต่ละตำบล (คน) · เลือกแท่งเพื่อดูตำบลนั้น
          </p>
          <div role="group" aria-label={`กราฟประชากรรายตำบล (คน) · ${source}`} className="grid gap-0.5" {...bars.group}>
            {areas.map((a, place) => {
              const picked = a.key === selected;
              const canPick = pickable(a.key);
              return (
                <PressButton
                  key={place}
                  wide
                  type="button"
                  aria-pressed={picked}
                  aria-label={`ตำบล${a.name} ${formatCount(a.totals.total)} คน`}
                  disabled={!canPick}
                  onClick={() => onPick(a.key)}
                  {...bars.item(a.key)}
                  className={`relative grid min-h-11 grid-cols-[5.5rem_minmax(0,1fr)_3.5rem] items-center gap-3 rounded-md px-2 text-left text-xs transition-colors sm:grid-cols-[8rem_minmax(0,1fr)] sm:text-[13px] ${
                    picked ? PICKED : canPick ? "hover:bg-dc-canvas" : DISABLED
                  }`}
                >
                  <span className="truncate text-dc-brand-deep">{a.name}</span>
                  {/* The track, with the figure as its only text. Narrow: the figure is placed against the button
                      (relative) in the empty last column, so the track itself must stay unpositioned, or its
                      overflow-hidden would clip it. Wide: the track leaves room on its right, and the figure is
                      placed against the bar (sm:relative), riding at its end as the bar slides */}
                  <span className="block h-3.5 overflow-hidden rounded-full bg-dc-surface-muted sm:mr-16 sm:overflow-visible sm:bg-transparent">
                    <Bar
                      width={`${(a.totals.total / top) * 100}%`}
                      className={`block h-full rounded-full sm:relative ${picked ? "bg-dc-brand-primary" : "bg-dc-brand-accent"}`}
                    >
                      <span className="absolute top-1/2 right-2 -translate-y-1/2 font-semibold text-dc-brand-deep tabular-nums sm:right-auto sm:left-full sm:ml-2">
                        {formatCount(a.totals.total)}
                      </span>
                    </Bar>
                  </span>
                </PressButton>
              );
            })}
          </div>
        </div>

        <div hidden={view !== "table"}>
          {/* A keyboard scrolls it to the columns past the buttons. */}
          <ScrollBox label="ตารางประชากรรายตำบล" hintClassName="border-t border-dc-border-subtle px-4 py-2">
            <table className="w-full min-w-[30rem] border-collapse text-[13px] tabular-nums">
              <caption className="sr-only">ประชากรรายตำบล รวม ชาย หญิง และบ้าน · {source}</caption>
              <thead className="bg-dc-surface-muted text-xs text-dc-brand-deep">
                <tr>
                  <th scope="col" className="py-2.5 pr-3 pl-4 text-left sm:pl-5">
                    ตำบล
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-right">
                    รวม (คน)
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-right">
                    ชาย (คน)
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-right">
                    หญิง (คน)
                  </th>
                  <th scope="col" className="py-2.5 pr-4 pl-3 text-right sm:pr-5">
                    บ้าน
                  </th>
                </tr>
              </thead>
              <tbody {...rows.group}>
                {areas.map((a) => {
                  const picked = a.key === selected;
                  const canPick = pickable(a.key);
                  return (
                    // A click anywhere on the row picks it; the ตำบล's button is the row for a keyboard.
                    <m.tr
                      key={a.key}
                      onClick={
                        canPick
                          ? (e) => {
                              onPick(a.key);
                              // A click on a cell focuses the row: hand the focus to the ตำบล's button, the
                              // group's item, so the next Tab leaves the group
                              e.currentTarget.querySelector("button")?.focus({ preventScroll: true });
                            }
                          : undefined
                      }
                      whileTap={canPick ? pressRow : undefined}
                      // Out of the Tab order that Motion's whileTap would put it in: the ตำบล's button is there
                      tabIndex={-1}
                      className={`border-t border-dc-border-subtle transition-colors ${picked ? PICKED : canPick ? "cursor-pointer hover:bg-dc-canvas" : ""}`}
                    >
                      <th scope="row" className="py-1 pr-3 pl-2 text-left font-semibold text-dc-brand-deep sm:pl-3">
                        {/* No onClick of its own: its click reaches the row's. */}
                        <button
                          type="button"
                          aria-pressed={picked}
                          disabled={!canPick}
                          {...rows.item(a.key)}
                          className={`min-h-11 rounded px-2 text-left ${canPick ? "" : DISABLED}`}
                        >
                          {a.name}
                        </button>
                      </th>
                      <td className="px-3 py-1 text-right font-bold text-dc-brand-deep">
                        {formatCount(a.totals.total)}
                      </td>
                      <td className="px-3 py-1 text-right">{formatCount(a.totals.male)}</td>
                      <td className="px-3 py-1 text-right">{formatCount(a.totals.female)}</td>
                      <td className="py-1 pr-4 pl-3 text-right sm:pr-5">{formatCount(a.totals.house)}</td>
                    </m.tr>
                  );
                })}
              </tbody>
              <tfoot className="bg-dc-canvas font-bold text-dc-brand-deep">
                <tr className="border-t-2 border-dc-border-subtle">
                  <th scope="row" className="py-2.5 pr-3 pl-4 text-left sm:pl-5">
                    รวมทั้งอำเภอ
                  </th>
                  <td className="px-3 py-2.5 text-right">{formatCount(district.totals.total)}</td>
                  <td className="px-3 py-2.5 text-right">{formatCount(district.totals.male)}</td>
                  <td className="px-3 py-2.5 text-right">{formatCount(district.totals.female)}</td>
                  <td className="py-2.5 pr-4 pl-3 text-right sm:pr-5">{formatCount(district.totals.house)}</td>
                </tr>
              </tfoot>
            </table>
          </ScrollBox>
        </div>
      </div>
    </section>
  );
}
