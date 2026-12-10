# Product

<!-- impeccable:product-schema 1 -->

Song Health Data Center (สสอ.สอง) and PA Dashboard (คปสอ.สอง). This file holds what `impeccable` needs about the product and points to the docs that already hold the rest: [README.md](README.md) for the pages and the system, [GLOSSARY.md](GLOSSARY.md) for the terms, [SPEC.md](SPEC.md) for the contract. The look lives in DESIGN.md, SPEC §9 and the ADRs, not here. How `impeccable` is used in this repo: [docs/agents/impeccable.md](docs/agents/impeccable.md).

## Platform

web

## Users

- **ผู้ชม** (GLOSSARY): everyone who opens the Data Center or PA without signing in, health staff and members of the public alike.
- **PA** (`/pa`): คปสอ.สอง, the district health coordinating committee, reading its KPIs.
- **`/sync`**: ผู้ดูแล, staff who hold the PIN.

## Product Purpose

- Show the health data of อำเภอสอง, จังหวัดแพร่, over the last 5 ปีงบประมาณ.
- Show PA's KPIs.
- Let ผู้ดูแล upload files and sync the data on `/sync`.

## Capabilities and Constraints

- Text on the pages is Thai, in the terms of GLOSSARY.md.
- Every number on a page comes from HDC, stat.bora (กรมการปกครอง) or GISTDA, and every claim from those sources or the docs above. The reference designs in `docs/reference/` carry mock numbers; those stay in the reference designs.
- A page's JavaScript stays within its budget: `JS_BUDGET` in `src/scripts/dc-budget.mjs` (SPEC §9.6, ADR-0018).
- SPEC and CODING_STANDARDS hold the rules; where `impeccable` advises otherwise, they win.

## Evidence on Hand

The data the site shows, and nothing more: HDC Open Data reports, ประชากรทะเบียนราษฎร from stat.bora, GISTDA's PM2.5. There are no testimonials, case studies or press.

## Accessibility & Inclusion

- WCAG AA contrast (`npm run dc:contrast`, `npm run dc:check`).
- Text no smaller than 12px.
- Tap targets at least 44px.
- Every page works at 360px wide.
