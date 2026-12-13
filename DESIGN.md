---
name: Song Health Data Center
description: The district health information portal of อำเภอสอง, จังหวัดแพร่, with PA Dashboard in the same frame
colors:
  dc-brand-deep: "#153d32"
  dc-brand-primary: "#155f4b"
  dc-brand-accent: "#177a5f"
  dc-brand-dark-surface: "#174e42"
  dc-canvas: "#f8f9f6"
  dc-surface: "#ffffff"
  dc-surface-muted: "#eef3ed"
  dc-border-subtle: "#e0e8df"
  dc-text-secondary: "#5b7064"
  dc-pyramid-male: "#3d92a0"
  dc-pyramid-female: "#b9707f"
  dc-highlight-soft: "#e8f5e9"
  dc-gold: "#c89240"
  dc-air-1: "#4ac3ff96"
  dc-air-2: "#90db4196"
  dc-air-3: "#ffd34796"
  dc-air-4: "#ff984a96"
  dc-air-5: "#c03a3096"
  brand-50: "#e8f5e9"
  brand-100: "#cfebdb"
  brand-200: "#b0ddc8"
  brand-500: "#177a5f"
  brand-600: "#155f4b"
  brand-700: "#174e42"
  brand-800: "#153d32"
  accent-50: "#e9f6f9"
  accent-100: "#d4edf2"
  accent-500: "#3d92a0"
  accent-600: "#267887"
  accent-700: "#196070"
  success-50: "#e8f5e9"
  success-100: "#cfebdb"
  success-500: "#399372"
  success-600: "#177a5f"
  success-700: "#155f4b"
  success-900: "#153d32"
  error-50: "#fae8e6"
  error-100: "#ffd3d0"
  error-500: "#bd423a"
  error-600: "#9e2d28"
  error-700: "#892622"
  error-900: "#601f1d"
  warning-50: "#fdf5e6"
  warning-200: "#f2d39f"
  warning-600: "#ab722d"
  warning-700: "#8c5825"
  warning-800: "#734621"
  info-50: "#e9f6f9"
  info-100: "#d4edf2"
  info-600: "#267887"
  info-700: "#196070"
  neutral-50: "#f8f9f6"
  neutral-100: "#eef3ed"
  neutral-200: "#e0e8df"
  neutral-400: "#7f9285"
  neutral-500: "#5b7064"
  neutral-600: "#455b50"
  neutral-700: "#2f4a3f"
  neutral-800: "#153d32"
  neutral-900: "#0d2a22"
typography:
  display:
    fontFamily: "Prompt, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 700
    lineHeight: 1.3
  headline:
    fontFamily: "Prompt, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 700
  title:
    fontFamily: "Prompt, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
  subtitle:
    fontFamily: "Prompt, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
  body:
    fontFamily: "Sarabun, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.65
  control:
    fontFamily: "Sarabun, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
  label:
    fontFamily: "Sarabun, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  panel: "9px"
  frame: "10px"
  xl: "12px"
  hero: "20px"
  full: "9999px"
spacing:
  gutter-mobile: "16px"
  gutter: "32px"
  panel: "16px"
  gap: "12px"
