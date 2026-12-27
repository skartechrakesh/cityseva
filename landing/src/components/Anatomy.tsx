import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { MapArt, Pin, Street } from "./Art";
import { STOPS, guessCategory, to } from "@/lib/content";

const PARTS = [
  { id: "ref", name: "Reference", text: "A CS number you can use to follow the repair" },
  { id: "photo", name: "Photo", text: "Take one or upload one as before-proof" },
  { id: "map", name: "Location", text: "Address, ward and an optional map pin" },
  { id: "detail", name: "Details", text: "A title, category and description" },
  { id: "urg", name: "Urgency", text: "Low, medium, high or critical" },
];

function Layer({ id, z, spread, active, children }: { id: string; z: number; spread: MotionValue<number>; active: string | null; children: React.ReactNode }) {
  const lift = useSpring(0, { stiffness: 200, damping: 22 });
  lift.set(active === id ? 46 : 0);
  const translateZ = useTransform(() => spread.get() * z + 2 + z * 0.02 + lift.get());
  return <motion.div className={`layer l-${id} ${active === id ? "lit" : active ? "dim" : ""}`} style={{ z: translateZ }}>{children}</motion.div>;
}

export default function Anatomy() {
  const still = useReducedMotion();
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const [text, setText] = useState("");
  const { scrollYProgress: p } = useScroll({ target: root, offset: ["start 0.7", "end end"] });
  const small = window.innerWidth < 800;
  const spread = useTransform(p, [0.08, 0.72], still ? [1, 1] : [0, 1]);
  const rx = useTransform(p, [0, 0.6], still ? [52, 52] : [8, 52]);
  const rz = useTransform(p, [0, 0.6], still ? [-34, -34] : [-4, -34]);
  const y = useTransform(p, [0, 0.6], still ? [90, 90] : [0, small ? 70 : 96]);
  const k = small ? 0.62 : 1;
  const guess = guessCategory(text);
  const match = STOPS.find((s) => s.id === guess);

  return (
    <section className="anatomy" ref={root} id="report">
      <div className="anatomy-pin">
        <div>
          <h2>A report takes a minute. Here’s what’s inside.</h2>
          <div className="parts">
            {PARTS.map((part) => (
              <button key={part.id} aria-pressed={active === part.id} onMouseEnter={() => setActive(part.id)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(part.id)} onBlur={() => setActive(null)} onClick={() => setActive(part.id)}>
                <b>{part.name}</b><span>{part.text}</span>
              </button>
            ))}
          </div>
          <div className="suggest">
            <label htmlFor="try">Describe a problem and CitySeva suggests the category</label>
            <input id="try" value={text} onChange={(e) => setText(e.target.value)} placeholder="Deep pothole near the bus stop" autoComplete="off" />
            <p aria-live="polite">
              {match ? <>That’s <b>{match.name}</b>, sent to {match.dept}. <a href={to(`/citizen?category=${match.id}`)}>{match.cta}</a></>
                : text.trim().length > 3 ? "No match yet. Try a word like road, bin, lamp, drain or pipe." : "Nothing you type here is sent."}
            </p>
          </div>
        </div>
        <div className="stack-stage">
          <motion.div className="stack" style={{ rotateX: rx, rotateZ: rz, y }} aria-hidden="true">
            <Layer id="base" z={0} spread={spread} active={active}><b>Report an issue</b></Layer>
            <Layer id="urg" z={55 * k} spread={spread} active={active}><span>Low</span><span>Medium</span><span>High</span><span>Critical</span></Layer>
            <Layer id="detail" z={110 * k} spread={spread} active={active}>Deep pothole near Main Road bus stop</Layer>
            <Layer id="map" z={175 * k} spread={spread} active={active}><MapArt satellite={false} names={false} /><div style={{ position: "absolute", left: "46%", top: "18%" }}><Pin color="#c9372c" /></div></Layer>
            <Layer id="photo" z={250 * k} spread={spread} active={active}><Street fixed={false} /></Layer>
            <Layer id="ref" z={335 * k} spread={spread} active={active}><small>Your reference</small><b>CS-7F3A91C04</b></Layer>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
