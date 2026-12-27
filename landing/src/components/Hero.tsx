import { useEffect, useRef } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Download, Plus, Search } from "lucide-react";
import { APK, to } from "@/lib/content";
import { createFilm, type Film } from "@/lib/film";

/** Scroll flies you through a Charminar arch and out over the old city, as night falls. */
export default function Hero() {
  const still = !!useReducedMotion();
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const film = useRef<Film | null>(null);
  const { scrollYProgress: p } = useScroll({ target: root, offset: ["start start", "end end"] });

  useEffect(() => {
    const c = canvas.current!, fine = matchMedia("(pointer: fine)").matches;
    let dead = false, seen = true;
    const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; film.current?.run(seen); });
    const zone = new IntersectionObserver(([e]) => film.current?.near(e.isIntersecting), { rootMargin: "110% 0px" });
    const size = () => film.current?.resize();
    const point = (e: PointerEvent) => film.current?.point((e.clientX / innerWidth - 0.5) * 2, (e.clientY / innerHeight - 0.5) * 2);
    createFilm(c, still).then((f) => {
      if (dead) return f.dispose();
      film.current = f;
      f.set(still ? 0 : p.get()); f.run(seen); zone.observe(root.current!);
      c.dataset.ready = "true";
    }).catch((e) => console.warn("Showing the still picture instead of the film.", e));
    watch.observe(root.current!);
    addEventListener("resize", size);
    if (fine && !still) addEventListener("pointermove", point, { passive: true });
    return () => { dead = true; watch.disconnect(); zone.disconnect(); removeEventListener("resize", size); removeEventListener("pointermove", point); film.current?.dispose(); film.current = null; };
  }, [still, p]);

  useMotionValueEvent(p, "change", (v) => { if (!still) film.current?.set(v); });

  const tilt = useTransform(p, [0, 0.3], [12, 0]);
  const left = useTransform(p, [0.03, 0.3], ["0vw", "-110vw"]);
  const right = useTransform(p, [0.03, 0.3], ["0vw", "110vw"]);
  const foot = useTransform(p, [0.02, 0.12], [1, 0]);
  const end = useTransform(p, [0.76, 0.88], [0, 1]);
  const footClick = useTransform(foot, (v) => (v > 0.4 ? "auto" : "none"));
  const endClick = useTransform(end, (v) => (v > 0.4 ? "auto" : "none"));
  const endShow = useTransform(end, (v) => (v > 0.01 ? "visible" : "hidden"));
  const footShow = useTransform(foot, (v) => (v > 0.01 ? "visible" : "hidden"));

  return (
    <section className="hero" ref={root} id="top">
      <div className="hero-pin" style={{ perspective: 1400 }}>
        <motion.div className="hero-film" style={{ rotateX: still ? 0 : tilt }}>
          <canvas ref={canvas} role="img" aria-label="Charminar in Hyderabad at dusk. The view passes through one of its arches to the market road below, as night falls and the traffic lights stream by." />
        </motion.div>
        <h1>
          <motion.span className="hero-word a" style={still ? undefined : { x: left }}>Your city,</motion.span>{" "}
          <motion.span className="hero-word b" style={still ? undefined : { x: right }}>your voice.</motion.span>
        </h1>
        <motion.div className="hero-foot" style={still ? undefined : { opacity: foot, pointerEvents: footClick, visibility: footShow }}>
          <p>Report a problem on your street, follow the repair, and see the proof when it’s fixed. No account needed.</p>
          <div>
            <a className="btn btn-gold" href={to("/citizen")}><Plus size={20} />Report an issue</a>
            <a className="btn btn-glass" href="#app"><Download size={19} />Get the app</a>
          </div>
        </motion.div>
        {!still && (
          <motion.div className="hero-end" style={{ opacity: end, visibility: endShow }}>
            <h2>Report.<br /> Track.<br /> Resolve.</h2>
            <motion.div style={{ pointerEvents: endClick }}>
              <p>CitySeva connects the person who spots a problem with the team that can fix it.</p>
              <div className="acts">
                <a className="btn btn-gold" href={APK}><Download size={19} />Download APK</a>
                <a className="btn btn-glass" href={to("/track")}><Search size={18} />Track a report</a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
