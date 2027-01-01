# AI Design System Dojo — merged edition

A static study academy that takes you from *“what is AI, really?”* to designing production AI systems that fail safely. It connects AI literacy to architecture, evidence, security, reliability, governance and unit economics—with hands-on practice throughout. It merges two lineages into one continuous, belt-tracked path:

- **AI Literacy Lab** (white → green belts) — the SEAME strands, rules vs learning, k-NN, the
  engine-model-application stack, bias mechanisms, the confusion matrix and the accuracy trap, privacy
  and the two unpriced costs. Nine foundations units, each pairable with a live lab.
- **AI System Design Dojo** (blue → black belts) — nine halls of production discipline: control plane,
  retrieval, agents, idempotency, inference, evaluation, security, economics, observability. Each hall
  pairs a tight lesson plan (diagrams, deep dives, grids, prompts, Python + TypeScript engines) with a
  long-form textbook chapter: key terms, worked examples, named patterns and anti-patterns, interview
  questions with their traps, and XP-bearing takeaways.

Around the curriculum:

- **Belt progression with XP** — read halls (+25), units (+10), drills (scored), quizzes (10/correct),
  internals checkpoints (+15). The belt chip in the topbar is earned, never declared; progress lives in
  `localStorage` (`adsd.progress.v1`), no accounts, no telemetry.
- **Five incident drills** with evidence panels, flow-panel state machines, scored decisions and postmortems.
- **16 architecture decision records** (`/decisions/`, full records at `/adr/`) with module filters and
  supersession chains.
- **Live labs** — k-NN playground, bias simulator, threshold explorer, rule chatbot, 12 calculators and
  the KV-cache lab. Deterministic seeds, fully offline.
- **A data-internals wing** (`/internals/`) — twelve animated database lessons (B+tree splits, hash-join
  spills, deadlock cycles, WAL crash recovery, MVCC visibility, buffer pools…) ported from the
  DB-Internals scene engine: every frame is a pure-data `SceneSpec`, played back by a generic SVG
  renderer with a CSS-transition animation contract, beat-marked scrubbing, telemetry, per-engine lens
  notes and grounded sources. A11y-clean and reduced-motion aware.
- **9 capstones**, the **16-row trade-off arena**, a **22-item problem bank** plus **54 interview
  flashcards** in the grading hall, a merged **glossary** (~140 terms), learning paths, failure playbook,
  field guide, design grader, references and a whole-corpus **⌘K search** overlay.
- **Claims registry** — every figure is *illustrative* unless a page cites a checked claim
  (`src/data/claims.ts`), audited for staleness on every build.

## Stack

- **React 19 + Next.js 16** (App Router, `output: "export"` static HTML)
- **Tailwind CSS v4** + shadcn/ui primitives; the “Ink & Iris” editorial palette (Newsreader / Inter /
  JetBrains Mono, self-hosted via fontsource) is plain CSS variables mapped onto the semantic tokens,
  WCAG-AA tuned for both themes
- **mermaid** for the themed figure galleries; the hand-drawn flow-panel renderer parses the same
  mermaid sources into typed node chains
- **vitest** for logic and content invariants (80 tests), **Playwright + axe-core** for the
  every-route-in-both-themes a11y gate
- Day/night via `data-theme` + `adsd.theme`, with a no-flash inline script

## Develop

```bash
npm ci
npm run dev        # local dev server
npm test           # unit + invariant tests
npm run lint
npm run typecheck
npm run build && npm run verify
npm run e2e        # axe + render checks against a built site (221 checks)
node scripts/audit-claims.mjs   # warnings when checked claims go stale
```

## Publish to GitHub Pages

`.github/workflows/pages.yml` builds, tests, verifies asset paths and deploys `out/` to Pages on push to
`main` (Settings → Pages → Source: GitHub Actions). The workflow passes
`NEXT_PUBLIC_BASE_PATH=/<repo-name>` automatically and the post-build verifier fails CI on any
out-of-base asset reference.

## Layout

- `src/data/foundations.tsx` — the white→green belt units (edit prose here)
- `src/data/*-book.ts` — the long-form hall chapters; `*-deep.ts` the deep dives; `<id>.ts` the lesson plans
- `src/data/meta.ts`, `src/data/quiz.ts`, `src/data/module-extras.ts` — the merged-academy metadata
- `src/lib/progress.tsx`, `src/lib/belts.ts` — XP/belt store; `src/lib/case-registry.ts` — drills
- `src/internals/` — the ported animated-diagram engine (types, scenes, tracks, SceneRenderer, player)
- `src/components/hall-page.tsx` + `hall-view.tsx` — the hall renderer shared by `/halls/[id]` and `/modules/[id]`
- `src/lib/*` — the code you can run and read: calculators, routers, ledgers, SLO math, search
- `e2e/`, `scripts/` — accessibility gate, build manifest and verification

