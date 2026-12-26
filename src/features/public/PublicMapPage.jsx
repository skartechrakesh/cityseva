import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import AppShell from "../../components/layout/AppShell";
import { useLanguage } from "../../context/LanguageContext";
import { subscribeComplaints } from "../../services/complaints";
import { STATUS_LABELS } from "../../constants/statuses";

const DEFAULT_CENTER = [15.8281, 78.0373];

const TILE_LAYERS = {
  streets: {
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: "&copy; OpenStreetMap contributors",
  },
  satellite: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "&copy; Esri, HERE, Garmin",
  },
};

const STATUS_KEY_MAP = {
  pending: "statusPending",
  assigned: "statusAssigned",
  in_progress: "statusInProgress",
  resolved: "statusResolved",
  reopened: "statusReopened",
};

function getStatusColor(status) {
  if (status === "pending" || status === "reopened") return "#9B2226";
  if (status === "assigned" || status === "in_progress") return "#D4A373";
  if (status === "resolved") return "#1B4332";
  return "#52796F";
}

export default function PublicMapPage() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const baseLayerRef = useRef(null);
  const labelsLayerRef = useRef(null);
  const complaintsLayerRef = useRef(null);
  const pinMarkerRef = useRef(null);
  const accuracyCircleRef = useRef(null);

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const [layer, setLayer] = useState("streets");
  const [showStreetNames, setShowStreetNames] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [reverseLoading, setReverseLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const [pin, setPin] = useState(null); // { lat, lng, accuracy }
  const [address, setAddress] = useState("");
  const [showCoords, setShowCoords] = useState(false);
  const [manualLat, setManualLat] = useState("");
  const [manualLng, setManualLng] = useState("");
  const [trackRef, setTrackRef] = useState("");

  useEffect(() => {
    const unsubscribe = subscribeComplaints(
      (items) => {
        setComplaints(items);
        setLoading(false);
      },
      { status: "all" }
    );
    return () => unsubscribe();
  }, []);

  // Init Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current).setView(DEFAULT_CENTER, 13);
    baseLayerRef.current = L.tileLayer(TILE_LAYERS.streets.url, {
      attribution: TILE_LAYERS.streets.attribution,
    }).addTo(map);

    labelsLayerRef.current = L.layerGroup().addTo(map);
    complaintsLayerRef.current = L.layerGroup().addTo(map);

    map.on("click", (e) => {
      const nextLat = Number(e.latlng.lat.toFixed(6));
      const nextLng = Number(e.latlng.lng.toFixed(6));
      setPin((prev) => ({ lat: nextLat, lng: nextLng, accuracy: prev?.accuracy ?? null }));
      setManualLat(String(nextLat));
      setManualLng(String(nextLng));
      setStatusMsg("");
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      baseLayerRef.current = null;
      labelsLayerRef.current = null;
      complaintsLayerRef.current = null;
      pinMarkerRef.current = null;
      accuracyCircleRef.current = null;
    };
  }, []);

  // Switch Streets / Satellite & Street names overlay
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (baseLayerRef.current) map.removeLayer(baseLayerRef.current);
    baseLayerRef.current = L.tileLayer(TILE_LAYERS[layer].url, {
      attribution: TILE_LAYERS[layer].attribution,
    }).addTo(map);

    if (labelsLayerRef.current) {
      labelsLayerRef.current.clearLayers();
      if (layer === "satellite" && showStreetNames) {
        L.tileLayer(
          "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
          { opacity: 0.9 }
        ).addTo(labelsLayerRef.current);
      }
    }
  }, [layer, showStreetNames]);

  // Render live complaint markers
  useEffect(() => {
    const group = complaintsLayerRef.current;
    if (!group) return;
    group.clearLayers();

    complaints
      .filter((c) => typeof c.lat === "number" && typeof c.lng === "number")
      .forEach((item) => {
        const color = getStatusColor(item.status);
        const statusKey = STATUS_KEY_MAP[item.status];
        const statusText = statusKey ? t(statusKey) : STATUS_LABELS[item.status] || item.status;
        const marker = L.circleMarker([item.lat, item.lng], {
          radius: 8,
          color: "#FFFFFF",
          weight: 2,
          fillColor: color,
          fillOpacity: 0.9,
        });
        marker.bindPopup(
          `<strong>${item.refNumber}</strong><br/>${item.title}<br/><small>${statusText}</small>`
        );
        marker.addTo(group);
      });
  }, [complaints, t]);

  // Sync active user pin + accuracy radius circle
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!pin) {
      if (pinMarkerRef.current) {
        map.removeLayer(pinMarkerRef.current);
        pinMarkerRef.current = null;
      }
      if (accuracyCircleRef.current) {
        map.removeLayer(accuracyCircleRef.current);
        accuracyCircleRef.current = null;
      }
      return;
    }

    if (pinMarkerRef.current) {
      pinMarkerRef.current.setLatLng([pin.lat, pin.lng]);
    } else {
      pinMarkerRef.current = L.marker([pin.lat, pin.lng], { draggable: true }).addTo(map);
      pinMarkerRef.current.on("dragend", () => {
        const pos = pinMarkerRef.current.getLatLng();
        const nextLat = Number(pos.lat.toFixed(6));
        const nextLng = Number(pos.lng.toFixed(6));
        setPin((prev) => ({ lat: nextLat, lng: nextLng, accuracy: prev?.accuracy ?? null }));
        setManualLat(String(nextLat));
        setManualLng(String(nextLng));
      });
    }

    if (typeof pin.accuracy === "number" && pin.accuracy > 0) {
      if (accuracyCircleRef.current) {
        accuracyCircleRef.current.setLatLng([pin.lat, pin.lng]).setRadius(pin.accuracy);
      } else {
        accuracyCircleRef.current = L.circle([pin.lat, pin.lng], {
          radius: pin.accuracy,
          color: "#2D6A4F",
          weight: 1.5,
          fillColor: "#52B788",
          fillOpacity: 0.18,
        }).addTo(map);
      }
    } else if (accuracyCircleRef.current) {
      map.removeLayer(accuracyCircleRef.current);
      accuracyCircleRef.current = null;
    }
  }, [pin]);

  function handleUseMyLocation() {
    if (!navigator.geolocation) {
      setStatusMsg("Geolocation is not supported by your browser.");
      return;
    }
    setLocating(true);
    setStatusMsg("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const nextLat = Number(pos.coords.latitude.toFixed(6));
        const nextLng = Number(pos.coords.longitude.toFixed(6));
        const accuracy = Math.round(pos.coords.accuracy || 0);
        setPin({ lat: nextLat, lng: nextLng, accuracy });
        setManualLat(String(nextLat));
        setManualLng(String(nextLng));
        mapRef.current?.setView([nextLat, nextLng], 16);
      },
      (err) => {
        setLocating(false);
        setStatusMsg(
          err.code === 1
            ? "Location permission denied."
            : "Could not detect your current location."
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function handleSearch() {
    const q = searchText.trim();
    if (!q) return;
    setSearching(true);
    setStatusMsg("");
    try {
      const res = await fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=1`
      );
      const data = await res.json();
      const feature = data?.features?.[0];
      if (!feature?.geometry?.coordinates) {
        setStatusMsg("No matching place found.");
      } else {
        const [foundLng, foundLat] = feature.geometry.coordinates;
        const nextLat = Number(foundLat.toFixed(6));
        const nextLng = Number(foundLng.toFixed(6));
        setPin({ lat: nextLat, lng: nextLng, accuracy: null });
        setManualLat(String(nextLat));
        setManualLng(String(nextLng));
        if (feature.properties?.name) {
          setAddress(feature.properties.name);
        }
        mapRef.current?.setView([nextLat, nextLng], 16);
      }
    } catch {
      setStatusMsg("Search failed. Check your connection.");
    } finally {
      setSearching(false);
    }
  }

  async function handleReverseGeocode(mode) {
    if (!pin) {
      setStatusMsg("Drop or locate a pin first.");
      return;
    }
    setReverseLoading(true);
    setStatusMsg("");
    const latRounded = Number(pin.lat.toFixed(3));
    const lngRounded = Number(pin.lng.toFixed(3));
    try {
      const res = await fetch(
        `https://photon.komoot.io/reverse?lat=${latRounded}&lon=${lngRounded}`
      );
      const data = await res.json();
      const props = data?.features?.[0]?.properties || {};
      const formatted =
        mode === "street"
          ? props.street || props.name || "Nearby street not indexed"
          : [props.name, props.street, props.city, props.state].filter(Boolean).join(", ") ||
            "No mapped address found";
      setAddress(formatted);
    } catch {
      setStatusMsg("Could not fetch nearby place details.");
    } finally {
      setReverseLoading(false);
    }
  }

  function handleApplyCoords() {
    const parsedLat = parseFloat(manualLat);
    const parsedLng = parseFloat(manualLng);
    if (Number.isNaN(parsedLat) || Number.isNaN(parsedLng)) {
      setStatusMsg("Enter valid latitude and longitude values.");
      return;
    }
    setPin({ lat: parsedLat, lng: parsedLng, accuracy: null });
    mapRef.current?.setView([parsedLat, parsedLng], 16);
  }

  function handleReportAtPin() {
    const params = new URLSearchParams();
    if (pin) {
      params.set("lat", String(pin.lat));
      params.set("lng", String(pin.lng));
    }
    if (address.trim()) {
      params.set("address", address.trim());
    }
    navigate(`/citizen${params.toString() ? `?${params.toString()}` : ""}`);
  }

  function handleTrackSubmit(e) {
    e.preventDefault();
    const clean = trackRef.trim();
    navigate(clean ? `/track?ref=${encodeURIComponent(clean)}` : "/track");
  }

  function getLocalizedStatus(status) {
    const key = STATUS_KEY_MAP[status];
    return key ? t(key) : STATUS_LABELS[status] || status;
  }

  return (
    <AppShell title={t("map")}>
      <div style={{ maxWidth: 1120, margin: "0 auto", padding: "22px 24px 32px" }}>
        {/* Map Card */}
        <section
          style={{
            background: "#FFFFFF",
            border: "1px solid #EAE5D9",
            borderRadius: 16,
            padding: 22,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              flexWrap: "wrap",
              marginBottom: 14,
            }}
          >
            <div style={{ fontWeight: 700, fontSize: 16, color: "#14261E" }}>
              ⌖ {t("issueLocation")}
            </div>
            <button
              type="button"
              onClick={handleUseMyLocation}
              disabled={locating}
              style={{
                background: "#1B4D38",
                color: "#FFFFFF",
                border: "none",
                borderRadius: 8,
                padding: "9px 16px",
                fontSize: 13,
                fontWeight: 600,
                cursor: locating ? "wait" : "pointer",
              }}
            >
              {locating ? t("locating") : `⌖ ${t("useMyLocation")}`}
            </button>
          </div>

          {/* Search Bar */}
          <div style={{ display: "flex", gap: 8, marginBottom: 6 }}>
            <input
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleSearch();
                }
              }}
              placeholder={t("searchPlacePlaceholder")}
              style={{
                flex: 1,
                padding: "10px 14px",
                borderRadius: 8,
                border: "1px solid #D6CFC0",
                fontSize: 13,
              }}
            />
            <button
              type="button"
              onClick={handleSearch}
              disabled={searching}
              style={{
                background: "#1B4D38",
                color: "#FFFFFF",
                border: "none",
                borderRadius: 8,
                padding: "0 18px",
                fontSize: 13,
                fontWeight: 600,
                cursor: searching ? "wait" : "pointer",
              }}
            >
              {searching ? "..." : `🔍 ${t("search")}`}
            </button>
          </div>

          <div style={{ fontSize: 11, color: "#6B7A72", lineHeight: 1.5, marginBottom: 14 }}>
            {t("photonSearchNote")}
          </div>

          {/* Toolbar */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              flexWrap: "wrap",
              marginBottom: 10,
            }}
          >
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              {[
                { id: "streets", label: t("streets") },
                { id: "satellite", label: t("satellite") },
              ].map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setLayer(mode.id)}
                  style={{
                    padding: "6px 14px",
                    borderRadius: 8,
                    border: layer === mode.id ? "1px solid #1B4D38" : "1px solid #D6CFC0",
                    background: layer === mode.id ? "#1B4D38" : "#FFFFFF",
                    color: layer === mode.id ? "#FFFFFF" : "#1B4D38",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 12,
                  color: "#14261E",
                }}
              >
                <input
                  type="checkbox"
                  checked={showStreetNames}
                  onChange={(e) => setShowStreetNames(e.target.checked)}
                />
                {t("streetNames")}
              </label>

              <button
                type="button"
                onClick={() => {
                  if (pin) {
                    mapRef.current?.setView([pin.lat, pin.lng], 16);
                  } else {
                    mapRef.current?.setView(DEFAULT_CENTER, 13);
                  }
                }}
                style={{
                  background: "#F4F6F4",
                  color: "#1B4D38",
                  border: "1px solid #DCE5DF",
                  borderRadius: 8,
                  padding: "5px 12px",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {t("recenter")}
              </button>
            </div>
          </div>

          {statusMsg && (
            <div style={{ fontSize: 12, color: "var(--color-blood-red)", marginBottom: 8 }}>
              {statusMsg}
            </div>
          )}

          {/* Leaflet Canvas */}
          <div
            ref={containerRef}
            style={{
              width: "100%",
              height: 410,
              borderRadius: 10,
              border: "1px solid #E5DEC9",
              overflow: "hidden",
            }}
          />

          {/* Coordinates + Hints */}
          <div style={{ marginTop: 10, fontSize: 12, color: "#3A4A42" }}>
            {pin ? (
              <strong>
                {pin.lat}, {pin.lng}
                {typeof pin.accuracy === "number" && pin.accuracy > 0
                  ? ` · ±${pin.accuracy} m`
                  : ""}
              </strong>
            ) : (
              <span>{t("reportCardHint")}</span>
            )}
          </div>
          <div style={{ fontSize: 12, color: "#6B7A72", marginTop: 2 }}>
            {t("dragMapHint")}
          </div>

          {/* Address Field */}
          <label style={{ display: "block", marginTop: 14 }}>
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6, color: "#14261E" }}>
              {t("addressLabel")}
            </div>
            <textarea
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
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

          {/* Reverse Geocoding Helpers */}
          <div style={{ marginTop: 12, display: "grid", gap: 8, fontSize: 12 }}>
            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <button
                type="button"
                disabled={reverseLoading}
                onClick={() => handleReverseGeocode("address")}
                style={{
                  background: "none",
                  border: "none",
                  padding: 0,
                  color: "#1B4D38",
                  fontWeight: 700,
                  textDecoration: "underline",
                  cursor: "pointer",
                }}
              >
                {t("findMappedAddresses")}
              </button>
              <span style={{ color: "#6B7A72" }}>{t("findMappedHint")}</span>
            </div>

            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <button
                type="button"
                disabled={reverseLoading}
                onClick={() => handleReverseGeocode("street")}
                style={{
                  background: "none",
                  border: "none",
                  padding: 0,
                  color: "#1B4D38",
                  fontWeight: 700,
                  textDecoration: "underline",
                  cursor: "pointer",
                }}
              >
                {t("findNearbyStreets")}
              </button>
              <span style={{ color: "#6B7A72" }}>{t("findNearbyHint")}</span>
            </div>

            {pin && typeof pin.accuracy === "number" && pin.accuracy > 100 && (
              <div style={{ color: "#14261E", fontWeight: 600 }}>
                {t("wideAccuracyHint")}
              </div>
            )}
          </div>

          {/* Bottom Map Action Row */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 10,
              marginTop: 14,
              flexWrap: "wrap",
            }}
          >
            <button
              type="button"
              onClick={() => setShowCoords((v) => !v)}
              style={{
                background: "#EAF2EC",
                color: "#1B4D38",
                border: "none",
                borderRadius: 8,
                padding: "7px 14px",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {showCoords ? `▾ ${t("enterCoordinates")}` : `▸ ${t("enterCoordinates")}`}
            </button>

            <button
              type="button"
              onClick={() => {
                setPin(null);
                setManualLat("");
                setManualLng("");
              }}
              style={{
                background: "#F4F6F4",
                color: "#14261E",
                border: "1px solid #DCE5DF",
                borderRadius: 8,
                padding: "7px 14px",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {t("removePin")}
            </button>
          </div>

          {showCoords && (
            <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
              <input
                value={manualLat}
                onChange={(e) => setManualLat(e.target.value)}
                placeholder="Latitude"
                style={{ width: 150, padding: "8px 10px", borderRadius: 8, border: "1px solid #D6CFC0" }}
              />
              <input
                value={manualLng}
                onChange={(e) => setManualLng(e.target.value)}
                placeholder="Longitude"
                style={{ width: 150, padding: "8px 10px", borderRadius: 8, border: "1px solid #D6CFC0" }}
              />
              <button
                type="button"
                onClick={handleApplyCoords}
                style={{
                  background: "#1B4D38",
                  color: "#FFFFFF",
                  border: "none",
                  borderRadius: 8,
                  padding: "8px 14px",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {t("apply")}
              </button>
            </div>
          )}
        </section>

        {/* Report at this pin */}
        <div style={{ marginTop: 16 }}>
          <button
            type="button"
            onClick={handleReportAtPin}
            style={{
              background: "#1B4D38",
              color: "#FFFFFF",
              border: "none",
              borderRadius: 10,
              padding: "11px 20px",
              fontSize: 14,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {t("reportAtPin")}
          </button>
        </div>

        {/* Recent Reports */}
        <section style={{ marginTop: 24 }}>
          {loading ? (
            <div style={{ color: "#5C6B63", fontSize: 14 }}>{t("loadingReports")}</div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
                gap: 14,
              }}
            >
              {complaints.slice(0, 3).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(`/track?ref=${encodeURIComponent(item.refNumber || "")}`)}
                  style={{
                    textAlign: "left",
                    background: "#FFFFFF",
                    border: "1px solid #EAE5D9",
                    borderRadius: 14,
                    padding: 16,
                    cursor: "pointer",
                  }}
                >
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#1B4D38" }}>
                    {item.refNumber} • {getLocalizedStatus(item.status)}
                  </div>
                  <div style={{ fontWeight: 700, marginTop: 4, color: "#14261E" }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: 12, color: "#6B7A72", marginTop: 4 }}>
                    {item.wardId} {item.locationLabel ? `• ${item.locationLabel}` : ""}
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Track a Complaint Bar */}
        <section
          style={{
            marginTop: 26,
            background: "#FFFFFF",
            border: "1px solid #EAE5D9",
            borderRadius: 16,
            padding: "22px 26px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 20,
            flexWrap: "wrap",
          }}
        >
          <div>
            <h3 style={{ margin: "0 0 4px", fontSize: 20, fontFamily: "Georgia, serif", color: "#14261E" }}>
              {t("trackComplaint")}
            </h3>
            <p style={{ margin: 0, fontSize: 13, color: "#5C6B63" }}>
              {t("trackSubtitle")}
            </p>
          </div>
          <form onSubmit={handleTrackSubmit} style={{ display: "flex", gap: 10, flex: "1 1 300px", maxWidth: 440 }}>
            <input
              value={trackRef}
              onChange={(e) => setTrackRef(e.target.value)}
              placeholder="CS-..."
              style={{ flex: 1, padding: "10px 14px", borderRadius: 10, border: "1px solid #D6CFC0" }}
            />
            <button
              type="submit"
              style={{
                background: "#1B4D38",
                color: "#FFFFFF",
                border: "none",
                borderRadius: 10,
                padding: "0 18px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              🔍 {t("search")}
            </button>
          </form>
        </section>
      </div>
    </AppShell>
  );
}