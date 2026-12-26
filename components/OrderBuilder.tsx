"use client";
import { useState, type FormEvent } from "react";
import { farm } from "@/lib/config";
import { Drift } from "./Drift";
import { Photo } from "./Photo";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const BOTTLE = "M14 12h12v10c0 7 8 10 8 20v36a6 6 0 0 1-6 6H12a6 6 0 0 1-6-6V42c0-10 8-13 8-20z";

function Choice<T extends { id: string; name: string }>({ legend, list, value, set }: { legend: string; list: T[]; value: T; set: (t: T) => void }) {
  return <fieldset><legend>{legend}</legend><div className="seg">{list.map((x) => <button key={x.id} type="button" aria-pressed={x.id === value.id} onClick={() => set(x)}>{x.name}</button>)}</div></fieldset>;
}

export function OrderBuilder() {
  const [milk, setMilk] = useState(farm.milks[0]);
  const [size, setSize] = useState(farm.sizes[1]);
  const [qty, setQty] = useState(1);
  const [days, setDays] = useState([true, true, true, true, true, true, false]);
  const [said, setSaid] = useState("Sample prices. Set your own before launch.");
  const n = days.filter(Boolean).length, litres = n * qty * size.litres, cost = litres * milk.price;

  async function send(e: FormEvent) {
    e.preventDefault();
    const text = `Milk order: ${milk.name}, ${qty} x ${size.name.toLowerCase()} each morning on ${DAYS.filter((_, i) => days[i]).join(", ")}. ${litres} L a week, ₹${cost}.`;
    if (farm.whatsapp) { window.open(`https://wa.me/${farm.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener"); return; }
    try { await navigator.clipboard.writeText(text); setSaid("Order copied. Paste it in a message to the farm."); } catch { setSaid(text); }
  }

  return (
    <section className="order" id="order" data-tone="ink">
      <div className="orderpic"><Drift className="fill" from={-4} to={4}><Photo name="milk" alt="A glass bottle and a full glass of milk on a wooden table in front of the farm" /></Drift></div>
      <form className="panel" id="form" data-tone="paper" onSubmit={send}>
        <h2>Build your milk week</h2>
        <Choice legend="Milk" list={farm.milks} value={milk} set={setMilk} />
        <Choice legend="Bottle" list={farm.sizes} value={size} set={setSize} />
        <fieldset className="row"><legend>Bottles each morning</legend><div className="step">
          <button type="button" aria-label="One bottle fewer" onClick={() => setQty(Math.max(1, qty - 1))}>−</button><output>{qty}</output><button type="button" aria-label="One bottle more" onClick={() => setQty(Math.min(12, qty + 1))}>+</button>
        </div></fieldset>
        <fieldset><legend>Mornings. Tap a bottle to fill or skip it</legend><div className="week">
          {DAYS.map((d, i) => <button key={d} type="button" aria-pressed={days[i]} onClick={() => setDays(days.map((x, k) => (k === i ? !x : x)))}>
            <svg viewBox="0 0 40 88" aria-hidden="true"><clipPath id={`b${i}`}><path d={BOTTLE} /></clipPath><path className="glass" d={BOTTLE} /><g clipPath={`url(#b${i})`}><rect className="milkfill" y="30" width="40" height="58" /></g><path className="rim" d={BOTTLE} /><rect className="capb" x="12" y="4" width="16" height="8" rx="2" /></svg>{d}
          </button>)}
        </div></fieldset>
        <div className="sum"><p>{n ? `${litres} ${litres === 1 ? "litre" : "litres"} of ${milk.name} milk a week, over ${n} ${n === 1 ? "morning" : "mornings"}` : "Fill at least one bottle to order"}</p><strong>₹{cost.toLocaleString("en-IN")}</strong></div>
        <button className="btn wide" type="submit" disabled={!n}>{farm.whatsapp ? "Send on WhatsApp" : "Copy my order"}</button>
        <p className="note" role="status">{said}</p>
      </form>
    </section>
  );
}
