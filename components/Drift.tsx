"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { calm, clamp01, mix, onFrame } from "@/lib/scroll";

/** Parallax: moves its content from one offset to another as the parent section crosses the screen. */
export function Drift({ className, from, to, scale, children }: { className: string; from: number; to: number; scale?: [number, number]; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Phones scroll on a separate thread, so script-driven parallax trails behind the finger. Mouse only.
    if (calm() || matchMedia("(pointer: coarse)").matches) return;
    const el = ref.current!, parent = el.closest<HTMLElement>("section, footer")!;
    return onFrame(parent, ({ y, top, height, vh }) => {
      const t = clamp01((y + vh - top) / (height + (parent.tagName === "FOOTER" ? 0 : vh)));
      el.style.transform = `translate3d(0,${mix(from, to, t).toFixed(2)}%,0)` + (scale ? ` scale(${mix(scale[0], scale[1], t).toFixed(4)})` : "");
    });
  }, [from, to, scale]);
  return <div ref={ref} className={className}>{children}</div>;
}
