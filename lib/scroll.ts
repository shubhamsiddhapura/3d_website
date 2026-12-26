/**
 * One scroll loop for the whole page. The visitor's own scrolling drives everything:
 * nothing here locks, smooths or moves the scroll position (except menu links, when tapped).
 * Element positions are measured on resize, never while scrolling, so nothing forces a layout.
 */
export type Frame = { y: number; top: number; height: number; vh: number };
type Item = { el: HTMLElement; fn: (f: Frame) => void; top: number; height: number; live: boolean };

const items = new Set<Item>();
let vh = 0, width = 0, queued = false, started = false, probe: HTMLElement;

export const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function run() {
  queued = false;
  const y = window.scrollY;
  for (const i of items) {
    const near = i.top - vh * 1.2 < y && y < i.top + i.height + vh * 0.3;
    if (near || i.live) i.fn({ y, top: i.top, height: i.height, vh });
    i.live = near;
  }
}
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };

function measure() {
  vh = probe.offsetHeight;                      // 100lvh: stays put when a phone's address bar hides
  width = innerWidth;
  const y = window.scrollY;
  for (const i of items) { const r = i.el.getBoundingClientRect(); i.top = r.top + y; i.height = r.height; i.live = true; }
  queue();
}

function start() {
  started = true;
  probe = document.createElement("div");
  probe.style.cssText = "position:absolute;top:0;height:100vh;height:100lvh;width:0;visibility:hidden;pointer-events:none";
  document.body.append(probe);
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", () => { if (innerWidth !== width || matchMedia("(pointer: fine)").matches) measure(); });
  new ResizeObserver(measure).observe(document.body);
}

/** Call fn on every scrolled frame while `el` is near the screen. */
export function onFrame(el: HTMLElement, fn: Item["fn"]) {
  if (!started) start();
  const item: Item = { el, fn, top: 0, height: 0, live: true };
  items.add(item);
  measure();
  return () => void items.delete(item);
}

/** Menu links: fade, move, fade back, so a jump doesn't rush through the story. */
export function jump(y: number) {
  const curtain = document.getElementById("curtain")!;
  curtain.style.opacity = "1";
  setTimeout(() => { scrollTo({ top: y, behavior: "instant" }); setTimeout(() => (curtain.style.opacity = "0"), 120); }, calm() ? 0 : 220);
}
