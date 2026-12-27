import Recovery from "./Recovery";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../services/auth"; // adjust path if your auth export lives elsewhere
import { useLanguage } from "../../context/LanguageContext";

const COPY = {
  en: {
    kicker: "CitySeva · Staff access",
    close: "Close",
    heading: "Staff sign in",
    subtitle:
      "For administrators and municipal staff only. Residents can report and track issues without signing in.",
    emailLabel: "Staff email",
    emailPlaceholder: "officer@cityseva.gov",
    passwordLabel: "Password",
    passwordPlaceholder: "demo1234",
    signIn: "Sign in",
    signingIn: "Signing in...",
    authFailed: "Invalid email or password.",
  },
  te: {
    kicker: "సిటీసేవ · సిబ్బంది యాక్సెస్",
    close: "మూసివేయండి",
    heading: "సిబ్బంది లాగిన్",
    subtitle:
      "నిర్వాహకులు మరియు పురపాలక సిబ్బందికి మాత్రమే. పౌరులు సైన్ ఇన్ చేయకుండానే సమస్యలను నివేదించవచ్చు మరియు ట్రాక్ చేయవచ్చు.",
    emailLabel: "సిబ్బంది ఇమెయిల్",
    emailPlaceholder: "officer@cityseva.gov",
    passwordLabel: "పాస్‌వర్డ్",
    passwordPlaceholder: "demo1234",
    signIn: "సైన్ ఇన్",
    signingIn: "సైన్ ఇన్ అవుతోంది...",
    authFailed: "తప్పుడు ఇమెయిల్ లేదా పాస్‌వర్డ్.",
  },
  hi: {
    kicker: "सिटीसेवा · स्टाफ एक्सेस",
    close: "बंद करें",
    heading: "स्टाफ साइन इन",
    subtitle:
      "केवल प्रशासकों और नगर कर्मचारियों के लिए। नागरिक बिना साइन इन किए समस्याओं की रिपोर्ट और ट्रैक कर सकते हैं।",
    emailLabel: "स्टाफ ईमेल",
    emailPlaceholder: "officer@cityseva.gov",
    passwordLabel: "पासवर्ड",
    passwordPlaceholder: "demo1234",
    signIn: "साइन इन",
    signingIn: "साइन इन हो रहा है...",
    authFailed: "अमान्य ईमेल या पासवर्ड।",
  },
};

export default function StaffLoginModal({ isOpen, onClose }) {
  const navigate = useNavigate();
  const { lang } = useLanguage();
  const copy = COPY[lang] || COPY.en;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      onClose();
      navigate("/authority");
    } catch (err) {
      setError(err?.message || copy.authFailed);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="staff-overlay" onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(18, 43, 33, 0.45)",
        display: "grid",
        placeItems: "center",
        padding: 16,
        zIndex: 9999,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 420,
          background: "#FFFFFF",
          borderRadius: 18,
          padding: "24px 28px 28px",
          boxShadow: "0 20px 50px rgba(0, 0, 0, 0.22)",
          display: "grid",
          gap: 14,
        }}
      >
        {/* Top Row: Kicker + Close */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 13,
          }}
        >
          <span style={{ fontWeight: 700, color: "#14261E" }}>{copy.kicker}</span>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              padding: 0,
              fontSize: 13,
              fontWeight: 600,
              color: "#14261E",
              cursor: "pointer",
            }}
          >
            {copy.close}
          </button>
        </div>

        {/* Heading & Subtitle */}
        <div>
          <h2
            style={{
              margin: "0 0 8px",
              fontSize: 24,
              fontWeight: 700,
              color: "#14261E",
            }}
          >
            {copy.heading}
          </h2>
          <p
            style={{
              margin: 0,
              fontSize: 13,
              color: "#5C6B63",
              lineHeight: 1.5,
            }}
          >
            {copy.subtitle}
          </p>
        </div>

        {error && (
          <div role="alert"
            style={{
              background: "var(--error-panel, #FBEAE8)",
              color: "#9B2226",
              borderRadius: 8,
              padding: "9px 12px",
              fontSize: 13,
            }}
          >
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }}>
          <label style={{ display: "grid", gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: "#3A4A42" }}>
              {copy.emailLabel}
            </span>
            <input
              type="email"
              required
              autoFocus
              value={email}
              placeholder={copy.emailPlaceholder}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                padding: "11px 12px",
                borderRadius: 10,
                border: "1.5px solid #1B4D38",
                fontSize: 14,
                outline: "none",
              }}
            />
          </label>

          <label style={{ display: "grid", gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: "#3A4A42" }}>
              {copy.passwordLabel}
            </span>
            <input
              type="password"
              required
              value={password}
              placeholder={copy.passwordPlaceholder}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                padding: "11px 12px",
                borderRadius: 10,
                border: "1px solid #EAE5D9",
                background: "#FAF8F3",
                fontSize: 14,
                outline: "none",
              }}
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            style={{
              marginTop: 6,
              background: "#1B4D38",
              color: "#FFFFFF",
              border: "none",
              borderRadius: 10,
              padding: "12px 16px",
              fontSize: 14,
              fontWeight: 600,
              cursor: submitting ? "wait" : "pointer",
              opacity: submitting ? 0.75 : 1,
            }}
          >
            {submitting ? copy.signingIn : copy.signIn}
          </button>
        <Recovery email={email}/>
        </form>
      </div>
    </div>
  );
}
