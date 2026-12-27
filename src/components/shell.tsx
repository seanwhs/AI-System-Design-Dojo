"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import Provenance from "./provenance";
import ThemeToggle from "./theme-toggle";
import { Button } from "@/components/ui/button";
import { Activity, BookMarked, BookOpen, Bot, Brain, Calculator, ClipboardCheck, Coins, Cpu, Database, Gauge, GraduationCap, Library, Repeat, Scale, Search, Shield, Siren, Trophy } from "lucide-react";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
const groups = [
  ["Explore", [["/", "Overview", Library], ["/labs/", "Calculators", Calculator], ["/arena/", "Trade-off arena", Scale], ["/grader/", "Design grader", ClipboardCheck], ["/capstones/", "Capstones", Trophy], ["/paths/", "Learning paths", GraduationCap], ["/glossary/", "Glossary", BookMarked], ["/search/", "Search", Search]]],
  ["Modules", [["/modules/control-plane/", "Control plane", Gauge], ["/modules/retrieval/", "Retrieval", Database], ["/modules/agents/", "Agents", Bot], ["/modules/idempotency/", "Idempotency", Repeat], ["/modules/inference/", "Inference", Cpu], ["/modules/evals/", "Evaluation", Brain], ["/modules/security/", "Security", Shield], ["/modules/economics/", "Economics", Coins], ["/modules/observability/", "Observability", Activity]]],
  ["Incident drills", [["/cases/retry/", "Destructive retry", Siren], ["/cases/grounding/", "Grounding regression", Siren], ["/cases/contradiction/", "Contradiction", Siren]]],
] as const;
function Nav() {
  const path = usePathname(), { setOpenMobile } = useSidebar();
  return <Sidebar collapsible="offcanvas">
    <SidebarHeader className="gap-2 p-4">
      <Link href="/" data-slot="brand" onClick={() => setOpenMobile(false)} className="flex items-center gap-2.5 font-semibold text-sidebar-foreground">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground"><BookOpen className="size-5" /></span>
        <span>AI System Design Dojo<span className="block text-xs font-normal text-sidebar-muted">the failure-first textbook</span></span>
      </Link>
    </SidebarHeader>
    <SidebarContent>{groups.map(([label, items]) => <SidebarGroup key={label}><SidebarGroupLabel>{label}</SidebarGroupLabel><SidebarMenu>
      {items.map(([href, text, Icon]) => <SidebarMenuItem key={href}><SidebarMenuButton asChild isActive={path === href}><Link href={href} onClick={() => setOpenMobile(false)}><Icon />{text}</Link></SidebarMenuButton></SidebarMenuItem>)}
    </SidebarMenu></SidebarGroup>)}</SidebarContent>
    <SidebarFooter className="p-4 text-xs leading-relaxed text-sidebar-muted">Figures here are illustrative unless a checked claim is cited. Built as a static site for GitHub&nbsp;Pages.</SidebarFooter>
  </Sidebar>;
}
const NAMES: Record<string, string> = {
  modules: "Modules", labs: "Calculators", arena: "Trade-off arena", grader: "Design grader", capstones: "Capstones",
  paths: "Learning paths", glossary: "Glossary", domains: "Domains", cases: "Incident drills", search: "Search",
  "control-plane": "Control plane", retrieval: "Retrieval", agents: "Agents", idempotency: "Idempotency",
  inference: "Inference", evals: "Evaluation", security: "Security", economics: "Economics", observability: "Observability",
  retry: "Destructive retry", grounding: "Grounding regression", contradiction: "Contradiction", "kv-cache": "KV-cache memory",
};
const CRUMB_ROUTES = new Set(["arena", "grader", "capstones", "labs", "paths", "search", "glossary"]);
function Crumbs({ path }: { path: string }) {
  const parts = path.split("/").filter(Boolean).slice(0, 2);
  return <nav aria-label="Breadcrumb" className="min-w-0 truncate text-sm text-muted-foreground">
    <Link href="/" className="hover:text-foreground">Dojo</Link>
    {parts.map((p, i) => {
      const leaf = i === parts.length - 1;
      const linkable = leaf || (i === 0 && CRUMB_ROUTES.has(p));
      const label = NAMES[p] ?? p;
      return <span key={p}> / {linkable ? <Link href={"/" + parts.slice(0, i + 1).join("/") + "/"} className={leaf ? "text-foreground" : "hover:text-foreground"}>{label}</Link> : label}</span>;
    })}
  </nav>;
}
export default function Shell({ children }: { children: ReactNode }) {
  const path = usePathname(), lesson = path.match(/^\/modules\/([^/]+)/)?.[1];
  return <SidebarProvider><Nav /><SidebarInset className="min-w-0">
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur">
      <SidebarTrigger aria-label="Toggle navigation" />
      <Crumbs path={path} />
      <div className="ml-auto flex items-center gap-1">
        <Button asChild variant="ghost" size="sm" className="gap-1.5"><Link href="/search/"><Search className="size-4" /><span className="hidden sm:inline">Search</span></Link></Button>
        <ThemeToggle />
      </div>
    </header>
    <main className="page mx-auto w-full max-w-4xl px-5 pb-16 pt-6 sm:px-8">{lesson && <Provenance module={lesson} />}{children}</main>
  </SidebarInset></SidebarProvider>;
}
