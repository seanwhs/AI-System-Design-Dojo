import Link from "next/link";
import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "References and further reading" };

interface Ref { title: string; note: string; url?: string; checked?: boolean }
const SECTIONS: [string, string, Ref[]][] = [
  ["Control plane and release engineering", "How changes to behavior ship, roll back and get observed — the release-discipline canon applied to prompts and models.", [
    { title: "Microsoft Azure Architecture Center — Circuit Breaker pattern", note: "The canonical breaker definition quoted as a checked claim in the control-plane module.", url: "https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker", checked: true },
    { title: "AWS Builders’ Library — Making retries safe with idempotent APIs", note: "Record the request token and apply changes as one atomic operation: the two-move answer this book’s idempotency chapter builds on.", url: "https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/", checked: true },
    { title: "Continuous delivery classics (Humble & Farley; the canary canon)", note: "Slicing, signals and rehearsed rollback — the mechanics the bundle system inherits. Read for the discipline; the AI-specific signals come from this book’s eval chapter." },
    { title: "SRE Workbook — Alerting on SLOs", note: "Multi-window burn rates and the low-traffic caveat; the observability chapter’s alert ladder is built on it.", url: "https://sre.google/workbook/alerting-on-slos/", checked: true },
  ]],
  ["Retrieval and memory", "The retrieval posture’s primary sources, plus the measurement mindset that keeps it honest.", [
    { title: "Lewis et al. — Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (2020)", note: "The RAG paper: why grounding generation in retrieved passages became the default posture.", url: "https://arxiv.org/abs/2005.11401" },
    { title: "Malkov & Yashunin — Efficient and robust ANN search using HNSW graphs", note: "The hierarchy-of-proximity-graphs claim the retrieval module cites as checked.", url: "https://arxiv.org/abs/1603.09320", checked: true },
    { title: "Liu et al. — Lost in the Middle: How Language Models Use Long Contexts (2023)", note: "Why context assembly order matters, and why compaction with provenance beats hope.", url: "https://arxiv.org/abs/2307.03172" },
    { title: "Robertson & Zaragoza — BM25 literature (The Probabilistic Relevance Framework)", note: "The lexical lane’s scoring mathematics: IDF weighting, saturation, length normalization." },
  ]],
  ["Agents and tool use", "From the workflow/agent distinction to the bounded-loop discipline.", [
    { title: "Anthropic — Building effective agents", note: "Workflows (predefined code paths) versus agents (model-directed steps); the distinction the agents module cites as checked.", url: "https://www.anthropic.com/research/building-effective-agents", checked: true },
    { title: "Yao et al. — ReAct: Synergizing Reasoning and Acting in Language Models (2022)", note: "The reason-act loop that bounded scaffolds frame; this book adds the bounds, keys and receipts.", url: "https://arxiv.org/abs/2210.03629" },
    { title: "Schick et al. — Toolformer: Language Models Can Teach Themselves to Use Tools (2023)", note: "Tool calls as learned behavior — and why the gateway, not the model, must own authority." },
    { title: "Shinn et al. — Reflexion (2023)", note: "Self-critique loops; useful, and exactly the kind of unbounded iteration this book insists on bounding." },
  ]],
  ["Inference and serving", "The serving physics papers behind the memory arithmetic and the schedulers.", [
    { title: "Kwon et al. — Efficient Memory Management for LLM Serving with PagedAttention (vLLM, 2023)", note: "2–4× throughput over 2023 systems at equal latency; the checked claim the inference chapter quotes.", url: "https://arxiv.org/abs/2309.06180", checked: true },
    { title: "Zheng et al. — SGLang: RadixAttention for efficient structured generation", note: "Prefix sharing as a first-class cache; the multi-turn economics of serving.", url: "https://arxiv.org/abs/2312.07104" },
    { title: "Hugging Face — Text Generation Inference repository (archived March 2026)", note: "The maintenance-mode notice the engines grid cites as checked — a case study in planning around engine lifecycle.", url: "https://github.com/huggingface/text-generation-inference/blob/main/docs/source/index.md", checked: true },
    { title: "Dao et al. — FlashAttention (2022)", note: "The attention I/O story beneath the KV arithmetic; context for why decode is memory-bound." },
  ]],
  ["Evaluation", "Judges, biases, intervals — the measurement literature the gate stands on.", [
    { title: "Zheng et al. — Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena (2023)", note: "Strong agreement with human preferences plus position, verbosity and self-enhancement biases — the checked claim behind the calibration loop.", url: "https://arxiv.org/abs/2306.05685", checked: true },
    { title: "Wilson intervals and McNemar’s test (any statistics reference)", note: "The small-sample arithmetic the eval module’s Python computes; naked point estimates are vibes." },
    { title: "Bouthillier et al. — Accounting for variance in machine learning benchmarks", note: "Why pinned seeds, pinned inputs and repeated runs are the difference between a gate and a lottery." },
  ]],
  ["Security", "The containment canon — read with the premise that filtering alone is not prevention.", [
    { title: "OWASP GenAI — LLM01: Prompt Injection", note: "The honest hedge about fool-proof prevention, cited as checked in the security module.", url: "https://genai.owasp.org/llmrisk/llm01-prompt-injection/", checked: true },
    { title: "OWASP GenAI — LLM06: Excessive Agency", note: "Excessive functionality, permissions, autonomy — the taxonomy the authority tiers grade against.", url: "https://genai.owasp.org/llmrisk/llm062025-excessive-agency/", checked: true },
    { title: "Greshake et al. — Not what you’ve signed up for: indirect prompt injection (2023)", note: "The indirect-injection threat model: content as the attacker’s channel, tools as the blast radius." },
    { title: "STRIDE (Microsoft threat modeling)", note: "The six-category framing the security module’s threat grid uses." },
  ]],
  ["Agentic systems and governance", "Current architecture guidance for bounded autonomy, lifecycle controls, security, observability and human oversight. Vendor guidance is useful design input, not a substitute for workload-specific validation.", [
    { title: "AWS Well-Architected — Agentic AI Lens", note: "Cross-pillar guidance for agent scope, traceability, prompt/tool versioning, human oversight, contracts, security and operational lifecycle.", url: "https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentic-ai-lens.html" },
    { title: "AWS Prescriptive Guidance — System design and security recommendations for agentic AI", note: "Recommends deterministic execution where possible, explicit agent scope, shared-memory management and session isolation.", url: "https://docs.aws.amazon.com/prescriptive-guidance/latest/agentic-ai-security/best-practices-system-design.html" },
    { title: "AWS Prescriptive Guidance — Secure development practices for agentic AI", note: "Threat modelling, prompts as code, adaptive authentication, secure coding and zero-trust access practices.", url: "https://docs.aws.amazon.com/prescriptive-guidance/latest/agentic-ai-security/best-practices-dev-practices.html" },
    { title: "Google Cloud Architecture Center — Multi-agent AI system", note: "Architecture guidance for agent roles, interaction contracts, context, tool descriptions, grounding, oversight and observability.", url: "https://cloud.google.com/architecture/multiagent-ai-system" },
    { title: "Google Cloud Well-Architected — AI/ML operational excellence", note: "Evaluation before deployment, custom metrics, human review, adversarial testing and production monitoring.", url: "https://cloud.google.com/architecture/framework/perspectives/ai-ml/operational-excellence" },
    { title: "Azure Well-Architected — Application design for AI workloads", note: "Observability beyond infrastructure metrics and abstraction layers that make model and protocol changes manageable.", url: "https://learn.microsoft.com/azure/well-architected/ai/application-design" },
    { title: "AWS Architecture Blog — Governed, observable agent loop", note: "Practical patterns for graduated autonomy, fail-safe defaults, action risk tiers and cross-cutting governance.", url: "https://aws.amazon.com/blogs/architecture/inside-an-enterprise-ai-agent-a-governed-observable-loop-architecture/" },
  ]],
  ["AI risk, security and governance", "Use these frameworks to structure lifecycle risk work and application-specific threat modelling. Frameworks guide the questions; they do not certify an implementation safe.", [
    { title: "NIST AI RMF — Generative AI Profile (NIST AI 600-1)", note: "A cross-sector profile for governing, mapping, measuring and managing risks across the generative-AI lifecycle.", url: "https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence" },
    { title: "OWASP Top 10 for LLM Applications — 2025", note: "A practical threat taxonomy covering prompt injection, insecure output handling, data poisoning, denial of service, supply chain, sensitive information disclosure, insecure integrations, excessive agency, overreliance and model theft.", url: "https://owasp.org/www-project-top-10-for-large-language-model-applications/" },
    { title: "OWASP GenAI Security Project", note: "Implementation-oriented guidance and evolving resources for securing generative AI applications and agentic systems.", url: "https://genai.owasp.org/" },
  ]],
  ["Production agent delivery", "Agent quality is a lifecycle practice: select the right task, prove the workflow, stage autonomy and keep an accountable owner after launch.", [
    { title: "Anthropic — How Anthropic’s engineers turn ideas into AI agents", note: "A field methodology covering use-case prioritization, discovery, design, evaluation, shadow operation, go-live and sustained ownership.", url: "https://claude.com/resources/articles/how-anthropics-engineers-turn-ideas-into-ai-agents" },
    { title: "Anthropic — How we built our multi-agent research system", note: "Lessons on parallel research agents, orchestration, evaluation, coordination and the operational complexity introduced by multi-agent designs.", url: "https://www.anthropic.com/research/multi-agent-research-system" },
  ]],
  ["RAG pipeline security and data boundaries", "Practical controls for the full retrieval lifecycle: ingestion, indexing, authorization, generation, caching, tool hand-off and deletion.", [
    { title: "OWASP — Retrieval-Augmented Generation Security Cheat Sheet", note: "Pipeline-specific threats and controls, including provenance, chunk-level access metadata, tenant isolation, output validation, cache invalidation, connector supply chain and fail-closed behavior.", url: "https://cheatsheetseries.owasp.org/cheatsheets/RAG_Security_Cheat_Sheet.html" },
    { title: "OWASP AI Security and Privacy Guide", note: "A lifecycle-oriented view of AI assets, data flows, threats, evidence, continuous validation and operational accountability.", url: "https://github.com/OWASP/www-project-ai-security-and-privacy-guide" },
  ]],
  ["Agent control planes and graduated autonomy", "Treat the harness, identity, permissions, memory, connectors and network boundary as part of the system—not incidental glue.", [
    { title: "Cloud Security Alliance — AI Agents: Reference Architecture and Control Plane", note: "A vendor-neutral vocabulary for agent capabilities, operational domains, governance, safety, security and accountability.", url: "https://cloudsecurityalliance.org/artifacts/ai-agents-architecture-and-control-plane" },
    { title: "Australian Cyber Security Centre — Careful adoption of agentic AI services", note: "Recommends phased autonomy, least privilege, containment, incident response, auditable actions and fail-safe defaults.", url: "https://www.cyber.gov.au/publication/careful-adoption-of-agentic-ai-services" },
  ]],
  ["Production architecture and reliability", "Cross-cloud design guidance for modular AI applications, end-to-end reliability, governed agent loops and operational feedback.", [
    { title: "AWS Prescriptive Guidance — Architecting generative AI applications for production", note: "Decomposing prototypes into modular, reusable components; centralizing controls and observability; and designing for performance and cost.", url: "https://docs.aws.amazon.com/prescriptive-guidance/latest/gen-ai-lifecycle-operational-excellence/preprod-architecting.html" },
    { title: "Google Cloud Architecture Center — AI/ML reliability", note: "Reliability goals, SRE practices, model/data/application observability, traceability and continuous monitoring for AI workloads.", url: "https://docs.cloud.google.com/architecture/framework/perspectives/ai-ml/reliability" },
    { title: "AWS Architecture Blog — Inside an enterprise AI agent", note: "A governed, observable agent loop with graduated autonomy, fail-safe defaults, structured tool interfaces and cost-aware model routing.", url: "https://aws.amazon.com/blogs/architecture/inside-an-enterprise-ai-agent-a-governed-observable-loop-architecture/" },
    { title: "AWS Prescriptive Guidance — Hardening generative AI applications", note: "Adversarial testing, access control, auditability and lifecycle security practices for pre-production hardening.", url: "https://docs.aws.amazon.com/prescriptive-guidance/latest/gen-ai-lifecycle-operational-excellence/preprod-hardening.html" },
  ]],
  ["Database engines and storage internals", "Primary documentation for the storage, indexing, transaction, query-planning and recovery mechanisms explored in the animated internals lessons. Engine behavior is version-specific: use these sources to verify details for the database you operate.", [
    { title: "PostgreSQL — Database Page Layout", note: "Page structure, tuple headers, item identifiers and the physical organization behind heap storage and index access.", url: "https://www.postgresql.org/docs/current/storage-page-layout.html" },
    { title: "PostgreSQL — Routine Vacuuming and the Visibility Map", note: "How vacuum maintains visibility information and why index-only scans sometimes still need heap visits.", url: "https://www.postgresql.org/docs/current/routine-vacuuming.html" },
    { title: "PostgreSQL — Write-Ahead Logging", note: "The write-ahead rule, WAL records, checkpoints and crash recovery foundations.", url: "https://www.postgresql.org/docs/current/wal-intro.html" },
    { title: "PostgreSQL — Transaction Isolation", note: "MVCC snapshots, isolation guarantees and serialization anomalies in PostgreSQL.", url: "https://www.postgresql.org/docs/current/transaction-iso.html" },
    { title: "MySQL 8.4 — InnoDB Architecture", note: "Buffer pool, change buffer, redo log, undo log and background threads in the InnoDB storage engine.", url: "https://dev.mysql.com/doc/refman/8.4/en/innodb-architecture.html" },
    { title: "SQLite — Architecture", note: "The pager, B-tree, page cache, rollback journal and WAL layers in a compact embedded database.", url: "https://www.sqlite.org/arch.html" },
    { title: "SQLite — Write-Ahead Logging", note: "WAL operation, checkpointing, concurrency characteristics and operational trade-offs.", url: "https://www.sqlite.org/wal.html" },
  ]],
  ["Economics and operations", "Unit economics and the FinOps canon the ledger implements.", [
    { title: "FinOps Foundation — Unit Economics", note: "Cost per token as the starting unit, expanding toward outcome measures — the checked claim behind cost per successful task.", url: "https://www.finops.org/framework/capabilities/unit-economics/", checked: true },
    { title: "SRE Workbook — Implementing SLOs (and the error-budget arithmetic)", note: "Budgets, burn rates and the politics of honest targets; pairs with the observability chapter.", url: "https://sre.google/workbook/implementing-slos/" },
    { title: "Little’s law (any queueing reference)", note: "Concurrency = arrival rate × time in system; the throughput calculator’s spine." },
  ]],
];

