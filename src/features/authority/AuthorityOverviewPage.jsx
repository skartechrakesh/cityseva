import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import ComplaintsMap from "../../components/maps/ComplaintsMap";
import { subscribeComplaints } from "../../services/complaints";
import { STATUS_LABELS } from "../../constants/statuses";
import { PRIORITY_LABELS } from "../../constants/priorities";
import { CATEGORIES } from "../../constants/categories";
import { WARDS } from "../../constants/wards";
import { useLanguage } from "../../context/LanguageContext";

const STATUS_KEY_MAP = {
  pending: "statusPending",
  assigned: "statusAssigned",
  in_progress: "statusInProgress",
  resolved: "statusResolved",
  reopened: "statusReopened",
};

const PRIORITY_KEY_MAP = {
  low: "urgencyLow",
  medium: "urgencyMedium",
  high: "urgencyHigh",
  critical: "urgencyCritical",
};

const CATEGORY_KEY_MAP = {
  roads: "catRoads",
  garbage: "catGarbage",
  streetlights: "catStreetlights",
  drainage: "catDrainage",
  water: "catWater",
  others: "catOthers",
};

const STATUS_COLORS = {
  pending: "#C0392B",
  assigned: "#2563EB",
  in_progress: "#D97706",
  resolved: "#1B6B46",
  reopened: "#9B2226",
};

const STATUS_STYLES = {
  pending: { bg: "#FBEAE8", fg: "#9B2226", border: "#F2C9C5" },
  assigned: { bg: "#EEF3FB", fg: "#1D4ED8", border: "#C8DAF5" },
  in_progress: { bg: "#FDF3DC", fg: "#9C6615", border: "#F0D8A3" },
  resolved: { bg: "#E6F4EC", fg: "#1B4332", border: "#BFE0CD" },
  reopened: { bg: "#FBEAE8", fg: "#9B2226", border: "#F2C9C5" },
};

