import { useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Bell, Camera, ChevronDown, CloudUpload, Download, MapPin, MapPinned, Search, ShieldCheck, UserRoundCheck, WifiOff } from "lucide-react";
import Phone, { useTilt } from "./Phone";
import { APK, APK_OLD, APK_SHA, to } from "@/lib/content";

const LANGS = [
  { code: "en", label: "English", title: "Your city, your voice.", report: "Report an Issue", track: "Track a Complaint", steps: "Report, review, assign, resolve, verify" },
  { code: "te", label: "తెలుగు", title: "మీ నగరం, మీ స్వరం.", report: "సమస్యను నివేదించండి", track: "ఫిర్యాదును ట్రాక్ చేయండి", steps: "నివేదించండి, సమీక్ష, కేటాయింపు, పరిష్కారం, ధృవీకరణ" },
  { code: "hi", label: "हिन्दी", title: "आपका शहर, आपकी आवाज़.", report: "समस्या रिपोर्ट करें", track: "शिकायत ट्रैक करें", steps: "रिपोर्ट, समीक्षा, आवंटन, समाधान, सत्यापन" },
];

export function Speak() {
  const [turn, setTurn] = useState(0);
  const [mode, setMode] = useState("light");
  const dark = mode === "dark" || (mode === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  const pick = (i: number) => setTurn((t) => { const d = (((i - t) % 3) + 3) % 3; return t + (d === 2 ? -1 : d); });
  const now = ((turn % 3) + 3) % 3;
  return (
    <section className="speak" id="languages">
      <div>
        <h2>It speaks your language.</h2>
        <p className="lede" style={{ marginTop: 22 }}>The whole site switches between English, Telugu and Hindi, for citizens and for officers. Pick light, dark, or match your device.</p>
        <div style={{ display: "flex", flexWrap: "wrap", columnGap: 14 }}>
          <div className="seg" role="group" aria-label="Language">{LANGS.map((l, i) => <button key={l.code} lang={l.code} aria-pressed={now === i} onClick={() => pick(i)}>{l.label}</button>)}</div>
          <div className="seg" role="group" aria-label="Appearance">{["system", "light", "dark"].map((m) => <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)}>{m[0].toUpperCase() + m.slice(1)}</button>)}</div>
        </div>
      </div>
      <div className="prism-stage">
        <div className="prism" style={{ transform: `translateZ(calc(var(--w) * -.2887)) rotateX(-7deg) rotateY(${-turn * 120 + 9}deg)` }}>
          {LANGS.map((l, i) => (
            <div className="face" key={l.code} lang={l.code} data-dark={dark} aria-hidden={now !== i} style={{ transform: `rotateY(${i * 120}deg) translateZ(calc(var(--w) * .2887))` }}>
              <h3>{l.title}</h3><p>{l.steps}</p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}><span className="fbtn">{l.report}</span><span className="fbtn alt">{l.track}</span></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const QA: [string, string, string, string][] = [
  ["How do I report an issue?", "Choose a category, enter the address and nearby places, add a photo if you have one, and submit. A map pin is optional and you don’t need to sign in.", "/citizen", "Start a report"],
  ["Where is my complaint?", "Enter your CS reference to see its current status, timeline and photos. Reports you’ve sent or searched for are remembered in that browser under My Issues.", "/track", "Track a report"],
  ["How do I share a location?", "Tap the map or use your location. Check the pin, then choose Report at this pin.", "/map", "Open the map"],
  ["What if I lose my connection?", "Your report gets its reference and waits in an outbox on your device. It sends when you’re back online with CitySeva open.", "/citizen", "Start a report"],
  ["What happens after I report?", "An officer reviews it, assigns a department and updates the status. When the repair is done they upload an after photo, and you can compare the two.", "/track", "See a timeline"],
];

export function Ask() {
  return (
    <section className="ask" id="ask">
      <div>
        <h2>Ask CitySeva.</h2>
        <div className="privacy" id="privacy">
          <div><UserRoundCheck /><p><b>Report anonymously.</b> No name, phone number or email is asked for.</p></div>
          <div><MapPin /><p><b>Location is your choice.</b> Exact coordinates are saved only if you place a pin or use your location.</p></div>
          <div><Camera /><p><b>Photos are compressed first.</b> Your browser shrinks them before they’re stored with the report.</p></div>
          <div><ShieldCheck /><p><b>Officers sign in.</b> Reviewing and updating reports needs a staff account. <a href={to("/privacy")}>Read the privacy page</a></p></div>
        </div>
      </div>
      <div>{QA.map(([q, a, path, cta], i) => (
        <details key={q} name="ask" open={i === 0}><summary>{q}<ChevronDown /></summary><p>{a} <a href={to(path)}>{cta}</a></p></details>
      ))}</div>
    </section>
  );
}

function HomeScreen() {
  return (
    <>
      <div style={{ background: "#0c5a40", color: "#fff", padding: "38px 20px 20px", position: "relative", overflow: "hidden" }}>
        <svg viewBox="0 0 190 170" style={{ position: "absolute", right: -14, bottom: -8, width: 190 }} aria-hidden="true"><circle cx="122" cy="74" r="53" fill="#ffd880" /><path fill="#63a98f" d="M0 141L34 97 57 115 101 76 130 101 190 58V170H0Z" /><path fill="#a1cbb2" d="M40 140V83H62V140M152 143V65H181V143" /><path fill="#ffeac1" d="M74 144V82H142V144H125V114A17 17 0 0 0 91 114V144Z" /><path fill="#ce9855" d="M67 83L108 60 149 83V88H67Z" /><path d="M0 147Q75 132 190 143V170H0Z" fill="#26745c" /></svg>
        <div style={{ position: "relative", fontSize: 27, fontWeight: 700, lineHeight: 1.05, height: 104 }}>Your city,<br />your voice.</div>
        <span style={{ position: "relative", background: "#f59b1c", color: "#24170a", borderRadius: 11, padding: "10px 15px 7px", fontWeight: 650, display: "inline-block" }}>Report an issue</span>
      </div>
      <div className="screen-body">
        <b style={{ fontSize: 16 }}>Explore by category</b>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 9 }}>
          {[["Roads", "#ffe0c2"], ["Garbage", "#d8efd2"], ["Lights", "#fff0b8"], ["Drainage", "#cfe6f5"], ["Water", "#d3e2ff"], ["Map", "#f9d5d0"]].map(([n, c]) => <div key={n} style={{ background: c, borderRadius: 13, padding: "30px 10px 8px", fontWeight: 600, fontSize: 13 }}>{n}</div>)}
        </div>
        <b style={{ fontSize: 16 }}>Track a complaint</b>
        <div className="field" style={{ display: "flex", alignItems: "center", gap: 8, color: "#47605a" }}><Search size={16} />Enter reference ID</div>
      </div>
    </>
  );
}

export function AppDownload() {
  const still = useReducedMotion();
  const { rotateX, rotateY, ...tilt } = useTilt(still ? 0 : 20);
  const float = (n: number, x: string, y: string, z: number, icon: React.ReactNode, title: string, text: string) => (
    <div className={`float f${n}`} style={{ left: x, top: y, transform: `translateZ(${z}px)` }}>{icon}<div><b>{title}</b><small>{text}</small></div></div>
  );
  return (
    <section className="app" id="app" {...tilt}>
      <div>
        <h2>Put CitySeva in your pocket.</h2>
        <div className="get-row">
          <a className="btn" href={APK}><Download size={24} />Download for Android</a>
          <img decoding="async" src="./apk-qr.svg" width="124" height="124" alt="QR code for the Android app download" />
        </div>
        <p>Version 1.3, 5.9 MB, for Android 8.0 and later. On a computer? Scan the code with your phone.</p>
        <ul>
          <li><Bell size={22} /><span>Status alerts for reports you track, while the app is open</span></li>
          <li><WifiOff size={22} /><span>An outbox that keeps reports safe when you’re offline</span></li>
          <li><Camera size={22} /><span>Camera and GPS built in to the report form</span></li>
        </ul>
        <details><summary>How to install the APK</summary>
          <p>Open the downloaded file. If Android asks, allow installs from your browser, then tap Install. The app isn’t on the Play Store, so check that the file came from the CitySeva GitHub repository.</p>
          <p style={{ marginTop: 10 }}>SHA-256 for version 1.3: <code>{APK_SHA}</code></p>
          <p style={{ marginTop: 10 }}>Uninstalling removes unsent reports and saved references, so note your CS numbers first. <a href={APK_OLD}>Download version 1.2</a></p>
        </details>
      </div>
      <div className="phone-stage">
        <Phone rotateX={rotateX} rotateY={rotateY} floats={<>
          {float(0, "-66%", "24%", 90, <Bell />, "Status changed", "CS-7F3A91C04 is now Assigned")}
          {float(1, "84%", "46%", 110, <CloudUpload />, "Outbox", "1 report will send when you reconnect")}
          {float(2, "-52%", "76%", 70, <MapPinned />, "Pin placed", "Ward 8, Bus Stand")}
        </>}><HomeScreen /></Phone>
      </div>
    </section>
  );
}
