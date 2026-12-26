import type { ReactNode } from "react";
import Shell from "@/components/shell";
import "./globals.css";
export const metadata = { title: "AI System Design Dojo" };
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body><Shell>{children}</Shell></body></html>;
}
