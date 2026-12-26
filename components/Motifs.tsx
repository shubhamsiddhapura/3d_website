/** Hand-drawn SVG motifs. Static, so they cost nothing while scrolling. */

/** Mor pankh: the peacock feather used as the logo mark. */
export function Feather() {
  return (
    <svg className="feather" viewBox="0 0 40 56" aria-hidden="true">
      <path d="M20 30C20 42 18 49 13 55" fill="none" stroke="#c98a1b" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M20 0C32 8 38 17 36 27 34 36 27 41 20 42 13 41 6 36 4 27 2 17 8 8 20 0Z" fill="#1f7a4a" />
      <path d="M20 8C28 14 32 20 30.500 27 29 33 25 36 20 36.500 15 36 11 33 9.500 27 8 20 12 14 20 8Z" fill="#ffb31f" />
      <path d="M20 14C25.500 18 27.500 22 26.500 26.500 25.500 31 23 32.500 20 33 17 32.500 14.500 31 13.500 26.500 12.500 22 14.500 18 20 14Z" fill="#17a3a8" />
      <path d="M20 19.500C21.500 17.600 25 18.800 24.600 22.600 24.300 26 22 28.600 20 30 18 28.600 15.700 26 15.400 22.600 15 18.800 18.500 17.600 20 19.500Z" fill="#16307a" />
    </svg>
  );
}

function Marigold({ x, y, r = 10, deep }: { x: number; y: number; r?: number; deep?: boolean }) {
  const a = deep ? "#e85a00" : "#ff8a00", b = deep ? "#ff8420" : "#ffae2b";
  return <g transform={`translate(${x} ${y})`}><circle r={r} fill={a} stroke={a} strokeWidth="3.600" strokeDasharray="4.200 1.700" /><circle r={r * 0.62} fill="none" stroke={b} strokeWidth="3" strokeDasharray="3 1.500" /><circle r={r * 0.24} fill={b} /></g>;
}
const Leaf = ({ x, h }: { x: number; h: number }) => <g transform={`translate(${x} 7)`}><path d={`M0 0C13 ${h * 0.3} 11 ${h * 0.7} 0 ${h}C-11 ${h * 0.7} -13 ${h * 0.3} 0 0Z`} fill="#1f6b35" /><path d={`M0 4V${h - 8}`} stroke="#5da04a" strokeWidth="1.600" /></g>;

/** Toran: the marigold and mango-leaf garland hung over an Indian doorway. */
export function Toran() {
  return (
    <svg className="toran" aria-hidden="true">
      <defs><pattern id="toran" width="132" height="104" patternUnits="userSpaceOnUse">
        <Leaf x={33} h={50} /><Leaf x={66} h={62} /><Leaf x={99} h={50} />
        <rect width="132" height="8" fill="#a3204a" />
        <path d="M0 8V92M132 8V92" stroke="#a3204a" strokeWidth="2" />
        <Marigold x={33} y={11} r={8} /><Marigold x={66} y={11} r={8} deep /><Marigold x={99} y={11} r={8} />
        {[0, 132].map((x) => <g key={x}><Marigold x={x} y={18} deep /><Marigold x={x} y={42} /><Marigold x={x} y={66} deep /><Marigold x={x} y={87} r={7} /></g>)}
      </pattern></defs>
      <rect width="100%" height="104" fill="url(#toran)" />
    </svg>
  );
}

/** A row of lotuses, after the borders of pichwai cloth paintings. */
export function LotusBorder() {
  const petal = (r: number, l: number, w: number, fill: string) => <path key={r} transform={`rotate(${r} 40 46)`} d={`M40 46C${40 - w} ${46 - l * 0.45} ${40 - w * 0.6} ${46 - l * 0.8} 40 ${46 - l}C${40 + w * 0.6} ${46 - l * 0.8} ${40 + w} ${46 - l * 0.45} 40 46Z`} fill={fill} />;
  return (
    <svg className="lotus" aria-hidden="true">
      <defs><pattern id="lotus" width="80" height="58" patternUnits="userSpaceOnUse">
        {petal(-72, 30, 8, "#c24c70")}{petal(72, 30, 8, "#c24c70")}{petal(-44, 35, 10, "#e27f98")}{petal(44, 35, 10, "#e27f98")}{petal(-20, 38, 11, "#f3aebb")}{petal(20, 38, 11, "#f3aebb")}{petal(0, 40, 10, "#fde0e2")}
        <path d="M0 52Q20 40 40 48T80 52" fill="none" stroke="#5da04a" strokeWidth="2.500" /><circle cy="50" r="4" fill="#ffb31f" /><circle cx="80" cy="50" r="4" fill="#ffb31f" />
      </pattern></defs>
      <rect width="100%" height="58" fill="url(#lotus)" />
    </svg>
  );
}

const ARCH = "M3 130V46Q2 35 9 32.500Q7 21 20 20.500Q21 11 33.500 13Q45 11 50 2Q55 11 66.500 13Q79 11 80 20.500Q93 21 91 32.500Q98 35 97 46V130";
/** Jharokha: a cusped palace window. It is painted over the picture, so the video itself is never masked. */
export function Jharokha() {
  return (
    <svg className="arch" viewBox="0 0 100 130" preserveAspectRatio="none" aria-hidden="true">
      <path d={`M-1 -1H101V131H-1Z${ARCH}Z`} fillRule="evenodd" fill="var(--wall)" />
      <path d={ARCH} fill="none" stroke="#a3204a" strokeWidth="15" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      <path d={ARCH} fill="none" stroke="#fff6e0" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeDasharray="0.100 9" strokeLinecap="round" />
    </svg>
  );
}

const WAVE = (() => { let d = "M0 122"; for (let x = 0; x <= 2400; x += 40) d += `L${x} ${(66 + Math.sin((x / 1200) * Math.PI * 4) * 13 + Math.sin((x / 1200) * Math.PI * 10) * 7).toFixed(1)}`; return d + "L2400 122Z"; })();
export const MilkWave = () => <div className="edge" aria-hidden="true"><svg viewBox="0 0 2400 120" preserveAspectRatio="none"><path d={WAVE} /></svg></div>;
