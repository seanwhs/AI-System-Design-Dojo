"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import Provenance from "./provenance";
import ThemeToggle from "./theme-toggle";
import PageToc from "./toc";
import { Button } from "@/components/ui/button";
import { Activity, BookMarked, BookOpen, Bot, Calculator, ClipboardCheck, Coins, Cpu, Database, Gauge, GitPullRequest, GraduationCap, Library, FileText, Repeat, Scale, Search, Shield, Siren, Trophy } from "lucide-react";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
const groups = [
  ["Explore", [["/", "Overview", Library], ["/paths/", "Learning paths", GraduationCap], ["/field-guide/", "Failure field guide", Siren], ["/about/", "About the author", BookOpen], ["/playbook/", "Failure playbook", BookMarked], ["/glossary/", "Glossary", BookMarked], ["/search/", "Search", Search]]],
  ["Practice", [["/labs/", "Calculators", Calculator], ["/arena/", "Trade-off arena", Scale], ["/grader/", "Design grader", ClipboardCheck], ["/capstones/", "Capstones", Trophy]]],
  ["Modules", [["/modules/control-plane/", "Control plane", Gauge], ["/modules/retrieval/", "Retrieval", Database], ["/modules/agents/", "Agents", Bot], ["/modules/idempotency/", "Idempotency", Repeat], ["/modules/inference/", "Inference", Cpu], ["/modules/evals/", "Evaluation", BrainIcon], ["/modules/security/", "Security", Shield], ["/modules/economics/", "Economics", Coins], ["/modules/observability/", "Observability", Activity]]],
  ["Records", [["/adr/", "Decision records", GitPullRequest], ["/references/", "References", FileText]]],
  ["Incident drills", [["/cases/retry/", "Destructive retry", Siren], ["/cases/grounding/", "Grounding regression", Siren], ["/cases/contradiction/", "Contradiction", Siren], ["/cases/drift/", "Silent drift", Siren], ["/cases/queue/", "Overload collapse", Siren]]],
] as const;
function BrainIcon(props: { className?: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={props.className} aria-hidden><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" /><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" /><path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4" /><path d="M17.599 6.5a3 3 0 0 0 .399-1.375" /><path d="M6.003 5.125A3 3 0 0 0 6.401 6.5" /><path d="M3.477 10.896a4 4 0 0 1 .585-4.185" /><path d="M16.938 17.5a2.5 2.5 0 0 0 2.5-2.5 2.5 2.5 0 0 0-2.5-2.5" /></svg>;
}
function Nav() {
  const path = usePathname(), { setOpenMobile } = useSidebar();
  return <Sidebar collapsible="offcanvas">
    <SidebarHeader className="gap-2 p-4">
      <Link href="/" data-slot="brand" onClick={() => setOpenMobile(false)} className="flex items-center gap-2.5 font-semibold text-sidebar-foreground">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground"><BookOpen className="size-5" /></span>
        <span>AI System Design Dojo<span className="block text-xs font-normal text-sidebar-muted">the failure-first textbook</span></span>
      </Link>
    </SidebarHeader>
    <SidebarContent>
      {groups.map(([label, items]) => <SidebarGroup key={label}>
        <SidebarGroupLabel>{label}</SidebarGroupLabel>
        <SidebarMenu>
          {items.map(([href, text, Icon]) => <SidebarMenuItem key={href}>
            <SidebarMenuButton asChild isActive={path === href}><Link href={href} onClick={() => setOpenMobile(false)}><Icon />{text}</Link></SidebarMenuButton>
          </SidebarMenuItem>)}
        </SidebarMenu>
      </SidebarGroup>)}
    </SidebarContent>
    <SidebarFooter className="p-4 text-xs leading-relaxed text-sidebar-muted">
      <p>Figures are illustrative unless a checked claim is cited. Decision records live under <Link className="underline" href="/adr/">/adr/</Link>.</p>
      <p className="mt-2">Static site for GitHub&nbsp;Pages: Next.js, shadcn-ui, mermaid.</p>
    </SidebarFooter>
  </Sidebar>;
}
const NAMES: Record<string, string> = {
  about: "About the author", "field-guide": "Failure field guide",
  modules: "Modules", labs: "Calculators", arena: "Trade-off arena", grader: "Design grader", capstones: "Capstones",
  paths: "Learning paths", glossary: "Glossary", domains: "Domains", cases: "Incident drills", search: "Search",
  adr: "Decision records", references: "References",
  "control-plane": "Control plane", retrieval: "Retrieval", agents: "Agents", idempotency: "Idempotency",
  inference: "Inference", evals: "Evaluation", security: "Security", economics: "Economics", observability: "Observability",
  retry: "Destructive retry", grounding: "Grounding regression", contradiction: "Contradiction", drift: "Silent drift", queue: "Overload collapse", "kv-cache": "KV-cache memory",
};
const CRUMB_ROUTES = new Set(["arena", "grader", "capstones", "labs", "paths", "search", "glossary", "adr", "references", "about", "field-guide"]);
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
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <SidebarTrigger aria-label="Toggle navigation" />
      <Crumbs path={path} />
      <div className="ml-auto flex items-center gap-1">
        <Button asChild variant="ghost" size="sm" className="gap-1.5"><Link href="/search/"><Search className="size-4" /><span className="hidden sm:inline">Search</span></Link></Button>
        <ThemeToggle />
      </div>
    </header>
    <main id="main" className="page mx-auto w-full max-w-[80rem] px-5 pb-16 pt-6 sm:px-8">
      <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_15rem] xl:gap-10">
        <div className="mx-auto w-full min-w-0 max-w-4xl">
          {lesson && <Provenance module={lesson} />}
          {children}
        </div>
        <PageToc />
      </div>
    </main>
    <footer className="site-footer">
      <div className="mx-auto grid w-full max-w-[80rem] gap-6 px-5 py-8 text-sm sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
        <div>
          <p className="font-semibold text-foreground">AI System Design Dojo</p>
          <p className="mt-1 text-muted-foreground">A failure-first textbook for the machine around the model. Nine connected chapters, five drills, nine capstones.</p>
          <p className="mt-2 text-muted-foreground">By <Link href="/about/">Sean Wong</Link>, Singapore.</p>
        </div>
        <nav aria-label="Learn"><p className="font-semibold text-foreground">Learn</p>
          <ul className="mt-2 space-y-1">{([["/paths/", "Learning paths"], ["/glossary/", "Glossary"], ["/search/", "Search"], ["/references/", "References"]] as const).map(([h, t]) => <li key={h}><Link href={h}>{t}</Link></li>)}</ul>
        </nav>
        <nav aria-label="Practice"><p className="font-semibold text-foreground">Practice</p>
          <ul className="mt-2 space-y-1">{([["/labs/", "Calculators"], ["/arena/", "Trade-off arena"], ["/grader/", "Design grader"], ["/capstones/", "Capstones"], ["/cases/retry/", "Incident drills"]] as const).map(([h, t]) => <li key={h}><Link href={h}>{t}</Link></li>)}</ul>
        </nav>
        <nav aria-label="Records"><p className="font-semibold text-foreground">Records</p>
          <ul className="mt-2 space-y-1">{([["/adr/", "Decision records"], ["/modules/control-plane/", "Start with chapter one"]] as const).map(([h, t]) => <li key={h}><Link href={h}>{t}</Link></li>)}</ul>
          <p className="mt-3 text-xs text-muted-foreground">Illustrative figures unless a checked claim is cited.</p>
        </nav>
      </div>
    </footer>
  </SidebarInset></SidebarProvider>;
}
