# impeccable

How the `impeccable` skill works alongside the matt workflow (`/grill-with-docs` → `/to-tickets` → `/implement`) on the Data Center, `/pa` and `/sync`. Decided in the grill of 9 Dec 2569 (F108, #426); the reason DESIGN.md sits below SPEC is ADR-0021. What this file says `impeccable` does was read from its v4.13.1 files in `~/.claude/skills/impeccable/` on 9 Dec 2569 (`SKILL.md`, and in `reference/`: `init.md`, `document.md`, `critique.md`, `audit.md`, `live-setup.md`, `generate.md`, `hooks.md`, and from the Track Q retro `distill.md`, `craft.md`, `doctor.md`); after an upgrade, check those before relying on it.

## Authority

- SPEC §9 and the ADRs are the contract for the look. DESIGN.md at the root is a record derived from the code (`@theme` in `src/app/globals.css` and the components in use), made by `/impeccable document` (F109). When DESIGN.md, `impeccable`'s advice or its detector disagree with SPEC, an ADR or CODING_STANDARDS, those win.
- One DESIGN.md covers both: the Data Center's `dc-*` tokens, and PA's part, which uses `brand-*` in the V7.6 tones and never `dc-*` (ADR-0019).
- A ticket that changes a token or the look updates DESIGN.md in the same PR: CODING_STANDARDS §4 has the rule, and `npm run lint` checks the colours.
- The designs in `docs/reference/` stay the look reference, as CLAUDE.md's docs map says.
- PRODUCT.md holds the product facts `impeccable` asks for (made by `/impeccable init` in F108) and points to README, GLOSSARY and SPEC for the rest. It records no colours, fonts or look.

## Scope

- Pages: the Data Center, `/pa` (and `/pa/{ปี}`) and `/sync`. `critique` and `audit` may look at any of them.
- PA's files, `/sync`'s included, change only within the exceptions CODING_STANDARDS §1 lists. A finding whose fix goes past them stops the ticket: take it to `/grill-with-docs`, which writes an ADR that widens §1 before any edit.
- Open `/sync` with `npm run dc:sync-local`, which runs against the GAS of the test harness. `npm run dev` saves to the production GAS.
- Audit a built page served from `out/` as page-checks.md "A Playwright script in the scratchpad" serves it.

## Files

`.impeccable/` is in `.gitignore` as a whole folder: config, `design.json` (DESIGN.md's sidecar), critique and audit reports, `live/`, `mocks/`, `review/`, `surfaces/`. Only DESIGN.md and PRODUCT.md are committed, whatever `init`'s wrap-up says about committing files under `.impeccable/`. A critique or audit result worth keeping goes into an issue or the PR body.

## Commands

| Group | Commands | Rule |
|---|---|---|
| Use in a ticket | `critique`, `audit`, `polish`, `layout`, `typeset`, `clarify`, `adapt`, `harden`, `optimize`, `onboard`, `shape`, `document`, `doctor` | Within the ticket's scope and the files it may change · `doctor` reports first, and its repairs leave the hook off |
| Grill first | `bolder`, `quieter`, `colorize`, `delight`, `overdrive`, `animate`, `extract`, `distill`, and new work (`craft`): a new look or a replaced visual world | Each changes the design system, moves away from V7.6, touches ADR-0018's motion rules or removes what SPEC §9 puts on a page (Track O decided the report pages' declutter), so it needs `/grill-with-docs` and an ADR before a ticket runs it |
| Unused | `live`, `generate`, `npx impeccable login` | `live` and `generate` inject a script into the app's code while it runs on a dev server, where `npm run dev` talks to the production GAS · `login` sends critiques and audits to an outside account |

`init` asks to sign in when not signed in; skip that line.

## `audit` in `/implement`

A ticket that changes what ผู้ชม or ผู้ดูแล see in `src/app/(dc)/` or `src/components/dc/`, or on `/pa` or `/sync` within the scope above, runs `/impeccable audit <page>` on each page it changes, after `tdd` and before `code-review`.

- Fix the findings that fall inside the ticket's scope, in the same ticket.
- Record every finding in the scratchpad file that the PR body quotes: the PR's Evidence lists the findings fixed and the findings left out of scope (pr-body.md).
- A detector finding that contradicts SPEC or an ADR is a false positive: note it with the section it contradicts.
- `audit` ends with `audit-storage write <target>`, which takes the page's file, not its route: `src/app/(dc)/page.tsx` for `/`. Given `/`, it errored in each of F112–F117.
- Detector findings already measured as no problem; an audit notes them by this line, without measuring again:
  - The Hero's tagline (`Hero.tsx`) at 1.1:1: the detector does not see the SVG behind it; `dc:contrast` measured 5.56:1 (critique of 9 Dec 2569).
  - Leaflet's two attribution links on the map of `/`: `dc:contrast` measured 4.89:1, and SPEC §9.1 leaves Leaflet's text out of its rules.
  - `low-contrast` 2.3:1 on the numbers at the end of the comparison bars of `/` (`button.relative.grid…`, #153d32 on #177a5f): the detector reads the bar's colour behind them; `dc:contrast` measured 12.03:1 (Track S).
  - `cramped-padding` on the Hero's PM2.5 bar (`div.flex.flex-wrap` under `div.relative.lg:mt-4`): its padding is SPEC §9.2 and ADR-0020's (Track S).
  - `design-system-font-size` on the 28–56px steps of the figures: the stat steps of SPEC §9.1 (Track S). F121 served `main`'s build to show these three were there before it.

## Outside a ticket

- `critique` runs when the user asks for it. Its findings go to `/grill-with-docs`, then `/to-tickets`. The grill ends on a table with a row for every finding ID of the critique and what became of it (a ticket, kept as it is, or dropped, each with why): the grill of 9 Dec 2569 ended without asking about the critique's finding F15.
- `shape` runs during the grill of a new page, before its tickets exist.

## Page modes

`impeccable` keeps a page's mode in `.impeccable/surfaces/`, which git ignores, so the modes live here. Name the mode when a command asks for it.

| Mode | Pages |
|---|---|
| Read | `/`, `/reports/{id}`, `/reports/population`, `/reports/pm25` |
| Operate | `/reports`, `/pa` and `/pa/{ปี}`, `/sync` |

## Hook

The design detector hook stays off: `impeccable hooks on` is not run. Reconsider after `audit` has run in 2–3 tickets.

## Cautions

- JavaScript budget: `JS_BUDGET` in `src/scripts/dc-budget.mjs` (SPEC §9.6, ADR-0018); `npm run dc:budget` prints each page's figure against it. The LCP gates of SPEC §9.6 did not change, so a fix that adds JavaScript still runs `npm run dc:lcp`.
- `impeccable context` prints each kind of `CONTEXT_STALE` once per project, then stays quiet about it (seen in F109, 9 Dec 2569), keeping the time in `~/.impeccable/staleness-check.json`. To check again after editing DESIGN.md, write `.impeccable/design.json` again too (else it reports `design-sidecar-stale`), and delete this repo's entry in that file.
- Contrast is measured with `npm run dc:contrast` and `npm run dc:check` (SPEC §9.1). `impeccable`'s contrast reads are a hint; those two are the evidence.