Knowledge is only dangerous when it is unverifiable, so the claims registry and the stale-claim audit
run in CI. PRs welcome — with prose, not marketing.

## Expanded use-case architecture cookbook

The `/patterns/` route adds a searchable, domain-filtered architecture cookbook with 40 practical patterns spanning:

- Enterprise knowledge work, support copilots, document intake and contract review
- Commerce discovery and personalized onboarding
- IT service desks, incident response, SRE runbooks and data-quality triage
- Code review, modernization and test generation
- Natural-language analytics, research synthesis and synthetic data
- Clinical documentation and literature evidence workflows
- Fraud investigation and financial-close reconciliation
- Demand planning, procurement and citizen-service navigation
- Adaptive education, content studios, multi-agent research, voice and edge AI

Each pattern includes a fit statement, reference flow, security/operational controls, outcome measures, a characteristic failure mode and a worked example. These are design prompts rather than prescriptive blueprints: validate each against the actual workload, threat model, legal context and operating model.

The failure playbook has also been extended with additional scenarios covering tenant isolation, atomic publication, delegated-agent privileges, durable checkpoints, ambiguous intent, operation reconciliation, fairness under load, cancellation, benchmark leakage, judge calibration, memory authorization, egress controls, telemetry redaction, multi-agent economics and sampling bias.

The references page now includes recent architecture guidance from AWS, Google Cloud and Microsoft on agentic-system design, graduated autonomy, security, evaluation and observability. These vendor sources are explicitly presented as guidance to evaluate—not as independently verified universal rules. The project’s checked-claim registry remains the authority for numeric claims used elsewhere in the curriculum.

### New route

- `/patterns/` — searchable architecture cookbook; filter by domain or search across use cases, flows, controls and examples.


## 2027 academy and homepage refresh

The homepage now presents a responsive six-stage learning journey (understand → architect → prove → contain risk → operate → make trade-offs), with dedicated entry points for Foundations, the nine halls and Architecture Decision Records. The hero layout is rebuilt as a two-column editorial introduction plus a journey map; its actions wrap safely on narrow screens, and the Decision Records route is a first-class hero action. Below the hero, four learning outcomes explain the academy’s progression from conceptual understanding to dependable operations.

The architecture cookbook now contains **40 use-case patterns across 14 domains**, including clinical documentation, medical evidence synthesis, KYC investigation, financial close, citizen-service navigation, formative tutoring, rights-aware content transformation, predictive maintenance, regulatory change monitoring, federated enterprise search, API integration building and returns/warranty triage. Search now includes failure modes and outcome measures. The page adds a reusable production design-review sequence and an example evaluation contract for permission-aware enterprise assistants.

The research shelf now includes the NIST Generative AI Profile, OWASP LLM Application Top 10 (2025), OWASP GenAI resources, and current practitioner material on agent delivery and multi-agent research. These are guidance and research inputs—not claims that a particular implementation is compliant or safe. See `/references/` for annotations and source links.


## 2027 experience and curriculum update

The homepage now uses a clearer learning promise—understand AI, then engineer systems people can trust—and a focused two-action hero (Start learning and Explore the nine halls); the Decision Records CTA has been removed from the hero while the full decision-records content remains available through site navigation and contextual links. The primary navigation moves to a second full-width row on wide-but-constrained desktop viewports, preventing the final navigation links from being clipped between the wordmark and utility controls. Hero actions wrap deliberately at narrow widths.

The architecture cookbook now includes additional worked patterns for meeting intelligence, claims evidence triage, visual quality inspection, supplier due diligence, proposal generation, multilingual content operations, accessibility remediation, public-service correspondence and model/prompt release management. These additions emphasize evidence lineage, permission boundaries, human approval, operational measures and explicit failure modes.

The reference library has also been extended with current OWASP RAG pipeline security guidance and agent control-plane / graduated-autonomy resources. See `/references/` for the annotated reading list.


## 2027 mission-led learning update

The hero now keeps its primary actions focused on starting the curriculum and exploring the nine halls. The Decision Records action has been removed from the hero CTA row; the decision-records route, navigation destination and chapter cross-links remain intact. A new mission-led section offers four practical entry paths: ground an enterprise assistant, automate a business workflow, harden a system before launch, and make a system production-ready.

The searchable architecture cookbook adds eight worked patterns: prior-authorization evidence packaging, clinical inbox/results routing, inventory exception resolution, security alert investigation, natural-language data product discovery, returns-fraud review, API integration implementation and policy exception workflows. These entries make explicit the boundary between model-generated analysis and authoritative systems, approval, deterministic policy enforcement and accountable human decisions.

The research shelf adds production architecture and reliability guidance from AWS and Google Cloud, including modular decomposition, reliability objectives, governed agent loops, adversarial hardening and feedback operations. See `/references/` for annotated source links.
