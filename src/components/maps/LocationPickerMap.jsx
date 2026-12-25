import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useLanguage } from "../../context/LanguageContext";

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

export default function LocationPickerMap({ lat, lng, onSelect }) {
  const { t } = useLanguage();

  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const tileRef = useRef(null);

  const [layer, setLayer] = useState("streets");
  const [searchText, setSearchText] = useState("");
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState("");
  const [showCoords, setShowCoords] = useState(false);
  const [manualLat, setManualLat] = useState(lat ?? "");
  const [manualLng, setManualLng] = useState(lng ?? "");

  function placeMarker(nextLat, nextLng) {
    const map = mapRef.current;
    if (!map) return;

    if (markerRef.current) {
      markerRef.current.setLatLng([nextLat, nextLng]);
    } else {
      markerRef.current = L.marker([nextLat, nextLng], { draggable: true }).addTo(map);
      markerRef.current.on("dragend", () => {
        const pos = markerRef.current.getLatLng();
        onSelect(Number(pos.lat.toFixed(6)), Number(pos.lng.toFixed(6)));
      });
    }
  }

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialCenter =
      typeof lat === "number" && typeof lng === "number" ? [lat, lng] : DEFAULT_CENTER;

    const map = L.map(containerRef.current).setView(initialCenter, 13);
    tileRef.current = L.tileLayer(TILE_LAYERS.streets.url, {
      attribution: TILE_LAYERS.streets.attribution,
    }).addTo(map);

    map.on("click", (e) => {
      const nextLat = Number(e.latlng.lat.toFixed(6));
      const nextLng = Number(e.latlng.lng.toFixed(6));
      onSelect(nextLat, nextLng);
    });

    mapRef.current = map;

    if (typeof lat === "number" && typeof lng === "number") {
      placeMarker(lat, lng);
    }

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
      tileRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tileRef.current) {
      map.removeLayer(tileRef.current);
    }
    tileRef.current = L.tileLayer(TILE_LAYERS[layer].url, {
      attribution: TILE_LAYERS[layer].attribution,
    }).addTo(map);
  }, [layer]);

  useEffect(() => {
    setManualLat(lat ?? "");
    setManualLng(lng ?? "");
    if (typeof lat === "number" && typeof lng === "number") {
      placeMarker(lat, lng);
    }
  }, [lat, lng]);

  function handleUseMyLocation() {
    if (!navigator.geolocation) {
      setGeoError("Geolocation is not supported by your browser.");
      return;
    }
    setLocating(true);
    setGeoError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const nextLat = Number(pos.coords.latitude.toFixed(6));
        const nextLng = Number(pos.coords.longitude.toFixed(6));
        onSelect(nextLat, nextLng);
        mapRef.current?.setView([nextLat, nextLng], 16);
      },
      (err) => {
        setLocating(false);
        setGeoError(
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
    setGeoError("");
    try {
      const res = await fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=1`
      );
      const data = await res.json();
      const coords = data?.features?.[0]?.geometry?.coordinates;
      if (!coords) {
        setGeoError("No matching place found.");
      } else {
        const [foundLng, foundLat] = coords;
        const nextLat = Number(foundLat.toFixed(6));
        const nextLng = Number(foundLng.toFixed(6));
        onSelect(nextLat, nextLng);
        mapRef.current?.setView([nextLat, nextLng], 16);
      }
    } catch {
      setGeoError("Search failed. Check your internet connection.");
    } finally {
      setSearching(false);
    }
  }

  function applyManualCoords() {
    const parsedLat = parseFloat(manualLat);
    const parsedLng = parseFloat(manualLng);
    if (Number.isNaN(parsedLat) || Number.isNaN(parsedLng)) {
      setGeoError("Enter valid numeric latitude and longitude.");
      return;
    }
    setGeoError("");
    onSelect(Number(parsedLat.toFixed(6)), Number(parsedLng.toFixed(6)));
    mapRef.current?.setView([parsedLat, parsedLng], 16);
  }

  return (
    <div
      style={{
        border: "1px solid #E5DEC9",
        borderRadius: 14,
        padding: 16,
        background: "#FFFFFF",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap",
          marginBottom: 12,
        }}
      >
        <div style={{ fontWeight: 700, color: "#14261E", fontSize: 15 }}>
          📍 {t("issueLocation")}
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
            padding: "8px 14px",
            fontSize: 13,
            fontWeight: 600,
            cursor: locating ? "wait" : "pointer",
          }}
        >
          {locating ? t("locating") : `⌖ ${t("useMyLocation")}`}
        </button>
      </div>

      {/* Photon / OSM Search */}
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
            padding: "9px 12px",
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
            padding: "0 16px",
            fontSize: 13,
            fontWeight: 600,
            cursor: searching ? "wait" : "pointer",
          }}
        >
          {searching ? "..." : `🔍 ${t("search")}`}
        </button>
      </div>

      <div style={{ fontSize: 11, color: "#6B7A72", marginBottom: 12 }}>
        {t("photonSearchNote")}
      </div>

      {/* Layer toggle */}
      <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
        {[
          { id: "streets", label: t("streets") },
          { id: "satellite", label: t("satellite") },
        ].map((mode) => (
          <button
            key={mode.id}
            type="button"
            onClick={() => setLayer(mode.id)}
            style={{
              padding: "5px 12px",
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

      {geoError && (
        <div style={{ fontSize: 12, color: "var(--color-blood-red)", marginBottom: 8 }}>
          {geoError}
        </div>
      )}

      <div
        ref={containerRef}
        style={{
          width: "100%",
          height: 300,
          borderRadius: 10,
          border: "1px solid #E5DEC9",
          overflow: "hidden",
        }}
      />

      <div style={{ fontSize: 12, color: "#6B7A72", marginTop: 8 }}>
        {t("dragMapHint")}
      </div>

      <button
        type="button"
        onClick={() => setShowCoords((v) => !v)}
        style={{
          marginTop: 10,
          background: "#EAF2EC",
          color: "#1B4D38",
          border: "none",
          borderRadius: 8,
          padding: "6px 12px",
          fontSize: 12,
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        {showCoords ? `▾ ${t("enterCoordinates")}` : `▸ ${t("enterCoordinates")}`}
      </button>

      {showCoords && (
        <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
          <input
            value={manualLat}
            onChange={(e) => setManualLat(e.target.value)}
            placeholder="Latitude"
            style={{
              width: 150,
              padding: "7px 10px",
              borderRadius: 8,
              border: "1px solid #D6CFC0",
              fontSize: 13,
            }}
          />
          <input
            value={manualLng}
            onChange={(e) => setManualLng(e.target.value)}
            placeholder="Longitude"
            style={{
              width: 150,
              padding: "7px 10px",
              borderRadius: 8,
              border: "1px solid #D6CFC0",
              fontSize: 13,
            }}
          />
          <button
            type="button"
            onClick={applyManualCoords}
            style={{
              background: "#1B4D38",
              color: "#FFFFFF",
              border: "none",
              borderRadius: 8,
              padding: "7px 14px",
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {t("apply")}
          </button>
        </div>
      )}
    </div>
  );
}