components:
  button-primary:
    backgroundColor: "{colors.dc-brand-primary}"
    textColor: "#ffffff"
    rounded: "{rounded.md}"
    height: "44px"
    padding: "0 20px"
  button-primary-hover:
    backgroundColor: "{colors.dc-brand-deep}"
  button-hero:
    backgroundColor: "{colors.dc-brand-primary}"
    textColor: "#ffffff"
    rounded: "{rounded.xl}"
    height: "48px"
    padding: "0 20px"
  button-secondary:
    backgroundColor: "#ffffff"
    textColor: "{colors.dc-brand-deep}"
    rounded: "{rounded.md}"
    height: "44px"
    padding: "0 12px"
  button-secondary-hover:
    backgroundColor: "{colors.dc-highlight-soft}"
  segmented-option-selected:
    backgroundColor: "{colors.dc-brand-primary}"
    textColor: "#ffffff"
    rounded: "{rounded.sm}"
    height: "44px"
    padding: "0 12px"
  select:
    backgroundColor: "#ffffff"
    textColor: "{colors.dc-brand-deep}"
    typography: "{typography.control}"
    rounded: "{rounded.md}"
    height: "44px"
    padding: "0 8px"
  nav-link:
    textColor: "{colors.dc-text-secondary}"
    typography: "{typography.control}"
    height: "44px"
  nav-link-active:
    textColor: "{colors.dc-brand-primary}"
  section-frame:
    backgroundColor: "{colors.dc-surface}"
    rounded: "{rounded.frame}"
  panel:
    backgroundColor: "#ffffff"
    rounded: "{rounded.panel}"
    padding: "{spacing.panel}"
  table-head:
    backgroundColor: "{colors.dc-highlight-soft}"
    textColor: "{colors.dc-brand-deep}"
  tooltip:
    backgroundColor: "{colors.dc-brand-deep}"
    textColor: "#ffffff"
    rounded: "{rounded.lg}"
    padding: "8px 10px"
  pa-card:
    backgroundColor: "#ffffff"
    rounded: "{rounded.xl}"
    padding: "16px"
---

# Design System: Song Health Data Center

> A record of the look the code has (ADR-0021), not its contract. SPEC §9 and the ADRs are the contract: when this file disagrees with them, or with CODING_STANDARDS §4, they win. Tokens come from `@theme` in `src/app/globals.css`; a ticket that changes a token or the look updates this file in the same PR. The look references are in `docs/reference/`: V7.6 for the frame and the home page (`v7-6/`), V1.4 for `/reports` (`reports-v1-4/`), V0.4.2 for `/reports/{id}` (`report-detail-v0-4-2/`), PM2.5 V0.2 (`pm25-v0-2/`). How `impeccable` works in this repo: `docs/agents/impeccable.md`.

## Overview

**Creative North Star: "The District Atlas"**

The Data Center reads like an atlas of one district: the area first, then the people in it, then the reports about them. The Hero says it in its own words, มองเห็นพื้นที่ เข้าใจสุขภาพ. V7.6 calls it a district health information portal, not a performance-scorecard dashboard, and its principles hold in the code: information first, less UI chrome, overview → explore → detail, one picked ตำบล carrying its context across the page.

The palette is one deep forest green on a pale green-grey paper, with a single teal and a single dusty rose for the two sexes of the pyramid, R6's gold for a goal, and GISTDA's five air-quality colours kept as GISTDA draws them. Surfaces are flat white panels with thin green-grey borders; depth comes from the tone of the ground, not from shadows. Type pairs Prompt for headings with Sarabun for text, both Thai faces, and the body runs small (14px) and airy (line height 1.65), a reading density rather than a cockpit.

PA Dashboard (`/pa`, `/pa/{ปี}`) and `/sync` keep their own components and their own token family, `brand-*` and the status scales, set to the same V7.6 tones (ADR-0019). `/pa` sits under the Data Center's Masthead and Footer. See the PA section at the end.

**Key Characteristics:**
- Forest green on pale green-grey; white panels; one cool hue.
- Flat: borders and tonal grounds, one shadow in the whole Data Center.
- Prompt headings, Sarabun text, no text below 12px, tabular figures.
- Buttons, inputs and selects 44px tall; tight controls 24×24px, 44px on touch; focus is a 3px accent ring, except on the ตำบล map, where it is a thicker line along the ตำบล.
- Motion only answers the viewer, marks a changed value, or shows waiting.

## Colors

A restrained palette of one green family, one teal, one rose and one gold, plus GISTDA's level colours used only as grounds.

