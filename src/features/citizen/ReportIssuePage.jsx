import {Camera, ImagePlus, Trash2} from "lucide-react";
import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import { useLanguage } from "../../context/LanguageContext";
import { CATEGORIES } from "../../constants/categories";
import { WARDS } from "../../constants/wards";
import { enqueue,listPending } from "../../services/outbox";
import Outbox from "../../components/ui/Outbox";
import { fileToCompressedDataUrl } from "../../services/media";
import LocationPickerMap from "../../components/maps/LocationPickerMap";

const CATEGORY_KEY_MAP = {
  roads: "catRoads",
  garbage: "catGarbage",
  streetlights: "catStreetlights",
  drainage: "catDrainage",
  water: "catWater",
  others: "catOthers",
};

function resolveCategoryId(param) {
  if (!param) return CATEGORIES[0].id;
  const match = CATEGORIES.find((c) => c.id.toLowerCase() === param.toLowerCase());
  return match ? match.id : CATEGORIES[0].id;
}

function parseCoord(value) {
  if (value === null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Number(parsed.toFixed(6)) : null;
}

function guessCategoryId(text) {
  const normalized = text.toLowerCase();
  if (/pothole|road|asphalt|crack|footpath|divider/.test(normalized)) return "roads";
  if (/garbage|trash|waste|dump|bin|litter/.test(normalized)) return "garbage";
  if (/light|lamp|dark|bulb|pole/.test(normalized)) return "streetlights";
  if (/drain|sewage|gutter|manhole|overflow|flood/.test(normalized)) return "drainage";
  if (/water|pipe|leak|tap|supply/.test(normalized)) return "water";
  return null;
}

export default function ReportIssuePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t,lang } = useLanguage();

  const searchParams = new URLSearchParams(location.search);
  const preselectedParam = searchParams.get("category");
  const preselectedAddress = searchParams.get("address");
  const preselectedLat = parseCoord(searchParams.get("lat"));
  const preselectedLng = parseCoord(searchParams.get("lng"));

  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState(() => resolveCategoryId(preselectedParam));
  const [wardId, setWardId] = useState(WARDS[0].id);
  const [locationLabel, setLocationLabel] = useState(() => preselectedAddress || "");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [photoDataUrl, setPhotoDataUrl] = useState("");
  const [photoName, setPhotoName] = useState("");
  const [lat, setLat] = useState(preselectedLat);
  const [lng, setLng] = useState(preselectedLng);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [suggestMsg, setSuggestMsg] = useState("");
  const [result, setResult] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const cat = params.get("category");
    const addr = params.get("address");
    const nextLat = parseCoord(params.get("lat"));
    const nextLng = parseCoord(params.get("lng"));

    if (cat) setCategoryId(resolveCategoryId(cat));
    if (addr) setLocationLabel(addr);
    if (nextLat !== null && nextLng !== null) {
      setLat(nextLat);
      setLng(nextLng);
    }
  }, [location.search]);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  function getCategoryLabel(cat) {
    const key = CATEGORY_KEY_MAP[cat?.id];
    return key ? t(key) : cat?.label || cat?.id || "";
  }

  function handleSuggestCategory() {
    const detected = guessCategoryId(`${title} ${description}`);
    if (!detected) {
      setSuggestMsg("Add a few words to the title or description first.");
      return;
    }
    const matched = CATEGORIES.find((c) => c.id === detected);
    if (matched) {
      setCategoryId(matched.id);
      setSuggestMsg(`${t("suggestCategory")}: ${getCategoryLabel(matched)}`);
    } else {
      setSuggestMsg("Could not match a category automatically.");
    }
  }

  async function handlePhotoChange(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) {
      setPhotoDataUrl("");
      setPhotoName("");
      return;
    }
    setError("");
    try {
      const compressed = await fileToCompressedDataUrl(file);
      setPhotoDataUrl(compressed);
      setPhotoName(file.name);
    } catch (err) {
      setError(err?.message || "Failed to process photo.");
    }
  }

  useEffect(()=>{
    if(!result?.queued)return;
    const refresh=async()=>{
      const items=await listPending();
      if(!items.some(item=>item.id===result.id)){
        const refs=JSON.parse(localStorage.getItem("cityseva_tracked_refs_v1")||"[]");
        setResult(refs.includes(result.refNumber)?{...result,queued:false}:null);
      }
    };
    window.addEventListener("outbox",refresh);
    refresh();
    return ()=>window.removeEventListener("outbox",refresh);
  },[result]);
  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      const selectedCat = CATEGORIES.find((c) => c.id === categoryId);
      const created = await enqueue({
        title: title.trim() || `${selectedCat?.label || "Civic"} issue`,
        description: description.trim(),
        categoryId,
        wardId,
        locationLabel: locationLabel.trim(),
        priority,
        photoUrl: photoDataUrl,
        lat,
        lng,
        assignedDept: selectedCat?.dept || "",
        isDemo: false,
      });
      setResult({...created,queued:true});
      window.scrollTo(0,0);
      setTitle("");
      setLocationLabel("");
      setDescription("");
      setPhotoDataUrl("");
      setPhotoName("");
      setLat(null);
      setLng(null);
      setSuggestMsg("");
    } catch (err) {
      setError(err?.message || "Could not submit complaint. Check Firestore rules.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell title={t("report")}>
      <main style={{ maxWidth: 820, margin: "0 auto", padding: "20px 24px 36px" }}>
        <p style={{ margin: "0 0 16px", fontSize: 13, color: "#5C6B63" }}>
          {t("reportSubtitle")}
        </p>

        <Outbox/>
        <form onSubmit={handleSubmit}>
          <div
            style={{
              background: "#FFFFFF",
              border: "1px solid #EAE5D9",
              borderRadius: 16,
              padding: 28,
              display: "grid",
              gap: 18,
            }}
          >
            {/* Card header */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: 12,
                flexWrap: "wrap",
                borderBottom: "1px solid #EFECE4",
                paddingBottom: 16,
              }}
            >
              <div>
                <h1 style={{ margin: 0, fontSize: 22, color: "#14261E" }}>
                  {t("reportCardTitle")}
                </h1>
                <p style={{ margin: "4px 0 0", fontSize: 13, color: "#5C6B63" }}>
                  {t("reportCardHint")}
                </p>
              </div>
              <button
                type="button"
                onClick={handleSuggestCategory}
                style={{
                  background: "#1B4D38",
                  color: "#FFFFFF",
                  border: "none",
                  borderRadius: 8,
                  padding: "8px 14px",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {t("suggestCategory")}
              </button>
            </div>

            {suggestMsg && (
              <div style={{ fontSize: 12, color: "#1B4D38", fontWeight: 600 }}>
                {suggestMsg}
              </div>
            )}

            {result && (
              <div
                style={{
                  background: "#eaf5ef",
                  border: "1px solid var(--color-forest-soft)",
                  borderRadius: 10,
                  padding: 14,
                  fontSize: 14,
                }}
              >
                <strong>{t(result.queued?"savedReport":"received")}</strong>{" "}
                <strong style={{ color: "var(--color-forest)" }}>{result.refNumber}</strong>
              </div>
            )}

            {error && (
              <div
                className="cs-badge-urgent"
                style={{ borderRadius: 8, padding: 10, fontSize: 13 }}
              >
                {error}
              </div>
            )}

            {/* Category + Ward + Urgency */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 180px), 1fr))",
                gap: 12,
              }}
            >
              <label>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6, color: "#14261E" }}>
                  {t("categoryLabel")}
                </div>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: 8,
                    border: "1px solid #D6CFC0",
                    background: "#FFFFFF",
                  }}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {getCategoryLabel(c)}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6, color: "#14261E" }}>
                  {t("wardLabel")}
                </div>
                <select
                  value={wardId}
                  onChange={(e) => setWardId(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: 8,
                    border: "1px solid #D6CFC0",
                    background: "#FFFFFF",
                  }}
                >
                  {WARDS.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6, color: "#14261E" }}>
                  {t("urgencyLabel")}
                </div>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: 8,
                    border: "1px solid #D6CFC0",
                    background: "#FFFFFF",
                  }}
                >
                  <option value="low">{t("urgencyLow")}</option>
                  <option value="medium">{t("urgencyMedium")}</option>
                  <option value="high">{t("urgencyHigh")}</option>
                  <option value="critical">{t("urgencyCritical")}</option>
                </select>
              </label>
            </div>

            {/* Address */}
            <label>
              <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6, color: "#14261E" }}>
                {t("addressLabel")} *
              </div>
              <textarea
                required
                rows={3}
                value={locationLabel}
                onChange={(e) => setLocationLabel(e.target.value)}
                placeholder={t("addressPlaceholder")}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: 8,
                  border: "1px solid #D6CFC0",
                  resize: "vertical",
                }}
              />
              <div style={{ fontSize: 12, color: "#6B7A72", marginTop: 4 }}>
                {t("addressPrivacyNote")}
              </div>
            </label>

            {/* Title */}
            <label>
              <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6, color: "#14261E" }}>
                {t("issueTitleLabel")}
              </div>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t("issueTitlePlaceholder")}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: 8,
                  border: "1px solid #D6CFC0",
                }}
              />
            </label>

            {/* Description */}
            <label>
              <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6, color: "#14261E" }}>
                {t("descriptionLabel")} *
              </div>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t("descriptionPlaceholder")}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: 8,
                  border: "1px solid #D6CFC0",
                  resize: "vertical",
                }}
              />
            </label>

            {/* Photo Evidence */}
            <div>
              <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8, color: "#14261E" }}>
                {t("photoEvidence")}
              </div>
              <label
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  border: "1px dashed #1B4D38",
                  color: "#1B4D38",
                  borderRadius: 8,
                  padding: "9px 14px",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                  background: "#FAFBF9",
                }}
              >
                <ImagePlus size={17}/> {t("uploadPhoto")}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  style={{ display: "none" }}
                />
              </label>
              <label className="camera-action"><Camera size={18}/>{{en:"Camera",hi:"कैमरा",te:"కెమెరా"}[lang]}
                <input hidden type="file" accept="image/*" capture="environment" onChange={handlePhotoChange}/>
              </label>
              {photoName && (
                <button className="remove-photo" type="button" aria-label={{en:"Remove photo",hi:"फ़ोटो हटाएँ",te:"ఫోటో తొలగించు"}[lang]} onClick={() => {setPhotoName("");setPhotoDataUrl("");}}><Trash2 size={18}/></button>
              )}
              {photoDataUrl && (
                <img
                  src={photoDataUrl}
                  alt={t("beforeProof")}
                  style={{
                    display: "block",
                    marginTop: 10,
                    maxHeight: 220,
                    width: "100%",
                    objectFit: "cover",
                    borderRadius: 10,
                    border: "1px solid #E5DEC9",
                  }}
                />
              )}
            </div>

            {/* Interactive Map */}
            <LocationPickerMap
              lat={lat}
              lng={lng}
              onSelect={(newLat, newLng) => {
                setLat(newLat);
                setLng(newLng);
              }}
            />
          </div>

          {/* Bottom Action Bar */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              alignItems: "center",
              gap: 14,
              marginTop: 16,
              flexWrap: "wrap",
            }}
          >
            <button
              type="button"
              onClick={() => navigate("/")}
              style={{
                background: "#FFFFFF",
                color: "#14261E",
                border: "1px solid #D6CFC0",
                borderRadius: 8,
                padding: "10px 18px",
                fontWeight: 600,
                fontSize: 14,
                cursor: "pointer",
              }}
            >
              {t("cancel")}
            </button>

            {!isOnline && (
              <span style={{ fontSize: 13, color: "#5C6B63" }}>
                {t("offlineHint")}
              </span>
            )}

            <button
              type="submit"
              disabled={submitting}
              style={{
                background: "#1B4D38",
                color: "#FFFFFF",
                border: "none",
                borderRadius: 8,
                padding: "10px 20px",
                fontWeight: 600,
                fontSize: 14,
                opacity: submitting ? 0.65 : 1,
                cursor: submitting ? "not-allowed" : "pointer",
              }}
            >
              {submitting ? t("submitting") : t(isOnline?"submitReport":"queueReport")}
            </button>
          </div>
        </form>
      </main>
    </AppShell>
  );
}
