import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { STATUS_LABELS } from "../constants/statuses";

const DEFAULT_CENTER = [15.8281, 78.0373];

function getStatusColor(status) {
  if (status === "pending" || status === "reopened") return "#9B2226";
  if (status === "assigned" || status === "in_progress") return "#D4A373";
  if (status === "resolved") return "#1B4332";
  return "#52796F";
}

export default function ComplaintsMap({ complaints }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);
  const userMarkerRef = useRef(null);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState("");

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current).setView(DEFAULT_CENTER, 12);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
      userMarkerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    const pinned = complaints.filter(
      (c) => typeof c.lat === "number" && typeof c.lng === "number"
    );

    if (pinned.length === 0) return;

    const bounds = [];

    pinned.forEach((item) => {
      const color = getStatusColor(item.status);
      const marker = L.circleMarker([item.lat, item.lng], {
        radius: 9,
        color: "#FFFFFF",
        weight: 2,
        fillColor: color,
        fillOpacity: 0.92,
      });

      const statusText = STATUS_LABELS[item.status] || item.status;
      marker.bindPopup(`
        <div style="min-width:160px;font-family:sans-serif;">
          <div style="font-weight:700;color:#1B4332;">${item.refNumber}</div>
          <div style="font-weight:600;margin:2px 0;">${item.title}</div>
          <div style="font-size:12px;color:#555;">
            ${item.wardId} • ${item.locationLabel || "No landmark"}
          </div>
          <div style="font-size:12px;margin-top:4px;">
            Status: <strong style="color:${color};">${statusText}</strong>
          </div>
        </div>
      `);

      marker.addTo(layerGroup);
      bounds.push([item.lat, item.lng]);
    });

    if (bounds.length === 1) {
      map.setView(bounds[0], 15);
    } else {
      map.fitBounds(bounds, { padding: [36, 36] });
    }
  }, [complaints]);

  function handleLocateMe() {
    const map = mapRef.current;
    if (!map) return;

    if (!navigator.geolocation) {
      setGeoError("Geolocation is not supported by your browser.");
      return;
    }

    setLocating(true);
    setGeoError("");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const { latitude, longitude } = pos.coords;

        if (userMarkerRef.current) {
          userMarkerRef.current.setLatLng([latitude, longitude]);
        } else {
          userMarkerRef.current = L.circleMarker([latitude, longitude], {
            radius: 10,
            color: "#FFFFFF",
            weight: 3,
            fillColor: "#1D4ED8",
            fillOpacity: 1,
          })
            .bindPopup("<strong>Your Current Location</strong>")
            .addTo(map);
        }

        map.setView([latitude, longitude], 16);
        userMarkerRef.current.openPopup();
      },
      (err) => {
        setLocating(false);
        setGeoError(
          err.code === 1
            ? "Location permission denied."
            : "Could not get your current location."
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  const pinnedCount = complaints.filter(
    (c) => typeof c.lat === "number" && typeof c.lng === "number"
  ).length;

  return (
    <div className="cs-card" style={{ padding: 16, marginBottom: 24 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 10,
          marginBottom: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div style={{ fontWeight: 700, color: "var(--color-forest)" }}>
            Live Issue Map ({pinnedCount} pinned)
          </div>
          <button
            type="button"
            onClick={handleLocateMe}
            disabled={locating}
            style={{
              background: "var(--color-cream)",
              color: "var(--color-forest)",
              border: "1px solid var(--color-forest)",
              borderRadius: 6,
              padding: "4px 10px",
              fontSize: 12,
              fontWeight: 600,
              cursor: locating ? "wait" : "pointer",
            }}
          >
            {locating ? "Locating..." : "Show My GPS"}
          </button>
          {geoError && (
            <span style={{ fontSize: 12, color: "var(--color-blood-red)" }}>
              {geoError}
            </span>
          )}
        </div>

        <div style={{ display: "flex", gap: 12, fontSize: 12, color: "var(--color-muted)" }}>
          <span>
            <strong style={{ color: "#1D4ED8" }}>●</strong> You
          </span>
          <span>
            <strong style={{ color: "#9B2226" }}>●</strong> Pending
          </span>
          <span>
            <strong style={{ color: "#D4A373" }}>●</strong> In Progress
          </span>
          <span>
            <strong style={{ color: "#1B4332" }}>●</strong> Resolved
          </span>
        </div>
      </div>

      <div
        ref={containerRef}
        style={{
          width: "100%",
          height: 300,
          borderRadius: 8,
          border: "1px solid var(--color-border)",
          overflow: "hidden",
        }}
      />
    </div>
  );
}