const COPY = {
  en: {
    pageTitle: "Dashboard",
    heading: "Executive Dashboard",
    subtitle: "Interactive analytics, live highlights, and resolution health across CitySeva.",
    openQueue: "Open Full Queue",
    range7d: "7 Days",
    range30d: "30 Days",
    rangeAll: "All Time",
    activeFilter: "Filtered by",
    clearFilter: "Clear",
    totalReports: "Total Reports",
    pending: "Pending",
    inProgress: "In Progress",
    resolved: "Resolved",
    resolutionRate: "Resolution Rate",
    resolvedOfTotal: "resolved out of",
    totalSuffix: "reports",
    statusMix: "Status Breakdown",
    hoverHint: "Hover a slice to inspect",
    volumeTrend: "Submission Trend",
    noTrendData: "Not enough dated complaints to plot a trend yet.",
    byCategory: "Issues by Category",
    clickCategoryHint: "Click any bar to cross-filter the dashboard",
    byWard: "Top Wards (Resolved vs Open)",
    openLabel: "Open",
    priorityBreakdown: "Priority Mix",
    urgentAttention: "Needs Immediate Attention",
    noUrgent: "No critical or high-priority pending issues in this view.",
    recentActivity: "Recent Submissions",
    noRecent: "No complaints match this view.",
    viewInQueue: "Manage in Queue",
    loading: "Loading dashboard metrics...",
    unassigned: "Unassigned",
  },
  te: {
    pageTitle: "డ్యాష్‌బోర్డ్",
    heading: "ఎగ్జిక్యూటివ్ డ్యాష్‌బోర్డ్",
    subtitle: "ఇంటరాక్టివ్ గ్రాఫ్‌లు, లైవ్ హైలైట్‌లు మరియు పరిష్కార పురోగతి.",
    openQueue: "పూర్తి క్యూను తెరవండి",
    range7d: "7 రోజులు",
    range30d: "30 రోజులు",
    rangeAll: "మొత్తం",
    activeFilter: "ఫిల్టర్:",
    clearFilter: "క్లియర్",
    totalReports: "మొత్తం ఫిర్యాదులు",
    pending: "పెండింగ్",
    inProgress: "పురోగతిలో",
    resolved: "పరిష్కరించబడినవి",
    resolutionRate: "పరిష్కార రేటు",
    resolvedOfTotal: "పరిష్కరించబడ్డాయి / మొత్తం",
    totalSuffix: "ఫిర్యాదులు",
    statusMix: "స్థితి విభజన",
    hoverHint: "వివరాల కోసం స్లైస్‌పై హోవర్ చేయండి",
    volumeTrend: "ఫిర్యాదుల ధోరణి",
    noTrendData: "ట్రెండ్ చూపడానికి తగిన డేటా లేదు.",
    byCategory: "వర్గాల వారీగా సమస్యలు",
    clickCategoryHint: "ఫిల్టర్ చేయడానికి ఏదైనా బార్‌ను క్లిక్ చేయండి",
    byWard: "వార్డుల వారీగా (పరిష్కారం vs ఓపెన్)",
    openLabel: "ఓపెన్",
    priorityBreakdown: "ప్రాధాన్యత విభజన",
    urgentAttention: "తక్షణ శ్రద్ధ అవసరమైనవి",
    noUrgent: "ప్రస్తుతం అత్యవసర పెండింగ్ సమస్యలు లేవు.",
    recentActivity: "తాజా ఫిర్యాదులు",
    noRecent: "ఈ వీక్షణకు సరిపోయే ఫిర్యాదులు లేవు.",
    viewInQueue: "క్యూలో నిర్వహించండి",
    loading: "డ్యాష్‌బోర్డ్ వివరాలు లోడ్ అవుతున్నాయి...",
    unassigned: "కేటాయించబడలేదు",
  },
  hi: {
    pageTitle: "डैशबोर्ड",
    heading: "एग्जीक्यूटिव डैशबोर्ड",
    subtitle: "इंटरैक्टिव ग्राफ़, लाइव हाइलाइट्स और समाधान प्रगति का अवलोकन।",
    openQueue: "पूरी कतार खोलें",
    range7d: "7 दिन",
    range30d: "30 दिन",
    rangeAll: "सभी समय",
    activeFilter: "फ़िल्टर:",
    clearFilter: "साफ़ करें",
    totalReports: "कुल शिकायतें",
    pending: "लंबित",
    inProgress: "प्रगति पर",
    resolved: "हल हो गए",
    resolutionRate: "समाधान दर",
    resolvedOfTotal: "हल किए गए / कुल",
    totalSuffix: "शिकायतें",
    statusMix: "स्थिति विभाजन",
    hoverHint: "विवरण देखने के लिए स्लाइस पर होवर करें",
    volumeTrend: "शिकायत रुझान",
    noTrendData: "रुझान दिखाने के लिए पर्याप्त डेटा नहीं है।",
    byCategory: "श्रेणी के अनुसार मामले",
    clickCategoryHint: "फ़िल्टर करने के लिए किसी भी बार पर क्लिक करें",
    byWard: "शीर्ष वार्ड (हल बनाम खुले)",
    openLabel: "खुले",
    priorityBreakdown: "प्राथमिकता विभाजन",
    urgentAttention: "तत्काल ध्यान आवश्यक",
    noUrgent: "इस दृश्य में कोई गंभीर लंबित मामला नहीं है।",
    recentActivity: "हालिया शिकायतें",
    noRecent: "कोई शिकायत मेल नहीं खाती।",
    viewInQueue: "कतार में प्रबंधित करें",
    loading: "डैशबोर्ड डेटा लोड हो रहा है...",
    unassigned: "असाइन नहीं",
  },
};

