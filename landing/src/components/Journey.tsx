import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { glideTo } from "@/lib/scroll";
import { Camera } from "lucide-react";
import Phone from "./Phone";
import { Compare, Street } from "./Art";

const STEPS = [
  { name: "Report", text: "Describe the issue, add the address and a photo. You get a reference number straight away." },
  { name: "Review", text: "An officer sees it in the live queue, sorted by urgency, ward or age." },
  { name: "Assign", text: "It goes to the right department and the status changes for everyone to see." },
  { name: "Resolve", text: "The team uploads an after photo. That marks the report resolved and adds it to the timeline." },
  { name: "Verify", text: "Slide between the before and after photos and judge the repair for yourself." },
];
const LOG = [
  ["Complaint submitted by citizen", "Mon, 9:12 pm"], ["Reviewed by officer", "Tue, 8:40 am"],
  ["Assigned to Roads & Engineering", "Tue, 9:05 am"], ["After proof uploaded, marked resolved", "Wed, 4:30 pm"],
];
const TAGS = [["pending", "Pending"], ["pending", "Pending"], ["assigned", "Assigned"], ["resolved", "Resolved"], ["resolved", "Resolved"]];

function Screen({ step }: { step: number }) {
  if (step === 0) return (
    <div className="screen-body">
      <div style={{ position: "relative", height: 118, borderRadius: 12, overflow: "hidden" }}><Street fixed={false} /><span className="tag" style={{ position: "absolute", left: 8, bottom: 8, background: "#fff" }}><Camera size={13} style={{ display: "inline", marginRight: 5, verticalAlign: -2 }} />Photo added</span></div>
      <div className="field"><small>Category</small>Roads</div>
      <div className="field"><small>Issue title</small>Deep pothole near Main Road bus stop</div>
      <div className="field"><small>Ward</small>Ward 8 - Bus Stand</div>
      <div className="field"><small>Urgency</small>High</div>
      <div className="btn-leaf" style={{ borderRadius: 11, padding: "12px 0 9px", textAlign: "center", fontWeight: 650 }}>Submit report</div>
    </div>
  );
  return (
    <div className="screen-body">
      <div><span className={`tag ${TAGS[step][0]}`}>{TAGS[step][1]}</span><div style={{ fontSize: 19, fontWeight: 650, lineHeight: 1.15, marginTop: 8 }}>Deep pothole near Main Road bus stop</div><small style={{ color: "#47605a" }}>CS-7F3A91C04</small></div>
      {step === 4 ? <Compare /> : <div style={{ position: "relative", aspectRatio: 1.45, borderRadius: 12, overflow: "hidden" }}><Street fixed={step === 3} /></div>}
      <b>Audit timeline</b>
      {LOG.slice(0, Math.min(4, step + 1)).map(([note, at], i, all) => (
        <motion.div key={note} className="tl" initial={i === all.length - 1 && step < 4 ? { opacity: 0, x: 18 } : false} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.15 }}>{note}<small>{at}</small></motion.div>
      ))}
    </div>
  );
}

export default function Journey() {
  const still = useReducedMotion();
  const root = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const { scrollYProgress: p } = useScroll({ target: root, offset: ["start start", "end end"] });
  // the phone turns a little further round with each step, then faces you for the comparison
  const rotateY = useTransform(p, [0, 0.2, 0.4, 0.6, 0.85, 1], still ? [0, 0, 0, 0, 0, 0] : [-34, -16, 26, -24, 0, 0]);
  const rotateX = useTransform(p, [0, 0.3, 0.85], still ? [0, 0, 0] : [16, 6, 0]);
  useMotionValueEvent(p, "change", (v) => setStep(Math.min(4, Math.max(0, Math.floor(v * 5)))));
  const go = (i: number) => {
    const el = root.current!;
    glideTo(el.getBoundingClientRect().top + window.scrollY + ((i + 0.5) / 5) * (el.offsetHeight - window.innerHeight));
  };
  return (
    <section className="journey" ref={root} id="track">
      <div className="journey-pin">
        <div>
          <h2>Follow one pothole from street to fixed.</h2>
          <ol>{STEPS.map((s, i) => (
            <li key={s.name} data-on={step === i}><button aria-current={step === i ? "step" : undefined} onClick={() => go(i)}><span>{i + 1}</span>{s.name}</button><p><span>{s.text}</span></p></li>
          ))}</ol>
        </div>
        <div className="phone-stage">
          <Phone rotateY={rotateY} rotateX={rotateX}>
            <div className="phone-fit">
              <div className="screen-top"><img src="./garden.webp" alt="" />{step === 0 ? "Report" : "My issues"}</div>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={step} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}><Screen step={step} /></motion.div>
              </AnimatePresence>
            </div>
          </Phone>
        </div>
      </div>
    </section>
  );
}
