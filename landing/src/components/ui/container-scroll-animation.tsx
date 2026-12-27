"use client";
// Container Scroll Animation by @manuarora700 (21st.dev), adapted: typed props, theme colours,
// content-driven height, and a flat resting state when reduced motion is on.
import * as React from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";

export function ContainerScroll({ titleComponent, children }: { titleComponent: React.ReactNode; children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const [mobile, setMobile] = React.useState(() => window.innerWidth <= 768);

  React.useEffect(() => {
    const check = () => setMobile(window.innerWidth <= 768);
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const rotate = useTransform(scrollYProgress, [0.25, 1], still ? [0, 0] : [mobile ? 24 : 38, 0]);
  const scale = useTransform(scrollYProgress, [0.25, 1], still ? [1, 1] : mobile ? [0.88, 1] : [1.06, 1]);
  const translate = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [60, 0]);

  return (
    <div className="relative flex items-center justify-center px-3 py-20 md:px-10 md:py-28" ref={ref}>
      <div className="relative w-full" style={{ perspective: "1100px" }}>
        <Header translate={translate}>{titleComponent}</Header>
        <Card rotate={rotate} scale={scale}>{children}</Card>
      </div>
    </div>
  );
}

function Header({ translate, children }: { translate: MotionValue<number>; children: React.ReactNode }) {
  return <motion.div style={{ translateY: translate }} className="mx-auto max-w-6xl">{children}</motion.div>;
}

function Card({ rotate, scale, children }: { rotate: MotionValue<number>; scale: MotionValue<number>; children: React.ReactNode }) {
  return (
    <motion.div
      style={{
        rotateX: rotate, scale, transformOrigin: "50% 0%", willChange: "transform",
        boxShadow: "0 9px 20px #0000004a, 0 37px 37px #00000042, 0 84px 50px #00000026, 0 149px 60px #0000000a",
      }}
      className="mx-auto mt-10 w-full max-w-6xl rounded-[26px] border border-white/20 bg-[#0a241b] p-2 md:mt-14 md:p-3"
    >
      <div className="w-full overflow-hidden rounded-[18px] bg-[#f4f8f7] text-[#10241d]">{children}</div>
    </motion.div>
  );
}