function toJsDate(value) {
  if (!value) return null;
  if (typeof value?.toDate === "function") return value.toDate();
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

/* Interactive SVG Donut Chart */
function StatusDonutChart({ data, total, hoverHint, onSliceClick }) {
  const [hovered, setHovered] = useState(null);
  const radius = 58;
  const circumference = 2 * Math.PI * radius;

  let offset = 0;
  const slices = data
    .filter((d) => d.count > 0)
    .map((d) => {
      const pct = total > 0 ? d.count / total : 0;
      const length = pct * circumference;
      const slice = {
        ...d,
        pct: Math.round(pct * 100),
        dasharray: `${length} ${circumference - length}`,
        dashoffset: -offset,
      };
      offset += length;
      return slice;
    });

  const active = hovered || (slices.length > 0 ? slices[0] : null);

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
      <div style={{ position: "relative", width: 152, height: 152, flexShrink: 0 }}>
        <svg viewBox="0 0 152 152" width="152" height="152">
          <circle
            cx="76"
            cy="76"
            r={radius}
            fill="none"
            stroke="#EFECE4"
            strokeWidth="22"
          />
          {slices.map((s) => (
            <circle
              key={s.key}
              cx="76"
              cy="76"
              r={radius}
              fill="none"
              stroke={s.color}
              strokeWidth={hovered?.key === s.key ? 26 : 22}
              strokeDasharray={s.dasharray}
              strokeDashoffset={s.dashoffset}
              transform="rotate(-90 76 76)"
              style={{ cursor: "pointer", transition: "stroke-width 0.15s ease" }}
              onMouseEnter={() => setHovered(s)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => onSliceClick(s.key)}
            />
          ))}
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            textAlign: "center",
            pointerEvents: "none",
          }}
        >
          <div>
            <div style={{ fontSize: 22, fontWeight: 700, color: "#14261E" }}>
              {active ? `${active.pct}%` : "0%"}
            </div>
            <div style={{ fontSize: 11, color: "#5C6B63", fontWeight: 600 }}>
              {active ? active.label : "—"}
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gap: 8, flex: 1, minWidth: 140 }}>
        {data.map((d) => (
          <div
            key={d.key}
            onMouseEnter={() => d.count > 0 && setHovered({ ...d, pct: total ? Math.round((d.count / total) * 100) : 0 })}
            onMouseLeave={() => setHovered(null)}
            onClick={() => onSliceClick(d.key)}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: 13,
              padding: "4px 8px",
              borderRadius: 8,
              background: hovered?.key === d.key ? "#FAF8F3" : "transparent",
              cursor: "pointer",
            }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: 8, color: "#3A4A42" }}>
              <span style={{ width: 10, height: 10, borderRadius: "50%", background: d.color }} />
              {d.label}
            </span>
            <strong style={{ color: "#14261E" }}>{d.count}</strong>
          </div>
        ))}
        <div style={{ fontSize: 11, color: "#6B7A72", marginTop: 2 }}>{hoverHint}</div>
      </div>
    </div>
  );
}

