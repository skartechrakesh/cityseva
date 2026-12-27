import { useEffect, useRef } from "react";
import { APK, REPO, to } from "@/lib/content";

/** Halftone wordmark: every dot is a small spring that flees the pointer and warms as it moves. */
function Halftone() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, x = c.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dots: Float32Array = new Float32Array(), n = 0, W = 0, H = 0, step = 8, raf = 0, dead = false;
    const m = { x: -999, y: -999, on: false };
    const F = 7; // hx, hy, x, y, vx, vy, radius
    const paint = () => {
      x.clearRect(0, 0, W, H);
      const heat: number[][] = [[], [], [], [], []];
      for (let i = 0; i < n; i++) { const o = i * F, d = Math.hypot(dots[o + 2] - dots[o], dots[o + 3] - dots[o + 1]); heat[Math.min(4, Math.floor(d / (step * 0.9)))].push(o); }
      ["#eef4fb", "#ffe3b8", "#ffc66b", "#f9a52c", "#f08410"].forEach((color, k) => {
        x.fillStyle = color; x.beginPath();
        for (const o of heat[k]) { const r = dots[o + 6]; x.moveTo(dots[o + 2] + r, dots[o + 3]); x.arc(dots[o + 2], dots[o + 3], r, 0, 6.2832); }
        x.fill();
      });
    };
    const tick = () => {
      let live = m.on; const R = Math.max(60, W * 0.075);
      for (let i = 0; i < n; i++) {
        const o = i * F; let ax = (dots[o] - dots[o + 2]) * 0.07, ay = (dots[o + 1] - dots[o + 3]) * 0.07;
        if (m.on) { const dx = dots[o + 2] - m.x, dy = dots[o + 3] - m.y, d = Math.hypot(dx, dy) || 1; if (d < R) { const f = (1 - d / R) * 5.2; ax += (dx / d) * f; ay += (dy / d) * f; } }
        dots[o + 4] = (dots[o + 4] + ax) * 0.82; dots[o + 5] = (dots[o + 5] + ay) * 0.82; dots[o + 2] += dots[o + 4]; dots[o + 3] += dots[o + 5];
        if (Math.abs(dots[o + 4]) + Math.abs(dots[o + 5]) > 0.02) live = true;
      }
      paint(); raf = live ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => { if (!raf && !still) raf = requestAnimationFrame(tick); };
    const build = () => {
      if (dead) return;
      W = c.clientWidth; const dpr = Math.min(2, devicePixelRatio || 1);
      const font = (s: number) => `800 ${s}px "Anek Latin Variable"`;
      const t = document.createElement("canvas"), g = t.getContext("2d", { willReadFrequently: true })!;
      (g as CanvasRenderingContext2D & { fontStretch: string }).fontStretch = "expanded"; g.font = font(100);
      const size = (W * 0.965 * 100) / g.measureText("cityseva").width;
      H = Math.round(size * 0.86); step = Math.max(4.5, W / 190);
      c.style.height = `${H}px`; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
      t.width = W; t.height = H; g.fontStretch = "expanded"; g.font = font(size); g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillText("cityseva", W / 2, size * 0.71);
      const px = g.getImageData(0, 0, W, H).data, out: number[] = [];
      for (let yy = step / 2; yy < H; yy += step) for (let xx = step / 2; xx < W; xx += step) if (px[(Math.floor(yy) * W + Math.floor(xx)) * 4 + 3] > 120) out.push(xx, yy, xx, yy, 0, 0, step * 0.41);
      dots = new Float32Array(out); n = out.length / F; paint();
    };
    void document.fonts.load('800 100px "Anek Latin Variable"').then(build);
    const move = (e: PointerEvent) => { const r = c.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; m.on = true; wake(); };
    const out = () => { m.on = false; wake(); };
    let w = innerWidth; const size = () => { if (innerWidth !== w) { w = innerWidth; build(); } };
    c.addEventListener("pointermove", move); c.addEventListener("pointerleave", out); addEventListener("resize", size);
    return () => { dead = true; cancelAnimationFrame(raf); c.removeEventListener("pointermove", move); c.removeEventListener("pointerleave", out); removeEventListener("resize", size); };
  }, []);
  return <canvas ref={ref} role="img" aria-label="CitySeva" />;
}

export default function Footer() {
  return (
    <footer className="foot">
      <div className="foot-cols">
        <div><h3>Seen something broken? Say something.</h3></div>
        <div><b>Citizens</b><a href={to("/citizen")}>Report an issue</a><a href={to("/track")}>Track a report</a><a href={to("/map")}>Issue map</a><a href={to("/privacy")}>Privacy</a></div>
        <div><b>Officers</b><a href={to("/authority/login")}>Staff sign in</a><a href="#officers">Dashboard tour</a></div>
        <div><b>Get CitySeva</b><a href={APK}>Android APK</a><a href={to("/")}>Web app</a><a href={REPO}>Source on GitHub</a><a href="#top">Back to top</a></div>
      </div>
      <Halftone />
    </footer>
  );
}
