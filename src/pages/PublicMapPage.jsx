import { useEffect, useState } from "react";
import AppShell from "../components/AppShell";
import ComplaintsMap from "../components/ComplaintsMap";
import { subscribeComplaints } from "../services/complaints";

export default function PublicMapPage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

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

  return (
    <AppShell title="Issue Map">
      <div style={{ maxWidth: 1120, margin: "0 auto", padding: "24px 28px 48px" }}>
        <h1
          style={{
            margin: "0 0 6px",
            color: "#14261E",
            fontFamily: "Georgia, 'Times New Roman', serif",
          }}
        >
          Public Issue Map
        </h1>
        <p style={{ margin: "0 0 20px", color: "#5C6B63", fontSize: 14 }}>
          Live view of all pinned civic complaints across wards.
        </p>

        {loading ? (
          <div className="cs-card" style={{ padding: 20, color: "var(--color-muted)" }}>
            Loading live map pins...
          </div>
        ) : (
          <ComplaintsMap complaints={complaints} />
        )}
      </div>
    </AppShell>
  );
}