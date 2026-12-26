import Outbox from "../../components/ui/Outbox";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import { useLanguage } from "../../context/LanguageContext";
import { subscribeComplaints } from "../../services/complaints";
import { STATUS_LABELS } from "../../constants/statuses";

const STORAGE_KEY = "cityseva_tracked_refs_v1";

const STATUS_KEY_MAP = {
  pending: "statusPending",
  assigned: "statusAssigned",
  in_progress: "statusInProgress",
  resolved: "statusResolved",
  reopened: "statusReopened",
};

function loadSavedRefs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveRef(refNumber) {
  const clean = refNumber.trim().toUpperCase();
  if (!clean) return [];
  const next = [clean, ...loadSavedRefs().filter((r) => r !== clean)].slice(0, 12);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("tracking"));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export default function TrackComplaintPage() {
  const location = useLocation();
  const { t } = useLanguage();
  const initialRef = (new URLSearchParams(location.search).get("ref") || "").trim();

  const [queryRef, setQueryRef] = useState(initialRef);
  const [savedRefs, setSavedRefs] = useState(() => loadSavedRefs());
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    const update=()=>setSavedRefs(loadSavedRefs());
    window.addEventListener("tracking",update);
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("tracking",update);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  useEffect(() => {
    if (initialRef) {
      setQueryRef(initialRef);
      setSavedRefs(saveRef(initialRef));
    }
  }, [initialRef]);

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
  }, [retryTick]);

  function handleLookup(e) {
    e.preventDefault();
    const clean = queryRef.trim().toUpperCase();
    if (!clean) return;
    setQueryRef(clean);
    setSavedRefs(saveRef(clean));
  }

  function getLocalizedStatus(status) {
    const key = STATUS_KEY_MAP[status];
    return key ? t(key) : STATUS_LABELS[status] || status;
  }

  const normalizedQuery = queryRef.trim().toUpperCase();
  const matchedComplaint = normalizedQuery
    ? complaints.find((c) => (c.refNumber || "").toUpperCase() === normalizedQuery)
    : null;

  const myComplaints = complaints.filter((c) =>
    savedRefs.includes((c.refNumber || "").toUpperCase())
  );

  const visibleList = matchedComplaint
    ? [matchedComplaint, ...myComplaints.filter((c) => c.id !== matchedComplaint.id)]
    : myComplaints;

  return (
    <AppShell title={t("myIssues")}>
      {!isOnline && (
        <div
          style={{
            background: "#E7EFEA",
            color: "#1B4332",
            padding: "10px 24px",
            textAlign: "center",
            fontSize: 13,
            borderBottom: "1px solid #D3E0D8",
          }}
        >
          {t("offlineBanner")}{" "}
          <button
            type="button"
            onClick={() => setRetryTick((tick) => tick + 1)}
            style={{
              background: "none",
              border: "none",
              padding: 0,
              color: "#14261E",
              fontWeight: 700,
              textDecoration: "underline",
              cursor: "pointer",
            }}
          >
            {t("retry")}
          </button>
        </div>
      )}

      <div style={{ maxWidth: 980, margin: "0 auto", padding: "22px 28px 36px" }}>
        <p style={{ margin: "0 0 18px", fontSize: 13, color: "#5C6B63" }}>
          {t("trackPageNote")}
        </p>

        <Outbox/>
        <form
          onSubmit={handleLookup}
          style={{
            background: "#FFFFFF",
            border: "1px solid #EAE5D9",
            borderRadius: 14,
            padding: 18,
            display: "flex",
            gap: 10,
            flexWrap: "wrap",
            marginBottom: 24,
          }}
        >
          <input
            value={queryRef}
            onChange={(e) => setQueryRef(e.target.value)}
            placeholder={t("trackPlaceholder")}
            style={{
              flex: "1 1 240px",
              padding: "10px 14px",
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
              padding: "10px 20px",
              fontWeight: 600,
              fontSize: 14,
              cursor: "pointer",
            }}
          >
            {t("trackReferenceBtn")}
          </button>
        </form>

        {/* Heading */}
        <h1
          style={{
            margin: "0 0 16px",
            fontSize: 20,
            color: "#14261E",
            fontWeight: 700,
          }}
        >
          {t("myComplaints")} ({loading ? "..." : visibleList.length})
        </h1>

        {normalizedQuery && !loading && !matchedComplaint && (
          <div
            style={{
              background: "#FFFFFF",
              border: "1px solid #EAE5D9",
              borderRadius: 12,
              padding: 16,
              marginBottom: 16,
              fontSize: 14,
              color: "#5C6B63",
            }}
          >
            No complaint found matching <strong>{normalizedQuery}</strong>.
          </div>
        )}

        {loading ? (
          <div style={{ color: "#5C6B63", fontSize: 14 }}>{t("loadingComplaints")}</div>
        ) : visibleList.length === 0 ? (
          <div
            style={{
              background: "#FFFFFF",
              border: "1px solid #EAE5D9",
              borderRadius: 14,
              padding: 24,
              color: "#5C6B63",
              fontSize: 14,
            }}
          >
            {t("noSavedComplaints")}
          </div>
        ) : (
          <div style={{ display: "grid", gap: 16 }}>
            {visibleList.map((item) => {
              const timeline = Array.isArray(item.timeline) ? item.timeline : [];
              return (
                <article
                  key={item.id}
                  style={{
                    background: "#FFFFFF",
                    border: "1px solid #EAE5D9",
                    borderRadius: 16,
                    padding: 22,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 12,
                      flexWrap: "wrap",
                    }}
                  >
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#1B4D38" }}>
                      {item.refNumber} • {getLocalizedStatus(item.status)}
                    </div>
                    <div style={{ fontSize: 12, color: "#6B7A72" }}>
                      {item.wardId} {item.assignedDept ? `• ${item.assignedDept}` : ""}
                    </div>
                  </div>

                  <h2 style={{ margin: "6px 0 8px", fontSize: 19, color: "#14261E" }}>
                    {item.title}
                  </h2>

                  {item.description && (
                    <p style={{ margin: "0 0 12px", color: "#43534B", fontSize: 14, lineHeight: 1.55 }}>
                      {item.description}
                    </p>
                  )}

                  {(item.photoUrl || item.afterPhotoUrl) && (
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
                        gap: 12,
                        marginTop: 12,
                      }}
                    >
                      {item.photoUrl && (
                        <div>
                          <div style={{ fontSize: 12, fontWeight: 600, color: "#5C6B63", marginBottom: 4 }}>
                            {t("beforeProof")}
                          </div>
                          <img
                            src={item.photoUrl}
                            alt={t("beforeProof")}
                            style={{ width: "100%", maxHeight: 200, objectFit: "cover", borderRadius: 10 }}
                          />
                        </div>
                      )}
                      {item.afterPhotoUrl && (
                        <div>
                          <div style={{ fontSize: 12, fontWeight: 600, color: "#1B4332", marginBottom: 4 }}>
                            {t("afterProof")}
                          </div>
                          <img
                            src={item.afterPhotoUrl}
                            alt={t("afterProof")}
                            style={{ width: "100%", maxHeight: 200, objectFit: "cover", borderRadius: 10 }}
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {timeline.length > 0 && (
                    <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid #EFECE4" }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: "#14261E", marginBottom: 8 }}>
                        {t("auditTimeline")}
                      </div>
                      <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: "#43534B", display: "grid", gap: 4 }}>
                        {timeline.map((entry, idx) => (
                          <li key={idx}>
                            <strong>{getLocalizedStatus(entry.status)}</strong>
                            {entry.note ? ` — ${entry.note}` : ""}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}