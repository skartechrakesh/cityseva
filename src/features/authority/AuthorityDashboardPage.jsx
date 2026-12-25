import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  subscribeComplaints,
  updateComplaintStatus,
} from "../../services/complaints";
import { fileToCompressedDataUrl } from "../../services/media";
import { STATUS_LABELS } from "../../constants/statuses";
import { PRIORITY_LABELS } from "../../constants/priorities";
import { WARDS } from "../../constants/wards";
import { signOut } from "firebase/auth";
import { auth } from "../../services/firebase";
import ComplaintsMap from "../../components/ComplaintsMap";

export default function AuthorityDashboardPage() {
  const [complaints, setComplaints] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [wardFilter, setWardFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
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

  async function handleStatusChange(id, newStatus) {
    try {
      await updateComplaintStatus(
        id,
        { status: newStatus },
        {
          status: newStatus,
          note: `Status updated to ${STATUS_LABELS[newStatus] || newStatus}`,
          at: new Date().toISOString(),
        }
      );
    } catch (err) {
      setError(err?.message || "Failed to update status.");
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
          note: "After-resolution proof uploaded and marked resolved",
          at: new Date().toISOString(),
        }
      );
    } catch (err) {
      setError(err?.message || "Failed to upload after-resolution photo.");
    } finally {
      setUploadingId("");
      e.target.value = "";
    }
  }

  const filteredComplaints = complaints.filter((item) => {
    const matchesWard = wardFilter === "all" || item.wardId === wardFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (item.refNumber || "").toLowerCase().includes(q) ||
      (item.title || "").toLowerCase().includes(q) ||
      (item.locationLabel || "").toLowerCase().includes(q);
    return matchesWard && matchesSearch;
  });

  const totalCount = filteredComplaints.length;
  const pendingCount = filteredComplaints.filter((c) => c.status === "pending").length;
  const inProgressCount = filteredComplaints.filter(
    (c) => c.status === "assigned" || c.status === "in_progress"
  ).length;
  const resolvedCount = filteredComplaints.filter((c) => c.status === "resolved").length;

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-cream)" }}>
      <header
        style={{
          background: "var(--color-forest)",
          color: "var(--color-paper)",
          padding: "16px 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Link
          to="/"
          style={{
            color: "var(--color-paper)",
            fontWeight: 700,
            fontSize: 20,
            textDecoration: "none",
          }}
        >
          CitySeva{" "}
          <span style={{ color: "var(--color-gold-light)" }}>• Authority</span>
        </Link>
        <nav style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <Link to="/citizen" style={{ color: "var(--color-paper)" }}>
            Citizen
          </Link>
          <Link to="/track" style={{ color: "var(--color-paper)" }}>
            Track
          </Link>
          <button
            type="button"
            onClick={() => signOut(auth)}
            style={{
              background: "transparent",
              border: "1px solid var(--color-gold-light)",
              color: "var(--color-gold-light)",
              borderRadius: 6,
              padding: "4px 10px",
              cursor: "pointer",
              fontSize: 13,
            }}
          >
            Sign Out
          </button>
        </nav>
      </header>

      <main style={{ maxWidth: 1080, margin: "32px auto", padding: "0 20px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 20,
          }}
        >
          <h1 style={{ margin: 0, color: "var(--color-forest)" }}>
            Authority Queue (Live)
          </h1>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search CS-XXXX or title..."
              style={{
                padding: "8px 12px",
                borderRadius: 6,
                border: "1px solid var(--color-border)",
                background: "var(--color-paper)",
                minWidth: 200,
              }}
            />

            <select
              value={wardFilter}
              onChange={(e) => setWardFilter(e.target.value)}
              style={{
                padding: "8px 12px",
                borderRadius: 6,
                border: "1px solid var(--color-border)",
                background: "var(--color-paper)",
              }}
            >
              <option value="all">All Wards</option>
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
                padding: "8px 12px",
                borderRadius: 6,
                border: "1px solid var(--color-border)",
                background: "var(--color-paper)",
              }}
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="assigned">Assigned</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="reopened">Reopened</option>
            </select>
          </div>
        </div>

        {/* KPI Summary Row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 14,
            marginBottom: 24,
          }}
        >
          <div className="cs-card" style={{ padding: 16 }}>
            <div style={{ color: "var(--color-muted)", fontSize: 13 }}>Total Shown</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: "var(--color-forest)" }}>
              {totalCount}
            </div>
          </div>
          <div className="cs-card" style={{ padding: 16 }}>
            <div style={{ color: "var(--color-muted)", fontSize: 13 }}>Pending</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: "var(--color-blood-red)" }}>
              {pendingCount}
            </div>
          </div>
          <div className="cs-card" style={{ padding: 16 }}>
            <div style={{ color: "var(--color-muted)", fontSize: 13 }}>In Progress</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: "var(--color-gold)" }}>
              {inProgressCount}
            </div>
          </div>
          <div className="cs-card" style={{ padding: 16 }}>
            <div style={{ color: "var(--color-muted)", fontSize: 13 }}>Resolved</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: "var(--color-forest-soft)" }}>
              {resolvedCount}
            </div>
          </div>
        </div>

        {error && (
          <div
            className="cs-badge-urgent"
            style={{ borderRadius: 6, padding: 10, marginBottom: 16 }}
          >
            {error}
          </div>
        )}

        <ComplaintsMap complaints={filteredComplaints} />

        <div className="cs-card" style={{ padding: 20 }}>
          {loading ? (
            <p style={{ color: "var(--color-muted)" }}>Loading live complaints...</p>
          ) : filteredComplaints.length === 0 ? (
            <p style={{ color: "var(--color-muted)" }}>
              No complaints match your filters. Try clearing the search or submitting one from the{" "}
              <Link to="/citizen" style={{ color: "var(--color-forest)" }}>
                Citizen Portal
              </Link>
              .
            </p>
          ) : (
            <div style={{ display: "grid", gap: 12 }}>
              {filteredComplaints.map((item) => (
                <div
                  key={item.id}
                  style={{
                    border: "1px solid var(--color-border)",
                    borderRadius: 8,
                    padding: 14,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 12,
                    background: "var(--color-paper)",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, color: "var(--color-forest)" }}>
                      {item.refNumber} — {item.title}
                    </div>
                    <div style={{ fontSize: 13, color: "var(--color-muted)", marginTop: 4 }}>
                      {item.locationLabel || "No landmark"} • {item.wardId} •{" "}
                      {item.assignedDept || "Unassigned"} • Urgency:{" "}
                      <strong>{PRIORITY_LABELS[item.priority] || item.priority}</strong>
                      {item.afterPhotoUrl ? " • After proof attached" : ""}
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    <label
                      style={{
                        fontSize: 12,
                        padding: "6px 10px",
                        borderRadius: 6,
                        border: "1px solid var(--color-border)",
                        background: "var(--color-cream)",
                        cursor: uploadingId === item.id ? "wait" : "pointer",
                        color: "var(--color-forest)",
                        fontWeight: 600,
                      }}
                    >
                      {uploadingId === item.id ? "Uploading..." : "After Proof"}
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
                        padding: "6px 10px",
                        borderRadius: 6,
                        border: "1px solid var(--color-border)",
                      }}
                    >
                      {Object.entries(STATUS_LABELS).map(([key, label]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}