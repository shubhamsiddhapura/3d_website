import { asset } from "./config";

/**
 * A clip stored as WebP frames in three layers. Layer 0 is every 8th frame, so a whole clip is
 * usable after a small download. Layers 1 and 2 fill the gaps and make it smooth.
 * Layer file: [frames in clip][frames here][their numbers][their sizes][data].
 * Only frames near the current one are kept decoded, which keeps phone memory low.
 */
const saver = () => !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
/** Data saver gets the two small layers: the video still follows the scroll, with fewer frames. */
export const layers = () => (saver() ? [0, 1] : [0, 1, 2]);
const EXT = process.env.NEXT_PUBLIC_FRAMES ?? "bin";   // "json": base64 list, for hosts that refuse .bin files
const AHEAD = 16, BEHIND = 7, WORKERS = 3;

export type Picture = ImageBitmap | HTMLImageElement;
const free = (p: Picture) => { if ("close" in p) p.close(); };
const asImage = async (blob: Blob) => {
  const img = new Image(), url = URL.createObjectURL(blob);
  try { img.src = url; await img.decode(); return img; } finally { URL.revokeObjectURL(url); }
};
const unpack = (text: string) => { const raw = atob(text), out = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i); return new Blob([out], { type: "image/webp" }); };
/** Off the main thread where the browser can, with a plain image as the fallback. */
const decode = (blob: Blob): Promise<Picture> => (typeof createImageBitmap === "function" ? createImageBitmap(blob).catch(() => asImage(blob)) : asImage(blob));

export class Frames {
  count = 0;
  failed = false;
  private parts: (Blob | string | undefined)[] = [];
  private bitmaps = new Map<number, Picture>();
  private busy = new Set<number>();
  private at = 0;
  private dir = 1;
  private dead = false;

  constructor(private name: string, private changed: () => void) {}

  async load(layer: number) {
    if (this.dead || this.failed) return;
    for (let attempt = 0; attempt < 2; attempt++) try {
      const res = await fetch(asset(`frames/${this.name}-${layer}.${EXT}`));
      if (!res.ok) throw new Error("no frames");
      if (EXT === "json") {
        const pack: { count: number; ids: number[]; data: string[] } = await res.json();
        pack.ids.forEach((id, n) => (this.parts[id] = pack.data[n]));
        this.count = pack.count;
      } else {
        const buf = await res.arrayBuffer(), [count, n] = new Uint32Array(buf, 0, 2), ids = new Uint32Array(buf, 8, n), sizes = new Uint32Array(buf, 8 + n * 4, n);
        let from = 8 + n * 8;
        ids.forEach((id, k) => { this.parts[id] = new Blob([new Uint8Array(buf, from, sizes[k])], { type: "image/webp" }); from += sizes[k]; });
        this.count = count;
      }
      this.fill(); this.changed();
      return;
    } catch { /* try once more */ }
    if (!layer && !this.dead) { this.failed = true; this.changed(); }
  }

  /** The decoded frame closest to `i`. */
  get(i: number): Picture | undefined {
    this.aim(i);
    for (let d = 0; d < 20; d++) { const b = this.bitmaps.get(i - d) ?? this.bitmaps.get(i + d); if (b) return b; }
  }

  /** The two decoded frames around position `x`, and how far x is between them. Blending them fills the gaps between frames. */
  around(x: number): { a: Picture; b?: Picture; mix: number; key: string } | undefined {
    this.aim(Math.round(x));
    let lo = Math.floor(x), hi = lo + 1;
    while (lo > x - 4 && !this.bitmaps.has(lo)) lo--;
    while (hi < x + 4 && !this.bitmaps.has(hi)) hi++;
    const a = this.bitmaps.get(lo), b = this.bitmaps.get(hi);
    if (a && b) { const m = Math.round(((x - lo) / (hi - lo)) * 16) / 16; return { a, b, mix: m, key: `${lo}-${hi}-${m}` }; }
    const near = this.get(Math.round(x));
    return near && { a: near, mix: 0, key: `${a ? lo : hi}` + this.bitmaps.size };
  }

  private aim(i: number) {
    if (i === this.at) return;
    this.dir = i > this.at ? 1 : -1; this.at = i; this.fill();
  }

  /** Decode in the direction of travel first. */
  private fill() {
    if (this.dead) return;
    const ahead = (k: number) => (k - this.at) * this.dir;
    for (const [k, b] of this.bitmaps) if (ahead(k) > AHEAD + 4 || ahead(k) < -BEHIND - 4) { free(b); this.bitmaps.delete(k); }
    for (let n = 0; n <= AHEAD + BEHIND; n++) {
      if (this.busy.size >= WORKERS) return;
      const k = this.at + (n <= AHEAD ? n : AHEAD - n) * this.dir, part = this.parts[k];
      if (!part || this.bitmaps.has(k) || this.busy.has(k)) continue;
      this.busy.add(k);
      decode(typeof part === "string" ? unpack(part) : part)
        .then((b) => { if (this.dead || ahead(k) > AHEAD + 4 || ahead(k) < -BEHIND - 4) free(b); else { this.bitmaps.set(k, b); if (Math.abs(k - this.at) <= 2) this.changed(); } }, () => { this.parts[k] = undefined; })
        .finally(() => { this.busy.delete(k); this.fill(); });
    }
  }

  /** Free decoded frames when the section is far away. The downloaded pack stays. */
  rest() { for (const b of this.bitmaps.values()) free(b); this.bitmaps.clear(); }
  destroy() { this.dead = true; this.rest(); this.parts = []; }
}

/** Follows a target value closely, so touch and wheel steps look smooth. Settles within a moment of the scroll stopping. */
export function follow(draw: (v: number, moving: boolean) => void) {
  const ms = matchMedia("(pointer: coarse)").matches ? 80 : 55;
  let now = 0, goal = 0, last = 0, raf = 0;
  const tick = (t: number) => {
    const k = 1 - Math.exp(-Math.min(64, t - last || 16) / ms); last = t;
    now += (goal - now) * k;
    if (Math.abs(goal - now) < 0.0008) now = goal;
    draw(now, now !== goal);
    raf = now === goal ? 0 : requestAnimationFrame(tick);
  };
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  return {
    to(v: number) { if (Math.abs(v - now) > 2.5) now = v; if (v !== goal || !raf) { goal = v; wake(); } },   // far jumps don't play through
    redraw: wake,
    stop: () => cancelAnimationFrame(raf),
  };
}