### Primary
- **Forest Deep** (`dc-brand-deep`): headings and body text across the Data Center, the ground of the PM2.5 tooltip, and the hover of the primary button.
- **Forest** (`dc-brand-primary`): the primary button, the selected option of a segmented control, the logo tile, the active menu link's text.
- **Leaf Accent** (`dc-brand-accent`): links, highlights, the underline of the active menu link, the left rule of a report's hero, and the focus ring. Darker than `docs/reference/v7-6/design.md`'s value so its pairs pass WCAG AA (SPEC §9.1).
- **Hero Forest** (`dc-brand-dark-surface`): the one dark ground that is meant to stand out, the art of the home page's Hero.

### Secondary
- **Pyramid Teal** (`dc-pyramid-male`): the male bars of the population pyramid and their swatch.
- **Pyramid Rose** (`dc-pyramid-female`): the female bars and their swatch. Darker than `docs/reference/v7-6/design.md`'s value (SPEC §9.1). The numbers beside the bars take a text colour, never the bar colour.

### Tertiary
- **Goal Gold** (`dc-gold`): the goal line and ไม่ผ่าน of the report pages, R6's value, a meaning no V7.6 token has.
- **Air Levels** (`dc-air-1` ดีมาก to `dc-air-5` มีผลต่อสุขภาพ): GISTDA's five colours at the alpha `0x96` its site draws them with (SCHEMA §12.3). Grounds of cells, bars and swatches of daily PM2.5 and the 24-hour mean, and their key. Never text.

