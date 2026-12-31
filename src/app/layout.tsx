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
  title: { default: "AI Design System Dojo — from first principles to production systems", template: "%s · AI Design System Dojo" },
  description: "A merged study academy: AI literacy foundations (SEAME, k-NN, bias, evaluation) and nine halls of production AI system design — labs, incident drills, ADRs, capstones, animated database internals and a grading hall.",
  keywords: ["AI system design", "AI literacy", "LLM infrastructure", "RAG", "agents", "architecture decision records", "SLOs", "inference serving", "database internals"],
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
