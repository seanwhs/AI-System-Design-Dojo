import type { ReactNode } from "react";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import { ProgressProvider } from "@/lib/progress";
import Shell from "@/components/shell";
import "./globals.css";

/* Editorial serif (Newsreader) for headings and leads, Inter for UI text,
   and a tabular mono for code and numbers. Loaded at build time and
   self-hosted in the static export (no runtime requests). */

export const metadata = {
  authors: [{ name: "Sean Wong" }],
  title: { default: "AI Design System Dojo — an independent AI engineering academy", template: "%s · AI Design System Dojo" },
  description: "An independent, hands-on AI engineering academy: learn how machines learn, then design production systems with retrieval, evaluation, security, governance, reliability and unit economics. Includes 40 use-case patterns, hands-on labs, incident drills, decision records and capstones.",
  keywords: ["AI system design", "AI literacy", "LLM infrastructure", "RAG", "agents", "architecture decision records", "SLOs", "inference serving", "database internals", "AI governance", "LLM security", "AI evaluation", "agentic systems", "AI architecture patterns"],
  icons: { icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='.9em' font-size='90'%3E%F0%9F%A5%8B%3C/text%3E%3C/svg%3E" },
};
const themeInit = `(function(){try{var t=localStorage.getItem("adsd.theme");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t}catch(e){}})();`;
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeInit }} /></head>
    <body>
      <a className="skip-link" href="#main">Skip to content</a>
      <ProgressProvider>
        <Shell>{children}</Shell>
      </ProgressProvider>
    </body></html>;
}
