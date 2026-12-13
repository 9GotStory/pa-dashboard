// The group of one Tab stop of SPEC §9.1 (Track R): a run of choices, such
// as the comparison's bars and table rows (F116) and the pyramid's rows
// (F117), and the map's ตำบล in the order of the <select> (F123), that Tab
// enters once and the arrow keys, Home and End move through. Its items run
// down the page, so ↑ and ↓ move; ← and → stay the page's, to scroll a
// table sideways. Pure functions on the group's keys in
// their order; useArrowGroup in src/components/dc/useArrowGroup.ts wires them
// to the page. No React, no DOM (CODING_STANDARDS §4).

/** The key Tab enters the group at: picked when it is in the group, else the first · null = an empty group */
export function arrowGroupStop(keys: string[], picked: string | null): string | null {
  return picked !== null && keys.includes(picked) ? picked : (keys[0] ?? null);
}

/**
 * The key that key moves to from the key from: the one before (↑) or the
 * next (↓), staying put at either end, or the first (Home) or the last
 * (End) · null = a key the group does not take, or from is not in the group
 */
export function arrowGroupMove(keys: string[], from: string, key: string): string | null {
  const at = keys.indexOf(from);
  if (at === -1) return null;
  switch (key) {
    case "ArrowUp":
      return keys[Math.max(at - 1, 0)];
    case "ArrowDown":
      return keys[Math.min(at + 1, keys.length - 1)];
    case "Home":
      return keys[0];
    case "End":
      return keys.at(-1)!;
    default:
      return null;
  }
}
