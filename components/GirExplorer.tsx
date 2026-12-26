"use client";
import { useState } from "react";
import { Drift } from "./Drift";
import { Photo } from "./Photo";

const points = [
  { x: 60.8, y: 45.5, title: "Curved horns", text: "They sweep out, back and up again, close to a half moon." },
  { x: 72, y: 48.6, title: "The hump", text: "Zebu cattle carry one over the shoulders. It is muscle and fat." },
  { x: 61.6, y: 55, title: "Leaf-shaped ears", text: "Long and hanging, with a fold near the tip like a curled leaf." },
  { x: 67, y: 66.5, title: "Loose dewlap", text: "The soft fold under the neck adds skin area, which helps her shed heat." },
];

export function GirExplorer() {
  const [i, setI] = useState(0);
  return (
    <section className="gir" id="gir" data-tone="ink">
      <Drift className="cowbox" from={-3} to={3}>
        <Photo name="cow" alt="A brown Gir cow with curved horns and long ears looking at the camera" full />
        {points.map((p, n) => <button key={p.title} className="spot" style={{ left: `${p.x}%`, top: `${p.y}%` }} aria-label={p.title} aria-pressed={n === i} onClick={() => setI(n)} />)}
      </Drift>
      <div className="girtext">
        <h2>How to spot a Gir</h2>
        <p>The breed comes from the Gir hills of Gujarat. Tap the points on the cow to see what sets her apart.</p>
        <div className="fact" aria-live="polite"><div key={i}><h3>{points[i].title}</h3><p>{points[i].text}</p></div></div>
        <button className="next" onClick={() => setI((i + 1) % points.length)}>Next point</button>
      </div>
    </section>
  );
}
