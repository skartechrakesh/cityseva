import { NavLink, Link } from "react-router-dom";

const NAV_ITEMS = [
  { to: "/", label: "Home", icon: "⌂" },
  { to: "/citizen", label: "Report", icon: "⊕" },
  { to: "/map", label: "Map", icon: "🗺" },
  { to: "/track", label: "My Issues", icon: "☰" },
  { to: "/privacy", label: "Privacy", icon: "🛡" },
];

export default function AppShell({ title = "Home", children }) {
  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--color-cream)" }}>
      {/* Forest Green Sidebar */}
      <aside
        style={{
          width: 228,
          background: "#164030",
          color: "#F8F6F0",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "20px 14px",
          flexShrink: 0,
        }}
      >
        <div>
          <Link
            to="/"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              color: "#FFFFFF",
              textDecoration: "none",
              fontWeight: 700,
              fontSize: 21,
              padding: "0 8px 26px",
            }}
          >
            <span
              style={{
                width: 28,
                height: 28,
                borderRadius: "50%",
                background: "#F5F1E6",
                color: "#164030",
                display: "grid",
                placeItems: "center",
                fontSize: 15,
              }}
            >
              🏛
            </span>
            <span>CitySeva</span>
          </Link>

          <nav style={{ display: "grid", gap: 6 }}>
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                style={({ isActive }) => ({
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "11px 14px",
                  borderRadius: 10,
                  textDecoration: "none",
                  fontSize: 14,
                  fontWeight: isActive ? 700 : 500,
                  background: isActive ? "#F5EDD6" : "transparent",
                  color: isActive ? "#164030" : "#E6EFEA",
                  transition: "background 0.15s ease",
                })}
              >
                <span style={{ fontSize: 16, width: 20, textAlign: "center" }}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <button
          type="button"
          onClick={() => alert("Ask CitySeva assistant coming soon!")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            background: "transparent",
            border: "none",
            color: "#DCE7E0",
            fontSize: 14,
            fontWeight: 500,
            padding: "10px 12px",
            cursor: "pointer",
            textAlign: "left",
          }}
        >
          <span>💬</span>
          <span>Ask CitySeva</span>
        </button>
      </aside>

      {/* Main Content Area */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        {/* Top Header */}
        <header
          style={{
            height: 64,
            background: "#FFFFFF",
            borderBottom: "1px solid #EAE5D9",
            padding: "0 28px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ fontSize: 15, fontWeight: 700, color: "#1A2E25" }}>
            {title}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span style={{ fontSize: 13, color: "#3A4A42", cursor: "pointer" }}>
              🌐 English ▾
            </span>
            <Link
              to="/authority/login"
              style={{
                background: "#1B4D38",
                color: "#FFFFFF",
                textDecoration: "none",
                padding: "8px 16px",
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              →] Staff sign in
            </Link>
          </div>
        </header>

        <main style={{ flex: 1 }}>{children}</main>
      </div>
    </div>
  );
}