### Neutral
- **Paper** (`dc-canvas`): the page ground, and at 40% the ground of a summary tile.
- **White** (`dc-surface`, and Tailwind's `white`): Masthead, Footer, section frames, panels, tables, inputs.
- **Mist** (`dc-surface-muted`): alternating sections, icon chips, loading skeletons, the tracks of the pyramid's bars.
- **Hairline** (`dc-border-subtle`): every border and divider, kept to the ones needed.
- **Sage Text** (`dc-text-secondary`): descriptions, metadata, the Footer, inactive menu links. Darker than `docs/reference/v7-6/design.md`'s value so it passes on every ground (SPEC §9.1).
- **Selection Mint** (`dc-highlight-soft`): the picked ตำบล or row, table heads, the hover of a secondary button, the flash behind a line that changed (F93), and the strokes and text of the Hero art.

### Named Rules
**The Token-Only Rule.** Data Center code colours with `dc-*` tokens and `white` only: no `brand-*`, no Tailwind palette colours, no hex, no `color-mix(`, no arbitrary colour values (CODING_STANDARDS §4, ESLint). The one arbitrary value is `HATCH` in `src/components/dc/pm25/Pm25Calendar.tsx`, and its colours are `var(--color-dc-*)`.

**The Level-as-Ground Rule.** An air-level colour is never the only way to read a level: the light ones fall below 3:1 on white, so every cell and bar also names its level through the key, an accessible name, a tooltip or a table (SPEC §9.1).

## Typography

**Display Font:** Prompt (with ui-sans-serif, system-ui, sans-serif)
**Body Font:** Sarabun (with ui-sans-serif, system-ui, sans-serif)

**Character:** Prompt's round, open geometry carries the headings; Sarabun, a quiet Thai text face, carries everything read at length. Both load through `next/font` without preload; `src/lib/dc/fonts.ts` says why (SPEC §9.6).

### Hierarchy
- **Display** (Prompt 700, 36px → 48px from `sm` → 60px from `lg`, line height 1.3): the Hero's headline only. The Hero art's "สอง" at 128px is decoration in the same face.
- **Headline** (Prompt 700, 24px → 32px from `sm`): the home page's overview heading. From F125 (Track S) it is every section heading of the home page but ที่มาของข้อมูล, which stays small on one line (SPEC §9.2). A report's title is Prompt 600, 22px → 28px from `sm`.
- **Stat** (Prompt, `tabular-nums`, `leading-none` or `leading-tight`, 28px to 56px): a figure read on its own, in its own step by role. The home page's ค่าเฉลี่ย 24 ชั่วโมง is 700 at 48px → 56px from `sm`; the overview's total population is 700 at 40px → 52px from `sm`, and its men, women and tambon count 700 at 32px → 38px from `sm`; the 60+ card beside the pyramid is 700 at 28px. In `/reports/pm25` the lead figure is 600 at 40px and the other three 600 at 28px. A report's summary tiles are smaller, Prompt 600 at 24px, as is the sex ratio of รายงานประชากร at 700. A unit beside a figure is 12–14px.
- **Title** (Prompt 600, 18px): section headings (on the home page until F125 moves them to Headline), the ตำบล panel's heading, the results heading of a report.
- **Subtitle** (Prompt 600, 15px): the heading of the filters, the side heading of `/reports`; Prompt 600 at 13–14px names a fold or a table caption.
- **Body** (Sarabun 400, 14px, line height 1.65): the frame's text size, set once on the `(dc)` layout. Explanatory text (descriptions under headings, "เกี่ยวกับรายงานนี้", notes, warnings, status lines) is 14px (SPEC §9.1).
- **Control** (Sarabun 400, 13px; the current menu link 700): menu links, selects, the mobile report picker.
- **Label** (Sarabun 700, 12px): filter labels and segmented options. Tables, values beside bars, the secondary buttons (600) and metadata such as the breadcrumb are 12px too, at their own weights.

### Named Rules
**The 12px Floor Rule.** No text of the site is smaller than 12px on a Data Center page, measured as drawn, so SVG text counts after its `viewBox` scales it; Leaflet's own text does not count (SPEC §9.1, F89).

**The Font-Class Rule.** Text takes `font-dc`, headings `font-prompt`, never `font-sans`, which resolves to the device's font (SPEC §9.1, §11). Numbers that change or are compared take `tabular-nums`.

## Layout

Content, Masthead and Footer are centred and at most 1320px wide (`max-w-330`), with a 16px gutter that widens to 32px from `sm`. The breakpoints are `sm` 640px, `md` 768px, `lg` 1024px and `xl` 1280px, the values in `node_modules/tailwindcss/theme.css` (Tailwind 4.1.18, read 9 Dec 2569), where `--spacing` is 0.25rem, so `max-w-330` is 1320px; touch targets grow with `pointer-coarse:` rather than a breakpoint. The Masthead is sticky: two rows below `md` (the menu drops under the name), one from `md`, and every element scrolls to a margin taller than it.

Every page works from 320px without horizontal scrolling; a table wider than its frame scrolls inside a `ScrollBox`, which says "ปัดตารางซ้ายหรือขวา…" only when the table is really wider. Long HDC names wrap anywhere (`wrap-break-word`) and headings balance their lines. On `/reports` the side list of topics (258px) appears from `lg`; below it a native `<select>` replaces it. While a report loads, its box holds the height of the screen (`min-h-svh`) so the sections below stay put.

Spacing runs on that 4px step: 12px between controls and tiles, 16px inside panels, 20–28px above a page's first block, 48px under the last.

## Elevation & Depth

The Data Center is flat. Depth comes from tonal layering: the pale page ground, white frames and panels on it, mist and mint grounds inside them, and a one-pixel hairline around each frame. The single shadow is the PM2.5 tooltip, which floats over the chart it explains.

### Shadow Vocabulary
- **Tooltip** (Tailwind `shadow-lg`): the PM2.5 tooltip only.

A hover in the code changes a colour (a border to Forest, a ground to Paper or Selection Mint), never a shadow or a height.

## Shapes

Gently rounded rectangles throughout, the radius growing with the size of the thing: 3px for the PM2.5 key's swatches, calendar cells and bar tops; 4px for the pyramid's swatches and tracks and the segmented options; 6px for buttons, selects and the segmented group; 8px for summary tiles, folds, icon chips and the tooltip; 9px for panels and tables; 10px for a section's outer frame and a report's frame; 12px for the Hero's button and the mobile picker; 20px for the Hero itself. Dots and pills are fully round. The logo tile (14px), and on `/reports` the search field (17px), the side list (19px), the list of reports (22px) and the hero (25px) have radii of their own; a search match is marked at 3px, a report's status badge 5px, and the small calendars of PM2.5's years 2px. A report's hero carries a 4px left rule in Leaf Accent.

## Components

### Buttons
Plain and firm: a filled block for the one action, a white outline for the rest.
- **Shape:** gently rounded (6px); the Hero's button 12px.
- **Primary:** Forest ground, white semibold text, 44px tall, 20px sides ("แสดงผล"). The Hero's button is 48px tall with an arrow.
- **Hover / Focus:** the ground turns Forest Deep with `transition-colors`; focus is the frame's 3px Leaf Accent ring, offset 3px.
- **Press:** every Data Center control shrinks a little while pressed through `PressButton`, `PressA`, `PressLink` or `PressSummary` (`wide` for rows, bars and cards), with durations from `src/lib/dc/motion.ts`. Masthead and menu links change colour instead (`active:`).
- **Secondary:** white with a hairline border, Forest Deep 12px semibold text, 44px tall, mint on hover ("ดาวน์โหลด CSV", "พิมพ์รายงาน"). After a download it reads "ดาวน์โหลดแล้ว" for 2 seconds without changing width.
- **Text link:** Forest bold text with a chevron, underlined on hover.
- **Disabled:** `cursor-not-allowed opacity-50`, no hover; a button that disables itself after a press uses `aria-disabled` to keep focus.

### Segmented control
A white group with a hairline border (6px) holding 44px options (4px); the picked one is Forest with white bold text and keeps it on hover; the others take Paper on hover. Options may carry a 16px Lucide icon.

### Inputs / Fields
- **Select:** white, hairline border, 6px, 44px tall, 13px Forest Deep text, a 12px bold label above it.
- **Search (`/reports`):** a 56px white field, 17px radius, a Leaf Accent search icon; focus turns the border Leaf Accent with a soft accent ring.

### Cards / Containers
- **Section frame:** white, 10px, hairline border, contents clipped; the home page's explorer and comparison sit in one.
- **ตำบล map** (F115): the explorer's left column, a ตำบล picker, not a map coloured by data. Each ตำบล is a Leaf Accent fill at 25% outlined in Forest at 1.9px; hover and keyboard focus look the same, a thicker 2.7px line along the ตำบล over a 42% fill, with no focus box. The picked one is a Forest fill at 55% outlined in Forest Deep at 3.5px, 4.5px under hover or focus. While one is picked the others fade to a 10% fill with their outline at 70%, which keeps 3:1 on the page and on OSM's land, though not on its woods or water. From `lg` the map sticks 96px from the top of the screen while a longer panel scrolls by. On a touch screen one finger scrolls the page; +/− (44px) and a pinch zoom the map. The ตำบล's names (F124) go by zoom, not width: all 8 from zoom 10, below it only the picked one's, so a phone opens at zoom 9 with none. Each is Sarabun 600 at 13px in Forest Deep with a white halo, without the word ตำบล, centred on the ตำบล's centroid, which lies inside each of the 8 shapes of `song-tambon.geojson` (a centroid can fall outside a concave shape, so new boundaries need a look); it may cover OSM's own place names, takes no click (the ตำบล beneath does) and is hidden from screen readers, which hear the ตำบล's button.
- **Panel:** white, 9px, hairline border, 16px inside; holds a chart or a table.
- **Summary tile:** Paper at 40%, 8px, hairline border, 12px by 16px inside.
- **Fold:** a white 8px `<details>` whose 44px summary row reads Prompt 13px semibold and takes Paper on hover; it opens and closes smoothly (F92) and reads open without JavaScript.
- **Report hero:** white, 10px, with the 4px Leaf Accent rule on its left.
- **ค่าชั่วโมงล่าสุด in the Hero** (F112): the one figure of the Hero, on the Hero Forest art with no frame of its own. From `lg` it takes the tagline's place under "สอง." and its rule: "PM2.5 ชั่วโมงล่าสุด" at 13px, the value in Prompt bold 40px with "µg/m³", "ณ 14:00 น. · 5 ธ.ค. 2569" at 13px, then the bold link "ดูคุณภาพอากาศ ›", 44px tall, whose focus ring is Selection Mint (Leaf Accent's ring is 1.8:1 on Hero Forest). Below `lg` it is a short note at the strip's bottom left, all at 13px: the label and the bold value on one line, the time under them, the link beside them or, on the narrowest screens, under them. Selection Mint text, the labels at 75%, on the art's own ground so no dot of the pattern lies under a letter. No level, level colour or advice: the คุณภาพอากาศ section gives those. The figure stays smaller than the headline, which stays the page's LCP.
- **คำแนะนำสุขภาพ** (F113): the คุณภาพอากาศ frame's last row, its full width under the ค่าล่าสุด and the trend, a hairline above. A Prompt 16px semibold heading "คำแนะนำสุขภาพเมื่อคุณภาพอากาศ{level}", the level by GISTDA's name, then "(กรมควบคุมมลพิษ)" at 12px secondary, the name an underlined primary link to Air4Thai. กรมควบคุมมลพิษ's words in `body` secondary: each group's name in Forest Deep semibold over its sentence or its bulleted list, ประชาชนทั่วไป then ประชาชนกลุ่มเสี่ยง, side by side from `sm`; ดีมาก and มีผลต่อสุขภาพ have one group. No level colour on the text.

