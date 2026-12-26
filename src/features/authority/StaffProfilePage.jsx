import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signOut,
  updateProfile,
} from "firebase/auth";
import AppShell from "../../components/layout/AppShell";
import { auth } from "../../services/firebase";
import { useLanguage } from "../../context/LanguageContext";

const COPY = {
  en: {
    pageTitle: "Staff Profile",
    heading: "Staff Profile",
    subtitle: "Manage your municipal officer account details and session security.",
    backToQueue: "Back to Queue",
    signOut: "Sign Out",
    accountDetails: "Account Details",
    email: "Email",
    userId: "User ID (UID)",
    verified: "Email Verified",
    yes: "Verified",
    no: "Not verified",
    provider: "Sign-in Provider",
    createdAt: "Account Created",
    lastSignIn: "Last Sign In",
    profileSection: "Display Name",
    displayNameLabel: "Officer Display Name",
    displayNamePlaceholder: "e.g., Rakesh Reddy — Ward Officer",
    saveName: "Save Name",
    saving: "Saving...",
    nameSaved: "Display name updated.",
    nameFailed: "Could not update display name.",
    securitySection: "Password & Session",
    resetDesc: "Send a password reset link to your registered staff email address.",
    sendReset: "Send Reset Email",
    sendingReset: "Sending...",
    resetSent: "Password reset email sent.",
    resetFailed: "Could not send password reset email.",
    noUser: "No active staff session found.",
  },
  te: {
    pageTitle: "సిబ్బంది ప్రొఫైల్",
    heading: "సిబ్బంది ప్రొఫైల్",
    subtitle: "మీ పురపాలక అధికారి ఖాతా వివరాలు మరియు సెషన్ భద్రతను నిర్వహించండి.",
    backToQueue: "క్యూకు వెళ్ళండి",
    signOut: "సైన్ అవుట్",
    accountDetails: "ఖాతా వివరాలు",
    email: "ఇమెయిల్",
    userId: "యూజర్ ID (UID)",
    verified: "ఇమెయిల్ ధృవీకరణ",
    yes: "ధృవీకరించబడింది",
    no: "ధృవీకరించబడలేదు",
    provider: "సైన్-ఇన్ ప్రొవైడర్",
    createdAt: "ఖాతా సృష్టించిన తేదీ",
    lastSignIn: "చివరి సైన్ ఇన్",
    profileSection: "ప్రదర్శన పేరు",
    displayNameLabel: "అధికారి పేరు",
    displayNamePlaceholder: "ఉదా., రాకేష్ రెడ్డి — వార్డు అధికారి",
    saveName: "పేరు సేవ్ చేయండి",
    saving: "సేవ్ అవుతోంది...",
    nameSaved: "ప్రదర్శన పేరు నవీకరించబడింది.",
    nameFailed: "ప్రదర్శన పేరును నవీకరించడం విఫలమైంది.",
    securitySection: "పాస్‌వర్డ్ & సెషన్",
    resetDesc: "మీ నమోదిత సిబ్బంది ఇమెయిల్‌కు పాస్‌వర్డ్ రీసెట్ లింక్ పంపండి.",
    sendReset: "రీసెట్ ఇమెయిల్ పంపండి",
    sendingReset: "పంపుతోంది...",
    resetSent: "పాస్‌వర్డ్ రీసెట్ ఇమెయిల్ పంపబడింది.",
    resetFailed: "రీసెట్ ఇమెయిల్ పంపడం విఫలమైంది.",
    noUser: "క్రియాశీల సిబ్బంది సెషన్ లేదు.",
  },
  hi: {
    pageTitle: "स्टाफ प्रोफ़ाइल",
    heading: "स्टाफ प्रोफ़ाइल",
    subtitle: "अपने नगर अधिकारी खाते के विवरण और सत्र सुरक्षा को प्रबंधित करें।",
    backToQueue: "कतार पर वापस जाएं",
    signOut: "साइन आउट",
    accountDetails: "खाता विवरण",
    email: "ईमेल",
    userId: "यूज़र ID (UID)",
    verified: "ईमेल सत्यापन",
    yes: "सत्यापित",
    no: "असत्यापित",
    provider: "साइन-इन प्रदाता",
    createdAt: "खाता बनाया गया",
    lastSignIn: "अंतिम साइन इन",
    profileSection: "प्रदर्शन नाम",
    displayNameLabel: "अधिकारी का नाम",
    displayNamePlaceholder: "जैसे, राकेश रेड्डी — वार्ड अधिकारी",
    saveName: "नाम सहेजें",
    saving: "सहेजा जा रहा है...",
    nameSaved: "प्रदर्शन नाम अपडेट हो गया।",
    nameFailed: "प्रदर्शन नाम अपडेट नहीं हो सका।",
    securitySection: "पासवर्ड और सत्र",
    resetDesc: "अपने पंजीकृत स्टाफ ईमेल पर पासवर्ड रीसेट लिंक भेजें।",
    sendReset: "रीसेट ईमेल भेजें",
    sendingReset: "भेजा जा रहा है...",
    resetSent: "पासवर्ड रीसेट ईमेल भेज दिया गया।",
    resetFailed: "रीसेट ईमेल नहीं भेजा जा सका।",
    noUser: "कोई सक्रिय स्टाफ सत्र नहीं मिला।",
  },
};

function formatAuthDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString();
}

export default function StaffProfilePage() {
  const navigate = useNavigate();
  const { lang } = useLanguage();
  const copy = COPY[lang] || COPY.en;

  const [user, setUser] = useState(() => auth.currentUser);
  const [displayName, setDisplayName] = useState(() => auth.currentUser?.displayName || "");
  const [savingName, setSavingName] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setDisplayName(currentUser?.displayName || "");
    });
    return () => unsub();
  }, []);

  async function handleSaveName(e) {
    e.preventDefault();
    if (!auth.currentUser) return;
    setSavingName(true);
    setFeedback("");
    setError("");
    try {
      await updateProfile(auth.currentUser, { displayName: displayName.trim() });
      setUser({ ...auth.currentUser });
      setFeedback(copy.nameSaved);
    } catch (err) {
      setError(err?.message || copy.nameFailed);
    } finally {
      setSavingName(false);
    }
  }

  async function handleResetPassword() {
    if (!user?.email) return;
    setSendingReset(true);
    setFeedback("");
    setError("");
    try {
      await sendPasswordResetEmail(auth, user.email);
      setFeedback(`${copy.resetSent} (${user.email})`);
    } catch (err) {
      setError(err?.message || copy.resetFailed);
    } finally {
      setSendingReset(false);
    }
  }

  async function handleSignOut() {
    navigate("/", { replace: true });
    await signOut(auth);
  }

  const providerId = user?.providerData?.[0]?.providerId || "password";
  const initials = (user?.displayName || user?.email || "S")
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <AppShell title={copy.pageTitle}>
      <div style={{ maxWidth: 920, margin: "0 auto", padding: "24px 28px 40px" }}>
        {/* Header Card */}
        <section
          style={{
            background: "#FFFFFF",
            border: "1px solid #EAE5D9",
            borderRadius: 16,
            padding: 24,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 16,
            marginBottom: 20,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: "50%",
                background: "#164030",
                color: "#F5EDD6",
                display: "grid",
                placeItems: "center",
                fontSize: 22,
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              {initials}
            </div>
            <div>
              <h1
                style={{
                  margin: 0,
                  fontSize: 24,
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  color: "#14261E",
                }}
              >
                {user?.displayName || copy.heading}
              </h1>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: "#5C6B63" }}>
                {user?.email || copy.noUser}
              </p>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link
              to="/authority"
              style={{
                background: "#EAF2EC",
                color: "#1B4D38",
                textDecoration: "none",
                padding: "9px 14px",
                borderRadius: 10,
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              ← {copy.backToQueue}
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              style={{
                background: "#1B4D38",
                color: "#FFFFFF",
                border: "none",
                padding: "9px 16px",
                borderRadius: 10,
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {copy.signOut}
            </button>
          </div>
        </section>

        {feedback && (
          <div
            style={{
              background: "#E6F4EC",
              color: "#1B4332",
              border: "1px solid #BFE0CD",
              borderRadius: 12,
              padding: "12px 16px",
              fontSize: 13,
              fontWeight: 600,
              marginBottom: 18,
            }}
          >
            {feedback}
          </div>
        )}

        {error && (
          <div
            style={{
              background: "#FBEAE8",
              color: "#9B2226",
              border: "1px solid #F2C9C5",
              borderRadius: 12,
              padding: "12px 16px",
              fontSize: 13,
              fontWeight: 600,
              marginBottom: 18,
            }}
          >
            {error}
          </div>
        )}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
            gap: 18,
          }}
        >
          {/* Account Details */}
          <section
            style={{
              background: "#FFFFFF",
              border: "1px solid #EAE5D9",
              borderRadius: 16,
              padding: 22,
            }}
          >
            <h2 style={{ margin: "0 0 14px", fontSize: 17, color: "#14261E" }}>
              {copy.accountDetails}
            </h2>
            <dl style={{ margin: 0, display: "grid", gap: 10, fontSize: 13 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <dt style={{ color: "#5C6B63" }}>{copy.email}</dt>
                <dd style={{ margin: 0, fontWeight: 600, color: "#14261E" }}>
                  {user?.email || "—"}
                </dd>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <dt style={{ color: "#5C6B63" }}>{copy.verified}</dt>
                <dd style={{ margin: 0, fontWeight: 600, color: "#1B4D38" }}>
                  {user?.emailVerified ? copy.yes : copy.no}
                </dd>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <dt style={{ color: "#5C6B63" }}>{copy.provider}</dt>
                <dd style={{ margin: 0, fontWeight: 600, color: "#14261E" }}>
                  {providerId}
                </dd>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <dt style={{ color: "#5C6B63" }}>{copy.createdAt}</dt>
                <dd style={{ margin: 0, color: "#14261E" }}>
                  {formatAuthDate(user?.metadata?.creationTime)}
                </dd>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <dt style={{ color: "#5C6B63" }}>{copy.lastSignIn}</dt>
                <dd style={{ margin: 0, color: "#14261E" }}>
                  {formatAuthDate(user?.metadata?.lastSignInTime)}
                </dd>
              </div>
              <div style={{ paddingTop: 6, borderTop: "1px solid #EFECE4" }}>
                <dt style={{ color: "#5C6B63", marginBottom: 4 }}>{copy.userId}</dt>
                <dd
                  style={{
                    margin: 0,
                    fontSize: 12,
                    fontFamily: "monospace",
                    color: "#3A4A42",
                    wordBreak: "break-all",
                  }}
                >
                  {user?.uid || "—"}
                </dd>
              </div>
            </dl>
          </section>

          {/* Editable Display Name + Security */}
          <div style={{ display: "grid", gap: 18 }}>
            <form
              onSubmit={handleSaveName}
              style={{
                background: "#FFFFFF",
                border: "1px solid #EAE5D9",
                borderRadius: 16,
                padding: 22,
                display: "grid",
                gap: 12,
              }}
            >
              <h2 style={{ margin: 0, fontSize: 17, color: "#14261E" }}>
                {copy.profileSection}
              </h2>
              <label style={{ display: "grid", gap: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: "#5C6B63" }}>
                  {copy.displayNameLabel}
                </span>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={copy.displayNamePlaceholder}
                  style={{
                    padding: "10px 12px",
                    borderRadius: 10,
                    border: "1px solid #D6CFC0",
                    fontSize: 14,
                  }}
                />
              </label>
              <button
                type="submit"
                disabled={savingName || !user}
                style={{
                  justifySelf: "start",
                  background: "#1B4D38",
                  color: "#FFFFFF",
                  border: "none",
                  borderRadius: 10,
                  padding: "9px 16px",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: savingName ? "wait" : "pointer",
                  opacity: savingName || !user ? 0.7 : 1,
                }}
              >
                {savingName ? copy.saving : copy.saveName}
              </button>
            </form>

            <section
              style={{
                background: "#FFFFFF",
                border: "1px solid #EAE5D9",
                borderRadius: 16,
                padding: 22,
                display: "grid",
                gap: 12,
              }}
            >
              <h2 style={{ margin: 0, fontSize: 17, color: "#14261E" }}>
                {copy.securitySection}
              </h2>
              <p style={{ margin: 0, fontSize: 13, color: "#5C6B63", lineHeight: 1.5 }}>
                {copy.resetDesc}
              </p>
              <button
                type="button"
                disabled={sendingReset || !user?.email}
                onClick={handleResetPassword}
                style={{
                  justifySelf: "start",
                  background: "#FAF8F3",
                  color: "#1B4D38",
                  border: "1px solid #1B4D38",
                  borderRadius: 10,
                  padding: "9px 16px",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: sendingReset ? "wait" : "pointer",
                  opacity: sendingReset || !user?.email ? 0.7 : 1,
                }}
              >
                {sendingReset ? copy.sendingReset : copy.sendReset}
              </button>
            </section>
          </div>
        </div>
      </div>
    </AppShell>
  );
}