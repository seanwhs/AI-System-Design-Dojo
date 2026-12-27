import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Glossary",
  description: "Every term used in the AI System Design Dojo chapters, with a plain-language definition and a precise one.",
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
