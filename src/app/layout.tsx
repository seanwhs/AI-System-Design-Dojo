import type { ReactNode } from "react";
import Link from "next/link";
import "./globals.css";
export const metadata = { title: "AI System Design Dojo" };
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body><nav className="flex flex-wrap gap-4"><Link href="/">Domains</Link><Link href="/labs/">Calculators</Link><Link href="/modules/control-plane/">Control plane module</Link><Link href="/modules/agents/">Agents module</Link><Link href="/modules/idempotency/">Idempotency module</Link><Link href="/cases/retry/">Retry drill</Link><Link href="/modules/retrieval/">Retrieval module</Link><Link href="/modules/evals/">Evaluation module</Link><Link href="/modules/economics/">Economics module</Link><Link href="/modules/observability/">Observability module</Link><Link href="/modules/inference/">Inference module</Link><Link href="/modules/security/">Security module</Link><Link href="/cases/grounding/">Grounding drill</Link><Link href="/cases/contradiction/">Contradiction drill</Link></nav><main>{children}</main></body></html>;
}
