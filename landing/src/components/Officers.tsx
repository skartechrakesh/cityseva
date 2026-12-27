import { useMemo, useState } from "react";
import { Download, LogIn } from "lucide-react";
import { ContainerScroll } from "@/components/ui/container-scroll-animation";
import { MapArt, Pin } from "./Art";
import { STOPS, WARDS, to } from "@/lib/content";

type Status = "pending" | "assigned" | "progress" | "resolved" | "reopened";
const LABEL: Record<Status, string> = { pending: "Pending", assigned: "Assigned", progress: "In progress", resolved: "Resolved", reopened: "Reopened" };
const COLOR: Record<Status, string> = { pending: "#c9372c", assigned: "#2563eb", progress: "#e08a00", resolved: "#0a7a52", reopened: "#8d1f4c" };
const URG = ["Critical", "High", "Medium", "Low"];
const SHORT = ["Roads", "Garbage", "Streetlights", "Drainage", "Water"];
const TITLES = [
  ["Deep pothole near bus stop", "Broken divider on Canal Road", "Cracked footpath by school"], ["Bin overflowing at market gate", "Waste dumped behind shops", "Missed collection, Lane 4"],
  ["Lamp out near temple", "Pole leaning over footpath", "Five dark lamps in a row"], ["Drain blocked at main chowk", "Street floods after rain", "Open manhole by crossing"], ["Pipe leaking at junction", "Tap running at bus stand", "Low supply, damp road"],
];
type Item = { id: string; cat: number; title: string; ward: number; urg: number; status: Status; day: number; after: boolean };
const SEED: Item[] = Array.from({ length: 30 }, (_, i) => {
  const cat = [0, 1, 0, 2, 3, 4, 0, 1, 2, 3][i % 10];
  const status = (["pending", "resolved", "progress", "resolved", "assigned", "resolved", "pending", "resolved", "progress", "resolved"] as Status[])[(i * 7) % 10];
  return { id: `CS-${(0x5a10c + i * 7919).toString(16).toUpperCase().padStart(9, "D0")}`, cat, title: TITLES[cat][Math.floor(i / 10) % 3], ward: (i * 3 + Math.floor(i / 5)) % 5, urg: [1, 2, 1, 2, 0, 2, 3, 1, 3, 2][(i * 3) % 10], status, day: Math.floor(Math.pow(i / 29, 1.45) * 46 + (i % 4)), after: status === "resolved" };
});

