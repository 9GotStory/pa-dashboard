"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { AreaBoundary, DcCatalog } from "@/lib/dc/types";
import { GROUP_KEY, useArrowGroup } from "./useArrowGroup";

type Area = DcCatalog["areas"][number];
type Drawn = {
  paths: Map<string, L.Polygon>;
  bounds: L.LatLngBounds;
  show: (bounds: L.LatLngBounds, maxZoom: number) => void;
  showLabels: () => void;
};

// V7.6's map: every ตำบล in dc-brand-accent and the selected one in
// dc-brand-primary, outlined in dc-brand-deep. The colours are classes on each
// path, switched by data-selected; Leaflet sets the line widths and the
// opacities. While a ตำบล is picked the others fade (F115). Hover and focus
// thicken the line along the ตำบล, the picked one's too, so the frame's focus
// ring, a box around it, is hidden; forced colours still draw it. A click or
// tap focuses a ตำบล with no ring at all (#467): Leaflet's preventOutline
// hides the outline of a ตำบล that is the group's Tab stop only, as it skips
// an element of tabIndex -1 to put it on the map's frame instead.
const PATH =
  "fill-dc-brand-accent stroke-dc-brand-primary focus-visible:outline-hidden [&:focus:not(:focus-visible)]:outline-none data-selected:fill-dc-brand-primary data-selected:stroke-dc-brand-deep";
const PLAIN: L.PathOptions = { weight: 1.9, opacity: 1, fillOpacity: 0.25 };
// A faded ตำบล is still a button (WCAG 1.4.11): its outline keeps 3:1 on the
// page and on OSM's land, though not on its woods or water.
const FADED: L.PathOptions = { weight: 1.9, opacity: 0.7, fillOpacity: 0.1 };
const HOVER: L.PathOptions = { weight: 2.7, opacity: 1, fillOpacity: 0.42 };
const SELECTED: L.PathOptions = { weight: 3.5, opacity: 1, fillOpacity: 0.55 };
const SELECTED_LIT: L.PathOptions = { ...SELECTED, weight: 4.5 };

// A ตำบล's name on the map (F124): Sarabun 13px 600 in dc-brand-deep with a
// white halo, centred on a point inside its ตำบล. The ตำบล's button already
// carries the name, so screen readers skip it; a marker that is not
// interactive takes no click, so a click on it goes to the ตำบล beneath.
const NAME =
  "block w-max -translate-1/2 text-[13px] font-semibold text-dc-brand-deep [text-shadow:-1px_-1px_0_white,1px_-1px_0_white,-1px_1px_0_white,1px_1px_0_white,0_0_3px_white]";
// Every name shows from this zoom; below it only the picked ตำบล's (SPEC §9.2).
const ALL_NAMES_ZOOM = 10;

// The look of a ตำบล: picked, lit (under the pointer or focused), faded beside a pick, or plain.
function look(id: string, selected: string | null, el: Element) {
  const lit = el === document.activeElement || el.matches(":hover");
  if (id === selected) return lit ? SELECTED_LIT : SELECTED;
  if (lit) return HOVER;
  return selected ? FADED : PLAIN;
}

/**
 * The map of the home page (SPEC §9.2): the ตำบล of
 * public/geo/song-tambon.geojson over OpenStreetMap tiles from tileServer,
 * named from catalog.json's areas. Each ตำบล is a button named for it that
 * Enter or Space picks as a click does (design.md §8), and the ตำบล are a
 * group of one Tab stop (SPEC §9.1, F123) whose arrows go in areas' order,
 * the <select>'s, not by place on the map; arrows on the map's frame still
 * pan it. A
 * pick on the map leaves the view where it is; a pick from elsewhere moves
 * the map to that ตำบล, or to the whole อำเภอ when none is picked, as in R6,
 * and the map ends at the latest pick however fast it changes. On a touch
 * screen one finger scrolls the page, not the map; +/− and a pinch zoom it.
 * The ตำบล's names show by zoom, not by the screen's width: all from zoom
 * 10, below it the picked one's alone.
 * onLoad says whether the boundaries loaded. Leaflet needs the browser, so
 * DistrictExplorer loads this file on its own, after the page.
 */