export default function Page() {
  const checkedCount = SECTIONS.flatMap(([, , refs]) => refs).filter((r) => r.checked).length;
  return <>
    <p className="kicker">Records</p>
    <h1>References and further reading</h1>
    <p className="lede">The book leans on primary sources; this page collects them with one honest sentence each about why. Entries marked <Badge variant="secondary">verified</Badge> correspond to the checked claims on module pages — someone on this project opened the source and recorded the date. Everything else is recommended reading whose specifics you should verify before citing in a review.</p>
    <p>The checked-claim registry lives in the repository (<code>src/data/claims.ts</code>) and is audited on every build: module pages may only cite sources that are registered, and stale checks (over 90 days old) raise a warning in CI. That discipline — claims carry sources, sources carry dates — is the book’s own medicine for “numbers over vibes”.</p>
    {SECTIONS.map(([h, blurb, refs]) => <section key={h}>
      <h2>{h}</h2>
      <p className="text-sm text-muted-foreground">{blurb}</p>
      <ul>{refs.map((r) => <li key={r.title}>
        <strong>{r.url ? <a href={r.url} target="_blank" rel="noopener noreferrer">{r.title}</a> : r.title}</strong>{r.checked ? " " : ""}{r.checked && <Badge variant="secondary">verified</Badge>}
        <p className="text-sm text-muted-foreground">{r.note}</p>
      </li>)}</ul>
    </section>)}
    <h2>How to read this list</h2>
    <p>Start with the verified entries for whichever chapter you are studying — they are the load-bearing sources. The unmarked entries are context: valuable, but quoted here from memory and reputation rather than from a recorded read, which is exactly the distinction the provenance discipline asks you to make in your own documentation. When you cite one of these in a design review, do what this site does: record what you read, when, and what it actually said.</p>
    <p>Drills and capstones throughout the book reference these works at the moment they matter — the grounding drill cites the recall-gate literature, the queue drill cites the SRE workbook’s overload guidance, and the security drills cite the injection walkthroughs. The <Link href="/adr/">decision records</Link> also list consulted material per ADR.</p>
    <p className="text-sm text-muted-foreground">{checkedCount} of the entries above correspond to checked claims on module pages; the rest are annotated recommendations. External links open in a new tab.</p>
  </>;
}
