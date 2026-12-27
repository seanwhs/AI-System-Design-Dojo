"use client";
import { useEffect, useState } from "react";

interface Item { id: string; text: string }

/** "On this page" rail for long pages. Slugs the page's h2 headings after
    mount, adds anchor ids, and highlights the section in view. Renders
    nothing on short pages and is hidden below 1280 px by CSS. */
export default function PageToc() {
  const [items, setItems] = useState<Item[]>([]);
  const [active, setActive] = useState("");
  useEffect(() => {
    let raf = 0;
    let obs: IntersectionObserver | undefined;
    raf = requestAnimationFrame(() => {
      const main = document.querySelector("main");
      if (!main) return;
      const hs = Array.from(main.querySelectorAll("h2"));
      if (hs.length < 4) return;
      const counts = new Map<string, number>();
      const list = hs.map((h) => {
        const base = (h.textContent || "section").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 42) || "section";
        const n = counts.get(base) ?? 0;
        counts.set(base, n + 1);
        const id = n ? `${base}-${n}` : base;
        h.id = id;
        return { id, text: (h.textContent || "").trim().replace(/^§(\d+)(?=\S)/, "§$1 ") };
      });
      setItems(list);
      obs = new IntersectionObserver(
        (entries) => { for (const e of entries) if (e.isIntersecting) setActive(e.target.id); },
        { rootMargin: "-8% 0px -72% 0px" },
      );
      hs.forEach((h) => obs?.observe(h));
    });
    return () => { cancelAnimationFrame(raf); obs?.disconnect(); };
  }, []);
  if (!items.length) return null;
  return <aside className="toc-rail">
    <p className="toc-title">On this page</p>
    <ul className="toc-list">{items.map((i) => <li key={i.id}><a href={`#${i.id}`} aria-current={active === i.id ? "true" : undefined}>{i.text}</a></li>)}</ul>
  </aside>;
}
