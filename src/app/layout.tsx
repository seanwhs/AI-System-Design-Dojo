import type { ReactNode } from "react";
import { Inter, JetBrains_Mono, Newsreader } from "next/font/google";
import Shell from "@/components/shell";
import "./globals.css";

/* Editorial serif for headings and leads, a quiet UI sans for body text,
   and a tabular mono for code and numbers. Loaded at build time and
   self-hosted in the static export (no runtime requests). */
const display = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-display-serif", display: "swap" });
const body = Inter({ subsets: ["latin"], variable: "--font-body-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-body-mono", display: "swap" });

export const metadata = {
  authors: [{ name: "Sean Wong" }],
  title: { default: "AI System Design Dojo", template: "%s · AI System Design Dojo" },
  description: "A working textbook for production AI systems: control plane, retrieval, agents, idempotency, inference, evaluation, security, economics and observability — with long-form chapters, architecture diagrams, architecture decision records, calculators, incident drills and capstone briefs.",
  keywords: ["AI system design", "LLM infrastructure", "RAG", "agents", "architecture decision records", "SLOs", "inference serving"],
};
const themeInit = `(function(){try{var t=localStorage.getItem("dojo:theme");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t}catch(e){}})();`;
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeInit }} /></head>
    <body className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <a className="skip-link" href="#main">Skip to content</a>
      <Shell>{children}</Shell>
    </body></html>;
}