### Navigation
- **Masthead:** one white sticky bar with a hairline under it: the 44px Forest logo tile "S+", the name "Song Health Data Center" (Prompt bold, "Data Center" in Leaf Accent) over "ศูนย์ข้อมูลสุขภาพอำเภอสอง จังหวัดแพร่" in Sage Text, and three menu links. No hamburger, no anchor menu.
- **Menu links:** 13px Sage Text, 44px tall, a transparent 2px underline; the current section's link is Forest bold over a Leaf Accent underline and sets `aria-current`.
- **Footer:** white with a hairline above, one 12px Sage Text line: the site and the office.
- **Breadcrumb:** 12px metadata links, at least 24×24px and 44px on touch.

### Tables
A white panel (9px) with a Prompt caption, a mint head in Forest Deep, right-aligned tabular figures, and a `ScrollBox` when wide. Tight controls inside (a vaccine's name button) are at least 24×24px and 44px on touch.

### Charts
Hand-written SVG or HTML, no chart library. Every bar is `Bar` or `BarRect` from `src/components/dc/charts/Bar.tsx`, drawn at its real value in the built HTML, sliding from the old value to the new one (300ms) when the result changes. A chart is `role="img"` with an `aria-label`; a clickable chart is made of buttons whose names carry the values. The home page's comparison of ตำบล (F116): below `sm` each bar sits on a Mist track with its figure right-aligned in a column of its own; from `sm` there is no track and the figure follows the bar's end by 8px, sliding with it.

### PM2.5 levels
Calendar cells, bars and swatches take the air-level grounds; a day with no data takes the `HATCH` stripes; the key names each level and its range. Hourly values and forecasts take one Data Center colour instead.

### Loading and status
"กำลังโหลด…" followed by Mist skeleton blocks (9px) that fade and return until the data arrives. Status sits at the control or the section that waits; there are no toasts in the Data Center.

The home page's ค่าล่าสุด of PM2.5 keeps its place while GISTDA answers: Mist blocks (4px corners for a line, 9px for the chart, as F91's) in the rough shape of its lines and hourly chart, over the same lines left blank, so the column is as tall with values and nothing moves when they come. No "กำลังโหลด…" line: the blocks stand for one column, not a report. With reduced motion the blocks stay still. When a read fails, the column holds one line of `body` text in secondary, "ค่าล่าสุดจาก GISTDA ยังโหลดไม่ได้ · ดูที่ pm25.gistda.or.th", the site name an underlined primary link; the trend beside it keeps its width. A **ค่าค้าง** (F120) takes the same one line, "GISTDA ยังไม่มีค่าใหม่ตั้งแต่ {HH:MM} น. · {Thai date} · ดูที่ pm25.gistda.or.th", with no figure, level or hourly chart; the Hero keeps its tagline and the คำแนะนำสุขภาพ row is gone, as when a read fails. Both lines end in a text button, "ลองอีกครั้ง" (F121): bold primary with a 14px rotate icon, Leaf Accent and underlined on hover, 24px tall and 44px on touch. While its read waits the line stays, the button reads "กำลังโหลด…" in secondary at the same width (both labels share one cell), with no hover and a progress cursor, and a press does nothing (`aria-disabled`, so focus stays on it); the Hero keeps its tagline and no skeleton comes back. A value then takes the line's place and focus moves to the ค่าล่าสุด's heading; a failure or a ค่าค้าง brings its line back with the button.

