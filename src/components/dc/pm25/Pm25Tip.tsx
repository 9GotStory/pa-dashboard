"use client";

import { useEffect, useState, type ReactNode } from "react";

// The tooltip of PM2.5's figures (SPEC §9.2, §9.4.2): the ปฏิทินฝุ่น, the
// home page's trend and the วันที่เกินมาตรฐานสะสม chart. Each shows it on
// pointing and on focus, over the middle of the top of what it names.

/** Where a tooltip points, on the screen: the middle of the top of what it names */
type TipAt = { x: number; y: number };

/**
 * A tooltip's state: set it to show the tooltip, null to hide it. A scroll
 * hides it, as it is fixed to the screen; from the next frame, as the scroll
 * of a Tab that brought the element into view at once comes then, after the
 * tooltip was placed. A smooth scroll, as the home page's, still hides it.
 */
export function useTip<T extends TipAt>() {
  const [tip, setTip] = useState<T | null>(null);
  useEffect(() => {
    if (tip === null) return;
    const hide = () => setTip(null);
    const frame = requestAnimationFrame(() =>
      window.addEventListener("scroll", hide, { capture: true, passive: true }),
    );
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", hide, { capture: true });
    };
  }, [tip]);
  return [tip, setTip] as const;
}

/** The tooltip over at: it shows what the element's accessible name says, so screen readers skip it */
export default function Pm25Tip({ at, children }: { at: TipAt; children: ReactNode }) {
  return (
    <div
      aria-hidden="true"
      style={{ left: Math.min(Math.max(at.x, 120), window.innerWidth - 120), top: at.y - 6 }}
      className="pointer-events-none fixed z-20 max-w-[240px] -translate-x-1/2 -translate-y-full rounded-lg bg-dc-brand-deep px-2.5 py-2 text-xs leading-snug text-white shadow-lg"
    >
      {children}
    </div>
  );
}
