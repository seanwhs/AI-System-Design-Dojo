"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

export default function TextSize() {
  const [large, setLarge] = useState(false);
  useEffect(() => {
    try { if (localStorage.getItem("dojo:text") === "large") { setLarge(true); document.documentElement.dataset.text = "large"; } } catch {}
  }, []);
  const toggle = () => {
    const next = !large;
    setLarge(next);
    document.documentElement.dataset.text = next ? "large" : "";
    try { localStorage.setItem("dojo:text", next ? "large" : "normal"); } catch {}
  };
  return <Button variant="ghost" size="sm" onClick={toggle} aria-pressed={large} aria-label="Larger text" title="Larger text">A+</Button>;
}
