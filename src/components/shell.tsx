"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import ThemeToggle from "./theme-toggle";
import { useProgress, BELTS } from "@/lib/progress";
import { beltProgress } from "@/lib/belts";
import { buildSearchIndex, searchEntries, type SearchEntry } from "@/lib/search-index";

const PRIMARY_NAV = [
  ["/", "Home"],
  ["/foundations/", "Foundations"],
  ["/halls/", "Nine Halls"],
  ["/labs/", "Labs"],
  ["/drills/", "Drills"],
  ["/capstones/", "Capstones"],
] as const;

const EXPLORE_GROUPS = [
  { title: "Design & decide", links: [["/patterns/", "Use-case patterns", "Architecture recipes by problem"], ["/decisions/", "Decision records", "Trade-offs and reference decisions"], ["/arena/", "Trade-off arena", "Compare competing approaches"]] },
  { title: "Learn & reference", links: [["/glossary/", "Glossary", "Concepts and terminology"], ["/internals/", "Data internals", "Animated technical deep dives"], ["/grading/", "Grading hall", "Quizzes and knowledge checks"]] },
  { title: "About the academy", links: [["/about/", "About", "How the academy is designed"]] },
] as const;

/* ---------- belt chip ---------- */
function BeltChip() {
  const progress = useProgress();
  const belt = BELTS[progress.beltIndex] ?? BELTS[0]!;
  const frac = progress.mounted ? Math.round(beltProgress(progress.xp) * 100) : 0;
  return (
    <Link href="/grading/" className="beltchip" title="Your belt and XP — progress is stored locally" aria-label={`Belt: ${belt.name}, ${progress.mounted ? progress.xp : 0} XP. Open the grading hall.`}>
      <span className="swatch" style={{ background: belt.hue }} />
      <span className="belt-name">{belt.name.replace(" Belt", "")}</span>
      <span className="xpbar" aria-hidden><i style={{ width: `${frac}%` }} /></span>
      <span className="belt-name" style={{ color: "var(--muted)" }}>{progress.mounted ? progress.xp : 0} XP</span>
    </Link>
  );
}

/* ---------- search overlay ---------- */
let INDEX_CACHE: SearchEntry[] | null = null;
function getIndex(): SearchEntry[] {
  if (!INDEX_CACHE) INDEX_CACHE = buildSearchIndex();
  return INDEX_CACHE;
}

function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [selRaw, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const results = open ? searchEntries(getIndex(), q) : [];
  const sel = Math.min(selRaw, Math.max(0, results.length - 1));

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 10);
  }, [open]);

  const go = useCallback((href: string) => { onClose(); window.location.assign(href); }, [onClose]);
  if (!open) return null;
  const empty = q.trim() === "";
  return (
    <div className="overlay open" role="dialog" aria-label="Site search" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="searchpanel">
        <input ref={inputRef} value={q} placeholder="Search chapters, patterns, decisions, drills, terms…" autoComplete="off"
          aria-label="Search the site"
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") onClose();
            if (!results.length) return;
            if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => (s + 1) % results.length); }
            if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => (s + results.length - 1) % results.length); }
            if (e.key === "Enter" && results[sel]) go(results[sel]!.href);
          }} />
        <div className="search-results">
          {empty && <div className="search-empty">Type to search {getIndex().length} entries — chapters, patterns, decisions, drills, terms.</div>}
          {!empty && results.length === 0 && <div className="search-empty">Nothing found for “{q}”. Try “recall”, “retry”, “idempotency”, “bias”…</div>}
          {results.map((r, i) => (
            <button key={r.href + r.t} className={`sr${i === sel ? " sel" : ""}`} onMouseEnter={() => setSel(i)} onClick={() => go(r.href)}>
              <span className="rt"><span className="where">{r.where}</span>{r.t}</span>
              <span className="rb">{r.b}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- toast host ---------- */
function ToastHost() {
  const { toastText } = useProgress();
  return <div className={`toast${toastText ? " show" : ""}`} aria-live="polite">{toastText}</div>;
}

/* ---------- reveal-on-scroll ---------- */
function useRevealOnScroll(pathname: string) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    if (!("IntersectionObserver" in window)) {
      els.forEach((e) => e.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }), { threshold: 0.06 });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [pathname]);
}

/* ---------- shell ---------- */
export default function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  useRevealOnScroll(path);

  useEffect(() => {
    const update = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - window.innerHeight;
      if (barRef.current) barRef.current.style.width = (max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0) + "%";
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearchOpen((o) => !o); }
      if (e.key === "Escape") setSearchOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return <>
    <div className="scroll-progress" ref={barRef} aria-hidden />
    <header className="topbar">
      <div className="topbar-inner">
        <Link className="wordmark" href="/">
          <span className="mark" aria-hidden />
          <span>AI Design System Dojo<span className="sub">first principles → production</span></span>
        </Link>
        <nav className="topnav" aria-label="Primary">
          {PRIMARY_NAV.map(([href, label]) => {
            const on = href === "/" ? path === "/" : path.startsWith(href.replace(/\/$/, ""));
            return <Link key={href} href={href} className={on ? "on" : ""} aria-current={on ? "page" : undefined}>{label}</Link>;
          })}
          <details className={`nav-explore${EXPLORE_GROUPS.some((group) => group.links.some(([href]) => path.startsWith(href.replace(/\/$/, "")))) ? " has-active" : ""}`}>
            <summary aria-label="Explore more sections">Explore <span aria-hidden="true">⌄</span></summary>
            <div className="nav-mega" role="region" aria-label="More sections">
              {EXPLORE_GROUPS.map((group) => <section className="nav-mega-group" key={group.title}>
                <h2>{group.title}</h2>
                {group.links.map(([href, label, description]) => {
                  const on = path.startsWith(href.replace(/\/$/, ""));
                  return <Link key={href} href={href} className={on ? "on" : ""} aria-current={on ? "page" : undefined}>
                    <strong>{label}</strong><small>{description}</small>
                  </Link>;
                })}
              </section>)}
            </div>
          </details>
        </nav>
        <div className="top-actions">
          <button className="searchbtn" onClick={() => setSearchOpen(true)} aria-label="Search the site">🔎 <span className="kbd">⌘K</span></button>
          <BeltChip />
          <span className="iconbtn-wrap"><ThemeToggle /></span>
        </div>
      </div>
    </header>
    <main id="main" className="page">{children}</main>
    <footer className="site-footer">
      <div className="footgrid">
        <div><strong style={{ fontFamily: "var(--serif)", color: "var(--ink)" }}>AI Design System Dojo</strong><br />
          An independent, hands-on academy for understanding and engineering dependable AI systems.<br />Knowledge is only dangerous when it is unverifiable.</div>
        <div>Learn the foundations, explore production architecture, and test your decisions through practical exercises.<br />
          No account, telemetry, backend service or API key required.<br />
          Every figure is illustrative unless the page cites a checked claim.</div>
        <nav aria-label="More"><Link href="/paths/">Learning paths</Link> · <Link href="/playbook/">Failure playbook</Link> · <Link href="/field-guide/">Field guide</Link> · <Link href="/references/">References</Link> · <Link href="/search/">Search</Link></nav>
      </div>
    </footer>
    <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    <ToastHost />
  </>;
}