/* Interactive SVG Trend Area Chart */
function TrendAreaChart({ points, emptyLabel }) {
  const [hoverIdx, setHoverIdx] = useState(null);

  if (!points.length) {
    return <p style={{ margin: 0, fontSize: 13, color: "#5C6B63" }}>{emptyLabel}</p>;
  }

  const width = 460;
  const height = 160;
  const padX = 24;
  const padY = 18;
  const maxVal = Math.max(1, ...points.map((p) => p.count));
  const stepX = points.length > 1 ? (width - padX * 2) / (points.length - 1) : 0;

  const coords = points.map((p, i) => ({
    ...p,
    x: padX + (points.length > 1 ? i * stepX : (width - padX * 2) / 2),
    y: height - padY - (p.count / maxVal) * (height - padY * 2),
  }));

  const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ");
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${height - padY} L ${coords[0].x} ${height - padY} Z`;

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", height: 165 }}>
        <defs>
          <linearGradient id="csTrendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B4D38" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#1B4D38" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        <line x1={padX} y1={height - padY} x2={width - padX} y2={height - padY} stroke="#E5DEC9" strokeWidth="1" />
        <path d={areaPath} fill="url(#csTrendFill)" />
        <path d={linePath} fill="none" stroke="#1B4D38" strokeWidth="2.5" strokeLinejoin="round" />

        {coords.map((c, i) => (
          <g
            key={c.dateKey}
            onMouseEnter={() => setHoverIdx(i)}
            onMouseLeave={() => setHoverIdx(null)}
            style={{ cursor: "pointer" }}
          >
            <circle cx={c.x} cy={c.y} r={hoverIdx === i ? 6 : 4} fill="#1B4D38" stroke="#FFFFFF" strokeWidth="2" />
            <text
              x={c.x}
              y={height - 3}
              textAnchor="middle"
              fontSize="10"
              fill="#6B7A72"
            >
              {c.label}
            </text>
          </g>
        ))}
      </svg>
      <div style={{ fontSize: 12, color: "#5C6B63", minHeight: 18 }}>
        {hoverIdx !== null && coords[hoverIdx]
          ? `${coords[hoverIdx].dateKey}: ${coords[hoverIdx].count} report(s)`
          : ""}
      </div>
    </div>
  );
}

export default function AuthorityOverviewPage() {
  const navigate = useNavigate();
  const { lang, t } = useLanguage();
  const copy = COPY[lang] || COPY.en;

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState("all"); // 7d | 30d | all
  const [selectedCategory, setSelectedCategory] = useState(null);

  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeComplaints(
      (items) => {
        setComplaints(items);
        setLoading(false);
      },
      { status: "all" }
    );
    return () => unsubscribe();
  }, []);

  function getStatusText(status) {
    const key = STATUS_KEY_MAP[status];
    return key ? t(key) : STATUS_LABELS[status] || status;
  }

  function getPriorityText(priority) {
    const key = PRIORITY_KEY_MAP[priority];
    return key ? t(key) : PRIORITY_LABELS[priority] || priority;
  }

  function getCategoryLabel(catId) {
    const key = CATEGORY_KEY_MAP[catId];
    if (key) return t(key);
    const found = CATEGORIES.find((c) => c.id === catId);
    return found?.label || catId || "Other";
  }

  const scopedComplaints = useMemo(() => {
    const now = Date.now();
    const cutoffMs =
      timeRange === "7d"
        ? now - 7 * 24 * 60 * 60 * 1000
        : timeRange === "30d"
        ? now - 30 * 24 * 60 * 60 * 1000
        : null;

    return complaints.filter((c) => {
      if (cutoffMs) {
        const d = toJsDate(c.createdAt);
        if (d && d.getTime() < cutoffMs) return false;
      }
      return true;
    });
  }, [complaints, timeRange]);

  const activeComplaints = useMemo(() => {
    if (!selectedCategory) return scopedComplaints;
    return scopedComplaints.filter((c) => c.categoryId === selectedCategory);
  }, [scopedComplaints, selectedCategory]);

  const stats = useMemo(() => {
    const total = activeComplaints.length;
    const pending = activeComplaints.filter((c) => c.status === "pending").length;
    const assigned = activeComplaints.filter((c) => c.status === "assigned").length;
    const inProgress = activeComplaints.filter((c) => c.status === "in_progress").length;
    const resolved = activeComplaints.filter((c) => c.status === "resolved").length;
    const reopened = activeComplaints.filter((c) => c.status === "reopened").length;
    const rate = total > 0 ? Math.round((resolved / total) * 100) : 0;

    const statusData = [
      { key: "pending", label: getStatusText("pending"), count: pending, color: STATUS_COLORS.pending },
      { key: "assigned", label: getStatusText("assigned"), count: assigned, color: STATUS_COLORS.assigned },
      { key: "in_progress", label: getStatusText("in_progress"), count: inProgress, color: STATUS_COLORS.in_progress },
      { key: "resolved", label: getStatusText("resolved"), count: resolved, color: STATUS_COLORS.resolved },
      { key: "reopened", label: getStatusText("reopened"), count: reopened, color: STATUS_COLORS.reopened },
    ];

    const categoryCounts = CATEGORIES.map((cat) => ({
      id: cat.id,
      label: getCategoryLabel(cat.id),
      count: scopedComplaints.filter((c) => c.categoryId === cat.id).length,
    })).sort((a, b) => b.count - a.count);

    const wardCounts = WARDS.map((w) => {
      const items = activeComplaints.filter((c) => c.wardId === w.id);
      const res = items.filter((c) => c.status === "resolved").length;
      return { id: w.id, name: w.name, total: items.length, resolved: res, open: items.length - res };
    })
      .filter((w) => w.total > 0)
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

    const priorityCounts = ["critical", "high", "medium", "low"].map((p) => ({
      key: p,
      label: getPriorityText(p),
      count: activeComplaints.filter((c) => c.priority === p).length,
    }));

    // Daily trend buckets
    const buckets = new Map();
    activeComplaints.forEach((c) => {
      const d = toJsDate(c.createdAt);
      if (!d) return;
      const dateKey = d.toISOString().slice(0, 10);
      buckets.set(dateKey, (buckets.get(dateKey) || 0) + 1);
    });
    const trendPoints = Array.from(buckets.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-8)
      .map(([dateKey, count]) => ({
        dateKey,
        label: dateKey.slice(5),
        count,
      }));

    const urgentList = activeComplaints
      .filter(
        (c) =>
          (c.status === "pending" || c.status === "reopened") &&
          (c.priority === "critical" || c.priority === "high")
      )
      .slice(0, 4);

    const recentList = [...activeComplaints]
      .sort((a, b) => {
        const timeA = toJsDate(a.createdAt)?.getTime() || 0;
        const timeB = toJsDate(b.createdAt)?.getTime() || 0;
        return timeB - timeA;
      })
      .slice(0, 5);

    return {
      total,
      pending,
      inProgress: assigned + inProgress,
      resolved,
      rate,
      statusData,
      categoryCounts,
      wardCounts,
      priorityCounts,
      trendPoints,
      urgentList,
      recentList,
    };
  }, [activeComplaints, scopedComplaints, lang]);

  const kpis = [
    { label: copy.totalReports, value: stats.total, icon: "📋", bg: "#EAF2EC", fg: "#1B4D38" },
    { label: copy.pending, value: stats.pending, icon: "🕒", bg: "#FBEAE8", fg: "#9B2226" },
    { label: copy.inProgress, value: stats.inProgress, icon: "↻", bg: "#FDF3DC", fg: "#9C6615" },
    { label: copy.resolved, value: stats.resolved, icon: "✓", bg: "#E6F4EC", fg: "#1B4332" },
  ];

  const maxCategory = Math.max(1, ...stats.categoryCounts.map((c) => c.count));

  return (
    <AppShell title={copy.pageTitle}>
      <div style={{ maxWidth: 1180, margin: "0 auto", padding: "24px 28px 44px" }}>
        {/* Header + Time Range Selector */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            flexWrap: "wrap",
            gap: 16,
            marginBottom: 18,
          }}
        >
          <div>
            <h1
              style={{
                margin: "0 0 4px",
                fontSize: 28,
                fontFamily: "Georgia, 'Times New Roman', serif",
                color: "#14261E",
              }}
            >
              {copy.heading}
            </h1>
            <p style={{ margin: 0, fontSize: 14, color: "#5C6B63" }}>
              {copy.subtitle}
            </p>
          </div>

          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <div
              style={{
                display: "inline-flex",
                background: "#FFFFFF",
                border: "1px solid #D6CFC0",
                borderRadius: 10,
                padding: 3,
                gap: 2,
              }}
            >
              {[
                { id: "7d", label: copy.range7d },
                { id: "30d", label: copy.range30d },
                { id: "all", label: copy.rangeAll },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTimeRange(opt.id)}
                  style={{
                    border: "none",
                    borderRadius: 7,
                    padding: "6px 12px",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                    background: timeRange === opt.id ? "#1B4D38" : "transparent",
                    color: timeRange === opt.id ? "#FFFFFF" : "#3A4A42",
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <Link
              to="/authority/queue"
              style={{
                background: "#1B4D38",
                color: "#FFFFFF",
                textDecoration: "none",
                padding: "9px 16px",
                borderRadius: 10,
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              🗂 {copy.openQueue} →
            </Link>
          </div>
        </div>

        {/* Active Cross-Filter Pill */}
        {selectedCategory && (
          <div style={{ marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
            <span
              style={{
                background: "#EAF2EC",
                color: "#1B4D38",
                border: "1px solid #BFE0CD",
                borderRadius: 999,
                padding: "5px 12px",
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              {copy.activeFilter} {getCategoryLabel(selectedCategory)}
            </span>
            <button
              type="button"
              onClick={() => setSelectedCategory(null)}
              style={{
                background: "none",
                border: "none",
                color: "#9B2226",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
                textDecoration: "underline",
              }}
            >
              {copy.clearFilter}
            </button>
          </div>
        )}

        {/* KPI Cards */}
        <section
          style={{
            background: "#FFFFFF",
            borderRadius: 16,
            border: "1px solid #EAE5D9",
            boxShadow: "0 8px 24px rgba(22, 64, 48, 0.05)",
            padding: "18px 24px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 16,
            marginBottom: 18,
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
                <div style={{ fontSize: 24, fontWeight: 700, color: "#14261E" }}>
                  {loading ? "..." : kpi.value}
                </div>
                <div style={{ fontSize: 13, color: "#5C6B63" }}>{kpi.label}</div>
              </div>
            </div>
          ))}
        </section>

        {/* Resolution Rate Banner */}
        <section
          style={{
            background: "linear-gradient(135deg, #164030 0%, #1F5741 100%)",
            color: "#FFFFFF",
            borderRadius: 16,
            padding: "18px 24px",
            marginBottom: 18,
            display: "grid",
            gap: 8,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: "#DCE7E0" }}>
              {copy.resolutionRate}
            </span>
            <strong style={{ fontSize: 26, color: "#F5EDD6" }}>
              {loading ? "..." : `${stats.rate}%`}
            </strong>
          </div>
          <div style={{ height: 10, borderRadius: 999, background: "rgba(255,255,255,0.18)", overflow: "hidden" }}>
            <div
              style={{
                width: `${stats.rate}%`,
                height: "100%",
                background: "#F5EDD6",
                borderRadius: 999,
                transition: "width 0.35s ease",
              }}
            />
          </div>
          <div style={{ fontSize: 12, color: "#DCE7E0" }}>
            {stats.resolved} {copy.resolvedOfTotal} {stats.total} {copy.totalSuffix}
          </div>
        </section>

        {/* Graphs Row 1: Donut Chart + Trend Area Chart */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
            gap: 18,
            marginBottom: 18,
          }}
        >
          <section
            style={{
              background: "#FFFFFF",
              border: "1px solid #EAE5D9",
              borderRadius: 16,
              padding: 22,
            }}
          >
            <h2 style={{ margin: "0 0 14px", fontSize: 17, color: "#14261E" }}>
              {copy.statusMix}
            </h2>
            <StatusDonutChart
              data={stats.statusData}
              total={stats.total}
              hoverHint={copy.hoverHint}
              onSliceClick={() => navigate("/authority/queue")}
            />
          </section>

          <section
            style={{
              background: "#FFFFFF",
              border: "1px solid #EAE5D9",
              borderRadius: 16,
              padding: 22,
            }}
          >
            <h2 style={{ margin: "0 0 10px", fontSize: 17, color: "#14261E" }}>
              {copy.volumeTrend}
            </h2>
            <TrendAreaChart points={stats.trendPoints} emptyLabel={copy.noTrendData} />
          </section>
        </div>

        {/* Graphs Row 2: Reactive Category Bars + Stacked Ward Bars */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
            gap: 18,
            marginBottom: 18,
          }}
        >
          <section
            style={{
              background: "#FFFFFF",
              border: "1px solid #EAE5D9",
              borderRadius: 16,
              padding: 22,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 14, flexWrap: "wrap", gap: 6 }}>
              <h2 style={{ margin: 0, fontSize: 17, color: "#14261E" }}>
                {copy.byCategory}
              </h2>
              <span style={{ fontSize: 11, color: "#6B7A72" }}>{copy.clickCategoryHint}</span>
            </div>
            <div style={{ display: "grid", gap: 10 }}>
              {stats.categoryCounts.map((cat) => {
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(isSelected ? null : cat.id)}
                    style={{
                      textAlign: "left",
                      background: isSelected ? "#EAF2EC" : "transparent",
                      border: isSelected ? "1px solid #1B4D38" : "1px solid transparent",
                      borderRadius: 10,
                      padding: "6px 8px",
                      cursor: "pointer",
                      transition: "background 0.15s ease",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4, color: "#3A4A42" }}>
                      <span style={{ fontWeight: isSelected ? 700 : 500 }}>{cat.label}</span>
                      <strong>{cat.count}</strong>
                    </div>
                    <div style={{ height: 8, borderRadius: 999, background: "#EFECE4", overflow: "hidden" }}>
                      <div
                        style={{
                          width: `${Math.round((cat.count / maxCategory) * 100)}%`,
                          height: "100%",
                          background: isSelected ? "#164030" : "#1B6B46",
                          borderRadius: 999,
                          transition: "width 0.3s ease",
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section
            style={{
              background: "#FFFFFF",
              border: "1px solid #EAE5D9",
              borderRadius: 16,
              padding: 22,
              display: "grid",
              gap: 14,
              alignContent: "start",
            }}
          >
            <h2 style={{ margin: 0, fontSize: 17, color: "#14261E" }}>
              {copy.byWard}
            </h2>
            {stats.wardCounts.length === 0 ? (
              <p style={{ margin: 0, fontSize: 13, color: "#5C6B63" }}>{copy.noRecent}</p>
            ) : (
              <div style={{ display: "grid", gap: 12 }}>
                {stats.wardCounts.map((w) => {
                  const resPct = Math.round((w.resolved / w.total) * 100);
                  return (
                    <div key={w.id}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                        <strong style={{ color: "#14261E" }}>{w.name}</strong>
                        <span style={{ color: "#5C6B63", fontSize: 12 }}>
                          {w.resolved} {copy.resolved} • {w.open} {copy.openLabel}
                        </span>
                      </div>
                      <div style={{ display: "flex", height: 9, borderRadius: 999, overflow: "hidden", background: "#F2C9C5" }}>
                        <div style={{ width: `${resPct}%`, background: "#1B6B46", transition: "width 0.3s ease" }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Priority Mix Pills */}
            <div style={{ paddingTop: 10, borderTop: "1px solid #EFECE4" }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#5C6B63", marginBottom: 8 }}>
                {copy.priorityBreakdown}
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {stats.priorityCounts.map((p) => (
                  <span
                    key={p.key}
                    style={{
                      background: "#FAF8F3",
                      border: "1px solid #EAE5D9",
                      borderRadius: 999,
                      padding: "4px 10px",
                      fontSize: 12,
                      color: "#14261E",
                    }}
                  >
                    {p.label}: <strong>{p.count}</strong>
                  </span>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Live Map */}
        <ComplaintsMap complaints={activeComplaints} />

        {/* Urgent Attention + Recent Submissions */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: 18,
          }}
        >
          <section
            style={{
              background: "#FFFFFF",
              border: "1px solid #EAE5D9",
              borderRadius: 16,
              padding: 22,
            }}
          >
            <h2 style={{ margin: "0 0 14px", fontSize: 17, color: "#14261E" }}>
              {copy.urgentAttention}
            </h2>
            {loading ? (
              <p style={{ margin: 0, fontSize: 13, color: "#5C6B63" }}>{copy.loading}</p>
            ) : stats.urgentList.length === 0 ? (
              <p style={{ margin: 0, fontSize: 13, color: "#5C6B63" }}>{copy.noUrgent}</p>
            ) : (
              <div style={{ display: "grid", gap: 10 }}>
                {stats.urgentList.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      border: "1px solid #F2C9C5",
                      background: "#FBF5F4",
                      borderRadius: 12,
                      padding: 12,
                    }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 700, color: "#9B2226" }}>
                      {item.refNumber} • {getPriorityText(item.priority)}
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "#14261E", margin: "4px 0" }}>
                      {item.title}
                    </div>
                    <div style={{ fontSize: 12, color: "#5C6B63" }}>
                      {item.wardId} • {item.assignedDept || copy.unassigned}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section
            style={{
              background: "#FFFFFF",
              border: "1px solid #EAE5D9",
              borderRadius: 16,
              padding: 22,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <h2 style={{ margin: 0, fontSize: 17, color: "#14261E" }}>
                {copy.recentActivity}
              </h2>
              <Link
                to="/authority/queue"
                style={{ fontSize: 12, fontWeight: 600, color: "#1B4D38", textDecoration: "none" }}
              >
                {copy.viewInQueue} →
              </Link>
            </div>
            {loading ? (
              <p style={{ margin: 0, fontSize: 13, color: "#5C6B63" }}>{copy.loading}</p>
            ) : stats.recentList.length === 0 ? (
              <p style={{ margin: 0, fontSize: 13, color: "#5C6B63" }}>{copy.noRecent}</p>
            ) : (
              <div style={{ display: "grid", gap: 10 }}>
                {stats.recentList.map((item) => {
                  const badge = STATUS_STYLES[item.status] || STATUS_STYLES.pending;
                  return (
                    <div
                      key={item.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 10,
                        padding: "10px 12px",
                        borderRadius: 10,
                        background: "#FAF8F3",
                        border: "1px solid #EFECE4",
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: 13,
                            fontWeight: 600,
                            color: "#14261E",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {item.refNumber} — {item.title}
                        </div>
                        <div style={{ fontSize: 11, color: "#6B7A72" }}>{item.wardId}</div>
                      </div>
                      <span
                        style={{
                          background: badge.bg,
                          color: badge.fg,
                          border: `1px solid ${badge.border}`,
                          borderRadius: 999,
                          padding: "2px 9px",
                          fontSize: 11,
                          fontWeight: 700,
                          flexShrink: 0,
                        }}
                      >
                        {getStatusText(item.status)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}