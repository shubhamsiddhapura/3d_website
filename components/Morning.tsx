"use client";
import { useEffect, useRef } from "react";
import { farm } from "@/lib/config";
import { clamp01, mix, onFrame } from "@/lib/scroll";
import { Drift } from "./Drift";
import { Photo } from "./Photo";

const show = (t: number) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;

export function Morning() {
  const list = useRef<HTMLOListElement>(null), clock = useRef<HTMLTimeElement>(null), night = useRef<HTMLElement>(null);
  useEffect(() => {
    const rows = [...list.current!.children] as HTMLElement[], times = farm.morning.map((m) => m.at);
    let offs: number[] = [], h = 0, was = -1, text = "";
    return onFrame(list.current!, ({ y, top, height, vh }) => {
      if (h !== height) { h = height; const t0 = list.current!.getBoundingClientRect().top; offs = rows.map((r) => r.getBoundingClientRect().top - t0 + 20); }
      const line = y + vh * (innerWidth <= 900 ? 0.6 : 0.5) - top;
      let on = 0; offs.forEach((o, i) => { if (o <= line) on = i; });
      const next = offs[on + 1], raw = next && line > offs[on] ? mix(times[on], times[on + 1], clamp01(((line - offs[on]) / (next - offs[on]) - 0.35) / 0.65)) : times[on];
      const t = Math.round(raw / 5) * 5, s = show(t);
      if (on !== was) { was = on; rows.forEach((r, i) => r.classList.toggle("on", i === on)); }
      if (s !== text) { text = s; clock.current!.textContent = s; }
      night.current!.style.opacity = (0.86 * (1 - clamp01((raw - 270) / 135))).toFixed(3);
    });
  }, []);
  return (
    <section className="morning" id="morning" data-tone="rani">
      <div className="clockpic">
        <Drift className="pic" from={-4} to={4}><Photo name="can" alt="A full steel milk can on a wooden table by the open barn doors" /></Drift>
        <i className="night" ref={night} />
        <time ref={clock}>{show(farm.morning[0].at)}</time>
      </div>
      <div className="steps">
        <h2>Your milk, before the first chai</h2>
        <ol ref={list}>{farm.morning.map((m) => <li key={m.at}><h3>{m.title}</h3><p>{m.text}</p></li>)}</ol>
        <p className="note">Sample times. Change them to match your farm.</p>
      </div>
    </section>
  );
}