The คำแนะนำสุขภาพ row under them waits as two Mist lines (4px corners), still with reduced motion; when a read fails the row is not there.

The Hero's ค่าชั่วโมงล่าสุด waits the same way on the dark ground: Selection Mint blocks at 20% (4px corners), still with reduced motion, over its lines left blank. When a read fails, or the build has no PM2.5, the Hero is as it was: the tagline from `lg`, no text in the strip below it, no error line.

## Do's and Don'ts

Each line restates a rule of SPEC §9.1 or CODING_STANDARDS §4; the section named in brackets is the source.

### Do:
- **Do** colour with `dc-*` tokens and `white`, named for their use after V7.6 [CS §4].
- **Do** set headings in `font-prompt` and text in `font-dc`, with `tabular-nums` for numbers that change or are compared [SPEC §9.1].
- **Do** keep text at 12px or more, and explanatory text at 14px [SPEC §9.1, F89].
- **Do** make buttons, inputs and selects 44px tall (`h-11`/`min-h-11`) at every width, and tight controls in charts, sentences and tables at least 24×24px and 44px on touch (`pointer-coarse:`) [CS §4, F95].
- **Do** pass WCAG AA (text 4.5:1, large text and needed graphics 3:1), measured with `npm run dc:contrast` and `npm run dc:check` [SPEC §9.1].
- **Do** give hover, focus and pressed states that match across pages; keep a selected row or card's colour on hover; make a disabled control `cursor-not-allowed opacity-50` with no hover [SPEC §9.1, CS §4].
- **Do** change colours on hover and focus with a named Tailwind transition (`transition-colors`), and move things with Motion's `m` under `LazyMotion`, durations from `src/lib/dc/motion.ts` [CS §4].
- **Do** let every motion answer the viewer, show which data changed, or show waiting, and stop movement for `prefers-reduced-motion` (a short fade may stay) [SPEC §9.1, ADR-0018].
- **Do** put wide tables in `ScrollBox`, give every table a `<caption>` and every control a label [CS §4].
- **Do** use `lucide-react` icons, imported one by one [CS §4].

