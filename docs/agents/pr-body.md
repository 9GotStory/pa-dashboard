# PR body

The `pr` skill gives the headings: Summary, Evidence, Merge Danger. This file is how far each one goes here, because the merge is decided from the PR alone. Write from this skeleton; it replaces reading earlier PR bodies, whose one figure used here is `dc:budget` (below). The body is in Thai with GLOSSARY.md terms; code, commands and file names stay as they are.

Done when every acceptance check of the ticket has its own line of evidence, every review finding and every `impeccable audit` finding is marked fixed or kept, and `node src/scripts/check-glossary.mjs --file <body>` passes.

## Collect the evidence as it happens

Keep a file in the scratchpad and append what Evidence will quote when it happens, each with the SHA it ran on (`git rev-parse --short HEAD`, plus `with uncommitted changes` when there were): `npm test` counts before and after (Before: run on `main`'s SHA right after branching, before the first edit; F121 checked `main` out again mid-PR for it), `dc:budget` before and after (Before: page-checks.md, the paragraph on `dc:budget`), the build, each acceptance check, each `impeccable audit` finding and each review finding and what became of it. A compaction drops these from context.

## Skeleton

```markdown
## Summary

One paragraph: what now exists, and the SPEC or SCHEMA sections it follows.

Diff-style trees or pseudocode of the new flows, then a tree of the changed
files with one comment each.

ต่างจาก issue #n: what differs and why, or "ไม่ต่างจาก issue #n".

ส่วนเล็กที่ไม่อยู่ใน SPEC: the small decisions the docs leave open, each with
its reason. A decision of the user's that goes against SPEC's wording, and a
fact of SPEC or FEATURES that the build disproves, edits that doc in this PR
(FEATURES "กติกา"), and this part names the section.

## Evidence

- **Before (`main` <sha>):** behaviour, `npm test` counts, `dc:budget`.
  **After (<sha>):** the same measures, plus lint, typecheck and build. Each
  check quoted below names its SHA; `dc:check` and `dc:lcp` ran on the PR's
  head.

The new tests as pseudocode in a text block, and where their expected values
come from (CODING_STANDARDS §5).

Each acceptance check of FEATURES F## in a text block: its number, ผ่าน or not,
what ran and what it showed. Before and after screenshots, saved in
.wizard/<ticket>/shots/: with the user's go-ahead and Chrome open, uploaded
(page-checks.md "Screenshots on GitHub") and shown here; otherwise each
described in words with its path.

impeccable audit (a ticket that changes what ผู้ชม or ผู้ดูแล see,
docs/agents/impeccable.md):
the pages audited, then each finding fixed (with the commit) and each finding
left out of the ticket's scope or contradicting SPEC or an ADR (with the
section).

code review:

- **Standards:** hard violations, then what was fixed (with the commit) and
  what was kept (with why).
- **Spec:** the same.

## Merge Danger

**Door:** two-way or one-way, and how to undo it.

**Blast Radius:** one word, then what changes and what stays the same on each
surface, PA included.

ยังไม่ได้ตรวจ: what nobody has checked yet, such as what needs production data,
a later ticket, or CI.

Closes #n

🤖 Generated with [Claude Code](https://claude.com/claude-code)
```

## Show the body

Write the body while `dc:check` and `dc:lcp` run in the background, then print the whole body in the reply, not a summary of it, and ask once to push and open the PR: in F110 the user ran `/pr` again to see it, and in F125 the user answered twice, once to write the body and once to open the PR.

## After `gh pr create`

CI's `build_check` starts a few seconds after the PR opens and takes 6–9 minutes. Wait in the background (`run_in_background`), on the run of the commit the PR carries:

```sh
sha=$(git rev-parse HEAD)
until id=$(gh run list --commit "$sha" --workflow ci.yml --json databaseId --jq '.[0].databaseId') && [ -n "$id" ]; do sleep 5; done
gh run watch "$id" --exit-status
```

`gh pr checks --watch` run before the check exists reports no checks and exits 0, which reads as green (F88).
