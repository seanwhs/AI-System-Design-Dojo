import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Glossary",
  description: "A searchable glossary of AI foundations, architecture, evaluation, security and production engineering terms.",
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