### Don't:
- **Don't** use `brand-*` or Tailwind's palette colours in Data Center code, and don't use `dc-*` in PA [CS §4, ADR-0019].
- **Don't** write CSS beyond the tokens in `@theme`, or hex, `color-mix(` or arbitrary colour values outside `HATCH` [CS §4].
- **Don't** bring back R6's names (`dc-blue`, `dc-navy` and the rest) [CS §4, ADR-0012, ADR-0015].
- **Don't** use an air-level colour for text, hourly values or anything outside PM2.5 levels and their key [SPEC §9.1, ADR-0020].
- **Don't** use `font-sans` on a Data Center page [SPEC §9.1].
- **Don't** use `transition-all`, hand-written keyframes or tw-animate-css [CS §4].
- **Don't** add motion that plays on load, scroll reveals, numbers that count up, parallax, decorative loops, layout animation or page transitions [SPEC §9.1].
- **Don't** hide or shrink anything in the built HTML waiting for an animation; bars start at their real value [SPEC §9.1].
- **Don't** use toasts or sonner in the Data Center [SPEC §9.1, CS §4].
- **Don't** give the Masthead, Footer or `SkipLink` Motion, since `/pa` shares them [CS §4].
- **Don't** use emoji as icons, or add a chart or UI library [SPEC §9.1, CS §4].
- **Don't** let a page scroll sideways at any width from 320px [SPEC §9.1].

