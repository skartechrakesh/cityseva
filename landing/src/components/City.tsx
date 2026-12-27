import { useEffect, useRef, useState } from "react";
import { useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { ArrowRight, MapPin } from "lucide-react";
import type { CityHandle } from "@/lib/city";
import { STOPS, to } from "@/lib/content";
import { glideTo } from "@/lib/scroll";

const SEGMENTS = 6;

export default function City() {
  const still = !!useReducedMotion();
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const city = useRef<CityHandle | null>(null);
  const [at, setAt] = useState(0);
  const [fixed, setFixed] = useState(0); // how many sites are repaired
  const { scrollYProgress } = useScroll({ target: root, offset: ["start start", "end end"] });

  useEffect(() => {
    const c = canvas.current!;
    let dead = false, near = false;
    // build the city while the opening is still on screen, so arriving here costs nothing
    const build = () => void import("@/lib/city").then(async ({ createCity }) => {
      if (dead || city.current) return;
      try { city.current = await createCity(c, { still }); } catch { c.style.display = "none"; return; } // no WebGL: copy still works
      if (dead) { city.current.dispose(); city.current = null; return; }
      city.current.set(scrollYProgress.get()); city.current.run(near); zone.observe(root.current!);
    });
    const zone = new IntersectionObserver(([e]) => city.current?.near(e.isIntersecting), { rootMargin: "110% 0px" });
    const idle = setTimeout(build, 900);
    const watch = new IntersectionObserver(([e]) => { near = e.isIntersecting; city.current?.run(near); }, { rootMargin: "4% 0px" });
    watch.observe(root.current!);
    const size = () => city.current?.resize();
    window.addEventListener("resize", size);
    return () => { dead = true; clearTimeout(idle); watch.disconnect(); zone.disconnect(); window.removeEventListener("resize", size); city.current?.dispose(); city.current = null; };
  }, [still, scrollYProgress]);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    city.current?.set(v);
    const f = v * SEGMENTS;
    setAt(Math.min(SEGMENTS, Math.max(0, Math.floor(f + 0.42))));
    setFixed(Math.min(5, Math.max(0, Math.floor(f - 0.12))));
  });

  const go = (i: number) => {
    const el = root.current!;
    const top = el.getBoundingClientRect().top + window.scrollY;
    glideTo(top + ((i + 0.02) / SEGMENTS) * (el.offsetHeight - window.innerHeight));
  };
  const stop = at >= 1 && at <= 5 ? STOPS[at - 1] : null;
  const done = fixed >= at;

  return (
    <section className="city" ref={root} id="issues">
      <div className="city-pin">
        <canvas ref={canvas} aria-hidden="true" />
        <div className="city-shade" />
        <div className="city-copy">
          {at === 0 && (<>
            <h2>Something’s broken out there.</h2>
            <p className="lede">Five kinds of problems, one place to report them. Scroll to visit each street and watch it get repaired.</p>
            <a className="btn btn-glass" href={to("/map")}><MapPin size={19} />Open the live map</a>
          </>)}
          {stop && (<div key={stop.id}>
            <span className="status" data-done={done}><i />{done ? stop.fixed : stop.problem}</span>
            <h2>{stop.name}</h2>
            <p className="lede">{stop.text}</p>
            <span className="dept">Goes to {stop.dept}</span>
            <a className="btn btn-gold" href={to(`/citizen?category=${stop.id}`)}>{stop.cta}<ArrowRight size={19} /></a>
          </div>)}
          {at === 6 && (<>
            <h2>Every street, sorted.</h2>
            <p className="lede">Every pin is a report anyone can follow. Red is waiting, amber is under way, green is resolved.</p>
            <a className="btn btn-gold" href={to("/citizen")}>Report an issue<ArrowRight size={19} /></a>
          </>)}
        </div>
        <div className="city-rail">
          {STOPS.map((s, i) => (
            <button key={s.id} aria-label={s.name} aria-current={at === i + 1} data-done={fixed > i} onClick={() => go(i + 1)}>{s.name}</button>
          ))}
        </div>
      </div>
    </section>
  );
}
