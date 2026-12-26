"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { follow, Frames, layers, type Picture } from "@/lib/frames";
import { clamp01, jump, mix, onFrame } from "@/lib/scroll";
import { Photo } from "./Photo";

export type Scene = { photo: string; alt: string; tone: "ink" | "pale"; label: string; place?: "end"; focus: number; caption: ReactNode };
export type Clip = { file: string; cut?: boolean };
type Props = { id: string; label: string; scenes: Scene[]; clips: Clip[] };

// Scroll distances in screen heights: how long each clip takes, and the pause to read each caption
const CLIP = 0.95, HOLD = 0.22;
const STEP = CLIP + HOLD;

/** A sticky full-screen story. Scroll position picks the video frame: stop scrolling and it stops, scroll up and it goes back. */
export function StoryStage({ id, label, scenes, clips }: Props) {
  const track = useRef<HTMLElement>(null);
  const [turned, setTurned] = useState(0);        // goes up when the phone is rotated, to load the right shape

  useEffect(() => {
    const root = track.current!, stage = root.querySelector<HTMLElement>(".stage")!, media = root.querySelector<HTMLElement>(".media")!, canvas = root.querySelector("canvas")!;
    const stills = [...media.querySelectorAll<HTMLElement>(".still")], caps = [...root.querySelectorAll<HTMLElement>(".cap")], dots = [...root.querySelectorAll<HTMLElement>(".rail button")], shade = root.querySelector<HTMLElement>(".shade")!;
    const pen = canvas.getContext("2d", { alpha: false })!;
    canvas.style.opacity = "0"; canvas.style.objectPosition = "";
    const shape = matchMedia("(orientation: portrait) and (max-width: 700px)"), phone = shape.matches;
    let photos = false, top = 0, h = 1, scene = -1, near = false, far = false;

    const sets: Frames[] = clips.map((c) => new Frames(c.file + (phone ? "-m" : ""), () => { if (sets.some((s) => s.failed) && !photos) showPhotos(); move.redraw(); }));
    const showPhotos = () => { photos = true; media.classList.add("primed"); canvas.style.opacity = "0"; };

    const put = (b: Picture, alpha = 1) => {
      if (canvas.width !== b.width || canvas.height !== b.height) { canvas.width = b.width; canvas.height = b.height; }
      pen.globalAlpha = alpha; pen.drawImage(b, 0, 0); pen.globalAlpha = 1;
    };

    let shown = "";
    const said: string[] = [];
    // v is the scroll distance into the story, in screens
    const draw = (v: number, moving: boolean) => {
      const i = Math.min(clips.length - 1, Math.max(0, Math.floor(v / STEP)));
      const t = clamp01((v - i * STEP - HOLD) / CLIP);                 // progress through clip i
      const s = t < 0.5 ? i : i + 1;

      if (photos) stills.forEach((p, n) => (p.style.opacity = String(n === 0 ? 1 : clamp01((v - (n - 1) * STEP - HOLD) / CLIP * 3 - 1))));
      else {
        // Between frames while moving, on a whole frame (so perfectly sharp) at rest
        const set = sets[i], x = t * Math.max(0, set.count - 1), pic = set.count ? set.around(moving ? x : Math.round(x)) : undefined, frame = pic?.a;
        const cut = clips[i].cut && t < 0.14, before = i > 0 && (cut || !frame) ? sets[i - 1] : undefined;
        const last = before?.count ? before.get(before.count - 1) : undefined;
        const key = i + ":" + (pic?.key ?? "") + (last ? ":" + (cut ? t.toFixed(3) : "x") : "");
        if (key !== shown) {
          shown = key;
          if (last) put(last);
          const over = cut && last ? t / 0.14 : 1;
          if (pic) { put(pic.a, over); if (pic.b && pic.mix) put(pic.b, pic.mix * over); }
        }
        if (frame || last) canvas.style.opacity = String(i ? 1 : clamp01(t * 25));   // the sharp photo rests under frame 0
        if (!phone) canvas.style.objectPosition = `${mix(scenes[i].focus, scenes[i + 1].focus, t)}% 50%`;
      }

      // Captions fade with the scroll too
      let most = 0;
      caps.forEach((c, n) => {
        const a = n * STEP, o = Math.min(n ? clamp01((v - a + 0.2) / 0.2) : 1, n < clips.length ? clamp01((a + HOLD + 0.16 - v) / 0.16) : 1);
        most = Math.max(most, o);
        const now = o.toFixed(2);
        if (said[n] === now) return;
        said[n] = now; c.style.opacity = now; c.style.visibility = o ? "visible" : "hidden";
        c.style.transform = `translate3d(0,${((v < a ? 1 : -1) * (1 - o) * 22).toFixed(1)}px,0)`;
      });
      const dim = most.toFixed(2);
      if (dim !== said[caps.length]) shade.style.opacity = said[caps.length] = dim;
      if (s !== scene) {
        scene = s; root.dataset.tone = stage.dataset.tone = scenes[s].tone; stage.dataset.at = String(s);
        dots.forEach((d, n) => (n === s ? d.setAttribute("aria-current", "true") : d.removeAttribute("aria-current")));
        dispatchEvent(new Event("tone"));
      }
    };
    const move = follow(draw);

    // The first screen loads alone; then a rough version of every clip, then the detail
    let begun = false;
    const begin = async () => { if (begun) return; begun = true; for (const layer of layers()) for (const s of sets) await s.load(layer); };
    const turn = () => setTurned((n) => n + 1);
    shape.addEventListener("change", turn);
    const off = onFrame(root, (f) => {
      top = f.top; h = f.vh;
      if (!near) { near = true; if (document.readyState === "complete") begin(); else { addEventListener("load", begin, { once: true }); setTimeout(begin, 1500); } }
      const away = f.y > top + f.height;
      if (away !== far) { far = away; if (away) sets.forEach((s) => s.rest()); }
      if (!away || scene < 0) move.to(Math.max(0, f.y - top) / h);
    });
    const clicks = dots.map((d, n) => { const go = () => jump(top + (n * STEP + (n ? 0.08 : 0)) * h); d.addEventListener("click", go); return () => d.removeEventListener("click", go); });
    return () => { shape.removeEventListener("change", turn); removeEventListener("load", begin); off(); move.stop(); clicks.forEach((f) => f()); sets.forEach((s) => s.destroy()); };
  }, [clips, scenes, turned]);

  return (
    <section ref={track} id={id} className={`track ${id}`} data-tone={scenes[0].tone} aria-label={label} style={{ "--screens": 1 + clips.length * STEP + HOLD } as React.CSSProperties}>
      <div className="stage" data-tone={scenes[0].tone} data-at="0">
        <div className="media">
          {scenes.map((s, i) => <Photo key={s.photo} name={s.photo} alt={s.alt} eager={i === 0} className={`still ${i === 0 ? "on" : ""}`} />)}
          <canvas aria-hidden="true" />
        </div>
        <div className="shade" />
        {scenes.map((s, i) => <div key={s.photo} className={`cap ${s.place ?? ""} ${s.tone} ${i === 0 ? "hero" : ""}`}>{s.caption}</div>)}
        <ol className="rail" aria-label="Story scenes">{scenes.map((s) => <li key={s.photo}><button type="button">{s.label}</button></li>)}</ol>
      </div>
    </section>
  );
}
