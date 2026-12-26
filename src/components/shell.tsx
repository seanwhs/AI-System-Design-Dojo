"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import Provenance from "./provenance";
import { Activity, BookOpen, Bot, Brain, Calculator, ClipboardCheck, Coins, Cpu, Database, Gauge, Layers, Repeat, Route, Scale, Search, Shield, Siren, Trophy } from "lucide-react";
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
const groups = [
  ["Explore", [["/", "Overview", Layers], ["/labs/", "Calculators", Calculator], ["/arena/", "Trade-off arena", Scale], ["/grader/", "Design grader", ClipboardCheck], ["/capstones/", "Capstones", Trophy], ["/paths/", "Learning paths", Route], ["/search/", "Search", Search]]],
  ["Modules", [["/modules/control-plane/", "Control plane", Gauge], ["/modules/retrieval/", "Retrieval", Database], ["/modules/agents/", "Agents", Bot], ["/modules/idempotency/", "Idempotency", Repeat], ["/modules/inference/", "Inference", Cpu], ["/modules/evals/", "Evaluation", Brain], ["/modules/security/", "Security", Shield], ["/modules/economics/", "Economics", Coins], ["/modules/observability/", "Observability", Activity]]],
  ["Incident drills", [["/cases/retry/", "Destructive retry", Siren], ["/cases/grounding/", "Grounding regression", Siren], ["/cases/contradiction/", "Contradiction", Siren]]],
] as const;
function Nav() {
  const path = usePathname(), { setOpenMobile } = useSidebar();
  return <Sidebar><SidebarHeader className="flex-row items-center gap-2 p-4 font-semibold"><BookOpen className="size-5 text-primary" />AI System Design Dojo</SidebarHeader>
    <SidebarContent>{groups.map(([label, items]) => <SidebarGroup key={label}><SidebarGroupLabel>{label}</SidebarGroupLabel><SidebarMenu>
      {items.map(([href, text, Icon]) => <SidebarMenuItem key={href}><SidebarMenuButton asChild isActive={path === href}><Link href={href} onClick={() => setOpenMobile(false)}><Icon />{text}</Link></SidebarMenuButton></SidebarMenuItem>)}
    </SidebarMenu></SidebarGroup>)}</SidebarContent></Sidebar>;
}
export default function Shell({ children }: { children: ReactNode }) {
  const lesson = usePathname().match(/^\/modules\/([^/]+)/)?.[1];
  return <SidebarProvider><Nav /><SidebarInset className="min-w-0"><header className="flex h-12 items-center border-b px-4"><SidebarTrigger /></header><main className="page mx-auto w-full max-w-4xl p-6">{lesson && <Provenance module={lesson} />}{children}</main></SidebarInset></SidebarProvider>;
}
