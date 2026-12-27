export const SITE = "https://city-seva.vercel.app";
export const REPO = "https://github.com/skartechrakesh/cityseva";
export const APK = `${REPO}/raw/main/releases/CitySeva-1.3-release.apk`;
export const APK_OLD = `${REPO}/raw/main/releases/CitySeva-1.2-release.apk`;
export const APK_SHA = "0cc40239b2b7bdeab58cc7eddb5ce022b27ece7c2ab14591aa4228c537b09e29";
export const to = (path: string) => `${SITE}/#${path}`;

export type Category = "roads" | "garbage" | "streetlights" | "drainage" | "water";

/** Order matches the camera stops in lib/city.ts */
export const STOPS: {
  id: Category; name: string; dept: string; problem: string; fixed: string; text: string; cta: string;
}[] = [
  { id: "roads", name: "Roads and potholes", dept: "Roads & Engineering", problem: "Pothole reported", fixed: "Road patched",
    text: "Potholes, cracked asphalt, broken footpaths and dividers.", cta: "Report a road" },
  { id: "garbage", name: "Overflowing garbage", dept: "Sanitation", problem: "Bin overflowing", fixed: "Bin cleared",
    text: "Full bins, dumped waste and litter that nobody has collected.", cta: "Report garbage" },
  { id: "streetlights", name: "Streetlights", dept: "Electrical", problem: "Lamp out", fixed: "Lamp working",
    text: "Dark lamps, damaged poles and stretches of road with no light.", cta: "Report a streetlight" },
  { id: "drainage", name: "Drainage and flooding", dept: "Drainage", problem: "Street flooded", fixed: "Drain flowing",
    text: "Blocked drains, sewage overflow and water standing on the street.", cta: "Report a drain" },
  { id: "water", name: "Water leakage", dept: "Water Supply", problem: "Pipe leaking", fixed: "Pipe sealed",
    text: "Burst pipes, leaking taps and supply lines running to waste.", cta: "Report a leak" },
];

/** Same keyword rules as the "Suggest a category" button on the live report form. */
export function guessCategory(text: string): Category | null {
  const s = text.toLowerCase();
  if (/pothole|road|asphalt|crack|footpath|divider/.test(s)) return "roads";
  if (/garbage|trash|waste|dump|bin|litter/.test(s)) return "garbage";
  if (/light|lamp|dark|bulb|pole/.test(s)) return "streetlights";
  if (/drain|sewage|gutter|manhole|overflow|flood/.test(s)) return "drainage";
  if (/water|pipe|leak|tap|supply/.test(s)) return "water";
  return null;
}

export const WARDS = [
  { id: 1, name: "Market Area", x: 40, y: 45 },
  { id: 4, name: "Canal Road", x: 63, y: 27 },
  { id: 8, name: "Bus Stand", x: 84, y: 63 },
  { id: 12, name: "Main Chowk", x: 17, y: 16 },
  { id: 15, name: "Housing Board", x: 24, y: 82 },
];
