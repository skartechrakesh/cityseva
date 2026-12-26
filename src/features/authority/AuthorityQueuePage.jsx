import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import ComplaintsMap from "../../components/maps/ComplaintsMap";
import {
  subscribeComplaints,
  updateComplaintStatus,
} from "../../services/complaints";
import { fileToCompressedDataUrl } from "../../services/media";
import { STATUS_LABELS } from "../../constants/statuses";
import { PRIORITY_LABELS } from "../../constants/priorities";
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

const STATUS_STYLES = {
  pending: { bg: "#FBEAE8", fg: "#9B2226", border: "#F2C9C5" },
  assigned: { bg: "#EEF3FB", fg: "#1D4ED8", border: "#C8DAF5" },
  in_progress: { bg: "#FDF3DC", fg: "#9C6615", border: "#F0D8A3" },
  resolved: { bg: "#E6F4EC", fg: "#1B4332", border: "#BFE0CD" },
  reopened: { bg: "#FBEAE8", fg: "#9B2226", border: "#F2C9C5" },
};

const PRIORITY_WEIGHT = { critical: 4, high: 3, medium: 2, low: 1 };

const COPY = {
  en: {
    pageTitle: "Authority",
    queueTitle: "Authority Queue",
    queueSubtitle: "Review incoming civic reports, assign departments, and upload repair proof.",
    exportCsv: "Export CSV",
    clearFilters: "Clear filters",
    searchPlaceholder: "Search CS-XXXX, title, or address...",
    allWards: "All Wards",
    allStatuses: "All Statuses",
    allPriorities: "All Priorities",
    sortNewest: "Sort: Newest",
    sortOldest: "Sort: Oldest",
    sortPriority: "Sort: Highest Priority",
    totalShown: "Total Shown",
    details: "Details",
    hideDetails: "Hide Details",
    description: "Description",
    noDescription: "No description provided.",
    department: "Department",
    unassigned: "Unassigned",
    noLandmark: "No landmark",
    afterProofBtn: "Upload After Proof",
    uploading: "Uploading...",
    afterProofAttached: "After proof attached",
    beforeProof: "Before Proof",
    afterProof: "After Proof",
    auditTimeline: "Audit Timeline",
    loadingQueue: "Loading live complaints...",
    noMatchesPrefix: "No complaints match your filters. Try clearing filters or checking the",
    citizenPortal: "Citizen Portal",
    statusUpdatedNote: "Status updated to",
    afterProofNote: "After-resolution proof uploaded and marked resolved",
    updateFailed: "Failed to update status.",
    uploadFailed: "Failed to upload after-resolution photo.",
    viewOnTrack: "Open in Track",
  },
  te: {
    pageTitle: "అధికారి",
    queueTitle: "అధికారి క్యూ",
    queueSubtitle: "ఫిర్యాదులను పరిశీలించండి, విభాగాలను కేటాయించండి మరియు మరమ్మతు ఫోటోలను అప్‌లోడ్ చేయండి.",
    exportCsv: "CSV ఎగుమతి",
    clearFilters: "ఫిల్టర్లను క్లియర్ చేయి",
    searchPlaceholder: "CS-XXXX, శీర్షిక లేదా చిరునామా వెతకండి...",
    allWards: "అన్ని వార్డులు",
    allStatuses: "అన్ని స్థితులు",
    allPriorities: "అన్ని ప్రాధాన్యతలు",
    sortNewest: "క్రమం: కొత్తవి",
    sortOldest: "క్రమం: పాతవి",
    sortPriority: "క్రమం: అత్యధిక ప్రాధాన్యత",
    totalShown: "చూపబడిన మొత్తం",
    details: "వివరాలు",
    hideDetails: "వివరాలు దాచు",
    description: "వివరణ",
    noDescription: "వివరణ ఇవ్వబడలేదు.",
    department: "విభాగం",
    unassigned: "కేటాయించబడలేదు",
    noLandmark: "ల్యాండ్‌మార్క్ లేదు",
    afterProofBtn: "తర్వాతి ఫోటో అప్‌లోడ్",
    uploading: "అప్‌లోడ్ అవుతోంది...",
    afterProofAttached: "తర్వాతి ఫోటో జతచేయబడింది",
    beforeProof: "ముందు ఫోటో",
    afterProof: "తర్వాతి ఫోటో",
    auditTimeline: "ఆడిట్ టైమ్‌లైన్",
    loadingQueue: "లైవ్ ఫిర్యాదులు లోడ్ అవుతున్నాయి...",
    noMatchesPrefix: "మీ ఫిల్టర్లకు సరిపోయే ఫిర్యాదులు లేవు. ఫిల్టర్లను క్లియర్ చేయండి లేదా ఇక్కడి నుండి సమర్పించండి:",
    citizenPortal: "పౌరుల పోర్టల్",
    statusUpdatedNote: "స్థితి నవీకరించబడింది:",
    afterProofNote: "పరిష్కార అనంతర ఫోటో అప్‌లోడ్ చేసి పరిష్కరించబడినదిగా గుర్తించబడింది",
    updateFailed: "స్థితిని నవీకరించడం విఫలమైంది.",
    uploadFailed: "పరిష్కార అనంతర ఫోటోను అప్‌లోడ్ చేయడం విఫలమైంది.",
    viewOnTrack: "ట్రాక్‌లో తెరవండి",
  },
  hi: {
    pageTitle: "अधिकारी",
    queueTitle: "अधिकारी कतार",
    queueSubtitle: "शिकायतों की समीक्षा करें, विभाग आवंटित करें और मरम्मत प्रमाण अपलोड करें।",
    exportCsv: "CSV निर्यात",
    clearFilters: "फ़िल्टर साफ़ करें",
    searchPlaceholder: "CS-XXXX, शीर्षक या पता खोजें...",
    allWards: "सभी वार्ड",
    allStatuses: "सभी स्थितियां",
    allPriorities: "सभी प्राथमिकताएं",
    sortNewest: "क्रम: नवीनतम",
    sortOldest: "क्रम: सबसे पुराने",
    sortPriority: "क्रम: उच्चतम प्राथमिकता",
    totalShown: "कुल दिखाए गए",
    details: "विवरण",
    hideDetails: "विवरण छिपाएं",
    description: "विवरण",
    noDescription: "कोई विवरण नहीं दिया गया।",
    department: "विभाग",
    unassigned: "असाइन नहीं",
    noLandmark: "कोई लैंडमार्क नहीं",
    afterProofBtn: "बाद का प्रमाण अपलोड करें",
    uploading: "अपलोड हो रहा है...",
    afterProofAttached: "बाद का प्रमाण संलग्न",
    beforeProof: "पहले का प्रमाण",
    afterProof: "बाद का प्रमाण",
    auditTimeline: "ऑडिट टाइमलाइन",
    loadingQueue: "लाइव शिकायतें लोड हो रही हैं...",
    noMatchesPrefix: "आपके फ़िल्टर से कोई शिकायत मेल नहीं खाती। फ़िल्टर साफ़ करें या यहाँ से दर्ज करें:",
    citizenPortal: "नागरिक पोर्टल",
    statusUpdatedNote: "स्थिति अपडेट की गई:",
    afterProofNote: "समाधान के बाद का प्रमाण अपलोड किया गया और हल किया गया चिह्नित किया गया",
    updateFailed: "स्थिति अपडेट करने में विफल।",
    uploadFailed: "समाधान के बाद का प्रमाण अपलोड करने में विफल।",
    viewOnTrack: "ट्रैक में खोलें",
  },
};

