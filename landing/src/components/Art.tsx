import { useState } from "react";

/** Illustrated street, drawn the same way twice so the repair is the only difference. */
export function Street({ fixed }: { fixed: boolean }) {
  return (
    <svg viewBox="0 0 290 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="290" height="200" fill={fixed ? "#a9d3ea" : "#a3b2c4"} />
      <path d="M0 40h46v52H0zM52 22h40v70H52zM98 48h34v44H98zM166 34h44v58h-44zM216 14h34v78h-34zM254 44h36v48h-36z" fill={fixed ? "#e8c79c" : "#7d8798"} />
      <path d="M60 32h8v10h-8zM76 32h8v10h-8zM60 52h8v10h-8zM76 52h8v10h-8zM174 44h9v11h-9zM192 44h9v11h-9zM224 26h7v11h-7zM238 26h7v11h-7zM224 48h7v11h-7zM238 48h7v11h-7z" fill={fixed ? "#5d86a0" : "#4a5466"} />
      <path d="M0 90h290v110H0z" fill={fixed ? "#7fb489" : "#66756b"} />
      <path d="M120 90h50l110 110H-10z" fill={fixed ? "#46515c" : "#565b61"} />
      <path d="M143 92h4l3 18h-9zM139 120h12l5 26h-22zM131 158h28l8 42h-44z" fill="#f2f2ea" opacity={fixed ? 1 : 0.45} />
      {fixed ? <path d="M84 138l92-6 22 34-126 8z" fill="#2d363f" /> : (
        <g>
          <path d="M74 154q8-24 48-22 24-10 50 2 28 2 28 20 2 20-36 22-22 10-50 2-38-2-40-24z" fill="#241d19" />
          <path d="M92 156q16-14 44-10 30-6 44 8-4 14-36 14-40 4-52-12z" fill="#5a4636" /><path d="M112 158q20-8 46-2-6 10-24 9-16 1-22-7z" fill="#8fa9c0" />
          <path d="M72 150l-24-8-16 6M200 150l22-12 20 4M128 132l4-18-8-12" stroke="#241d19" strokeWidth="2.5" fill="none" />
        </g>)}
      {fixed && <path d="M139 120h12l5 26h-22zM131 158h28l8 42h-44z" fill="#fff" />}
    </svg>
  );
}

export function Compare() {
  const [x, setX] = useState(50);
  return (
    <div className="compare">
      <Street fixed />
      <div className="after" style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }}><Street fixed={false} /></div>
      <div className="bar" style={{ left: `${x}%` }} />
      <em style={{ left: 7 }}>Before</em><em style={{ right: 7 }}>After</em>
      <input type="range" min={4} max={96} value={x} onChange={(e) => setX(+e.target.value)} aria-label="Slide between the before and after photos" />
    </div>
  );
}

export function Pin({ color, size = 30 }: { color: string; size?: number }) {
  return (
    <svg width={size} height={size * 1.35} viewBox="0 0 30 40" aria-hidden="true">
      <path d="M15 40C12 31 1 25 1 14.500a14 14 0 0 1 28 0C29 25 18 31 15 40z" fill={color} stroke="#fff" strokeWidth="2" /><circle cx="15" cy="14.500" r="5" fill="#fff" />
    </svg>
  );
}

const roads = "M-10 160L330 120 640 210 1010 150M-10 420L300 380 620 450 1010 390M120 -10L170 250 110 590M400 -10L380 260 440 590M700 -10L660 280 740 590M-10 290L390 260 1010 270M880 -10L860 590";
export function MapArt({ satellite, names }: { satellite: boolean; names: boolean }) {
  const c = satellite ? { land: "#3f5a45", block: "#5b6b58", road: "#a7a493", water: "#234e63", park: "#2c4a30", edge: "#6f7a68" } : { land: "#e3efe6", block: "#d3e2dc", road: "#ffffff", water: "#9fd0e6", park: "#a8d8b0", edge: "#c2d4cd" };
  return (
    <svg viewBox="0 0 1000 571" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="1000" height="571" fill={c.land} />
      {Array.from({ length: 84 }, (_, i) => { const x = (i % 12) * 84 + 8, y = Math.floor(i / 12) * 82 + 8; return <rect key={i} x={x + ((i * 7) % 9)} y={y + ((i * 5) % 8)} width={34 + ((i * 13) % 34)} height={30 + ((i * 17) % 34)} rx="4" fill={c.block} stroke={c.edge} />; })}
      <path d="M560 -10Q520 120 600 190T560 360 640 590" stroke={c.water} strokeWidth="38" fill="none" />
      <path d="M190 178l170-14 10 82-190 12zM760 300l86-2 4 78-90 8z" fill={c.park} />
      <path d={roads} stroke={satellite ? "#22302a" : "#b7ccc6"} strokeWidth="21" fill="none" /><path d={roads} stroke={c.road} strokeWidth="16" fill="none" />
      {names && <g fill={satellite ? "#fff" : "#36544a"} fontSize="17" fontWeight="600"><text x="215" y="215">Park</text><text x="585" y="330" transform="rotate(78 585 330)">Canal</text></g>}
    </svg>
  );
}
