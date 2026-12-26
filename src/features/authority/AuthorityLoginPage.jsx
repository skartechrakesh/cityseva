import Recovery from "../../components/ui/Recovery";
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../services/firebase";

export default function AuthorityLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      navigate("/authority");
    } catch (err) {
      setError("Invalid email or password. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="officer" style={{ minHeight: "100vh", background: "var(--color-cream)" }}>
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
          <span style={{ color: "var(--color-gold-light)" }}>• Officer Login</span>
        </Link>
        <nav style={{ display: "flex", gap: 16 }}>
          <Link to="/citizen" style={{ color: "var(--color-paper)" }}>
            Citizen
          </Link>
          <Link to="/track" style={{ color: "var(--color-paper)" }}>
            Track
          </Link>
        </nav>
      </header>

      <main style={{ maxWidth: 440, margin: "60px auto", padding: "0 20px" }}>
        <div className="cs-card" style={{ padding: 28 }}>
          <h1 style={{ marginTop: 0, color: "var(--color-forest)" }}>
            Authority Sign In
          </h1>
          <p style={{ color: "var(--color-muted)", marginTop: -8 }}>
            Log in with your municipal officer credentials to manage the queue.
          </p>

          {error && (
            <div
              className="cs-badge-urgent"
              style={{ borderRadius: 6, padding: 10, marginBottom: 16 }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: "grid", gap: 14 }}>
            <label>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>Email</div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="officer@cityseva.gov"
                style={{
                  width: "100%",
                  padding: 10,
                  borderRadius: 6,
                  border: "1px solid var(--color-border)",
                }}
              />
            </label>

            <label>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>Password</div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{
                  width: "100%",
                  padding: 10,
                  borderRadius: 6,
                  border: "1px solid var(--color-border)",
                }}
              />
            </label>

            <button type="submit" disabled={loading} className="cs-btn-primary">
              {loading ? "Signing in..." : "Sign In"}
            </button>
          <Recovery email={email}/>
        </form>
        </div>
      </main>
    </div>
  );
}