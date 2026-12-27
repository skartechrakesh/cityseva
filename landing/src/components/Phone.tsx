import { motion, useSpring, useTransform, type MotionValue } from "framer-motion";
import type { ReactNode } from "react";

/** A phone with real thickness: stacked slabs between a back plate and the screen. */
export default function Phone({ children, rotateY, rotateX, floats }: { children: ReactNode; rotateY: MotionValue<number>; rotateX?: MotionValue<number>; floats?: ReactNode }) {
  return (
    <motion.div className="phone" style={{ rotateY, rotateX }}>
      <div className="slab back" style={{ transform: "translateZ(-15px)" }} />
      {Array.from({ length: 9 }, (_, i) => <div key={i} className="slab edge" style={{ transform: `translateZ(${i * 3 - 12}px)` }} />)}
      <div className="slab" style={{ transform: "translateZ(13px)" }} />
      <div className="screen" style={{ transform: "translateZ(14px)" }}>{children}</div>
      {floats}
    </motion.div>
  );
}

export function useTilt(range = 16) {
  const x = useSpring(0, { stiffness: 90, damping: 18 }), y = useSpring(0, { stiffness: 90, damping: 18 });
  return {
    rotateY: useTransform(x, (v) => v * range - range * 0.9), rotateX: useTransform(y, (v) => -v * range * 0.6 + range * 0.35),
    onPointerMove: (e: React.PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = e.currentTarget.getBoundingClientRect();
      x.set(((e.clientX - r.left) / r.width - 0.5) * 2); y.set(((e.clientY - r.top) / r.height - 0.5) * 2);
    },
    onPointerLeave: () => { x.set(0); y.set(0); },
  };
}