export default function Officers() {
  const [tab, setTab] = useState(0);
  const [items, setItems] = useState(SEED);
  const [cat, setCat] = useState<number | null>(null);
  const [range, setRange] = useState(99);
  const [q, setQ] = useState(""); const [ward, setWard] = useState("all"); const [st, setSt] = useState("all"); const [sort, setSort] = useState("new");

  const view = items.filter((x) => x.day < range && (cat === null || x.cat === cat));
  const count = (f: (x: Item) => boolean) => view.filter(f).length;
  const resolved = count((x) => x.status === "resolved"), rate = view.length ? Math.round((resolved / view.length) * 100) : 0;
  const mix = (Object.keys(LABEL) as Status[]).map((s) => ({ s, n: count((x) => x.status === s) })).filter((m) => m.n);
  const buckets = Array.from({ length: 8 }, (_, i) => { const w = Math.min(range, 48) / 8; return count((x) => x.day >= (7 - i) * w && x.day < (8 - i) * w); });
  const peak = Math.max(1, ...buckets);
  const urgent = view.filter((x) => x.urg < 2 && (x.status === "pending" || x.status === "reopened")).slice(0, 2);

  const rows = useMemo(() => items
    .filter((x) => (ward === "all" || x.ward === +ward) && (st === "all" || x.status === st) && `${x.id} ${x.title}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (sort === "new" ? a.day - b.day : sort === "old" ? b.day - a.day : a.urg - b.urg)), [items, ward, st, q, sort]);
  const update = (id: string, status: Status, after?: boolean) => setItems((all) => all.map((x) => (x.id === id ? { ...x, status, after: after ?? x.after } : x)));
  const csv = () => {
    const body = [["Reference", "Title", "Category", "Ward", "Urgency", "Status"], ...rows.map((x) => [x.id, x.title, SHORT[x.cat], WARDS[x.ward].name, URG[x.urg], LABEL[x.status]])].map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([body], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: "cityseva-sample-queue.csv" }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  let turn = 0;

  return (
    <section className="officers" id="officers">
      <ContainerScroll titleComponent={
        <div className="top"><h2>The other side of every report.</h2><div><p className="lede" style={{ marginBottom: 22 }}>Officers sign in to a live dashboard and queue. This one runs on sample data, so filter it, change a status, export it.</p><a className="btn btn-glass" href={to("/authority/login")}><LogIn size={19} />Staff sign in</a></div></div>
      }>
        <div className="dash">
          <div className="dash-bar" role="tablist" aria-label="Officer tools">
            <img src="./garden.webp" alt="" />
            {["Dashboard", "Queue", "Issue map"].map((n, i) => <button key={n} role="tab" aria-selected={tab === i} onClick={() => setTab(i)}>{n}</button>)}
            <span className="sample">Sample data</span>
          </div>
          <div className="dash-body" role="tabpanel">
            {tab === 0 && <>
              <div className="q-tools">
                {[[7, "7 days"], [30, "30 days"], [99, "All time"]].map(([d, n]) => <button key={n} className={`mini ${range === d ? "" : "alt"}`} aria-pressed={range === d} onClick={() => setRange(+d)}>{n}</button>)}
                {cat !== null && <button className="mini alt" onClick={() => setCat(null)}>Filtered by {SHORT[cat]}, clear</button>}
              </div>
              <div className="kpis">
                <div><b>{view.length}</b>Total reports</div><div><b>{count((x) => x.status === "pending")}</b>Pending</div><div><b>{count((x) => x.status === "progress" || x.status === "assigned")}</b>In progress</div><div><b>{resolved}</b>Resolved</div><div><b>{rate}%</b>Resolution rate</div>
              </div>
              <div className="dash-grid">
                <div><h4>Status breakdown</h4>
                  <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
                    <svg viewBox="0 0 42 42" width="136" style={{ rotate: "-90deg", flex: "none" }} role="img" aria-label={mix.map((m) => `${LABEL[m.s]} ${m.n}`).join(", ")}>
                      {mix.map((m) => { const part = (m.n / view.length) * 100, el = <circle key={m.s} cx="21" cy="21" r="15.915" fill="none" stroke={COLOR[m.s]} strokeWidth="7" strokeDasharray={`${Math.max(0, part - 1)} ${101 - part}`} strokeDashoffset={-turn} />; turn += part; return el; })}
                    </svg>
                    <div>{mix.map((m) => <div key={m.s}><i style={{ display: "inline-block", width: 11, height: 11, borderRadius: 3, background: COLOR[m.s], marginRight: 8 }} />{LABEL[m.s]} {m.n}</div>)}</div>
                  </div>
                  <h4 style={{ marginTop: 20 }}>Submission trend</h4>
                  <svg viewBox="0 0 240 74" width="100%" role="img" aria-label={`Reports over time: ${buckets.join(", ")}`}><path d={`M4 70 ${buckets.map((b, i) => `L${4 + i * 33} ${68 - (b / peak) * 58}`).join(" ")} L235 70Z`} fill="#cfe9dd" /><path d={buckets.map((b, i) => `${i ? "L" : "M"}${4 + i * 33} ${68 - (b / peak) * 58}`).join(" ")} fill="none" stroke="#0a7a52" strokeWidth="2.500" strokeLinejoin="round" /></svg>
                </div>
                <div><h4>Issues by category</h4>
                  {SHORT.map((n, i) => { const c = items.filter((x) => x.day < range && x.cat === i).length; return <button key={n} className="hbar" aria-pressed={cat === i} onClick={() => setCat(cat === i ? null : i)}>{n}<i><u style={{ width: `${(c / 12) * 100}%`, background: "#0a7a52" }} /></i>{c}</button>; })}
                  <h4 style={{ marginTop: 16 }}>Priority mix</h4>
                  {URG.map((n, i) => { const c = count((x) => x.urg === i); return <div key={n} className="hbar" style={{ padding: "2px 0" }}>{n}<i><u style={{ width: `${(c / 14) * 100}%`, background: ["#8d1f16", "#c9372c", "#e08a00", "#7f9a94"][i] }} /></i>{c}</div>; })}
                </div>
                <div><h4>Wards, resolved and open</h4>
                  {WARDS.map((w, i) => { const all = count((x) => x.ward === i), r = count((x) => x.ward === i && x.status === "resolved"); return <div key={w.id} className="hbar" style={{ padding: "3px 0" }}>Ward {w.id}<i><u style={{ width: `${(r / 9) * 100}%`, background: "#0a7a52" }} /><u style={{ width: `${((all - r) / 9) * 100}%`, background: "#e08a00" }} /></i>{all}</div>; })}
                  <h4 style={{ marginTop: 16 }}>Needs immediate attention</h4>
                  {urgent.length ? urgent.map((x) => <div key={x.id} style={{ marginBottom: 7 }}><b style={{ fontWeight: 620 }}>{x.title}</b><br /><span style={{ color: "#9d2219" }}>{URG[x.urg]}</span>, Ward {WARDS[x.ward].id}</div>) : "Nothing urgent in this view."}
                </div>
              </div>
            </>}
            {tab === 1 && <>
              <div className="q-tools">
                <input aria-label="Search the queue" placeholder="Search reference or title" value={q} onChange={(e) => setQ(e.target.value)} />
                <select aria-label="Ward" value={ward} onChange={(e) => setWard(e.target.value)}><option value="all">All wards</option>{WARDS.map((w, i) => <option key={w.id} value={i}>Ward {w.id}</option>)}</select>
                <select aria-label="Status" value={st} onChange={(e) => setSt(e.target.value)}><option value="all">All statuses</option>{Object.entries(LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}><option value="new">Newest</option><option value="old">Oldest</option><option value="urg">Highest priority</option></select>
                <button className="mini alt" onClick={csv}><Download size={15} style={{ display: "inline", verticalAlign: -2, marginRight: 6 }} />Export CSV</button>
              </div>
              <div>{rows.length} shown</div>
              {rows.slice(0, 6).map((x) => (
                <div className="q-row" key={x.id}>
                  <div><b style={{ fontWeight: 620 }}>{x.title}</b><small>{x.id}, Ward {WARDS[x.ward].id}, {STOPS[x.cat].dept}</small></div>
                  <span style={{ color: x.urg < 2 ? "#9d2219" : "#47605a" }}>{URG[x.urg]}</span>
                  <select aria-label={`Status of ${x.title}`} value={x.status} onChange={(e) => update(x.id, e.target.value as Status)} style={{ borderLeft: `6px solid ${COLOR[x.status]}` }}>{Object.entries(LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                  {x.after ? <span className="tag resolved" style={{ justifySelf: "start" }}>After proof attached</span> : <button className="mini" onClick={() => update(x.id, "resolved", true)}>Upload after proof</button>}
                </div>
              ))}
              {!rows.length && <p style={{ padding: "26px 0" }}>No complaints match these filters. Try another ward or status.</p>}
            </>}
            {tab === 2 && <div style={{ position: "relative", height: 510, borderRadius: 12, overflow: "hidden" }}><MapArt satellite={false} names /><style>{`.dash-body > div > svg:first-child{position:absolute;inset:0;width:100%;height:100%}`}</style>
              {items.map((x, i) => <span key={x.id} title={`${x.title}, ${LABEL[x.status]}`} style={{ position: "absolute", left: `${5 + ((i * 37) % 89)}%`, top: `${6 + ((i * 53) % 78)}%` }}><Pin color={x.status === "pending" || x.status === "reopened" ? "#c9372c" : x.status === "resolved" ? "#0a7a52" : "#e08a00"} size={24} /></span>)}
            </div>}
          </div>
        </div>
      </ContainerScroll>
      <div className="facts dark">
        <div><h3>After-proof closes it</h3><p>Uploading a repair photo resolves the report and logs it.</p></div>
        <div><h3>Every change recorded</h3><p>Each status update joins the public audit timeline.</p></div>
        <div><h3>Find any report</h3><p>Filter by ward, status and priority, then export to CSV.</p></div>
        <div><h3>Staff profiles</h3><p>Verified sign-in, display name and password reset by email.</p></div>
      </div>
    </section>
  );
}
