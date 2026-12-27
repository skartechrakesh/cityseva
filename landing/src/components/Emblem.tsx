import { useEffect, useRef, useState } from "react";
import { useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import type { EmblemHandle } from "@/lib/emblem";

export default function Emblem() {
  const still = !!useReducedMotion();
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const mark = useRef<EmblemHandle | null>(null);
  const [flat, setFlat] = useState(false); // no WebGL: show the plain logo
  const { scrollYProgress } = useScroll({ target: root, offset: ["start 0.6", "end end"] });

  useEffect(() => {
    if (flat) return;
    const c = canvas.current!;
    let dead = false, asked = false, near = false;
    const build = async () => {
      asked = true;
      try {
        const { createEmblem } = await import("@/lib/emblem");
        if (dead) return;
        const e = await createEmblem(c, still);
        if (dead) return e.dispose();
        mark.current = e; e.set(scrollYProgress.get()); e.run(near); zone.observe(root.current!);
      } catch { if (!dead) setFlat(true); }
    };
    const zone = new IntersectionObserver(([e]) => mark.current?.near(e.isIntersecting), { rootMargin: "110% 0px" });
    const ahead = new IntersectionObserver(([e]) => { if (e.isIntersecting && !asked) void build(); }, { rootMargin: "400% 0px" });
    const watch = new IntersectionObserver(([e]) => { near = e.isIntersecting; mark.current?.run(near); });
    const size = () => mark.current?.resize();
    const point = (e: PointerEvent) => { if (e.pointerType !== "touch") mark.current?.point((e.clientX / innerWidth - 0.5) * 2, (e.clientY / innerHeight - 0.5) * 2); };
    const idle = setTimeout(() => { if (!asked) void build(); }, 3000);
    ahead.observe(root.current!); watch.observe(root.current!);
    addEventListener("resize", size); addEventListener("pointermove", point, { passive: true });
    return () => { dead = true; clearTimeout(idle); ahead.disconnect(); watch.disconnect(); zone.disconnect(); removeEventListener("resize", size); removeEventListener("pointermove", point); mark.current?.dispose(); mark.current = null; };
  }, [still, flat, scrollYProgress]);

  useMotionValueEvent(scrollYProgress, "change", (v) => mark.current?.set(v));

  return (
    <section className="emblem" ref={root} style={still ? { height: "100vh" } : undefined}>
      <div className="emblem-pin">
        {flat ? <img src="./garden.webp" alt="CitySeva logo" /> : <canvas ref={canvas} role="img" aria-label="The CitySeva logo, built in 3D from its tree, towers, house, road and figure." />}
        <div className="emblem-copy">
          <h2>A whole city, held together.</h2>
          <p className="lede">The trees, the towers, the homes, the road between them, and you at the centre of it.</p>
        </div>
      </div>
    </section>
  );
}
