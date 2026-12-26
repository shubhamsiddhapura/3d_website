"use client";
import { useEffect, useRef } from "react";
import { follow, Frames, layers } from "@/lib/frames";
import { clamp01, onFrame } from "@/lib/scroll";
import { Jharokha, Toran } from "./Motifs";
import { Photo } from "./Photo";

/** The gaushala walk, seen through a jharokha. It moves forward and back with the scroll. */
export function Gaushala() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!, pen = canvas.getContext("2d", { alpha: false })!, box = canvas.parentElement!;
    const set = new Frames("shed", () => move.redraw());
    let shown = "";
    const move = follow((t, moving) => {
      const x = t * Math.max(0, set.count - 1), pic = set.count ? set.around(moving ? x : Math.round(x)) : undefined;
      if (!pic || pic.key === shown) return;
      shown = pic.key; const b = pic.a;
      if (canvas.width !== b.width) { canvas.width = b.width; canvas.height = b.height; }
      pen.drawImage(b, 0, 0);
      if (pic.b && pic.mix) { pen.globalAlpha = pic.mix; pen.drawImage(pic.b, 0, 0); pen.globalAlpha = 1; }
      canvas.style.opacity = "1";
    });
    const load = new IntersectionObserver(([e]) => { if (e.isIntersecting) { load.disconnect(); (async () => { for (const l of layers()) await set.load(l); })(); } }, { rootMargin: "250% 0px" });
    load.observe(box);
    // Starts as the window comes into view, ends while it is still mostly showing
    const off = onFrame(box, ({ y, top, height, vh }) => {
      const from = top + height * 0.3 - vh, to = top + height * 0.1;
      move.to(clamp01((y - from) / (to - from)));
      if (y > top + height + vh * 0.2) set.rest();
    });
    return () => { off(); load.disconnect(); move.stop(); set.destroy(); };
  }, []);
  return (
    <section className="gaushala" id="gaushala" data-tone="haldi">
      <Toran />
      <div className="gtext">
        <h2>Step inside the gaushala</h2>
        <p lang="hi">गाय खुश, तो दूध अच्छा।</p>
        <p>When the cow is happy, the milk is good. Both doors stay open for fresh air, the floor is kept dry, and our Gir and Holstein cows can always see the field.</p>
      </div>
      <div className="window">
        <Photo name="shed-in" alt="A black and white cow in front of the open gaushala doors" widths={[1280, 1920]} sizes="(max-width: 900px) 120vw, 90vw" />
        <canvas ref={ref} aria-hidden="true" />
        <Jharokha />
      </div>
    </section>
  );
}
