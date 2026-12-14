import { useState, type FocusEvent, type KeyboardEvent } from "react";
import { arrowGroupMove, arrowGroupStop } from "@/lib/dc/arrow-group";

/** The attribute that names an item of the group: item() sets it, or the code that draws the item */
export const GROUP_KEY = "data-group-key";
/** The attribute that marks the element around the items, so dc:check finds every group on a page (#467) */
const GROUP_MARK = "data-arrow-group";

const keyOf = (target: EventTarget | null) =>
  (target as Element | null)?.closest(`[${GROUP_KEY}]`)?.getAttribute(GROUP_KEY) ?? null;

/**
 * A group of one Tab stop (SPEC §9.1, F116): keys are its items in their
 * order, those that can be chosen; picked is the one chosen, if any. Spread
 * group on the element around the items and item(key) on each item, a
 * <button> whose Enter and Space choose it. Tab enters at picked, else the
 * first; ↑ ↓ Home and End move the focus (arrowGroupMove), but not with Alt,
 * Ctrl or ⌘, which keep the browser's own keys (Alt+← is Back). While
 * the focus is in the group the Tab stop follows it, so the next Tab leaves
 * the group from where it is. Items another library draws, such as the
 * map's ตำบล (F123), carry GROUP_KEY and take tabindex 0 when they are
 * stop, -1 otherwise.
 */
export function useArrowGroup(keys: string[], picked: string | null) {
  // The item focused while the focus is in the group
  const [focused, setFocused] = useState<string | null>(null);
  const stop = arrowGroupStop(keys, focused ?? picked);
  return {
    stop,
    group: {
      [GROUP_MARK]: "",
      onKeyDown(e: KeyboardEvent<HTMLElement>) {
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        const from = keyOf(e.target);
        const next = from === null ? null : arrowGroupMove(keys, from, e.key);
        if (next === null) return;
        e.preventDefault();
        e.currentTarget.querySelector<HTMLElement | SVGElement>(`[${GROUP_KEY}="${next}"]`)?.focus();
      },
      onFocus(e: FocusEvent<HTMLElement>) {
        setFocused(keyOf(e.target));
      },
      onBlur(e: FocusEvent<HTMLElement>) {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(null);
      },
    },
    item: (key: string) => ({ [GROUP_KEY]: key, tabIndex: key === stop ? 0 : -1 }),
  };
}
