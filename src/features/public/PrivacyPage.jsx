import {UserRoundCheck,MapPin,Camera,ShieldCheck} from "lucide-react";
import { Link } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import { useLanguage } from "../../context/LanguageContext";

const PRIVACY_SECTIONS = [
  { icon: UserRoundCheck, titleKey: "privAnonTitle", textKey: "privAnonText" },
  { icon: MapPin, titleKey: "privLocTitle", textKey: "privLocText" },
  { icon: Camera, titleKey: "privPhotoTitle", textKey: "privPhotoText" },
  { icon: ShieldCheck, titleKey: "privAuthTitle", textKey: "privAuthText" },
];

export default function PrivacyPage() {
  const { t } = useLanguage();

  return (
    <AppShell title={t("privacy")}>
      <div style={{ maxWidth: 880, margin: "0 auto", padding: "24px 28px 32px" }}>
        <div
          style={{
            background: "#FFFFFF",
            border: "1px solid #EAE5D9",
            borderRadius: 16,
            padding: 28,
          }}
        >
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.12em",
              color: "#2D6A4F",
              marginBottom: 8,
            }}
          >
            {t("privacyKicker")}
          </div>

          <h1
            style={{
              margin: "0 0 8px",
              fontSize: 28,
              color: "#14261E",
              fontFamily: "Georgia, 'Times New Roman', serif",
            }}
          >
            {t("privacyTitle")}
          </h1>

          <p style={{ margin: "0 0 24px", color: "#43534B", fontSize: 15, lineHeight: 1.6 }}>
            {t("privacySubtitle")}
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
              gap: 16,
            }}
          >
            {PRIVACY_SECTIONS.map((item) => (
              <div
                key={item.titleKey}
                style={{
                  background: "#FAF8F3",
                  border: "1px solid #EAE5D9",
                  borderRadius: 12,
                  padding: 18,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <span
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 10,
                      background: "#E4EFE8",
                      display: "grid",
                      placeItems: "center",
                      fontSize: 16,
                    }}
                  >
                    <item.icon size={19}/>
                  </span>
                  <h2 style={{ margin: 0, fontSize: 15, color: "#14261E" }}>
                    {t(item.titleKey)}
                  </h2>
                </div>
                <p style={{ margin: 0, fontSize: 13, color: "#43534B", lineHeight: 1.6 }}>
                  {t(item.textKey)}
                </p>
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: 24,
              paddingTop: 18,
              borderTop: "1px solid #EFECE4",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 12,
              fontSize: 13,
              color: "#5C6B63",
            }}
          >
            <span>{t("privacyFooterNote")}</span>
            <Link
              to="/citizen"
              style={{
                background: "#1B4D38",
                color: "#FFFFFF",
                textDecoration: "none",
                padding: "8px 16px",
                borderRadius: 8,
                fontWeight: 600,
              }}
            >
              {t("reportIssue")}
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}