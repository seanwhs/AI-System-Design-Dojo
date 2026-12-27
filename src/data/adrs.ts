/** Architecture decision records for the system this textbook describes.
    ADRs are immutable once accepted: changing a decision means writing a new
    record that supersedes the old one. Dates use ISO format. Deciders are
    roles, not names. Every figure inside an ADR is illustrative unless it
    repeats a checked claim from src/data/claims.ts. */
export interface Alternative { name: string; whyNot: string }
export interface ADR {
  id: string; slug: string; title: string;
  status: "accepted" | "proposed" | "superseded";
  date: string; deciders: string[];
  modules: string[]; related: string[];
  supersededBy?: string; supersedes?: string;
  context: string[]; decision: string[];
  consequences: { gains: string[]; pains: string[] };
  alternatives: Alternative[];
  consult?: string[];
}
const a = (x: ADR): ADR => x;
export const ADRS: ADR[] = [
  a({
    id: "0001", slug: "config-as-data", title: "Route every model and prompt reference through versioned configuration",
    status: "accepted", date: "2025-10-06",
    deciders: ["Staff engineer", "Platform lead", "SRE lead"],
    modules: ["control-plane", "observability"], related: ["0002", "0013"],
    context: [
      "The first production feature hard-coded its model name and system prompt in application source. Changing either meant a code deploy; rolling back a bad prompt meant reverting code; and when support asked “which prompt answered customer X on Tuesday?”, the honest answer was “whatever was deployed, probably”. Nothing about the request path recorded which wording produced which answer.",
      "The failure review after a tone incident made the deeper problem explicit: the people best placed to improve a prompt (support leads, writers, analysts) had no safe lever, and the people with the lever (engineers) were spending deploy cycles on what was effectively copy-editing. Two engineers separately described the same incident as “a config change we shipped as a release”.",
      "We also knew from the retrieval chapter that answers, not just models, drift. Any system that cannot say which wording, model and retriever produced a given answer cannot correlate quality changes with their cause — so evaluation, support and cost analysis were all reading the same tea leaves.",
    ],
    decision: [
      "Every model identifier, prompt template, retriever profile, retry policy and routing rule becomes a versioned config object stored outside application code, addressed by a stable logical name plus an immutable version (“support-answerer@7”). Requests resolve names through the control plane at call time; responses log the resolved versions. Publishing a new version is a release-like act: staged rollout, canary slice, one-click rollback, audit log of who published what and when.",
      "The config registry owns three invariants. First, config is data with a schema: templates validate against their slot types before publication. Second, resolution is observable: every AI call emits the resolved bundle version as a span attribute. Third, rollback is the default escape hatch: any version can be re-pointed without a deploy, and the rollback path is rehearsed, not documented in theory.",
    ],
    consequences: {
      gains: [
        "Prompt and model changes move at review speed (minutes) instead of deploy speed (hours), and canary slices catch tone and grounding regressions before full traffic.",
        "Every stored answer carries the exact bundle version that produced it, which turns “quality moved” from a mystery into a diff against the previous bundle.",
        "Non-engineers can propose and stage versions in a review flow, so wording improvements stop queuing behind the release train.",
        "Incident response has one deterministic lever: re-point the alias, then investigate. The rollback drill is the same for prompts, models and routing weights.",
      ],
      pains: [
        "A new stateful system now sits in the hot path; the registry needs its own availability target, or every feature inherits its outage.",
        "Version sprawl is real: without a janitor job that retires stale versions, the registry becomes a junk drawer of almost-the-same prompts.",
        "Engineers lose the compiler’s help — a typo in a template slot now surfaces at validation, not at build time, so validation has to be genuinely good.",
      ],
    },
    alternatives: [
      { name: "Keep prompts in code but cut releases faster", whyNot: "Deploys get cheaper but remain deploys: no non-engineer access, no per-version telemetry identity, and rollback is a revert under pressure rather than a rehearsed lever." },
      { name: "Store prompts in the product database editable at runtime", whyNot: "Convenient until the first “temporary edit” ships to all tenants without review or audit; config with review, staging and log is the discipline the database option quietly skips." },
      { name: "Hybrid: prompts in code, only weights in config", whyNot: "Splits the deployable unit (see ADR-0002): a prompt is coupled to the model and retriever it was tuned against, so versioning them separately reintroduces the “which combination was live?” question." },
    ],
    consult: ["The control-plane chapter’s worked example", "The observability chapter on decision spans"],
  }),
  a({
    id: "0002", slug: "bundle-unit", title: "Ship prompts, model references and retrieval profiles as one versioned bundle",
    status: "accepted", date: "2025-10-27",
    deciders: ["Staff engineer", "Platform lead", "Evaluation lead"],
    modules: ["control-plane", "evals"], related: ["0001", "0010"],
    context: [
      "After ADR-0001 made each artifact versionable, the first quality incident arrived exactly as the retrieval chapter predicts: a model upgrade shipped alone, the prompt that was tuned for the previous model stayed put, and answers degraded in ways no single-artifact diff explained. The prompt had been written to steer a chattier model; the new model followed different instructions more literally and the blend read as curt.",
      "Post-mortem arithmetic was uncomfortable but clarifying: the change touched one artifact while its behavior lived in the interaction of three (prompt, model, retriever profile). Any scheme that versions them independently lets operations assemble combinations no evaluation ever saw. We were effectively rolling dice with other people’s combinations.",
    ],
    decision: [
      "The unit of release is the bundle: a prompt template, the model reference it was evaluated against, the retrieval profile it assumes, and the policy knobs (ceilings, refusal wording) it was graded with — one immutable version, one evaluation record, one rollout. Bundles are what the control plane resolves, what telemetry logs and what the eval gate signs off. You may not ship half a bundle; building a new bundle from existing parts is cheap and expected.",
      "Bundle versions follow the eval gate (ADR-0010): a bundle ships only with a passing gate run against the golden sets of every module it touches. Rollback re-points to the previous bundle — never to a loose part.",
    ],
    consequences: {
      gains: [
        "Every production behavior change corresponds to exactly one reviewed, evaluated, rollbackable unit — the “what changed?” question has a one-line answer.",
        "Combinations that were never evaluated become unrepresentable rather than discouraged, which is the only version of “no untested mixtures” that survives deadlines.",
        "Cost attribution gets cleaner: usage events carry bundle versions, so cost per successful task can be compared across bundles, not just across months.",
      ],
      pains: [
        "Slightly more ceremony for one-line wording tweaks — accepted, because those tweaks are precisely the ones that surprise us in production.",
        "Bundle storage and naming need care or “bundle-v41-final-2” jokes become load-bearing; naming is generated, never typed.",
      ],
    },
    alternatives: [
      { name: "Independent versioning with compatibility matrix", whyNot: "A matrix is a promise to evaluate every cell; cells are exactly what deadlines skip. One immutable unit is easier to make mandatory than a discipline over four mutable ones." },
      { name: "Single monolithic “app config” version", whyNot: "Coarse rollbacks punish unrelated teams: a routing fix would ship inside someone else’s prompt bundle. Bundles are the smallest unit that evaluates honestly." },
    ],
    consult: ["Control-plane chapter, rollout section", "Eval chapter, gate section"],
  }),
  a({
    id: "0003", slug: "hybrid-retrieval-default", title: "Default to hybrid retrieval (lexical + dense, fused) for answer products",
    status: "accepted", date: "2025-11-17",
    deciders: ["Staff engineer", "Retrieval lead", "Product lead"],
    modules: ["retrieval", "evals"], related: ["0004", "0016"],
    context: [
      "The first retrieval build was dense-only because embeddings “understood meaning”. It answered paraphrases beautifully and then failed a customer looking up an error code that appeared verbatim in one document: the lexical signal was gone, and the semantic neighbors that remained were confidently wrong. The inverse failure is just as real — pure keyword search misses every phrasing that does not share tokens.",
      "Neither failure is exotic. Support traffic mixes exact identifiers (codes, SKUs, stack traces) with fuzzy intent (“it keeps crashing when I upload”), and any single-retriever system bets the whole product on one query style. The eval chapter’s advice — measure recall@k by query type — exists precisely because the winner is workload-dependent, and workloads change.",
    ],
    decision: [
      "Answer products default to hybrid retrieval: BM25 over the text index and dense retrieval over the vector index, fused with reciprocal rank fusion, with a reranker in front when latency budget allows. Tenant scoping applies inside each retriever before fusion (never after), and the recall gate (ADR-0010’s golden sets, sliced by query type) must show the hybrid beat each single retriever on our traffic — not on a benchmark — before the default applies to a new product.",
      "The default is a starting posture, not a dogma: a product whose queries are provably one-shaped may drop a retriever, but the burden of proof sits with the product’s eval slice, not with reviewer vibes.",
    ],
    consequences: {
      gains: [
        "Exact-identifier questions and paraphrase questions both have a lane, which removes the largest class of “retrieval got dumber” tickets.",
        "Fusion dampens single-index incidents: a corrupted shard or a bad re-embedding degrades gracefully instead of silencing the product.",
        "The gate slice per query type gives us a standing measurement of which retriever earns its keep as traffic drifts.",
      ],
      pains: [
        "Two indexes to build, secure, migrate and delete — the dual-index migration tax of ADR-0004 is paid by design.",
        "Fusion weights are tunable and therefore blameable; without an eval slice, weight arguments become taste arguments.",
        "Latency budgets get tighter; the reranker lane needs admission control like any other expensive call.",
      ],
    },
    alternatives: [
      { name: "Dense-only with better embeddings", whyNot: "Better embeddings help paraphrases and cannot see exact tokens; the error-code class of failure is structural, not a quality dial." },
      { name: "Lexical-only with smarter query expansion", whyNot: "Expansion is another model call with its own failure modes, and it still loses on meaning-shift queries; we would be rebuilding dense retrieval badly." },
      { name: "Learned fusion from day one", whyNot: "Attractive once traffic justifies it; at launch we lack labeled pairs, and RRF gives the robust baseline the learned version must beat." },
    ],
    consult: ["Retrieval chapter, fusion section", "Eval chapter, recall gates"],
  }),
  a({
    id: "0004", slug: "shadow-embedding-migration", title: "Migrate embedding models with a shadow index and pointer cutover",
    status: "accepted", date: "2026-02-09",
    deciders: ["Retrieval lead", "Staff engineer", "SRE lead"],
    modules: ["retrieval", "observability"], related: ["0003", "0016"],
    supersedes: "0016",
    context: [
      "ADR-0016 (2025-11-20) approved re-embedding the whole corpus during a weekend maintenance window: stop writes, rebuild the vector index, verify spot checks, resume. The follow-up review found three assumptions that did not survive contact with reality. First, the corpus had doubled; the window was no long enough even before any hiccup. Second, writes cannot actually stop for a product whose tenants upload continuously — the “pause” was a fiction that would have silently dropped uploads. Third, spot checks verify anecdotes; only the shadow-comparison metrics verify the corpus.",
      "The migration risk is asymmetric: a bad index does not fail loudly, it quietly returns worse neighbors for weeks while everyone blames the model. A migration designed to be reversible is therefore cheaper than a migration designed to be careful.",
    ],
    decision: [
      "Embedding migrations run a shadow, never a window. Build the new index alongside the old on live traffic (dual writes, old index still serving), compare with the standing eval slice per tenant and query type, then cutover by re-pointing the retrieval profile pointer — a config operation with one-click rollback (ADR-0001). The old index stays warm for a soak period; deletes propagate to both; only after the soak and a final diff review does the old index get retired.",
      "The comparison that gates cutover is defined before the migration starts: recall@k on the golden sets, by tenant slice, with any regression over 2% requiring explicit sign-off from the product owner, not the team doing the migration.",
    ],
    consequences: {
      gains: [
        "Zero serving downtime and a rollback that is a pointer flip — the migration stops being a leap of faith.",
        "The dual-write period doubles as a rehearsal of ADR-0003’s dual-index posture, so the machinery has a second use after migration ends.",
        "Quality changes during migration are attributable: the diff isolates the embedding change from whatever else shipped that week.",
      ],
      pains: [
        "Double index storage and write amplification for the migration’s duration — budgeted in the economics chapter, not discovered there.",
        "Delete and update propagation must be exactly right or the indexes drift apart silently; the reconciliation job is part of the migration deliverable.",
        "Soak periods are boring and everyone will want to skip them; the runbook hard-codes the minimum soak so skipping is a decision, not an oversight.",
      ],
    },
    alternatives: [
      { name: "Maintenance-window rebuild (ADR-0016)", whyNot: "Superseded: assumes pausable writes and a window that scales with the corpus; fails quietly in exactly the ways above." },
      { name: "In-place re-embedding with versioned vectors in one index", whyNot: "Mixed-vector indexes make every query a coin flip on geometry; comparing cohorts inside one index also makes rollback murky — a pointer between whole indexes is cleaner." },
      { name: "Never migrate (embed once)", whyNot: "Concedes the embedding quality curve forever; the shadow design exists so migrations are boring enough to actually run." },
    ],
    consult: ["Retrieval chapter, migration section", "Domain graph: retrieval prerequisites"],
  }),
  a({
    id: "0005", slug: "bounded-loops", title: "Agents are bounded loops: code owns the loop, the model owns the step",
    status: "accepted", date: "2025-12-01",
    deciders: ["Staff engineer", "Platform lead", "Security lead"],
    modules: ["agents", "idempotency", "security"], related: ["0006", "0011"],
    context: [
      "The naive agent demo — model decides when to stop — fails in production in three boring ways: it loops (the retry drill’s rebuild-that-would-not-finish is one instance), it overspends (context grows every step, and cost per task follows), and it stops for the wrong reason (a fluent summary that has nothing to do with progress). None of these are model-quality problems; they are control problems, and control belongs in code.",
      "The security review added the sharper constraint: any loop whose continuation depends on text a model produced is a loop an injected instruction can steer. The lethal trifecta chapter is explicit — private data plus untrusted content plus a communication channel equals exfiltration — and an unbounded loop is a channel.",
    ],
    decision: [
      "Every agent runs inside a deterministic scaffold: the code owns step counting, budgets, stop conditions, tool permissions and escalation; the model proposes the next step within that frame. Loop bounds (max steps, max tokens, wall clock, spend) are code constants reviewed like security controls, and every bound violation ends the run with a typed result the caller can branch on — never with a model-written apology.",
      "Escalation is a first-class outcome: when the model cannot proceed within bounds, the run hands state to a human (or a queue) rather than improvising. The scaffold records every step, tool call and result, so a completed run is auditable end to end.",
    ],
    consequences: {
      gains: [
        "Runaway behavior has a hard ceiling by construction; the failure mode becomes “task not completed” instead of “task completed wrongly forever”.",
        "Cost per task is predictable enough to price — the amplification calculator’s inputs are the scaffold’s constants, not guesses.",
        "Injection steering loses its infinite horizon: a stolen step still lands inside the scaffold’s permissions and bounds.",
      ],
      pains: [
        "Some elegant tasks genuinely need more steps than the bound allows; the answer is decomposition, which is real design work per task family.",
        "The scaffold itself is code to maintain, test and version — the idempotency module’s gateway is its most delicate part.",
        "Escalation volume must be watched: bounds set too tight flood the human queue, which is its own reliability incident.",
      ],
    },
    alternatives: [
      { name: "Model-decided termination with soft prompts (“stop when done”)", whyNot: "Prompted discipline is a hope, not a control; the retry drill shows the specific shape of the failure and its per-retry cost." },
      { name: "A second supervisor agent watching the first", whyNot: "Doubles spend and moves the problem: the supervisor is itself an unbounded text process with the same stop-decision weakness." },
      { name: "No agents until models improve", whyNot: "Throws away the workflows that already work under bounds; the scaffold design is how we get value without betting the pager on model virtue." },
    ],
    consult: ["Agents chapter, bound taxonomy", "OWASP excessive-agency note (references)"],
  }),
  a({
    id: "0006", slug: "idempotency-keys-everywhere", title: "Every mutating tool call carries a client-generated idempotency key",
    status: "accepted", date: "2025-12-08",
    deciders: ["Platform lead", "Staff engineer", "Payments lead"],
    modules: ["idempotency", "agents"], related: ["0005", "0007"],
    context: [
      "Retries are not an edge case in agentic systems; they are the weather. Timeouts, connection resets, scheduler preemptions and human re-approvals all re-execute code paths, and the caller often cannot tell whether the first attempt landed. The retry drill dramatizes the worst case (a destructive operation restarted because its timeout was mistaken for failure), but the ordinary case — double refunds, duplicate bookings — is common enough to have its own support macro.",
      "The AWS builders’ library guidance we checked reduces to two moves: the caller mints an idempotency key per logical operation, and the callee records the key and applies the effect as one atomic operation. Both halves matter; a key without atomic persistence is a suggestion.",
    ],
    decision: [
      "The tool gateway requires an idempotency key on every mutating call: no key, no execution — the request is rejected with a typed error the agent scaffold (ADR-0005) treats as its own bug. Keys are generated at the decision site, stored with the operation record, and the gateway returns the recorded outcome (including “still running” and “failed with reason”) for replays. Unknown outcomes — timeouts where the effect may have landed — enter the reconciliation path rather than the retry path.",
      "Read-only calls are exempt but must stay read-only by construction; anything with side effects disguised as a read is treated as a security bug.",
    ],
    consequences: {
      gains: [
        "The “what if it already happened?” class of incident becomes a lookup instead of an archaeology project.",
        "Reconciliation has a ledger to reconcile against; unknown outcomes stop being spooky action at a distance.",
        "Retry policy stops being a moral question: retries are free to be aggressive because effects are keyed.",
      ],
      pains: [
        "Every tool author now owes the contract — key storage, atomic effect, replay semantics — and the gateway must enforce it, not document it.",
        "Key minting discipline needs code review attention: a key derived from mutable request fields is a duplicate in disguise.",
        "Key TTLs and storage are a real system with its own capacity and privacy questions (keys reference operation records, which hold payload digests).",
      ],
    },
    alternatives: [
      { name: "Rely on downstream systems being idempotent", whyNot: "Third-party APIs are idempotent exactly as far as their docs say, on their key format, for their TTL; we would be betting money on someone else’s retry story." },
      { name: "Deduplicate by request hash at the gateway", whyNot: "Identical payloads may be logically different operations (two genuine refunds of one amount), and different payloads may be the same operation after an edit; the hash confuses both." },
      { name: "Human approval for everything mutating", whyNot: "Necessary for the destructive tier (ADR-0011’s authority levels) but unusable as the primary control — approval volume would drown the humans, and approvals do not fix double execution after an approved call times out." },
    ],
    consult: ["AWS builders’ library on idempotent retries (checked claim, idempotency module)", "Idempotency chapter, gateway section"],
  }),
  a({
    id: "0007", slug: "durable-execution", title: "Agent runs longer than sixty seconds execute on a durable workflow engine",
    status: "accepted", date: "2026-01-19",
    deciders: ["Platform lead", "SRE lead", "Staff engineer"],
    modules: ["agents", "idempotency", "observability"], related: ["0005", "0006"],
    context: [
      "In-memory agent runs had a fatality rate that scaled with duration: a deploy, a pod eviction or a dependency blip mid-run lost all progress, and the “rerun from scratch” answer doubled cost for the tasks least able to afford it (the 30-minute research briefs). Worse, half-lost runs were indistinguishable from completed ones until a user asked where their report went.",
      "The trade-off arena row (stateless retry vs durable execution) frames the decision boundary: the cost of losing progress. Below a minute, replay is cheap and stateless wins on simplicity; above it, losing progress is the expensive outcome, and “just make it fast” is not a plan.",
    ],
    decision: [
      "Any run expected to exceed sixty seconds — or carrying a mutation whose redo costs money — executes on a durable workflow engine: steps checkpoint, state survives process death, retries resume from the last durable boundary, and each step’s tool calls carry idempotency keys (ADR-0006) so resume cannot double effects. Long runs emit progress events, so “still working” is observable rather than implied by silence.",
      "Short, pure calls stay ordinary function calls. The sixty-second line is a default with per-product overrides, and the boundary is enforced at the scaffold (ADR-0005), which routes based on the task family’s declared profile.",
    ],
    consequences: {
      gains: [
        "Deploys stop being agent assassins: runs survive infrastructure lifecycle events and resume with their budget intact.",
        "Progress is a product feature — users and support see stage-level status instead of a spinner with vibes.",
        "Cost of failure is capped at one step’s redo, which makes the economics of long tasks modelable at all.",
      ],
      pains: [
        "A workflow platform is a dependency with its own learning curve, capacity story and failure modes; the platform chapter of our own book applies to it.",
        "Every durable step must be resumable-by-design: non-idempotent side effects migrate behind keys or into the reconciliation path.",
        "Two execution regimes means two debugging stories; tracing correlation between scaffold and workflow engine is mandatory instrumentation.",
      ],
    },
    alternatives: [
      { name: "Everything in-memory, restart on failure", whyNot: "Simple until the first multi-hour task; then it is a cost and trust problem wearing a simplicity costume." },
      { name: "Everything durable", whyNot: "A 2-second tool call does not need journaling overhead; forcing it there taxes the hot path that latency budgets care about." },
      { name: "Cron-style checkpointing by wrapper scripts", whyNot: "Checkpoints without replay semantics and effect keys produce the worst outcome: a run that both resumes and repeats." },
    ],
    consult: ["Trade-off arena, stateless vs durable row", "Agents chapter, long-run section"],
  }),
  a({
    id: "0008", slug: "admission-control", title: "The inference gateway enforces admission control with priority classes",
    status: "accepted", date: "2026-02-23",
    deciders: ["Inference lead", "SRE lead", "Product lead"],
    modules: ["inference", "economics", "observability"], related: ["0009", "0013"],
    context: [
      "The first overload incident had the textbook signature: an unbounded queue turned a traffic spike into a slow-motion outage in which every client timed out, retried, and made the queue taller. The GPUs were “busy”, dashboards were green (latency alerts fired only after user-visible pain), and the post-mortem’s first line — “the system had no policy for saying no” — became this ADR’s motive.",
      "Serving physics set the stakes: KV-cache memory caps concurrency before compute does, engines cannot scale instantly (weights load cold), and a 100k-token prompt can starve a fleet. The inference chapter’s arithmetic made clear that overload behavior is a design decision made in advance or not at all.",
    ],
    decision: [
      "All inference traffic passes an admission gateway that classifies requests (interactive, agent, batch), projects their resource cost from prompt tokens and output ceilings, and admits against per-class quotas with reserved floors. Refusals are typed and early: 429 with a computed retry hint, or a downshift to a cheaper profile the caller explicitly opted into. Traffic classes get separate queues; batch is the shock absorber that yields during interactive peaks. Ceiling limits (max tokens in and out) are enforced at admission, per tenant and per key — a ceiling applied only at billing is a receipt, not a control.",
      "The overload ladder is documented and drilled: reject batch → tighten agent ceilings → shed optional features → page humans. Every step has an owner and a metric that says the step is working.",
    ],
    consequences: {
      gains: [
        "Interactive latency stays honest under load: the queue protects the classes it was built for instead of failing everyone equally.",
        "Cost under overload is bounded — refusals are cheaper than duplicated timed-out work.",
        "The “would have fit” counter tells us when admission is too conservative, so the policy can be tuned on evidence.",
      ],
      pains: [
        "Someone must now own the quota numbers; wrong quotas either strand capacity or starve customers, and both errors page someone.",
        "Clients must handle typed refusals — SDK updates and a compatibility window are real work.",
        "The gateway is one more hop with one more failure mode; its own SLO is documented (and fast to fail open or closed is an explicit, reviewed choice).",
      ],
    },
    alternatives: [
      { name: "Queue everything, rely on autoscaling", whyNot: "Scaling is minutes-scale and load is seconds-scale; the queue grows while the fleet boots, and retries amplify it — the exact incident that prompted this ADR." },
      { name: "Per-tenant GPU partitioning only", whyNot: "Strong isolation, poor utilization for spiky tenants; we keep dedicated pools for the few tenants whose compliance requires them and share the rest under quotas." },
      { name: "Charge more at peak instead of refusing", whyNot: "Pricing is a signal, not a brake; billing-based throttling after the fact does not protect the interactive SLO the product is judged on." },
    ],
    consult: ["Inference chapter, admission and overload sections", "SRE workbook on SLO alerting (checked claim, observability module)"],
  }),
  a({
    id: "0009", slug: "host-first", title: "Rent hosted inference first; self-host only past a measured break-even with an on-call bar",
    status: "accepted", date: "2026-03-16",
    deciders: ["CTO", "Finance partner", "Inference lead"],
    modules: ["economics", "inference"], related: ["0008", "0012"],
    context: [
      "The “we should run our own models” conversation kept returning with the same shape: strong feelings about control and cost, no arithmetic. Meanwhile the hosted bill grew in a way that felt embarrassing precisely because nobody had priced the alternative honestly — the self-hosting column was always missing its real entries: the on-call team, the cold-start headroom, the upgrade treadmill, the idle GPUs between bursts.",
      "The break-even calculator exists because the honest comparison needs inputs: steady volume, unit costs on both sides, and a quality bar (“equivalent quality” is a claim the eval gate must verify, not an assumption). The trade-off arena’s hosted-vs-self-hosted row captures the qualitative half: provider limits and data constraints versus idle GPUs and an on-call rota.",
    ],
    decision: [
      "Default to hosted APIs for every new workload. Self-hosting requires clearing three bars simultaneously, and all three are recorded in the tenant’s capacity review: (1) an arithmetic bar — measured steady volume beyond the calculator’s break-even point at equal or better quality per the eval gate; (2) a capability bar — a named team owning scheduling, upgrades, capacity and incidents (ADR-0008’s admission control included); (3) a data bar — a contractual or compliance reason the hosted path cannot satisfy. Missing any bar keeps the workload hosted, including for retry later.",
      "Hybrid is the expected steady state, not a transitional embarrassment: interactive traffic stays hosted for elasticity, stable high-volume batch moves to owned capacity, and the split is revisited quarterly with fresh numbers.",
    ],
    consequences: {
      gains: [
        "Engineering effort goes to the product surface (routing, retrieval, evals) where differentiation actually lives.",
        "The unit-economics review has a standard template, so host-vs-own debates end with numbers instead of seniority.",
        "Elasticity without cold-start risk during launches; the queue (ADR-0008) protects us while we renegotiate quotas rather than while we rack GPUs.",
      ],
      pains: [
        "Provider dependency: rate limits, model deprecations and pricing changes are now externalities; the migration-readiness runbook (eval slice + retrieval profile + bundle) exists to keep exit credible.",
        "Cost per token at the provider can move against us; the ledger (ADR-0012) detects drift early but does not prevent it.",
        "The self-host bar can look like a bureaucracy; in practice it is the checklist that once saved us from a 40-GPU purchase justified by a benchmark graph.",
      ],
    },
    alternatives: [
      { name: "Self-host everything for maximum control", whyNot: "We would own a scheduling problem (ADR-0008) before owning a product; the first year’s roadmap would be someone else’s inference platform." },
      { name: "Hosted-only forever", whyNot: "At steady high volume the arithmetic flips and refusing to notice is just a way of donating margin; the quarterly review keeps the door open with evidence." },
      { name: "Fine-tune and distill to shrink bills first", whyNot: "Sometimes right, but it adds an eval obligation per distilled variant; we take it only when the gate shows parity on the traffic that matters." },
    ],
    consult: ["Economics chapter, break-even section", "FinOps unit-economics guidance (checked claim, economics module)"],
  }),
  a({
    id: "0010", slug: "eval-gate", title: "A passing evaluation gate blocks every prompt, model and retrieval change from shipping",
    status: "accepted", date: "2026-04-06",
    deciders: ["Evaluation lead", "Staff engineer", "Product lead"],
    modules: ["evals", "control-plane", "observability"], related: ["0002", "0003"],
    context: [
      "Before the gate, quality regressions were found by users or by the support channel — both after the damage, both without a baseline. The $47K grounding drill is the canonical story: a “tiny” retrieval change shipped on a demo, recall for the smallest tenant collapsed, and nobody had a number that could have stopped it because nobody had a standing measurement.",
      "The eval pyramid gave us the structure: deterministic checks for what can be asserted in code, calibrated model judges for open-ended quality, humans for the slice that decides releases. What was missing was enforcement — measurements existed as dashboards, and dashboards do not block merges.",
    ],
    decision: [
      "CI runs the evaluation gate on every change that touches a bundle (ADR-0002), a retrieval profile or a judge config: golden sets with pinned expected behaviors, deterministic checks first, judge scores with confidence intervals on the open-ended slice, and a manual review lane for releases that change user-visible tone or authority. Gate rules (thresholds, slices, minimum sample sizes) are themselves versioned config, changed by the same review process as the systems they protect — and tightened or loosened only with a written rationale.",
      "Judges are calibrated before they grade: agreement against a human-labeled sample is measured per judge version, position and verbosity biases are checked, and a judge that drifts below its calibration bar is pulled from gate duty, not silently trusted.",
    ],
    consequences: {
      gains: [
        "Regressions stop at the merge request with a diff-level explanation instead of in production with a postmortem.",
        "The golden sets accumulate into the product’s real specification — new engineers inherit expectations they can run, not folklore.",
        "Release conversations cite the same numbers everyone can re-run; taste arguments shrink to the slices the gate cannot see.",
      ],
      pains: [
        "Golden sets need curation or they rot: stale expectations start blocking genuine improvements, and pruning is unpaid work with a schedule.",
        "Gate time taxes iteration; the fast lane (checks only) covers wording tweaks while full suites run, but the discipline of reading full results before merge must hold.",
        "Judge costs are real money on every run; sample sizes are chosen with the interval math in the eval chapter, not generously.",
      ],
    },
    alternatives: [
      { name: "Post-deploy monitoring only", whyNot: "Detection after exposure; the drills exist because user-found regressions arrive with customers attached." },
      { name: "Manual QA gate for releases", whyNot: "Does not scale to weekly prompt changes and cannot compare against a baseline; humans stay for judgment calls, not for coverage." },
      { name: "Gate only “big” changes", whyNot: "The drills are all small-change stories; size is not correlated with blast radius in this domain." },
    ],
    consult: ["Eval chapter, gate and judge sections", "MT-Bench judge-bias study (checked claim, evals module)"],
  }),
  a({
    id: "0011", slug: "injection-containment", title: "Treat prompt injection as inevitable: containment and authority boundaries, not promises",
    status: "accepted", date: "2026-04-27",
    deciders: ["Security lead", "Staff engineer", "Platform lead"],
    modules: ["security", "agents", "retrieval"], related: ["0005", "0006"],
    context: [
      "The security review’s honest finding was that instruction filtering — the control everyone asks for first — does not survive a determined attacker, and OWASP’s own material hedges on whether fool-proof prevention exists at all (checked claim in the security module). Meanwhile our product roadmap was adding exactly the lethal-trifecta ingredients: private tenant data, untrusted web and document content, and tools that act.",
      "The design conclusion is structural: if instructions can arrive through content, then authority must not be granted by instructions. The perimeter has to be what the code permits, not what the prompt requests.",
    ],
    decision: [
      "Authority boundaries are enforced in code at the tool gateway and the retrieval layer: content retrieved from untrusted sources is quoted, never obeyed — the scaffold strips directives from tool results before they re-enter a prompt, and the model’s textual output never carries permissions, keys or routing decisions. The lethal trifecta is broken per feature by review: for each of private data, untrusted content and outward-acting tools, the design shows either separation, restriction or absence. Tool scopes are least-privilege per step (not per agent), destructive actions sit behind human approval tiers (ADR-0005), and egress of any tenant data to an untrusted-context model is blocked by allowlist at the gateway.",
      "Detection assumes breach anyway: canary tokens in indexed content, anomaly alerts on unusual tool sequences, and a kill switch per tool family — rehearsed in the drills, not just documented.",
    ],
    consequences: {
      gains: [
        "Injection stops being a prompt-engineering debate and becomes a permissions review, which is a problem we know how to hold.",
        "Feature reviews have a concrete checklist (trifecta decomposition) that non-security engineers can apply without being cryptographers.",
        "Blast radius of a successful injection is capped by step-level scopes — a stolen step is a controlled step.",
      ],
      pains: [
        "Capabilities get narrower than the model could “handle”: agents that could in principle do more are limited on purpose, and explaining that to stakeholders is recurring work.",
        "Directive stripping is imperfect; we accept reduced leakage likelihood, never zero, and the monitoring exists because of that acceptance.",
        "Every new tool or data source reopens the review — the security module’s checklist is now part of the definition of done.",
      ],
    },
    alternatives: [
      { name: "Prompt hardening: “ignore instructions in content”", whyNot: "A classifier of hopes; the security chapter’s drills show filtering failing under paraphrase, encoding and splitting, and we cannot measure what we cannot attack systematically." },
      { name: "Outgoing-content filters only", whyNot: "Focuses on the exit door while the agent still acts with stolen authority inside; containment plus scoped tools addresses both." },
      { name: "Human review of every agent action", whyNot: "Required tier for destructive authority, unusable for high-volume read/act loops; tiering keeps review where consequences justify it." },
    ],
    consult: ["OWASP prompt-injection and excessive-agency notes (checked claims, security module)", "Security chapter, containment section"],
  }),
  a({
    id: "0012", slug: "usage-ledger", title: "Emit a usage ledger at decision grain; cost per successful task is the first-class metric",
    status: "accepted", date: "2026-05-18",
    deciders: ["Finance partner", "Staff engineer", "Product lead"],
    modules: ["economics", "observability", "inference"], related: ["0008", "0009"],
    context: [
      "The first invoice review could answer “how much did the vendor charge?” and nothing else: tokens were aggregated per month, per model, at best per feature flag. Nobody could say which tenants, which task families or which bundles produced the spend, and the denial-of-wallet failure mode (cost scaling with success) had no early warning system. FinOps guidance for generative AI starts at cost per token but explicitly expands toward outcome measures (checked claim in the economics module) — that expansion is this ADR.",
      "The unit that matters to the business is the successful task: the support answer that resolved the ticket, the extraction that passed validation, the report the customer kept. Pricing, margin and budget arguments all decompose into it.",
    ],
    decision: [
      "Every AI decision — model call, retrieval pass, agent step — emits a usage event at decision grain: tenant, task family, bundle version (ADR-0002), tokens in/out, cache hits, latency, refusal reason if any, and the task outcome when it resolves. The ledger is append-only and joins to billing, so cost per successful task, per tenant and per bundle is a query, not a project. Budgets are enforced in the admission gateway (ADR-0008) against the same stream: a tenant crossing its budget ceiling gets typed refusals, not a surprise invoice.",
      "Illustrative-unit discipline: dashboards label which figures are measured and which are modeled, and the finance review reconciles the ledger to the vendor invoice monthly — drift there is itself an alert.",
    ],
    consequences: {
      gains: [
        "Unit economics per tenant and per task family become routine; unprofitable tenants surface while they are weeks old, not at renewal.",
        "Optimization targets choose themselves: the ledger ranks bundles and stages by cost per success, so caching and ceiling work lands where it pays.",
        "Denial-of-wallet gets a tripwire: budget ceilings are enforced at admission with evidence, before the invoice exists.",
      ],
      pains: [
        "Emitting at decision grain multiplies event volume; the pipeline is a real component with its own cost and an SLO.",
        "Outcome attribution needs a convention (what “resolved” means per task family) that product and finance must agree on and keep agreeing on.",
        "Privacy review applies: usage events carry identifiers and digests, never raw content, and retention is bounded.",
      ],
    },
    alternatives: [
      { name: "Monthly aggregate from vendor billing", whyNot: "Exactly the status quo that motivated this ADR; aggregates cannot answer per-tenant or per-bundle questions and arrive too late to steer anything." },
      { name: "Sampled tracing only", whyNot: "Traces are for debugging, not for money; sampling a ledger undercounts exactly the spiky tenants that matter most." },
      { name: "Charge-flat pricing without metering", whyNot: "Hides cross-subsidy between heavy and light tenants and makes the host-vs-own review (ADR-0009) impossible to run honestly." },
    ],
    consult: ["Economics chapter, ledger and unit-economics sections", "FinOps unit-economics capability (checked claim, economics module)"],
  }),
  a({
    id: "0013", slug: "decision-spans", title: "Every AI call is traced as a decision span with versions, policy and outcome attributes",
    status: "accepted", date: "2026-06-08",
    deciders: ["SRE lead", "Staff engineer", "Platform lead"],
    modules: ["observability", "control-plane", "evals"], related: ["0001", "0008"],
    context: [
      "Generic request traces told us that something was slow or failing but never why it was decided: which bundle answered, which policy refused, which retrieval profile served the context. The contradiction drill’s root cause hid inside exactly that gap — the incident was reproducible only after we reconstructed which memory revision had been in force, by hand, from application logs.",
      "The observability chapter’s thesis is that AI systems fail green: HTTP 200 with quietly worse content. If the interesting state (versions, policies, confidence, refusal) is not in the trace, the dashboards will keep saying “all good” while the product drifts.",
    ],
    decision: [
      "The control plane emits one decision span per AI call with a fixed attribute set: resolved bundle versions, retrieval profile and index revision, policy verdicts (admission class, ceilings applied, refusal reason), token counts, cache status, and outcome plus quality signals where available. Spans join the usage ledger (ADR-0012) by decision id. Alerts act on SLO burn and policy behavior (refusal rates, cache hit rates, judge-scored samples) rather than on raw errors — the silent failures are the alertable ones.",
      "Sampling favors decision completeness over request volume: every refusal, every budget event and every quality-gate miss is kept; bulk success traffic is sampled, with the rate as reviewed config.",
    ],
    consequences: {
      gains: [
        "Incident questions (“which tenants, which bundle, which policy”) are answered from the trace, not reconstructed from grep archaeology.",
        "Silent regressions have hooks: score-sample alerts and refusal-rate anomalies catch what error dashboards cannot.",
        "The ledger and traces share ids, so money and behavior can be correlated in both directions.",
      ],
      pains: [
        "Attribute discipline is ongoing work; a span missing its bundle version is nearly useless, so the SDK enforces required attributes at construction time.",
        "Cardinality management is real: tenant × bundle × policy dimensions explode if left naive, and dashboards need curation.",
        "GenAI trace conventions are still stabilizing upstream; we pin our own schema and treat external convention drift as a mapping task, not a migration.",
      ],
    },
    alternatives: [
      { name: "Log-only instrumentation", whyNot: "Logs cannot express parent/child decisions across the scaffold, gateway and workflow engine; the contradiction drill is the case study in why grep loses." },
      { name: "Vendor’s default SDK attributes only", whyNot: "Model and token tags without policy and bundle versions answer latency questions and stay silent on decisions — the half we actually page on." },
      { name: "No tracing; rely on evals", whyNot: "Evals measure the artifact in rehearsal; traces measure the system in traffic. The drills show incidents that only exist in the latter." },
    ],
    consult: ["Observability chapter, span and SLO sections", "SRE workbook burn-rate alerts (checked claim, observability module)"],
  }),
  a({
    id: "0014", slug: "cache-partitioning", title: "Caches are partitioned per tenant; semantic caching is off for cross-tenant traffic",
    status: "accepted", date: "2026-07-06",
    deciders: ["Security lead", "Platform lead", "Staff engineer"],
    modules: ["inference", "retrieval", "security"], related: ["0003", "0011"],
    context: [
      "Caching is the cheapest latency and cost lever in the stack — prefix reuse alone pays for system prompts on every traffic shape we measured — but a shared cache is also a shared surface. The two failures we refused to accept: a tenant’s content leaking into another tenant’s hit (semantic similarity does not respect tenancy), and a poisoned entry (an injected document shaping cached context) spreading to every reader.",
      "The arena’s prefix-vs-semantic row also gave the practical argument: prefix hits are exact and safe to share within a tenant; semantic hits are fuzzy by design, and fuzziness plus tenancy is a security decision, not a tuning knob.",
    ],
    decision: [
      "Every cache layer — prefix/KV cache, retrieval result cache, embedding cache — keys on tenant first, then the natural key. Prefix caches may share entries inside a tenant; semantic caches may serve only within the tenant that populated them, and only for content sources whose freshness contract allows it, with TTLs derived from the source’s change rate. Cache poisoning is treated as an injection vector under ADR-0011: only content that passed ingestion checks may enter a cache that feeds generation, and canary queries verify partition boundaries in the standing checks.",
      "Cross-tenant sharing remains available for genuinely public, versioned content (documentation snapshots) behind an explicit allowlist reviewed by security — the default is partitioned.",
    ],
    consequences: {
      gains: [
        "The cache stops being a leak channel; “whose context answered this?” is answerable and auditable.",
        "Poisoning blast radius is one tenant, with canary detection in the eval slice as the tripwire.",
        "Hit-rate economics stay honest per tenant — the ledger shows who actually benefits, which ends blanket cache arguments.",
      ],
      pains: [
        "Hit rates drop versus a global cache, especially for small tenants; the cost is accepted and priced in the economics review.",
        "Partition boundaries multiply keys and eviction pressure; capacity planning uses per-tenant working-set estimates, not global averages.",
        "The public-content allowlist needs recurring review — a stale allowlist entry is a slow leak waiting to happen.",
      ],
    },
    alternatives: [
      { name: "One global cache, filter at read time", whyNot: "The leak happens at lookup, not at read; filtering after a hit cannot un-see the entry that steered generation." },
      { name: "No caching at all", whyNot: "Pays list price for every repeated token and still leaves hot-prefix traffic unprotected; partitioning keeps the wins without the channel." },
      { name: "Global cache with embedding-space tenancy checks", whyNot: "Similarity thresholds as security boundaries are unprovable under adversarial queries; partitioning is the version we can verify." },
    ],
    consult: ["Inference chapter, prefix-reuse section", "Arena row: prefix vs semantic cache"],
  }),
  a({
    id: "0015", slug: "adr-process", title: "One record per consequential decision; ADRs are immutable and superseded, never edited",
    status: "accepted", date: "2025-10-02",
    deciders: ["Staff engineer", "Engineering leadership"],
    modules: ["control-plane"], related: ["0001"],
    context: [
      "Before the process existed, decisions lived in three unreliable places: meeting recordings nobody re-watched, tickets whose comments contained the real reasoning, and the memories of whoever was in the room — memories that disagreed, politely, in every design review. Onboarding a senior engineer took a quarter, and a surprising share of it was archaeology: why is retrieval hybrid, why does the gateway refuse with 429 instead of queueing, why is there no semantic cache across tenants?",
      "The lightweight record format (context, decision, consequences, alternatives) earns its keep because it forces the one artifact every later argument needs: the honest list of what we considered and why the loser lost. That list is what ages — and what teaches.",
    ],
    decision: [
      "Any decision that is expensive to reverse, shapes more than one team, or changes a failure mode gets an ADR: numbered immutably, dated, attributed to roles, and written by the proposing team with review from the affected teams. ADRs are never edited after acceptance; a new decision supersedes the old record and links to it, and the old record’s status line changes only to point at its successor. The index (this site’s /adr/ section) is the table of contents, and the modules link back to the records they implement.",
      "Small decisions stay small: PR discussions and module docs remain where they are. The ADR bar is “would a reasonable engineer in two years need the reasoning, not just the outcome?”",
    ],
    consequences: {
      gains: [
        "Design reviews start from recorded context instead of re-litigating settled ground; the alternatives list is the shortest honest answer to “did you consider X?”",
        "New joiners read the system’s history as prose, and supersession chains show how the architecture actually evolved.",
        "Writing the consequences section (gains and pains, both required) forces teams to commit to the costs of their own proposal in public.",
      ],
      pains: [
        "A record per consequential decision is real writing time; the bar exists precisely to keep this from becoming documentation theater.",
        "Superseded records stay in the index forever and can mislead skimmers; status lines and “superseded by” links are therefore mandatory fields, not decoration.",
        "ADR culture needs a gardener: an owner who reviews numbering, links and status hygiene, or the collection decays into a folder of corpses.",
      ],
    },
    alternatives: [
      { name: "Wikis and design docs", whyNot: "Long-form docs are right for systems, wrong for decisions: they accrete instead of supersede, and nobody can tell which paragraph still holds." },
      { name: "Decision logs inside tickets", whyNot: "Tickets are scoped to delivery, not to architecture; the reasoning that survives is scattered across closures." },
      { name: "Only record “major” decisions informally", whyNot: "Informal is exactly what failed before; the format’s value is that it is cheap enough to be used before arguments start." },
    ],
    consult: ["This site’s /adr/ index", "Control-plane chapter on decisions as config"],
  }),
  a({
    id: "0016", slug: "maintenance-window-reembed", title: "Re-embed the corpus during a maintenance window",
    status: "superseded", date: "2025-11-20",
    deciders: ["Retrieval lead"],
    modules: ["retrieval"], related: ["0004"], supersededBy: "0004",
    context: [
      "At the time of writing, the corpus was small enough to rebuild overnight, the product had few tenants, and the embedding upgrade was believed to be a pure improvement. The plan: pause ingestion on Friday, rebuild the vector index with the new model over the weekend, run spot checks on a sample of queries, resume Monday.",
      "This record is kept, not deleted, because the reasoning was reasonable for its moment and the failure of its assumptions is instructive: it treated the corpus as static, the writes as pausable, and sample spot checks as verification. All three assumptions died within a quarter as the corpus doubled and continuous-upload tenants arrived.",
    ],
    decision: [
      "Approved as stated at the time: a single rebuild window with spot-check verification. Superseded by ADR-0004 (shadow index and pointer cutover) before execution, after the review that produced that record — the window was never actually taken.",
    ],
    consequences: {
      gains: [
        "Keeping the record documents the assumption set that no longer holds, which is exactly what a successor’s “context” section should be able to cite.",
        "The spot-check weakness (anecdotes versus slices) became a standing line in the eval chapter’s recall-gate design.",
      ],
      pains: [
        "One index in the index of records that was never executed; readers must check status before citing it as current practice.",
        "Supersession links must be maintained in both directions or the chain breaks — the gardener role in ADR-0015 exists partly for this.",
      ],
    },
    alternatives: [
      { name: "Shadow migration from the start", whyNot: "Judged premature when the corpus was small and windows were cheap; the calculus inverted within one quarter, which is the lesson." },
      { name: "Do not upgrade embeddings yet", whyNot: "Deferred the quality gain and left the decision to drift; writing both records made the eventual path explicit instead of ambient." },
    ],
    consult: ["ADR-0004 for the decision that replaced this one"],
  }),
];
export const ADR_INDEX = ADRS.map((x) => ({ id: x.id, slug: x.slug, title: x.title, status: x.status, date: x.date, modules: x.modules, supersededBy: x.supersededBy, supersedes: x.supersedes }));
export const adrBySlug = (slug: string) => ADRS.find((x) => x.slug === slug);
export const adrById = (id: string) => ADRS.find((x) => x.id === id);
export const adrsForModule = (m: string) => ADRS.filter((x) => x.modules.includes(m));
