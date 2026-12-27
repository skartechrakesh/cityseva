import { cancelFrame, frame } from "framer-motion";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

let lenis: Lenis | null = null;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Eased wheel scrolling, ticked by framer-motion's own frame loop so both always agree. Touch stays native. */
export function startSmoothScroll() {
  if (lenis || calm()) return () => {};
  const l = new Lenis({ lerp: 0.095, wheelMultiplier: 1, anchors: { duration: 1.5 } });
  lenis = l;
  const tick = ({ timestamp }: { timestamp: number }) => l.raf(timestamp);
  frame.update(tick, true);
  return () => { cancelFrame(tick); l.destroy(); lenis = null; };
}

export function glideTo(top: number) {
  if (lenis) lenis.scrollTo(top, { duration: 1.3 });
  else window.scrollTo({ top, behavior: calm() ? "auto" : "smooth" });
}
