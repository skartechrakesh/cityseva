import { useEffect, useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../../services/firebase";
import { LANGUAGES, useLanguage } from "../../context/LanguageContext";
import StaffLoginModal from "../ui/StaffLoginModal";

const SHELL_COPY = {
  en: {
    dashboard: "Dashboard",
    queue: "Queue",
    profile: "Profile",
    signOut: "Sign Out",
  },
  te: {
    dashboard: "డ్యాష్‌బోర్డ్",
    queue: "క్యూ",
    profile: "ప్రొఫైల్",
    signOut: "సైన్ అవుట్",
  },
  hi: {
    dashboard: "डैशबोर्ड",
    queue: "कतार",
    profile: "प्रोफ़ाइल",
    signOut: "साइन आउट",
  },
};

export default function AppShell({ title = "Home", children }) {
  const navigate = useNavigate();
  const { lang, setLang, t } = useLanguage();
  const copy = SHELL_COPY[lang] || SHELL_COPY.en;

  const [showStaffModal, setShowStaffModal] = useState(false);
  const [staffUser, setStaffUser] = useState(() => auth.currentUser);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setStaffUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const citizenNavItems = [
    { to: "/", label: t("home"), icon: "⌂", end: true },
    { to: "/citizen", label: t("report"), icon: "⊕", end: false },
    { to: "/map", label: t("map"), icon: "🗺", end: false },
    { to: "/track", label: t("myIssues"), icon: "☰", end: false },
    { to: "/privacy", label: t("privacy"), icon: "🛡", end: false },
  ];

  const staffNavItems = [
    { to: "/authority", label: copy.dashboard, icon: "📊", end: true },
    { to: "/authority/queue", label: copy.queue, icon: "🗂", end: true },
    { to: "/authority/profile", label: copy.profile, icon: "👤", end: true },
  ];

  const navItems = staffUser ? staffNavItems : citizenNavItems;

  async function handleSignOut() {
    navigate("/", { replace: true });
    await signOut(auth);
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--color-cream)" }}>
      {/* Forest Green Sticky Sidebar */}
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
          position: "sticky",
          top: 0,
          height: "100vh",
          boxSizing: "border-box",
        }}
      >
        <div>
          <Link
            to={staffUser ? "/authority" : "/"}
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
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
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
          <span>{t("askCitySeva")}</span>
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
            <select
              aria-label="Language"
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              style={{
                padding: "6px 10px",
                borderRadius: 8,
                border: "1px solid #D6CFC0",
                background: "#FFFFFF",
                color: "#1A2E25",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  🌐 {l.label}
                </option>
              ))}
            </select>

            {staffUser ? (
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Link
                  to="/authority/profile"
                  title={staffUser.email || copy.profile}
                  style={{
                    background: "#EAF2EC",
                    color: "#1B4D38",
                    textDecoration: "none",
                    padding: "7px 12px",
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 700,
                    maxWidth: 180,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {staffUser.email || copy.profile}
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  style={{
                    background: "#1B4D38",
                    color: "#FFFFFF",
                    border: "none",
                    padding: "8px 14px",
                    borderRadius: 8,
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {copy.signOut}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowStaffModal(true)}
                style={{
                  background: "#1B4D38",
                  color: "#FFFFFF",
                  border: "none",
                  padding: "8px 16px",
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                →] {t("staffSignIn")}
              </button>
            )}
          </div>
        </header>

        <main style={{ flex: 1 }}>{children}</main>

        {/* Full-Width Edge-to-Edge Footer */}
        <footer
          style={{
            background: "#122B21",
            color: "#E6EFEA",
            padding: "16px 28px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            fontSize: 13,
            borderTop: "1px solid #1E3F31",
          }}
        >
          <strong style={{ color: "#FFFFFF", fontSize: 16 }}>CitySeva</strong>
          <span style={{ color: "#DCE7E0" }}>{t("tagline")}</span>
          <span style={{ color: "#B7CFC3", fontSize: 12 }}>{t("noAccount")}</span>
        </footer>
      </div>

      <StaffLoginModal
        isOpen={showStaffModal}
        onClose={() => setShowStaffModal(false)}
      />
    </div>
  );
}