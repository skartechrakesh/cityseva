import { Link } from "react-router-dom";

export default function App() {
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
        <div style={{ fontWeight: 700, fontSize: 20 }}>
          CitySeva <span style={{ color: "var(--color-gold-light)" }}>• Demo</span>
        </div>
        <nav style={{ display: "flex", gap: 16 }}>
          <Link to="/track" style={{ color: "var(--color-paper)" }}>Track</Link>
          <Link to="/citizen" style={{ color: "var(--color-paper)" }}>Citizen</Link>
          <Link to="/authority" style={{ color: "var(--color-gold-light)" }}>Authority Login</Link>
        </nav>
      </header>

      <main style={{ maxWidth: 960, margin: "40px auto", padding: "0 24px" }}>
        <section className="cs-card" style={{ padding: 32 }}>
          <span className="cs-badge-urgent">Demo Data • Hackathon Build</span>
          <h1 style={{ color: "var(--color-forest)", marginBottom: 8 }}>
            Report, Track, and Resolve Civic Issues
          </h1>
          <p style={{ color: "var(--color-muted)", marginTop: 0 }}>
            Report → Review → Assign → Resolve → Verify with before/after proof.
          </p>
          <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
            <Link to="/citizen" className="cs-btn-primary" style={{ textDecoration: "none" }}>
              Report an Issue
            </Link>
            <Link to="/authority" className="cs-btn-gold" style={{ textDecoration: "none" }}>
              Authority Queue
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}