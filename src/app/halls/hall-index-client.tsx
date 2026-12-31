"use client";
import Link from "next/link";
import { HallsGrid, Pager } from "@/components/cards";

export default function HallIndexClient() {
  return <>
    <div className="crumb"><Link href="/">Dojo</Link> / Nine halls</div>
    <span className="kicker reveal">Blue & brown belts</span>
    <h1 className="pagetitle reveal">The nine halls</h1>
    <p className="lede reveal">Nine connected chapters on designing production AI systems that fail safely — control plane, retrieval,
      agents, idempotency, inference, evaluation, security, economics and observability. Read them in order or raid the one you need.</p>
    <HallsGrid />
    <Pager prev={["/foundations/", "Foundations"]} next={["/drills/", "Incident drills"]} />
  </>;
}
