# Domain Docs

How the engineering skills should consume this repo's domain documentation when exploring the codebase.

This repo is **single-context**: one glossary and one ADR folder, both at the repo root.

## Before exploring, read these

- **`GLOSSARY.md`** at the repo root.
- **`docs/adr/`**: read ADRs that touch the area you're about to work in.

If either is missing, **proceed silently**. Don't flag its absence; don't suggest creating it upfront. The `/domain-modeling` skill (reached via `/grill-with-docs` and `/improve-codebase-architecture`) creates them lazily when terms or decisions actually get resolved.

## File structure

```
/
├── GLOSSARY.md
├── docs/adr/
│   ├── 0001-keep-gas-sheets-static-stack.md
│   └── 0002-cloudflare-pages-hosting.md
└── src/
```

## Use the glossary's vocabulary

When your output names a domain concept (in an issue title, a refactor proposal, a hypothesis, a test name), use the term as defined in `GLOSSARY.md`. Don't drift to synonyms the glossary explicitly avoids (its `เลี่ยง` column).

If the concept you need isn't in the glossary yet, that's a signal: either you're inventing language the project doesn't use (reconsider) or there's a real gap (note it for `/domain-modeling`).

## Flag ADR conflicts

If your output contradicts an existing ADR, surface it explicitly rather than silently overriding:

> _Contradicts ADR-0007 (per-year sheets), but worth reopening because…_

## Keep what a decision cites

When a grill ends, copy every file a decision cites (a downloaded script, a CSV, a log of a measurement) into `.wizard/<topic>/` and name that path in the ADR or the spec issue. A statement about how an outside system behaves carries its source (CODING_STANDARDS §6). The Track P grill left GISTDA's `main.c066d88f.js` in a session scratchpad, and F100 searched old session logs for it and downloaded it again to cite ADR-0020's colours and rounding.
