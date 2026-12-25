import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fallback center if location permission is denied or unavailable
const DEFAULT_CENTER = [15.8281, 78.0373];

export default function LocationPickerMap({ lat, lng, onSelect }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState("");

  function placePin(newLat, newLng, zoomLevel = 16) {
    const map = mapRef.current;
    if (!map) return;

    const roundedLat = Number(newLat.toFixed(6));
    const roundedLng = Number(newLng.toFixed(6));

    if (markerRef.current) {
      markerRef.current.setLatLng([roundedLat, roundedLng]);
    } else {
      markerRef.current = L.circleMarker([roundedLat, roundedLng], {
        radius: 8,
        color: "#1B4332",
        fillColor: "#D4A373",
        fillOpacity: 0.9,
        weight: 2,
      }).addTo(map);
    }

    map.setView([roundedLat, roundedLng], zoomLevel);
    onSelect?.(roundedLat, roundedLng);
  }

  function handleLocateMe() {
    if (!navigator.geolocation) {
      setGeoError("Geolocation is not supported by your browser.");
      return;
    }

    setLocating(true);
    setGeoError("");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        placePin(pos.coords.latitude, pos.coords.longitude, 16);
      },
      (err) => {
        setLocating(false);
        setGeoError(
          err.code === 1
            ? "Location permission denied. Click on the map to drop a pin manually."
            : "Could not get current location. Click on the map to pin manually."
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialCenter =
      lat != null && lng != null ? [lat, lng] : DEFAULT_CENTER;

    const map = L.map(containerRef.current).setView(initialCenter, 13);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);

    map.on("click", (e) => {
      placePin(e.latlng.lat, e.latlng.lng, map.getZoom());
    });

    mapRef.current = map;

    // Auto-center on current location if no pin is set yet
    if (lat == null && lng == null && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          if (mapRef.current) {
            placePin(pos.coords.latitude, pos.coords.longitude, 16);
          }
        },
        () => {
          // Silently stay on DEFAULT_CENTER if denied on initial load
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    }

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  // Sync marker if coordinates are cleared from outside (e.g., after submit)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (lat == null || lng == null) {
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
      return;
    }

    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    } else {
      markerRef.current = L.circleMarker([lat, lng], {
        radius: 8,
        color: "#1B4332",
        fillColor: "#D4A373",
        fillOpacity: 0.9,
        weight: 2,
      }).addTo(map);
    }
  }, [lat, lng]);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <button
          type="button"
          onClick={handleLocateMe}
          disabled={locating}
          style={{
            background: "var(--color-cream)",
            color: "var(--color-forest)",
            border: "1px solid var(--color-forest)",
            borderRadius: 6,
            padding: "5px 10px",
            fontSize: 12,
            fontWeight: 600,
            cursor: locating ? "wait" : "pointer",
          }}
        >
          {locating ? "Locating..." : "Use My Current Location"}
        </button>
        {geoError && (
          <span style={{ fontSize: 12, color: "var(--color-blood-red)" }}>
            {geoError}
          </span>
        )}
      </div>

      <div
        ref={containerRef}
        style={{
          width: "100%",
          height: 240,
          borderRadius: 8,
          border: "1px solid var(--color-border)",
          overflow: "hidden",
        }}
      />
    </div>
  );
}