## PA

`/pa`, `/pa/{ปี}` and `/sync` are PA's own code. PA's files change only within CODING_STANDARDS §1, so this section records what they show; it is not a brief for redesigning them.

**Frame.** `/pa` and every `/pa/{ปี}` sit under the Data Center's Masthead (where "PA Dashboard" sets `aria-current`) and Footer, wrapped in the `dc` class so the frame keeps its focus ring and Sarabun (ADR-0019, F97). PA's own header (its name, "อัปเดตล่าสุด", the ปีงบประมาณ) stays under the Masthead, which does not cover the sticky head of PA's table. `/sync` has neither frame. The page behind PA and `/sync` is `neutral-50` with `neutral-900` text.

**Colors.** PA uses `brand-*`, `accent-*`, `neutral-*` and the status scales `success-*`, `error-*`, `warning-*`, `info-*`, never `dc-*`. Their values are V7.6's tones (F98): `brand-*` is the green whose steps 50, 500, 600, 700 and 800 equal Selection Mint, Leaf Accent, Forest, Hero Forest and Forest Deep; `accent-*` and `info-*` are Pyramid Teal's hue; `neutral-*` is the green grey whose 50, 100, 200, 500 and 800 equal Paper, Mist, Hairline, Sage Text and Forest Deep; `warning-*` is built on Goal Gold. Steps 50–200 are grounds and borders, darker steps text; `neutral-400` is for icons and outlines (3:1 on white) and text takes 500 or darker.
- **ผ่าน stays green, ไม่ผ่าน stays red.** `success-*` is the green one step lighter than `brand-*`, so `success-600` is the Data Center's ผ่าน; `error-*` is a lower-chroma red, its 600 darker than `success-600` so the two differ without the red cone. A ผ่าน cell and a ไม่ผ่าน cell take the 50 and 100 grounds.
- `/sync` also uses Tailwind palette colours in `src/app/sync/page.tsx`, moved to steps that pass AA in #377 (SPEC §12.1).

**Typography.** Headings, card titles, the year menu and the summary stats take `font-prompt`. PA's body text shows the browser's own Thai font, not Sarabun (SPEC §11): `font-sans` has no Sarabun where it resolves, and the `font-[family-name:var(--font-geist-sans)]` on PA's `<main>` names a variable nothing sets. PA keeps its own sizes; the 12px floor of SPEC §9.1 is for Data Center pages.

**Elevation & Shapes.** Unlike the Data Center, PA lifts its cards: white with a `neutral-200` border and `shadow-sm`, 12px corners for summary cards, lists and table blocks, 8px for a KPI card; the open filter panel is 16px with `shadow-lg`, and `/sync`'s panels and dialogs take `shadow-md` and `shadow-xl`. Badges are 6px with a tinted ground and a one-pixel ring of their own hue.

**Components.** KPI cards, the KPI table (a sticky head, and a `brand-600` title bar per category when several are in view), the summary stat cards, the dashboard filter, the detail modal, and sonner toasts for status on `/pa` and `/sync`. PA does not use Motion.

**Don't** use `dc-*` in PA, and **don't** change a PA file beyond CODING_STANDARDS §1; a finding whose fix goes past it goes to `/grill-with-docs` first (`docs/agents/impeccable.md`).
