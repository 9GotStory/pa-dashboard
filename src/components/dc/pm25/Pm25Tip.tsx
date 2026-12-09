"use client";

import { useEffect, useState, type ReactNode } from "react";

// The tooltip of PM2.5's figures (SPEC §9.2, §9.4.2): the ปฏิทินฝุ่น, the
// home page's trend and the วันที่เกินมาตรฐานสะสม chart. Each shows it on
// pointing and on focus, over the middle of the top of what it names, or
// under it for the home page's charts.

/** Where a tooltip points, on the screen: the middle of the top of what it names */
type TipAt = { x: number; y: number };
/** The element keyboard focus is on, that a tooltip stays with, and where the tooltip points from its top left */
type Anchor = { el: Element; dx: number; dy: number };
/** A tooltip's point, with the element it stays with when keyboard focus showed it */
type Anchored<T extends TipAt> = T & { anchor?: Anchor };

/**
 * A tooltip's state: set it to show the tooltip, null to hide it. A scroll
 * hides a tooltip of pointing or a tap, as it is fixed to the screen. One set
 * with the element focus showed it for stays with that element instead, while
 * the focus came from the keyboard (:focus-visible), until the focus leaves
 * it: the scroll of the Tab that focused it comes after it was placed, over
 * many frames where the page scrolls smoothly, as the home page does.
 */
export function useTip<T extends TipAt>() {
  const [tip, setShown] = useState<Anchored<T> | null>(null);
  useEffect(() => {
    if (tip === null || tip.anchor) return;
    const hide = () => setShown(null);
    window.addEventListener("scroll", hide, { capture: true, passive: true });
    return () => window.removeEventListener("scroll", hide, { capture: true });
  }, [tip]);
  const setTip = (next: T | null, focused?: Element | false) => {
    const r = next && focused && focused.matches(":focus-visible") && focused.getBoundingClientRect();
    setShown(r ? { ...next, anchor: { el: focused!, dx: next.x - r.left, dy: next.y - r.top } } : next);
  };
  return [tip, setTip] as const;
}

/**
 * The tooltip over at, or over its anchor wherever that has scrolled to: it
 * shows what the element's accessible name says, so screen readers skip it.
 * below hangs it under at instead, inside what it names, for a chart whose
 * tooltip over it would cover the line above it (Pm25Bars, SPEC §9.2).
 */
export default function Pm25Tip({
  at,
  below = false,
  children,
}: {
  at: Anchored<TipAt>;
  below?: boolean;
  children: ReactNode;
}) {
  // Where the anchor of at has scrolled to; read in the scroll, not in render, which the React Compiler memoizes
  const [moved, setMoved] = useState<(TipAt & { forAt: TipAt }) | null>(null);
  useEffect(() => {
    const { anchor } = at;
    if (!anchor) return;
    const follow = () => {
      const r = anchor.el.getBoundingClientRect();
      setMoved({ forAt: at, x: r.left + anchor.dx, y: r.top + anchor.dy });
    };
    window.addEventListener("scroll", follow, { capture: true, passive: true });
    return () => window.removeEventListener("scroll", follow, { capture: true });
  }, [at]);
  const { x, y } = moved?.forAt === at ? moved : at;
  return (
    <div
      aria-hidden="true"
      style={{ left: Math.min(Math.max(x, 120), window.innerWidth - 120), top: below ? y + 6 : y - 6 }}
      className={`pointer-events-none fixed z-20 max-w-[240px] -translate-x-1/2 ${below ? "" : "-translate-y-full"} rounded-lg bg-dc-brand-deep px-2.5 py-2 text-xs leading-snug text-white shadow-lg`}
    >
      {children}
    </div>
  );
}
