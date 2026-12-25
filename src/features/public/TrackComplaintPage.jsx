import { useState } from "react";
import { Link } from "react-router-dom";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../../services/firebase";
import { STATUS_LABELS } from "../../constants/statuses";
import { PRIORITY_LABELS } from "../../constants/priorities";

export default function TrackComplaintPage() {
  const [refInput, setRefInput] = useState("");
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  async function handleSearch(e) {
    e.preventDefault();
    const cleaned = refInput.trim().toUpperCase().replace(/^#/, "");
    if (!cleaned) return;

    setLoading(true);
    setError("");
    setTicket(null);
    setSearched(true);

    try {
      const q = query(
        collection(db, "complaints"),
        where("refNumber", "==", cleaned)
      );
      const snap = await getDocs(q);
      if (snap.empty) {
        setError(`No complaint found with Reference ID "${cleaned}".`);
      } else {
        setTicket({ id: snap.docs[0].id, ...snap.docs[0].data() });
      }
    } catch (err) {
      setError(err?.message || "Failed to look up complaint.");
    } finally {
      setLoading(false);
    }
  }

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
          <span style={{ color: "var(--color-gold-light)" }}>• Track</span>
        </Link>
        <nav style={{ display: "flex", gap: 16 }}>
          <Link to="/citizen" style={{ color: "var(--color-paper)" }}>
            Citizen
          </Link>
          <Link to="/authority" style={{ color: "var(--color-gold-light)" }}>
            Authority
          </Link>
        </nav>
      </header>

      <main style={{ maxWidth: 680, margin: "32px auto", padding: "0 20px" }}>
        <div className="cs-card" style={{ padding: 28 }}>
          <h1 style={{ marginTop: 0, color: "var(--color-forest)" }}>
            Track Your Complaint
          </h1>
          <p style={{ color: "var(--color-muted)", marginTop: -8 }}>
            Enter your reference ID (for example, <strong>CS-1234</strong>) to
            check live status and activity history.
          </p>

          <form
            onSubmit={handleSearch}
            style={{ display: "flex", gap: 10, marginTop: 16 }}
          >
            <input
              required
              value={refInput}
              onChange={(e) => setRefInput(e.target.value)}
              placeholder="e.g., CS-4821"
              style={{
                flex: 1,
                padding: 10,
                borderRadius: 6,
                border: "1px solid var(--color-border)",
              }}
            />
            <button type="submit" disabled={loading} className="cs-btn-primary">
              {loading ? "Searching..." : "Track"}
            </button>
          </form>

          {searched && error && (
            <div
              className="cs-badge-urgent"
              style={{ borderRadius: 6, padding: 10, marginTop: 16 }}
            >
              {error}
            </div>
          )}

          {ticket && (
            <div
              style={{
                marginTop: 20,
                padding: 18,
                border: "1px solid var(--color-border)",
                borderRadius: 8,
                background: "var(--color-paper)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 8,
                }}
              >
                <h2 style={{ margin: 0, color: "var(--color-forest)" }}>
                  {ticket.refNumber}
                </h2>
                <span
                  style={{
                    background: "var(--color-cream)",
                    color: "var(--color-forest)",
                    border: "1px solid var(--color-gold)",
                    borderRadius: 999,
                    padding: "4px 12px",
                    fontSize: 13,
                    fontWeight: 700,
                  }}
                >
                  {STATUS_LABELS[ticket.status] || ticket.status}
                </span>
              </div>

              <h3 style={{ marginBottom: 6 }}>{ticket.title}</h3>
              <p style={{ color: "var(--color-muted)", marginTop: 0 }}>
                {ticket.description}
              </p>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 8,
                  fontSize: 14,
                  marginTop: 12,
                  color: "var(--color-text)",
                }}
              >
                <div>
                  <strong>Department:</strong>{" "}
                  {ticket.assignedDept || "Unassigned"}
                </div>
                <div>
                  <strong>Ward:</strong> {ticket.wardId}
                </div>
                <div>
                  <strong>Urgency:</strong>{" "}
                  {PRIORITY_LABELS[ticket.priority] || ticket.priority}
                </div>
                <div>
                  <strong>Landmark:</strong> {ticket.locationLabel || "N/A"}
                </div>
              </div>

              {/* Before & After Proof Photos */}
              {(ticket.photoUrl || ticket.afterPhotoUrl) && (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                    gap: 12,
                    marginTop: 16,
                  }}
                >
                  {ticket.photoUrl && (
                    <div>
                      <div
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: "var(--color-muted)",
                          marginBottom: 4,
                        }}
                      >
                        Before Proof
                      </div>
                      <img
                        src={ticket.photoUrl}
                        alt="Before resolution"
                        style={{
                          width: "100%",
                          height: 180,
                          objectFit: "cover",
                          borderRadius: 8,
                          border: "1px solid var(--color-border)",
                        }}
                      />
                    </div>
                  )}
                  {ticket.afterPhotoUrl && (
                    <div>
                      <div
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: "var(--color-forest)",
                          marginBottom: 4,
                        }}
                      >
                        After Proof
                      </div>
                      <img
                        src={ticket.afterPhotoUrl}
                        alt="After resolution"
                        style={{
                          width: "100%",
                          height: 180,
                          objectFit: "cover",
                          borderRadius: 8,
                          border: "1px solid var(--color-border)",
                        }}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Status Timeline / Audit Trail */}
              {Array.isArray(ticket.timeline) && ticket.timeline.length > 0 && (
                <div
                  style={{
                    marginTop: 22,
                    paddingTop: 16,
                    borderTop: "1px solid var(--color-border)",
                  }}
                >
                  <h4
                    style={{
                      margin: "0 0 12px 0",
                      color: "var(--color-forest)",
                      fontSize: 15,
                    }}
                  >
                    Activity Timeline
                  </h4>
                  <div
                    style={{
                      display: "grid",
                      gap: 12,
                      borderLeft: "2px solid var(--color-gold)",
                      paddingLeft: 16,
                      marginLeft: 6,
                    }}
                  >
                    {ticket.timeline.map((entry, idx) => (
                      <div key={idx} style={{ position: "relative" }}>
                        <span
                          style={{
                            position: "absolute",
                            left: -23,
                            top: 4,
                            width: 10,
                            height: 10,
                            borderRadius: "50%",
                            background:
                              idx === ticket.timeline.length - 1
                                ? "var(--color-forest)"
                                : "var(--color-gold)",
                            border: "2px solid var(--color-paper)",
                          }}
                        />
                        <div style={{ fontWeight: 700, fontSize: 14 }}>
                          {STATUS_LABELS[entry.status] || entry.status}
                        </div>
                        <div
                          style={{
                            color: "var(--color-muted)",
                            fontSize: 13,
                          }}
                        >
                          {entry.note}
                        </div>
                        {entry.at && (
                          <div
                            style={{
                              color: "var(--color-muted)",
                              fontSize: 12,
                              marginTop: 2,
                            }}
                          >
                            {new Date(entry.at).toLocaleString()}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}