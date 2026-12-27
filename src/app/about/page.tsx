import Link from "next/link";

export const metadata = { title: "About the author", description: "Sean Wong: Enterprise Architect, AI-Native Full-Stack Developer and ACTA-certified Technical Trainer in Singapore." };
const lenses = [
  ["Enterprise architecture", "A model is one component in a larger system, so its contracts, versions and owners need to be written down.", [["/modules/control-plane/", "Control plane"], ["/adr/", "Decision records"]]],
  ["AI-native full-stack engineering", "Agents, retrieval and serving have to work end to end, with limits that code enforces.", [["/modules/agents/", "Agents"], ["/modules/retrieval/", "Retrieval"], ["/modules/inference/", "Inference"]]],
  ["Cybersecurity operations", "High-stakes systems assume hostile input and silent failure, then contain and detect both.", [["/modules/security/", "Security"], ["/modules/observability/", "Observability"]]],
  ["Technical training", "People keep what they practise, so reading leads into drills, calculators and design briefs.", [["/paths/", "Learning paths"], ["/cases/retry/", "Incident drills"], ["/capstones/", "Capstones"]]],
] as const;
export default function About() {
  return <>
    <h1>About the author</h1>
    <div className="author"><span className="monogram" aria-hidden>SW</span>
      <p className="lede">Sean Wong is an Enterprise Architect, AI-Native Full-Stack Developer, and ACTA-certified Technical Trainer based in Singapore.</p></div>
    <p>He works at the intersection of agentic AI engineering and cybersecurity operations, designing secure, AI-augmented systems for high-stakes environments. Through training in Singapore and regulated industries, he helps engineers and technical leaders move from experimental AI pilots to resilient production systems.</p>
    <p>This dojo is built around that move. A pilot shows that a model can do a task. A production system also has to say who may do it, what happens when it fails, what it costs and how anyone would know.</p>
    <h2>How that work shapes the book</h2>
    <div className="card-grid">{lenses.map(([t, d, links]) => <div key={t} className="tile">
      <h3 className="!mt-0">{t}</h3><p className="tile-desc">{d}</p>
      <p className="flex flex-wrap gap-x-4 text-sm">{links.map(([h, l]) => <Link key={h} href={h} className="inline-block py-1">{l}</Link>)}</p>
    </div>)}</div>
  </>;
}
