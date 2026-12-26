"use client";
import { useEffect, useRef, useState } from "react";
import { farm } from "@/lib/config";
import { jump } from "@/lib/scroll";
import { Feather } from "./Motifs";

export function Nav() {
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLElement>(null);

  useEffect(() => {
    // Which section is behind the bar? The browser tells us, so there is no work while scrolling.
    const all = [...document.querySelectorAll<HTMLElement>("main [data-tone]:not(.stage), footer")], under = new Set<Element>();
    const paint = () => { const el = all.filter((e) => under.has(e)).pop(); if (el && bar.current) bar.current.dataset.tone = el.id === "form" && innerWidth > 900 ? "ink" : el.dataset.tone; };
    let io: IntersectionObserver;
    const watch = () => { io?.disconnect(); under.clear(); io = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? under.add(e.target) : under.delete(e.target))); paint(); }, { rootMargin: `-36px 0px -${innerHeight - 37}px 0px` }); all.forEach((e) => io.observe(e)); };
    watch();
    let wide = innerWidth;                       // the address bar changes the height on every swipe: ignore that
    const resized = () => { if (innerWidth !== wide) { wide = innerWidth; watch(); } };

    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      const to = a && document.getElementById(a.hash.slice(1));
      if (!to) return;
      e.preventDefault(); setOpen(false); jump(to.getBoundingClientRect().top + scrollY);
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    history.scrollRestoration = "manual";
    addEventListener("tone", paint); addEventListener("resize", resized); document.addEventListener("click", click); addEventListener("keydown", key);
    return () => { io.disconnect(); removeEventListener("tone", paint); removeEventListener("resize", resized); document.removeEventListener("click", click); removeEventListener("keydown", key); };
  }, []);

  return (
    <header ref={bar} className={`nav ${open ? "open" : ""}`} data-tone="ink">
      <a className="brand" href="#top" aria-label={`${farm.name}, back to top`}><Feather />{farm.name}</a>
      <nav id="menu" aria-label="Main"><a href="#gaushala">Gaushala</a><a href="#gir">Our cows</a><a href="#morning">Our morning</a><a href="#visit">Visit</a></nav>
      <a className="btn small" href="#order">Order milk</a>
      <button className="burger" aria-expanded={open} aria-controls="menu" aria-label="Menu" onClick={() => setOpen(!open)}><i /><i /></button>
    </header>
  );
}
