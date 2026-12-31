"use client";
import { useEffect, useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export const THEME_KEY = "adsd.theme";
type Theme = "light" | "dark" | null;
const subscribe = (f: () => void) => {
  window.addEventListener("dojo:theme", f);
  window.addEventListener("storage", f);
  return () => { window.removeEventListener("dojo:theme", f); window.removeEventListener("storage", f); };
};
const getTheme = (): Theme => { try { return document.documentElement.dataset.theme === "dark" ? "dark" : "light"; } catch { return null; } };

export default function ThemeToggle({ withLabel = false }: { withLabel?: boolean }) {
  const theme = useSyncExternalStore(subscribe, getTheme, () => null);
  useEffect(() => {
    // follow the OS until the user chooses explicitly
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => {
      let saved: string | null = null;
      try { saved = localStorage.getItem(THEME_KEY); } catch {}
      if (saved !== "light" && saved !== "dark") {
        document.documentElement.dataset.theme = e.matches ? "dark" : "light";
        window.dispatchEvent(new Event("dojo:theme"));
      }
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  const next = theme === "dark" ? "light" : "dark";
  const Icon = theme === "dark" ? Sun : theme === "light" ? Moon : Monitor;
  const toggle = () => {
    try { localStorage.setItem(THEME_KEY, next); } catch {}
    document.documentElement.dataset.theme = next;
    window.dispatchEvent(new Event("dojo:theme"));
  };
  return (
    <Button variant="ghost" size="sm" onClick={toggle} title={`Switch to ${next} theme`}
      aria-label={`Switch to ${next} theme`} className="gap-1.5">
      <Icon className="size-4" />{withLabel && <span>{theme === "dark" ? "Night" : theme === "light" ? "Day" : "Auto"}</span>}
    </Button>
  );
}
