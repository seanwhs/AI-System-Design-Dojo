import Link from "next/link";
import { DOMAINS, DOMAIN_META, ids } from "@/lib/domain-graph";
const starts = [
  ["/modules/control-plane/", "Learn from the beginning", "Start at chapter one and read in order."],
  ["/paths/", "Follow a path for my role", "A shorter route through chapters and drills."],
  ["/field-guide/", "Fix something that is broken", "Match a symptom to likely causes and first moves."],
  ["/cases/retry/", "Practise on an incident", "Read the evidence, decide, then see the postmortem."],
] as const;
const more = [
  ["/labs/", "Calculators", "Capacity, latency, cost and error budgets."],
  ["/arena/", "Trade-off arena", "Change the assumptions and see what flips."],
  ["/grader/", "Design grader", "Check your own design."],
  ["/capstones/", "Capstones", "Design briefs with reference answers."],
  ["/adr/", "Decision records", "Why the system is built this way."],
  ["/glossary/", "Glossary", "Plain-language definitions."],
  ["/references/", "References", "Sources and checked claims."],
  ["/about/", "About the author", "Sean Wong, Enterprise Architect in Singapore."],
] as const;
const principles = [
  ["Failures before features", "Each chapter starts from what goes wrong."],
  ["Code decides, models propose", "Permissions, retries and admission control belong in tested code, not in free-form text."],
  ["Numbers over vibes", "Measure and calculate. Illustrative figures are labelled."],
  ["Decisions are records", "Each major choice is written down with the alternatives that lost."],
];
const rows = (list: readonly (readonly [string, string, string])[]) => list.map(([h, t, d]) => <li key={h}><Link href={h} data-slot="row"><strong>{t}</strong><span>{d}</span></Link></li>);

export default function Home() {
  return <>
    <section className="intro">
      <h1>Design AI systems that fail safely</h1>
      <p className="lede">A free textbook on everything around the model: routing, retrieval, agents, evaluation, security, cost and monitoring. By <Link href="/about/">Sean Wong</Link>.</p>
    </section>

    <h2>Where do you want to start?</h2>
    <ul className="rows rows-2">{rows(starts)}</ul>

    <h2>Chapters</h2>
    <p>Later chapters build on earlier ones, so read in order if the topic is new to you.</p>
    <ol className="chapters">{ids.filter((i) => i !== "case-studies").map((i) => <li key={i}><Link href={`/domains/${i}/`} data-slot="domain"><strong>{DOMAINS[i][0]}</strong><span>{DOMAIN_META[i].tagline}</span></Link></li>)}</ol>

    <h2>Tools and reference</h2>
    <ul className="rows rows-2">{rows(more)}</ul>

    <h2>The ideas behind the book</h2>
    <dl className="ideas">{principles.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
    <p className="note">Calculations, prices and incident figures are illustrative unless a page cites a checked claim.</p>
  </>;
}
