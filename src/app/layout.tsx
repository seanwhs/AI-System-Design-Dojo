import type { ReactNode } from "react";
import Shell from "@/components/shell";
import "./globals.css";
export const metadata = {
  title: { default: "AI System Design Dojo", template: "%s · AI System Design Dojo" },
  description: "A working textbook for production AI systems: control plane, retrieval, agents, idempotency, inference, evaluation, security, economics and observability, with calculators, drills and capstones.",
};
const themeInit = `(function(){try{var t=localStorage.getItem("dojo:theme");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t}catch(e){}})();`;
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeInit }} /></head>
    <body><Shell>{children}</Shell></body></html>;
}
