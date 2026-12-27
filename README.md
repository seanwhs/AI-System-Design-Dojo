# AI System Design Dojo

A static, textbook-style site for designing production AI systems that fail safely — built as a study
companion for senior AI/ML system design interviews and real design reviews.

Nine connected chapters (control plane, retrieval, agents, idempotency, inference, evaluation, security,
economics, observability), each pairing a tight lesson plan with a long-form textbook chapter: key terms,
worked examples, named patterns and anti-patterns, interview questions with their traps, and takeaways.
Around them sit:

- **16 architecture decision records** (`/adr/`) — context, decision, consequences, alternatives that lost,
  with supersession chains and per-chapter cross-links.
- **A themed mermaid diagram gallery per chapter** — request paths, state machines, admission flows,
  containment zones — plus per-module lesson diagrams and capstone reference designs.
- **12 live calculators** plus the KV-cache lab, a trade-off arena, and a design grader.
- **5 incident drills** (destructive retry, grounding regression, contradiction, silent drift, overload
  collapse) with evidence, decision steps, scored walkthroughs and postmortems.
- **9 capstone briefs** with invented constraints, rubric pointers and reference designs.
- **An annotated references page**, five learning paths, a glossary generated from every chapter’s key
  terms, and whole-corpus search.

> Every figure on the site is **illustrative** unless the page cites a checked claim. Each module page opens
> with the exact claims that were verified against their sources and when — treat everything else as
> unverified. See `src/data/claims.ts`.

## Stack

- **React 19 + Next.js 16** (App Router, `output: "export"` static HTML)
- **Tailwind CSS v4 + shadcn/ui** primitives only (`src/components/ui` is unmodified shadcn); the theme is an
  “Ink & Iris” editorial palette with `next/font` (Newsreader display serif, Inter body, JetBrains Mono)
- **mermaid** for diagrams, **vitest** for logic tests, **Playwright + axe-core** for route and accessibility e2e
- Day/night toggle: `data-theme` on `<html>`, persisted in `localStorage`, with a system-preference default
  and a no-flash inline script. Light/dark palettes are plain CSS variables — no `next-themes` dependency.

## Develop

```bash
npm ci
npm run dev        # local dev server
npm test           # unit tests (src/lib)
npm run e2e        # a11y + render checks against a built site
node scripts/audit-claims.mjs   # warnings when checked claims go stale
```

## Publish to GitHub Pages

The included `.github/workflows/pages.yml` builds, tests, verifies asset paths and deploys `out/` to
Pages on every push to `main`; set **Settings → Pages → Source: GitHub Actions**. No basePath changes are
needed: the workflow passes `NEXT_PUBLIC_BASE_PATH=/<repo-name>` automatically, and the post-build
verifier fails the CI if any route references an asset outside that base path.

```bash
NEXT_PUBLIC_BASE_PATH=/<repo-name> npm run build   # out/ then contains the deployable site
npm run verify
```

## Layout

- `src/data/*-book.ts` — the long-form chapters (edit prose here; every page renders it through `src/components/book.tsx`)
- `src/app/modules/*` — lesson plans: diagrams (mermaid), section bullets, grids, prompts, worked code
- `src/lib/*` — the code you can run and read: calculators, routers, ledgers, SLO math, search — fully unit-tested
- `examples/*.py` — Python mirrors of each module’s core mechanism
- `e2e/`, `scripts/` — accessibility gate, build manifest and verification

Knowledge is only dangerous when it is unverifiable, so the claims registry and the stale-claim audit
run in CI. PRs welcome — with prose, not marketing.
