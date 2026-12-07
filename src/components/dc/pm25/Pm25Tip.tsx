"use client";

import { useEffect, useState, type ReactNode } from "react";

// The tooltip of PM2.5's figures (SPEC §9.2, §9.4.2): the ปฏิทินฝุ่น, the
// home page's trend and the วันที่เกินมาตรฐานสะสม chart. Each shows it on
// pointing and on focus, over the middle of the top of what it names.

/** Where a tooltip points, on the screen: the middle of the top of what it names */
type TipAt = { x: number; y: number };
/** The element keyboard focus is on, that a tooltip stays with, and where the tooltip points from its top left */
type Anchor = { el: Element; dx: number; dy: number };

/**
 * A tooltip's state: set it to show the tooltip, null to hide it. A scroll
 * hides a tooltip of pointing or a tap, as it is fixed to the screen. One that
 * points into the element keyboard focus is on (:focus-visible) stays with
 * that element instead, until the focus leaves it: the scroll of the Tab that
 * focused it comes after it was placed, over many frames where the page
 * scrolls smoothly, as the home page does.
 */
export function useTip<T extends TipAt>() {
  const [tip, setState] = useState<(T & { anchor?: Anchor }) | null>(null);
  useEffect(() => {
    if (tip === null || tip.anchor) return;
    const hide = () => setState(null);
    window.addEventListener("scroll", hide, { capture: true, passive: true });
    return () => window.removeEventListener("scroll", hide, { capture: true });
  }, [tip]);
  const setTip = (next: T | null) => {
    const el = document.activeElement;
    const r = el?.matches(":focus-visible") && el.getBoundingClientRect();
    const into = next && r && next.x >= r.left && next.x <= r.right && next.y >= r.top && next.y <= r.bottom;
    setState(into ? { ...next, anchor: { el: el!, dx: next.x - r.left, dy: next.y - r.top } } : next);
  };
  return [tip, setTip] as const;
}

/** The tooltip over at, or over its anchor wherever that has scrolled to: it shows what the element's accessible name says, so screen readers skip it */
export default function Pm25Tip({ at, children }: { at: TipAt & { anchor?: Anchor }; children: ReactNode }) {
  // Where the anchor of at has scrolled to; read in the scroll, not in render, which the React Compiler memoizes
  const [moved, setMoved] = useState<(TipAt & { of: TipAt }) | null>(null);
  useEffect(() => {
    const { anchor } = at;
    if (!anchor) return;
    const follow = () => {
      const r = anchor.el.getBoundingClientRect();
      setMoved({ of: at, x: r.left + anchor.dx, y: r.top + anchor.dy });
    };
    window.addEventListener("scroll", follow, { capture: true, passive: true });
    return () => window.removeEventListener("scroll", follow, { capture: true });
  }, [at]);
  const { x, y } = moved?.of === at ? moved : at;
  return (
    <div
      aria-hidden="true"
      style={{ left: Math.min(Math.max(x, 120), window.innerWidth - 120), top: y - 6 }}
      className="pointer-events-none fixed z-20 max-w-[240px] -translate-x-1/2 -translate-y-full rounded-lg bg-dc-brand-deep px-2.5 py-2 text-xs leading-snug text-white shadow-lg"
    >
      {children}
    </div>
  );
}
