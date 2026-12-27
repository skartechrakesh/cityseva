import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Crosshair, MapPin } from "lucide-react";
import { MapArt, Pin } from "./Art";
import { WARDS, to } from "@/lib/content";

const COLORS = ["#c9372c", "#e08a00", "#0a7a52", "#e08a00", "#0a7a52"];

export default function MapSection() {
  const still = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const [satellite, setSatellite] = useState(false);
  const [names, setNames] = useState(true);
  const [pin, setPin] = useState({ x: 52, y: 58, n: 0 });
  const { scrollYProgress } = useScroll({ target: root, offset: ["start end", "end start"] });
  const tilt = useTransform(scrollYProgress, [0, 0.55, 1], still ? [40, 40, 40] : [68, 44, 30]);
  const turn = useTransform(scrollYProgress, [0, 1], still ? [-8, -8] : [-22, 8]);
  const stand = useTransform(tilt, (v) => -v);
  const unturn = useTransform(turn, (v) => -v);
  const marker = (x: number, y: number, key: string, body: React.ReactNode) => (
    <div className="pin3d" key={key} style={{ left: `${x}%`, top: `${y}%` }}>
      <motion.div style={{ rotateZ: unturn }}><motion.div style={{ rotateX: stand, transformOrigin: "50% 100%", display: "grid", justifyItems: "center" }}>{body}</motion.div></motion.div>
    </div>
  );
  return (
    <section className="mapsec" id="map">
      <div className="map-head">
        <h2>Point to the exact spot.</h2>
        <p className="lede">Tap the map to drop a pin. In CitySeva you can also use your phone’s location, search for a landmark, or type in coordinates.</p>
      </div>
      <div className="map-stage" ref={root}>
        <motion.div className="map3d" style={{ rotateX: tilt, rotateZ: turn }}
          onClick={(e) => {
            if (e.target !== e.currentTarget) return;
            const { offsetX, offsetY } = e.nativeEvent, el = e.currentTarget;
            setPin((o) => ({ x: (offsetX / el.offsetWidth) * 100, y: (offsetY / el.offsetHeight) * 100, n: o.n + 1 }));
          }}>
          <MapArt satellite={satellite} names={names} />
          {WARDS.map((w, i) => marker(w.x, w.y, w.name, <>{names && <span className="label">Ward {w.id}, {w.name}</span>}<Pin color={COLORS[i]} size={32} /></>))}
          {marker(pin.x, pin.y, `me${pin.n}`, <motion.div initial={still ? false : { y: -170, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 320, damping: 17 }} style={{ display: "grid", justifyItems: "center" }}><span className="label" style={{ background: "#10241d", color: "#fff" }}>Your pin</span><Pin color="#10241d" size={46} /></motion.div>)}
        </motion.div>
      </div>
      <div className="map-tools">
        <div className="seg" role="group" aria-label="Map style"><button aria-pressed={!satellite} onClick={() => setSatellite(false)}>Streets</button><button aria-pressed={satellite} onClick={() => setSatellite(true)}>Satellite</button></div>
        <div className="seg"><button aria-pressed={names} onClick={() => setNames(!names)}>Street names</button><button onClick={() => setPin((o) => ({ x: 50, y: 50, n: o.n + 1 }))}><Crosshair size={17} style={{ display: "inline", verticalAlign: -3, marginRight: 6 }} />Recenter</button></div>
        <a className="btn btn-leaf" href={to("/map")}><MapPin size={19} />Open the live map</a>
      </div>
      <div className="facts">
        <div><h3>Use my location</h3><p>One tap places the pin from GPS, then drag it to refine.</p></div>
        <div><h3>Search anywhere</h3><p>Find a street, school or shop. Works without location access.</p></div>
        <div><h3>Nearby streets</h3><p>Look up mapped addresses and street names around your pin.</p></div>
        <div><h3>Report at this pin</h3><p>The spot and address carry straight into the report form.</p></div>
      </div>
    </section>
  );
}
