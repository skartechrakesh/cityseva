import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell";
import { subscribeComplaints } from "../services/complaints";
import { STATUS_LABELS } from "../constants/statuses";

const CATEGORY_CARDS = [
  { id: "roads", label: "Roads", icon: "🚧", tint: "#F3E8D2" },
  { id: "garbage", label: "Garbage", icon: "🗑", tint: "#E4EFE8" },
  { id: "streetlights", label: "Streetlights", icon: "💡", tint: "#F8EED8" },
  { id: "drainage", label: "Drainage", icon: "🌊", tint: "#E2EEF2" },
  { id: "water", label: "Water Leakage", icon: "💧", tint: "#E6EFEA" },
  { id: "others", label: "Others", icon: "•••", tint: "#EFECE4" },
];

const HOW_IT_WORKS = [
  { step: "1", title: "Report", desc: "Describe the issue and enter its address." },
  { step: "2", title: "Review", desc: "An officer checks your report." },
  { step: "3", title: "Assign", desc: "The officer assigns a field team." },
  { step: "4", title: "Resolve", desc: "The team uploads repair photos." },
  { step: "5", title: "Verify", desc: "Confirm the repair or reopen your report." },
];

function CitySkylineIllustration() {
  return (
    <svg
      viewBox="0 0 540 240"
      aria-hidden="true"
      style={{ width: "100%", maxWidth: 520, height: "auto", display: "block" }}
    >
      {/* Sky & ground */}
      <rect x="0" y="198" width="540" height="42" rx="8" fill="#88B59E" opacity="0.35" />
      <path d="M0 206 Q150 192 310 206 T540 202 L540 240 L0 240 Z" fill="#2D6A4F" opacity="0.22" />

      {/* Left civic tower */}
      <rect x="44" y="96" width="58" height="106" rx="4" fill="#A7C9B8" />
      <rect x="56" y="112" width="10" height="14" rx="2" fill="#F8F6F0" />
      <rect x="78" y="112" width="10" height="14" rx="2" fill="#F8F6F0" />
      <rect x="56" y="138" width="10" height="14" rx="2" fill="#F8F6F0" />
      <rect x="78" y="138" width="10" height="14" rx="2" fill="#F8F6F0" />

      {/* Bridge span */}
      <path d="M96 162 Q175 110 258 162" fill="none" stroke="#4F7D68" strokeWidth="5" />
      <line x1="138" y1="142" x2="138" y2="198" stroke="#4F7D68" strokeWidth="3" />
      <line x1="176" y1="132" x2="176" y2="198" stroke="#4F7D68" strokeWidth="3" />
      <line x1="216" y1="142" x2="216" y2="198" stroke="#4F7D68" strokeWidth="3" />

      {/* Arch monument */}
      <path
        d="M292 200 L292 104 Q342 66 392 104 L392 200 L368 200 L368 136 Q342 114 316 136 L316 200 Z"
        fill="#D4A373"
        opacity="0.85"
      />
      <rect x="284" y="96" width="116" height="10" rx="3" fill="#B07D4F" />

      {/* Right buildings */}
      <rect x="412" y="116" width="44" height="86" rx="4" fill="#74A58E" />
      <rect x="466" y="84" width="46" height="118" rx="4" fill="#40916C" />

      {/* Bus accent */}
      <rect x="190" y="176" width="46" height="18" rx="4" fill="#E9C46A" />
      <circle cx="201" cy="196" r="4.5" fill="#164030" />
      <circle cx="225" cy="196" r="4.5" fill="#164030" />
    </svg>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trackRef, setTrackRef] = useState("");

  useEffect(() => {
    const unsubscribe = subscribeComplaints(
      (items) => {
        setComplaints(items);
        setLoading(false);
      },
      { status: "all" }
    );
    return () => unsubscribe();
  }, []);

  const stats = useMemo(() => {
    const total = complaints.length;
    const pending = complaints.filter((c) => c.status === "pending").length;
    const inProgress = complaints.filter(
      (c) => c.status === "assigned" || c.status === "in_progress"
    ).length;
    const resolved = complaints.filter((c) => c.status === "resolved").length;
    return { total, pending, inProgress, resolved };
  }, [complaints]);

  const categoryCounts = useMemo(() => {
    const map = {};
    for (const item of complaints) {
      const key = (item.categoryId || "others").toLowerCase();
      map[key] = (map[key] || 0) + 1;
    }
    return map;
  }, [complaints]);

  function handleTrackSubmit(e) {
    e.preventDefault();
    const clean = trackRef.trim();
    navigate(clean ? `/track?ref=${encodeURIComponent(clean)}` : "/track");
  }

  const kpis = [
    { label: "Total Issues", value: stats.total, icon: "📋", bg: "#EAF2EC", fg: "#1B4D38" },
    { label: "Pending", value: stats.pending, icon: "🕒", bg: "#FBEAE8", fg: "#9B2226" },
    { label: "In Progress", value: stats.inProgress, icon: "↻", bg: "#FDF3DC", fg: "#9C6615" },
    { label: "Resolved", value: stats.resolved, icon: "✓", bg: "#E6F4EC", fg: "#1B4332" },
  ];

  return (
    <AppShell title="Home">
      <div style={{ maxWidth: 1180, margin: "0 auto", padding: "24px 28px 56px" }}>
        {/* Hero Card */}
        <section
          style={{
            background: "linear-gradient(115deg, #F6EFE0 0%, #EFE5D1 52%, #DCECE4 100%)",
            borderRadius: 20,
            padding: "36px 40px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            alignItems: "center",
            gap: 24,
            border: "1px solid #E7DEC9",
          }}
        >
          <div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.14em",
                color: "#2D6A4F",
                marginBottom: 12,
              }}
            >
              — MUNICIPAL SERVICES PORTAL
            </div>

            <h1
              style={{
                margin: "0 0 12px",
                fontSize: "clamp(34px, 4.6vw, 52px)",
                lineHeight: 1.05,
                fontFamily: "Georgia, 'Times New Roman', serif",
                color: "#14261E",
              }}
            >
              Your city,
              <br />
              your voice.
            </h1>

            <p
              style={{
                margin: "0 0 24px",
                fontSize: 15,
                color: "#43534B",
                maxWidth: 440,
                lineHeight: 1.55,
              }}
            >
              Report local issues, track progress, and help make your neighbourhood a better place to live.
            </p>

            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link
                to="/citizen"
                style={{
                  background: "#1B4D38",
                  color: "#FFFFFF",
                  textDecoration: "none",
                  padding: "11px 20px",
                  borderRadius: 10,
                  fontWeight: 600,
                  fontSize: 14,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <span>⊕</span>
                <span>Report an Issue</span>
              </Link>

              <Link
                to="/track"
                style={{
                  background: "#FFFFFF",
                  color: "#164030",
                  textDecoration: "none",
                  padding: "11px 20px",
                  borderRadius: 10,
                  fontWeight: 600,
                  fontSize: 14,
                  border: "1px solid #D6CFC0",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <span>🔍</span>
                <span>Track a Complaint</span>
              </Link>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <CitySkylineIllustration />
          </div>
        </section>

        {/* Floating KPI Strip */}
        <section
          style={{
            marginTop: -24,
            background: "#FFFFFF",
            borderRadius: 16,
            border: "1px solid #EAE5D9",
            boxShadow: "0 10px 28px rgba(22, 64, 48, 0.06)",
            padding: "18px 24px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 16,
          }}
        >
          {kpis.map((kpi) => (
            <div key={kpi.label} style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: kpi.bg,
                  color: kpi.fg,
                  display: "grid",
                  placeItems: "center",
                  fontSize: 18,
                  fontWeight: 700,
                  flexShrink: 0,
                }}
              >
                {kpi.icon}
              </div>
              <div>
                <div style={{ fontSize: 20, fontWeight: 700, color: "#14261E" }}>
                  {loading ? "..." : kpi.value}
                </div>
                <div style={{ fontSize: 13, color: "#5C6B63" }}>{kpi.label}</div>
              </div>
            </div>
          ))}
        </section>

        {/* Explore by Category */}
        <section style={{ marginTop: 34 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              marginBottom: 16,
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            <h2
              style={{
                margin: 0,
                fontSize: 22,
                fontFamily: "Georgia, 'Times New Roman', serif",
                color: "#14261E",
              }}
            >
              Explore by category
            </h2>

            <Link
              to="/map"
              style={{
                color: "#1B4D38",
                textDecoration: "none",
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              🗺 View issue map →
            </Link>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(165px, 1fr))",
              gap: 14,
            }}
          >
            {CATEGORY_CARDS.map((cat) => {
              const count = categoryCounts[cat.id] || 0;
              return (
                <Link
                  key={cat.id}
                  to={`/citizen?category=${encodeURIComponent(cat.id)}`}
                  style={{
                    background: "#FFFFFF",
                    border: "1px solid #EAE5D9",
                    borderRadius: 14,
                    padding: 16,
                    textDecoration: "none",
                    color: "inherit",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    minHeight: 136,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 10,
                        background: cat.tint,
                        display: "grid",
                        placeItems: "center",
                        fontSize: 18,
                      }}
                    >
                      {cat.icon}
                    </div>
                    <span style={{ color: "#6B7A72", fontSize: 14 }}>↗</span>
                  </div>

                  <div style={{ marginTop: 18 }}>
                    <div style={{ fontWeight: 700, fontSize: 15, color: "#14261E" }}>
                      {cat.label}
                    </div>
                    <div style={{ fontSize: 12, color: "#6B7A72", marginTop: 3 }}>
                      {loading ? "..." : `${count} reports`}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Track a Complaint Card */}
        <section
          style={{
            marginTop: 28,
            background: "#FFFFFF",
            border: "1px solid #EAE5D9",
            borderRadius: 16,
            padding: "24px 28px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 20,
            flexWrap: "wrap",
          }}
        >
          <div>
            <h3
              style={{
                margin: "0 0 4px",
                fontSize: 22,
                fontFamily: "Georgia, 'Times New Roman', serif",
                color: "#14261E",
              }}
            >
              Track a Complaint
            </h3>
            <p style={{ margin: 0, fontSize: 14, color: "#5C6B63" }}>
              Enter your complaint reference to check its current status.
            </p>
          </div>

          <form
            onSubmit={handleTrackSubmit}
            style={{ display: "flex", gap: 10, flex: "1 1 320px", maxWidth: 460 }}
          >
            <input
              value={trackRef}
              onChange={(e) => setTrackRef(e.target.value)}
              placeholder="CS-..."
              style={{
                flex: 1,
                padding: "11px 14px",
                borderRadius: 10,
                border: "1px solid #D6CFC0",
                fontSize: 14,
              }}
            />
            <button
              type="submit"
              style={{
                background: "#1B4D38",
                color: "#FFFFFF",
                border: "none",
                borderRadius: 10,
                padding: "0 18px",
                fontWeight: 600,
                fontSize: 14,
                cursor: "pointer",
              }}
            >
              🔍 Search
            </button>
          </form>
        </section>

        {/* Recent Reports */}
        <section style={{ marginTop: 28 }}>
          {loading ? (
            <div style={{ color: "#5C6B63", fontSize: 14 }}>Loading reports...</div>
          ) : complaints.length === 0 ? (
            <div style={{ color: "#5C6B63", fontSize: 14 }}>No reports submitted yet.</div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                gap: 14,
              }}
            >
              {complaints.slice(0, 3).map((item) => (
                <Link
                  key={item.id}
                  to={`/track?ref=${encodeURIComponent(item.refNumber || "")}`}
                  style={{
                    background: "#FFFFFF",
                    border: "1px solid #EAE5D9",
                    borderRadius: 14,
                    padding: 16,
                    textDecoration: "none",
                    color: "inherit",
                  }}
                >
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#1B4D38" }}>
                    {item.refNumber} • {STATUS_LABELS[item.status] || item.status}
                  </div>
                  <div style={{ fontWeight: 700, marginTop: 4, color: "#14261E" }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: 12, color: "#6B7A72", marginTop: 4 }}>
                    {item.wardId} {item.locationLabel ? `• ${item.locationLabel}` : ""}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* How It Works */}
        <section style={{ marginTop: 36 }}>
          <h2
            style={{
              margin: "0 0 18px",
              fontSize: 22,
              fontFamily: "Georgia, 'Times New Roman', serif",
              color: "#14261E",
            }}
          >
            How it works
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
              gap: 18,
            }}
          >
            {HOW_IT_WORKS.map((item) => (
              <div key={item.step}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <span
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      background: "#E2EFE8",
                      color: "#1B4D38",
                      fontWeight: 700,
                      fontSize: 13,
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    {item.step}
                  </span>
                  <strong style={{ fontSize: 15, color: "#14261E" }}>{item.title}</strong>
                </div>
                <p style={{ margin: 0, fontSize: 13, color: "#5C6B63", lineHeight: 1.5 }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Footer Strip */}
        <footer
          style={{
            marginTop: 40,
            background: "#164030",
            color: "#E6EFEA",
            borderRadius: 14,
            padding: "16px 24px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            fontSize: 13,
          }}
        >
          <strong style={{ color: "#FFFFFF", fontSize: 16 }}>CitySeva</strong>
          <span>Report · Track · Resolve — From Reporting to Resolution</span>
          <span style={{ color: "#B7CFC3" }}>No account required</span>
        </footer>
      </div>
    </AppShell>
  );
}