export default function DistrictMap({
  areas,
  tileServer,
  selected,
  onSelect,
  onLoad,
}: {
  areas: Area[];
  tileServer: string;
  selected: string | null;
  onSelect: (id: string) => void;
  onLoad: (ok: boolean) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState<Drawn | null>(null);
  const fromMap = useRef(false);
  const pick = useEffectEvent((id: string) => {
    // The ตำบล on show already: no change, so no effect run to clear the flag
    if (id === selected) return;
    fromMap.current = true;
    onSelect(id);
  });
  const restyle = useEffectEvent((id: string, path: L.Polygon) => {
    path.setStyle(look(id, selected, path.getElement()!));
  });
  const loaded = useEffectEvent(onLoad);
  const placeLabels = useEffectEvent((map: L.Map, labels: Map<string, L.Marker>) => {
    const all = map.getZoom() >= ALL_NAMES_ZOOM;
    for (const [id, label] of labels) {
      if (all || id === selected) label.addTo(map);
      else label.remove();
    }
  });
  const keys = drawn ? areas.map((a) => a.id).filter((id) => drawn.paths.has(id)) : [];
  const { stop, group } = useArrowGroup(keys, selected);

  useEffect(() => {
    // A one-finger drag that pans the map would trap a swipe that starts on
    // it, so a touch screen has none (SPEC §9.2, F115).
    const map = L.map(box.current!, {
      zoomControl: false,
      scrollWheelZoom: false,
      dragging: !window.matchMedia("(pointer: coarse)").matches,
    });
    const zoom = L.control
      .zoom({ position: "bottomright", zoomInTitle: "ขยายแผนที่", zoomOutTitle: "ย่อแผนที่" })
      .addTo(map);
    // Leaflet's +/− are 30px on a touch screen: 44px there, as every control (SPEC §9.1, F95).
    // Important (!), as Leaflet's stylesheet beats a utility (below).
    for (const button of zoom.getContainer()!.querySelectorAll("a")) {
      button.classList.add("pointer-coarse:size-11!", "pointer-coarse:leading-11!");
    }
    L.tileLayer(`${tileServer}/{z}/{x}/{y}.png`, {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    let ignore = false;
    // Leaflet drops a move that needs a zoom while it is zooming (Map.js
    // _tryAnimatedZoom), and starts an animated zoom only on the next frame.
    // So a view asked for waits until then, and if a zoom is running by then,
    // until it ends; a later ask replaces it, so the map ends at the latest.
    let wanted: [L.LatLngBounds, number] | null = null;
    let zooming = false;
    const apply = () => {
      if (ignore || !wanted || zooming) return;
      const [bounds, maxZoom] = wanted;
      wanted = null;
      fit(map, bounds, maxZoom);
    };
    const show = (bounds: L.LatLngBounds, maxZoom: number) => {
      wanted = [bounds, maxZoom];
      requestAnimationFrame(apply);
    };
    // A pick on the map keeps the view, so it drops a view still waiting too.
    const pickOnMap = (id: string) => {
      wanted = null;
      pick(id);
    };
    map.on({
      zoomstart: () => (zooming = true),
      zoomend: () => {
        zooming = false;
        apply();
      },
    });
    fetch("/geo/song-tambon.geojson")
      .then((res) => {
        if (!res.ok) throw new Error(`/geo/song-tambon.geojson: HTTP ${res.status}`);
        return res.json() as Promise<GeoJSON.FeatureCollection<GeoJSON.Geometry, AreaBoundary>>;
      })
      // A failed load shows its message; an error while drawing is a bug and stays uncaught.
      .then(
        (data) => {
          if (ignore) return;
          const names = new Map(areas.map((a) => [a.id, a.name_th]));
          const paths = new Map<string, L.Polygon>();
          const boundaries = L.geoJSON<AreaBoundary>(data, {
            filter: (feature) => names.has(feature.properties.ADMIN_ID3),
            style: () => ({ ...PLAIN, className: PATH }),
            onEachFeature: (feature, layer) => {
              const id = feature.properties.ADMIN_ID3;
              const path = layer as L.Polygon;
              const name = `ตำบล${names.get(id)}`;
              paths.set(id, path);
              path.bindTooltip(name, { sticky: true, direction: "top" });
              path.on({
                click: () => pickOnMap(id),
                mouseover: () => restyle(id, path),
                mouseout: () => restyle(id, path),
                // The path's element exists once the map has a view, after this.
                add: () => {
                  const el = path.getElement() as SVGPathElement;
                  // Out of the tab order until the group's stop is known (below)
                  el.setAttribute("tabindex", "-1");
                  el.setAttribute(GROUP_KEY, id);
                  el.setAttribute("role", "button");
                  el.setAttribute("aria-label", name);
                  // The svg holds the ตำบล buttons, so it is a named group, not a picture.
                  el.ownerSVGElement!.setAttribute("role", "group");
                  el.ownerSVGElement!.setAttribute("aria-label", "ตำบลในอำเภอสอง");
                  // Tab may reach a ตำบล out of view after a zoom to another: show the อำเภอ.
                  el.addEventListener("focus", () => {
                    restyle(id, path);
                    if (!map.getBounds().contains(path.getBounds())) show(boundaries.getBounds(), 11);
                  });
                  el.addEventListener("blur", () => restyle(id, path));
                },
                keydown: ({ originalEvent: e }: L.LeafletKeyboardEvent) => {
                  if (e.key !== "Enter" && e.key !== " ") return;
                  // Space would scroll the page
                  e.preventDefault();
                  pickOnMap(id);
                },
              });
            },
          }).addTo(map);
          // The first view at once: the paths have elements to mark only once the map has one.
          fit(map, boundaries.getBounds(), 11);
          // Each ตำบล's name at its centroid. A centroid can fall outside a
          // concave shape; it lies inside each of song-tambon.geojson's 8 (F124).
          const labels = new Map<string, L.Marker>();
          for (const [id, path] of paths) {
            const text = document.createElement("span");
            text.className = NAME;
            text.textContent = names.get(id)!;
            text.setAttribute("aria-hidden", "true");
            // No icon size or class: the name sizes itself, without Leaflet's white box.
            const icon = L.divIcon({ html: text, className: "", iconSize: undefined });
            labels.set(id, L.marker(path.getCenter(), { icon, interactive: false, keyboard: false }));
          }
          const showLabels = () => placeLabels(map, labels);
          map.on("zoomend", showLabels);
          setDrawn({ paths, bounds: boundaries.getBounds(), show, showLabels });
          loaded(true);
        },
        () => {
          if (!ignore) loaded(false);
        },
      );
    return () => {
      ignore = true;
      map.remove();
    };
  }, [areas, tileServer]);

  useEffect(() => {
    if (!drawn) return;
    const area = selected ? drawn.paths.get(selected) : undefined;
    if (fromMap.current) fromMap.current = false;
    else drawn.show(area?.getBounds() ?? drawn.bounds, area ? 12 : 11);
    drawn.showLabels();
    // Marked in place, not brought to front: that would move the element, so
    // it would lose focus and the tab order would change with every pick.
    for (const [id, path] of drawn.paths) {
      const el = path.getElement()!;
      el.toggleAttribute("data-selected", id === selected);
      el.setAttribute("aria-pressed", String(id === selected));
      path.setStyle(look(id, selected, el));
    }
  }, [drawn, selected]);

  // The group's Tab stop: the one ตำบล in the tab order. Leaflet pans on the
  // arrows only while its frame has the focus, so an arrow on a ตำบล moves
  // the focus, not the view, unless the ตำบล it reaches is out of view (above).
  useEffect(() => {
    if (!drawn) return;
    for (const [id, path] of drawn.paths) path.getElement()!.setAttribute("tabindex", id === stop ? "0" : "-1");
  }, [drawn, stop]);

  // Leaflet's own stylesheet is not in a cascade layer, so it beats the
  // utilities its classes clash with unless they are marked important (!).
  return (
    <div
      ref={box}
      {...group}
      role="region"
      aria-label="แผนที่ขอบเขตตำบลอำเภอสอง"
      className="isolate h-full bg-dc-canvas! font-dc!"
    />
  );
}

// Moves the map's view to bounds, no closer than maxZoom, without the
// animation when the reader asks for reduced motion.
function fit(map: L.Map, bounds: L.LatLngBounds, maxZoom: number) {
  map.fitBounds(bounds, {
    padding: [24, 24],
    maxZoom,
    animate: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  });
}