export default function AuthorityQueuePage() {
  const { lang, t } = useLanguage();
  const copy = COPY[lang] || COPY.en;

  const [complaints, setComplaints] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [wardFilter, setWardFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedId, setExpandedId] = useState("");
  const [uploadingId, setUploadingId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setError("");
    const unsubscribe = subscribeComplaints(
      (items) => {
        setComplaints(items);
        setLoading(false);
      },
      { status: statusFilter }
    );
    return () => unsubscribe();
  }, [statusFilter]);

  function getStatusText(status) {
    const key = STATUS_KEY_MAP[status];
    return key ? t(key) : STATUS_LABELS[status] || status;
  }

  function getPriorityText(priority) {
    const key = PRIORITY_KEY_MAP[priority];
    return key ? t(key) : PRIORITY_LABELS[priority] || priority;
  }

  async function handleStatusChange(id, newStatus) {
    setError("");
    try {
      await updateComplaintStatus(
        id,
        { status: newStatus },
        {
          status: newStatus,
          note: `${copy.statusUpdatedNote} ${getStatusText(newStatus)}`,
          at: new Date().toISOString(),
        }
      );
    } catch (err) {
      setError(err?.message || copy.updateFailed);
    }
  }

  async function handleAfterPhotoChange(id, e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingId(id);
    setError("");
    try {
      const afterPhotoUrl = await fileToCompressedDataUrl(file);
      await updateComplaintStatus(
        id,
        { afterPhotoUrl, status: "resolved" },
        {
          status: "resolved",
          note: copy.afterProofNote,
          at: new Date().toISOString(),
        }
      );
    } catch (err) {
      setError(err?.message || copy.uploadFailed);
    } finally {
      setUploadingId("");
      e.target.value = "";
    }
  }

  function clearFilters() {
    setStatusFilter("all");
    setWardFilter("all");
    setPriorityFilter("all");
    setSearchTerm("");
    setSortBy("newest");
  }

  const filteredComplaints = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = complaints.filter((item) => {
      const matchesWard = wardFilter === "all" || item.wardId === wardFilter;
      const matchesPriority = priorityFilter === "all" || item.priority === priorityFilter;
      const matchesSearch =
        !q ||
        (item.refNumber || "").toLowerCase().includes(q) ||
        (item.title || "").toLowerCase().includes(q) ||
        (item.locationLabel || "").toLowerCase().includes(q);
      return matchesWard && matchesPriority && matchesSearch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "priority") {
        return (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0);
      }
      const timeA = new Date(a.createdAt?.toDate ? a.createdAt.toDate() : a.createdAt || 0).getTime();
      const timeB = new Date(b.createdAt?.toDate ? b.createdAt.toDate() : b.createdAt || 0).getTime();
      return sortBy === "oldest" ? timeA - timeB : timeB - timeA;
    });
  }, [complaints, wardFilter, priorityFilter, searchTerm, sortBy]);

  function handleExportCsv() {
    const headers = ["RefNumber", "Title", "Status", "Priority", "Ward", "Department", "Location"];
    const rows = filteredComplaints.map((c) => [
      c.refNumber || "",
      `"${(c.title || "").replace(/"/g, '""')}"`,
      c.status || "",
      c.priority || "",
      c.wardId || "",
      c.assignedDept || "",
      `"${(c.locationLabel || "").replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `cityseva-queue-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const totalCount = filteredComplaints.length;
  const pendingCount = filteredComplaints.filter((c) => c.status === "pending").length;
  const inProgressCount = filteredComplaints.filter(
    (c) => c.status === "assigned" || c.status === "in_progress"
  ).length;
  const resolvedCount = filteredComplaints.filter((c) => c.status === "resolved").length;

  const kpis = [
    { label: copy.totalShown, value: totalCount, icon: "📋", bg: "#EAF2EC", fg: "#1B4D38" },
    { label: t("pending"), value: pendingCount, icon: "🕒", bg: "#FBEAE8", fg: "#9B2226" },
    { label: t("inProgress"), value: inProgressCount, icon: "↻", bg: "#FDF3DC", fg: "#9C6615" },
    { label: t("resolved"), value: resolvedCount, icon: "✓", bg: "#E6F4EC", fg: "#1B4332" },
  ];

  return (
    <AppShell title={copy.pageTitle}>
      <div style={{ maxWidth: 1180, margin: "0 auto", padding: "24px 28px 40px" }}>
        {/* Header Bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            flexWrap: "wrap",
            gap: 16,
            marginBottom: 20,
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
              {copy.queueTitle}
            </h1>
            <p style={{ margin: 0, fontSize: 14, color: "#5C6B63" }}>
              {copy.queueSubtitle}
            </p>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={handleExportCsv}
              style={{
                background: "#FFFFFF",
                color: "#1B4D38",
                border: "1px solid #D6CFC0",
                borderRadius: 10,
                padding: "9px 14px",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              ↓ {copy.exportCsv}
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <section
          style={{
            background: "#FFFFFF",
            borderRadius: 16,
            border: "1px solid #EAE5D9",
            boxShadow: "0 8px 24px rgba(22, 64, 48, 0.05)",
            padding: "18px 24px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 180px), 1fr))",
            gap: 16,
            marginBottom: 22,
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
                <div style={{ fontSize: 22, fontWeight: 700, color: "#14261E" }}>
                  {loading ? "..." : kpi.value}
                </div>
                <div style={{ fontSize: 13, color: "#5C6B63" }}>{kpi.label}</div>
              </div>
            </div>
          ))}
        </section>

        {/* Filter Toolbar */}
        <section
          style={{
            background: "#FFFFFF",
            border: "1px solid #EAE5D9",
            borderRadius: 14,
            padding: 14,
            display: "flex",
            gap: 10,
            flexWrap: "wrap",
            alignItems: "center",
            marginBottom: 20,
          }}
        >
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={copy.searchPlaceholder}
            style={{
              flex: "1 1 220px",
              padding: "9px 12px",
              borderRadius: 8,
              border: "1px solid #D6CFC0",
              fontSize: 13,
            }}
          />

          <select
            value={wardFilter}
            onChange={(e) => setWardFilter(e.target.value)}
            style={{
              padding: "9px 12px",
              borderRadius: 8,
              border: "1px solid #D6CFC0",
              background: "#FFFFFF",
              fontSize: 13,
            }}
          >
            <option value="all">{copy.allWards}</option>
            {WARDS.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: "9px 12px",
              borderRadius: 8,
              border: "1px solid #D6CFC0",
              background: "#FFFFFF",
              fontSize: 13,
            }}
          >
            <option value="all">{copy.allStatuses}</option>
            <option value="pending">{t("statusPending")}</option>
            <option value="assigned">{t("statusAssigned")}</option>
            <option value="in_progress">{t("statusInProgress")}</option>
            <option value="resolved">{t("statusResolved")}</option>
            <option value="reopened">{t("statusReopened")}</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            style={{
              padding: "9px 12px",
              borderRadius: 8,
              border: "1px solid #D6CFC0",
              background: "#FFFFFF",
              fontSize: 13,
            }}
          >
            <option value="all">{copy.allPriorities}</option>
            <option value="critical">{t("urgencyCritical")}</option>
            <option value="high">{t("urgencyHigh")}</option>
            <option value="medium">{t("urgencyMedium")}</option>
            <option value="low">{t("urgencyLow")}</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{
              padding: "9px 12px",
              borderRadius: 8,
              border: "1px solid #D6CFC0",
              background: "#FFFFFF",
              fontSize: 13,
            }}
          >
            <option value="newest">{copy.sortNewest}</option>
            <option value="oldest">{copy.sortOldest}</option>
            <option value="priority">{copy.sortPriority}</option>
          </select>

          <button
            type="button"
            onClick={clearFilters}
            style={{
              background: "none",
              border: "none",
              color: "#1B4D38",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              textDecoration: "underline",
              padding: "4px 6px",
            }}
          >
            {copy.clearFilters}
          </button>
        </section>

        {error && (
          <div
            style={{
              background: "#FBEAE8",
              color: "#9B2226",
              border: "1px solid #F2C9C5",
              borderRadius: 10,
              padding: "10px 14px",
              marginBottom: 18,
              fontSize: 13,
            }}
          >
            {error}
          </div>
        )}

        {/* Map */}
        <ComplaintsMap complaints={filteredComplaints} />

        {/* Queue List */}
        <section
          style={{
            background: "#FFFFFF",
            border: "1px solid #EAE5D9",
            borderRadius: 16,
            padding: 20,
          }}
        >
          {loading ? (
            <p style={{ margin: 0, color: "#5C6B63", fontSize: 14 }}>{copy.loadingQueue}</p>
          ) : filteredComplaints.length === 0 ? (
            <p style={{ margin: 0, color: "#5C6B63", fontSize: 14 }}>
              {copy.noMatchesPrefix}{" "}
              <Link to="/citizen" style={{ color: "#1B4D38", fontWeight: 600 }}>
                {copy.citizenPortal}
              </Link>
              .
            </p>
          ) : (
            <div style={{ display: "grid", gap: 14 }}>
              {filteredComplaints.map((item) => {
                const badge = STATUS_STYLES[item.status] || STATUS_STYLES.pending;
                const isExpanded = expandedId === item.id;
                const timeline = Array.isArray(item.timeline) ? item.timeline : [];

                return (
                  <article
                    key={item.id}
                    style={{
                      border: "1px solid #EAE5D9",
                      borderRadius: 14,
                      padding: 16,
                      background: "#FAF8F3",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        flexWrap: "wrap",
                        gap: 12,
                      }}
                    >
                      <div style={{ flex: "1 1 280px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                          <strong style={{ color: "#1B4D38", fontSize: 13 }}>
                            {item.refNumber}
                          </strong>
                          <span
                            style={{
                              background: badge.bg,
                              color: badge.fg,
                              border: `1px solid ${badge.border}`,
                              borderRadius: 999,
                              padding: "2px 10px",
                              fontSize: 11,
                              fontWeight: 700,
                            }}
                          >
                            {getStatusText(item.status)}
                          </span>
                          <span style={{ fontSize: 12, color: "#6B7A72" }}>
                            • {getPriorityText(item.priority)}
                          </span>
                        </div>

                        <h2 style={{ margin: "6px 0 4px", fontSize: 17, color: "#14261E" }}>
                          {item.title}
                        </h2>

                        <div style={{ fontSize: 12, color: "#5C6B63" }}>
                          {item.locationLabel || copy.noLandmark} • {item.wardId} •{" "}
                          {copy.department}: <strong>{item.assignedDept || copy.unassigned}</strong>
                          {item.afterPhotoUrl ? ` • ✓ ${copy.afterProofAttached}` : ""}
                        </div>
                      </div>

                      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          onClick={() => setExpandedId(isExpanded ? "" : item.id)}
                          style={{
                            padding: "7px 12px",
                            borderRadius: 8,
                            border: "1px solid #D6CFC0",
                            background: "#FFFFFF",
                            color: "#14261E",
                            fontSize: 12,
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          {isExpanded ? copy.hideDetails : copy.details}
                        </button>

                        <label
                          style={{
                            fontSize: 12,
                            padding: "7px 12px",
                            borderRadius: 8,
                            border: "1px solid #1B4D38",
                            background: "#FFFFFF",
                            cursor: uploadingId === item.id ? "wait" : "pointer",
                            color: "#1B4D38",
                            fontWeight: 600,
                          }}
                        >
                          {uploadingId === item.id ? copy.uploading : copy.afterProofBtn}
                          <input
                            type="file"
                            accept="image/*"
                            disabled={uploadingId === item.id}
                            onChange={(e) => handleAfterPhotoChange(item.id, e)}
                            style={{ display: "none" }}
                          />
                        </label>

                        <select
                          value={item.status}
                          onChange={(e) => handleStatusChange(item.id, e.target.value)}
                          style={{
                            padding: "7px 10px",
                            borderRadius: 8,
                            border: "1px solid #D6CFC0",
                            background: "#FFFFFF",
                            fontSize: 12,
                            fontWeight: 600,
                          }}
                        >
                          {Object.keys(STATUS_LABELS).map((key) => (
                            <option key={key} value={key}>
                              {getStatusText(key)}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {isExpanded && (
                      <div
                        style={{
                          marginTop: 14,
                          paddingTop: 14,
                          borderTop: "1px solid #E5DEC9",
                          display: "grid",
                          gap: 12,
                        }}
                      >
                        <div>
                          <div style={{ fontSize: 12, fontWeight: 700, color: "#14261E", marginBottom: 4 }}>
                            {copy.description}
                          </div>
                          <p style={{ margin: 0, fontSize: 13, color: "#43534B", lineHeight: 1.55 }}>
                            {item.description || copy.noDescription}
                          </p>
                        </div>

                        {(item.photoUrl || item.afterPhotoUrl) && (
                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))",
                              gap: 12,
                            }}
                          >
                            {item.photoUrl && (
                              <div>
                                <div style={{ fontSize: 12, fontWeight: 600, color: "#5C6B63", marginBottom: 4 }}>
                                  {copy.beforeProof}
                                </div>
                                <img
                                  src={item.photoUrl}
                                  alt={copy.beforeProof}
                                  style={{ width: "100%", maxHeight: 180, objectFit: "cover", borderRadius: 10 }}
                                />
                              </div>
                            )}
                            {item.afterPhotoUrl && (
                              <div>
                                <div style={{ fontSize: 12, fontWeight: 600, color: "#1B4332", marginBottom: 4 }}>
                                  {copy.afterProof}
                                </div>
                                <img
                                  src={item.afterPhotoUrl}
                                  alt={copy.afterProof}
                                  style={{ width: "100%", maxHeight: 180, objectFit: "cover", borderRadius: 10 }}
                                />
                              </div>
                            )}
                          </div>
                        )}

                        {timeline.length > 0 && (
                          <div>
                            <div style={{ fontSize: 12, fontWeight: 700, color: "#14261E", marginBottom: 6 }}>
                              {copy.auditTimeline}
                            </div>
                            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: "#43534B", display: "grid", gap: 4 }}>
                              {timeline.map((entry, idx) => (
                                <li key={idx}>
                                  <strong>{getStatusText(entry.status)}</strong>
                                  {entry.note ? ` — ${entry.note}` : ""}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div>
                          <Link
                            to={`/track?ref=${encodeURIComponent(item.refNumber || "")}`}
                            style={{ fontSize: 12, fontWeight: 600, color: "#1B4D38" }}
                          >
                            {copy.viewOnTrack} →
                          </Link>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}