import { useState } from "react";
import { Link } from "react-router-dom";
import { CATEGORIES } from "../../constants/categories";
import { WARDS } from "../../constants/wards";
import { createComplaint } from "../../services/complaints";
import { fileToCompressedDataUrl } from "../../services/media";
import LocationPickerMap from "../../components/LocationPickerMap";

export default function ReportIssuePage() {
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState(CATEGORIES[0].id);
  const [wardId, setWardId] = useState(WARDS[0].id);
  const [locationLabel, setLocationLabel] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [photoDataUrl, setPhotoDataUrl] = useState("");
  const [photoName, setPhotoName] = useState("");
  const [lat, setLat] = useState(null);
  const [lng, setLng] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  async function handlePhotoChange(e) {
    const file = e.target.files?.[0];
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

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const selectedCat = CATEGORIES.find((c) => c.id === categoryId);
      const created = await createComplaint({
        title: title.trim(),
        description: description.trim(),
        categoryId,
        wardId,
        locationLabel: locationLabel.trim(),
        priority,
        photoUrl: photoDataUrl,
        lat,
        lng,
        assignedDept: selectedCat?.dept || "",
        isDemo: true,
      });
      setResult(created);
      setTitle("");
      setLocationLabel("");
      setDescription("");
      setPhotoDataUrl("");
      setPhotoName("");
      setLat(null);
      setLng(null);
    } catch (err) {
      setError(err?.message || "Could not submit complaint. Check Firestore rules.");
    } finally {
      setSubmitting(false);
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
        <Link to="/" style={{ color: "var(--color-paper)", fontWeight: 700, fontSize: 20, textDecoration: "none" }}>
          CitySeva <span style={{ color: "var(--color-gold-light)" }}>• Citizen</span>
        </Link>
        <nav style={{ display: "flex", gap: 16 }}>
          <Link to="/track" style={{ color: "var(--color-paper)" }}>Track</Link>
          <Link to="/authority" style={{ color: "var(--color-gold-light)" }}>Authority</Link>
        </nav>
      </header>

      <main style={{ maxWidth: 680, margin: "32px auto", padding: "0 20px" }}>
        <div className="cs-card" style={{ padding: 28 }}>
          <h1 style={{ marginTop: 0, color: "var(--color-forest)" }}>Report a Civic Issue</h1>
          <p style={{ color: "var(--color-muted)", marginTop: -8 }}>
            Submit details and optional before-proof photo to get a live tracking reference ID.
          </p>

          {result && (
            <div
              style={{
                background: "#eaf5ef",
                border: "1px solid var(--color-forest-soft)",
                borderRadius: "var(--radius-sm)",
                padding: 14,
                marginBottom: 16,
              }}
            >
              <strong>Submitted!</strong> Your Reference ID is{" "}
              <strong style={{ color: "var(--color-forest)" }}>{result.refNumber}</strong>.
            </div>
          )}

          {error && (
            <div className="cs-badge-urgent" style={{ borderRadius: 6, padding: 10, marginBottom: 16 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }}>
            <label>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>Issue Title *</div>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Large pothole near main market gate"
                style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid var(--color-border)" }}
              />
            </label>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <label>
                <div style={{ fontWeight: 600, marginBottom: 4 }}>Category</div>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid var(--color-border)" }}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </label>

              <label>
                <div style={{ fontWeight: 600, marginBottom: 4 }}>Ward</div>
                <select
                  value={wardId}
                  onChange={(e) => setWardId(e.target.value)}
                  style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid var(--color-border)" }}
                >
                  {WARDS.map((w) => (
                    <option key={w.id} value={w.id}>{w.name}</option>
                  ))}
                </select>
              </label>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 12 }}>
              <label>
                <div style={{ fontWeight: 600, marginBottom: 4 }}>Location / Landmark</div>
                <input
                  value={locationLabel}
                  onChange={(e) => setLocationLabel(e.target.value)}
                  placeholder="e.g., Opposite SBI ATM"
                  style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid var(--color-border)" }}
                />
              </label>

              <label>
                <div style={{ fontWeight: 600, marginBottom: 4 }}>Urgency</div>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid var(--color-border)" }}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </label>
            </div>

            <label>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>Description *</div>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the issue and how it affects residents..."
                style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid var(--color-border)" }}
              />
            </label>

            <div>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>
                Pin Exact Location (Optional)
              </div>
              <LocationPickerMap
                lat={lat}
                lng={lng}
                onSelect={(newLat, newLng) => {
                  setLat(newLat);
                  setLng(newLng);
                }}
              />
              <div style={{ fontSize: 12, color: "var(--color-muted)", marginTop: 4 }}>
                {lat != null && lng != null
                  ? `Pinned: ${lat}, ${lng}`
                  : "Click on the map to drop a pin for this issue."}
              </div>
            </div>

            <label>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>Before Photo (Optional)</div>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid var(--color-border)", background: "var(--color-paper)" }}
              />
              {photoName && (
                <div style={{ fontSize: 12, color: "var(--color-muted)", marginTop: 4 }}>
                  Attached: {photoName}
                </div>
              )}
              {photoDataUrl && (
                <img
                  src={photoDataUrl}
                  alt="Before proof preview"
                  style={{
                    marginTop: 10,
                    maxHeight: 220,
                    width: "100%",
                    objectFit: "cover",
                    borderRadius: 8,
                    border: "1px solid var(--color-border)",
                  }}
                />
              )}
            </label>

            <button type="submit" disabled={submitting} className="cs-btn-primary">
              {submitting ? "Submitting..." : "Submit Complaint"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}