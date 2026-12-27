import Preferences from "./Preferences";
import Guide from "./Guide";
import MobileTabs from "./MobileTabs";
import { useEffect, useState } from "react";
import { NavLink, Link, useNavigate, useLocation } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../../services/auth";
import { LANGUAGES, useLanguage } from "../../context/LanguageContext";
import StaffLoginModal from "../ui/StaffLoginModal";
import UpenIcon from "../ui/UpenIcon";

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
  const location = useLocation();
  const { lang, setLang, t } = useLanguage();
  const copy = SHELL_COPY[lang] || SHELL_COPY.en;

  const [showStaffModal, setShowStaffModal] = useState(false);
  const [staffUser, setStaffUser] = useState(() => auth.currentUser);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth <= 900 : false,
  );
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setStaffUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 900;
      setIsMobile(mobile);
      if (!mobile) setDrawerOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname]);
  useEffect(() => {
    if (!drawerOpen) return;
    const trigger = document.activeElement;
    const close = document.querySelector(".city-shell aside button");
    if (close instanceof HTMLElement) close.focus();
    return () => {
      requestAnimationFrame(() => {
        if (trigger instanceof HTMLElement) trigger.focus();
      });
    };
  }, [drawerOpen]);

  const [help, setHelp] = useState(false);
  useEffect(() => {
    function closePanel(e) {
      if (e.type === "keydown" && e.key !== "Escape") return;
      if (help) setHelp(false);
      else if (showStaffModal) setShowStaffModal(false);
      else if (drawerOpen) setDrawerOpen(false);
      else return;
      e.preventDefault();
    }
    window.addEventListener("city-back", closePanel);
    window.addEventListener("keydown", closePanel);
    return () => {
      window.removeEventListener("city-back", closePanel);
      window.removeEventListener("keydown", closePanel);
    };
  }, [help, showStaffModal, drawerOpen]);

  const citizenNavItems = [
    { to: "/", label: t("home"), icon: "home", end: true },
    { to: "/citizen", label: t("report"), icon: "add_circle", end: false },
    { to: "/map", label: t("map"), icon: "map", end: false },
    { to: "/track", label: t("myIssues"), icon: "list", end: false },
    { to: "/privacy", label: t("privacy"), icon: "shield", end: false },
  ];

  const staffNavItems = [
    { to: "/authority", label: copy.dashboard, icon: "dashboard", end: true },
    { to: "/authority/queue", label: copy.queue, icon: "queue", end: true },
    { to: "/authority/profile", label: copy.profile, icon: "profile", end: true },
  ];

  const navItems = staffUser ? staffNavItems : citizenNavItems;

  async function handleSignOut() {
    setDrawerOpen(false);
    navigate("/", { replace: true });
    await signOut(auth);
  }

  return (
    <div
      className="city-shell"
      data-page={location.pathname}
      style={{
        display: "flex",
        minHeight: "100dvh",
        width: "100%",
        background: "var(--color-cream)",
      }}
    >
      {/* Mobile Backdrop Overlay */}
      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(13, 41, 28, 0.45)",
            backdropFilter: "blur(2px)",
            zIndex: 1090,
          }}
        />
      )}

      {/* Forest Green Sidebar (Sticky on Desktop, Slide-over Drawer on Mobile) */}
      <aside
        inert={!drawerOpen}
        style={{
          width: 290,
          background: "#164030",
          color: "#F8F6F0",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "20px 14px",
          flexShrink: 0,
          position: "fixed",
          top: 0,
          left: 0,
          alignSelf: "flex-start",
          height: "100vh",
          overflowY: "auto",
          boxSizing: "border-box",
          zIndex: 1100,
          transform: drawerOpen ? "none" : "translateX(-105%)",
          visibility: !drawerOpen ? "hidden" : "visible",
          transition: "transform .28s ease",
          boxShadow: drawerOpen ? "6px 0 24px rgba(0, 0, 0, 0.22)" : "none",
        }}
      >
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 8px 26px",
            }}
          >
            <Link
              to={staffUser ? "/authority" : "/"}
              onClick={() => setDrawerOpen(false)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                color: "#FFFFFF",
                textDecoration: "none",
                fontWeight: 700,
                fontSize: 21,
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
                  overflow: "hidden",
                  flexShrink: 0,
                }}
              >
                <img
                  src={`${import.meta.env.BASE_URL}garden.webp`}
                  alt="CitySeva"
                  width="28"
                  height="28"
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                />
              </span>
              <span>CitySeva</span>
            </Link>

            {
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setDrawerOpen(false)}
                style={{
                  background: "rgba(255, 255, 255, 0.12)",
                  border: "none",
                  color: "#FFFFFF",
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  cursor: "pointer",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <UpenIcon name="close" size={18} />
              </button>
            }
          </div>

          <nav style={{ display: "grid", gap: 6 }}>
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setDrawerOpen(false)}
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
                <span style={{ display: "inline-flex", width: 20, justifyContent: "center" }}>
                  <UpenIcon name={item.icon} size={20} />
                </span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
          <Preferences />
        </div>

        <button
          type="button"
          onClick={() => {
            setDrawerOpen(false);
            setHelp(true);
          }}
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
          <UpenIcon name="chat" size={20} />
          <span>{t("askCitySeva")}</span>
        </button>
      </aside>

      {/* Main Content Area */}
      <div
        inert={drawerOpen}
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
          width: "100%",
        }}
      >
        {/* Top Header */}
        <header
          style={{
            height: 64,
            background: "#FFFFFF",
            borderBottom: "1px solid #EAE5D9",
            padding: isMobile ? "0 14px" : "0 28px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            position: "sticky",
            top: 0,
            zIndex: 50,
          }}
        >
          <div className="brandline">
            {
              <button
                type="button"
                aria-label="Open navigation menu"
                onClick={() => setDrawerOpen(true)}
                style={{
                  background: "#F5F1E6",
                  border: "1px solid #E2DAC9",
                  color: "#164030",
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  cursor: "pointer",
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                }}
              >
                <UpenIcon name="menu" size={21} />
              </button>
            }
            <Link className="wordmark" to="/">
              <img src={`${import.meta.env.BASE_URL}garden.webp`} alt="" width="40" height="40" />
              CitySeva
            </Link>
          </div>

          {!isMobile && (
            <nav className="toplinks">
              {navItems.slice(0, 4).map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end}>
                  {item.label}
                </NavLink>
              ))}
            </nav>
          )}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: isMobile ? 3 : 16,
              flexShrink: 0,
            }}
          >
            {isMobile && (
              <button
                type="button"
                className="guide-open"
                aria-label={t("askCitySeva")}
                onClick={() => setHelp(true)}
              >
                <UpenIcon name="help" size={22} />
              </button>
            )}
            <select
              aria-label="Language"
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              style={{
                padding: isMobile ? "6px 8px" : "6px 10px",
                borderRadius: 8,
                border: "1px solid #D6CFC0",
                background: "#FFFFFF",
                color: "#1A2E25",
                fontSize: isMobile ? 12 : 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>

            {staffUser ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: isMobile ? 6 : 10,
                }}
              >
                {!isMobile && (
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
                )}
                <button
                  type="button"
                  onClick={handleSignOut}
                  style={{
                    background: "#1B4D38",
                    color: "#FFFFFF",
                    border: "none",
                    padding: isMobile ? "7px 10px" : "8px 14px",
                    borderRadius: 8,
                    fontSize: isMobile ? 12 : 13,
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
                aria-label={t("staffSignIn")}
                onClick={() => setShowStaffModal(true)}
                style={{
                  background: "#1B4D38",
                  color: "#FFFFFF",
                  border: "none",
                  padding: isMobile ? "7px 10px" : "8px 16px",
                  borderRadius: 8,
                  fontSize: isMobile ? 12 : 13,
                  fontWeight: 600,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {isMobile ? (
                  <UpenIcon name="login" size={19} />
                ) : (
                  `${t("staffSignIn")}`
                )}
              </button>
            )}
          </div>
        </header>

        <main
          aria-label={title}
          key={location.pathname}
          className="motion-page"
          style={{ flex: 1, minWidth: 0 }}
        >
          {children}
        </main>

        {/* Full-Width Edge-to-Edge Footer */}
        {isMobile ? (
          <MobileTabs
            items={
              staffUser
                ? staffNavItems
                : [
                    citizenNavItems[0],
                    citizenNavItems[2],
                    citizenNavItems[1],
                    ...citizenNavItems.slice(3),
                  ]
            }
          />
        ) : (
          <footer
            style={{
              background: "#122B21",
              color: "#E6EFEA",
              padding: isMobile ? "16px 18px" : "16px 28px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: isMobile ? "flex-start" : "center",
              flexDirection: isMobile ? "column" : "row",
              flexWrap: "wrap",
              gap: isMobile ? 6 : 12,
              fontSize: 13,
              borderTop: "1px solid #1E3F31",
            }}
          >
            <Link className="wordmark" to="/">
              CitySeva
            </Link>
            <nav>
              {navItems.map((item) => (
                <Link key={item.to} to={item.to}>
                  {item.label}
                </Link>
              ))}
            </nav>
            <button
              aria-label="Back to top"
              onClick={() => window.scrollTo({ top: 0 })}
            >
              ↑
            </button>
            <span style={{ color: "#DCE7E0" }}>{t("tagline")}</span>
            <span style={{ color: "#B7CFC3", fontSize: 12 }}>
              {t("noAccount")}
            </span>
          </footer>
        )}
      </div>

      {help && <Guide close={() => setHelp(false)} />}
      <StaffLoginModal
        isOpen={showStaffModal}
        onClose={() => setShowStaffModal(false)}
      />
    </div>
  );
}