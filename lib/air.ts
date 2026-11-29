export type AirReading = {
  latitude: number;
  longitude: number;
  timezone: string;
  updatedAt: string;
  current: {
    aqi: number;
    pm25: number | null;
    pm10: number | null;
    no2: number | null;
    so2: number | null;
    co: number | null;
    o3: number | null;
    temperature: number | null;
    humidity: number | null;
    windSpeed: number | null;
  };
  hourly: Array<{ time: string; aqi: number | null; pm25: number | null }>;
  history: Array<{ date: string; aqi: number | null; pm25: number | null }>;
  daily: Array<{ date: string; aqi: number | null; pm25: number | null }>;
  source: "Open-Meteo";
};

export type Location = {
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
};

export function aqiCategory(aqi: number) {
  if (aqi <= 50) return { label: "Good", tone: "good" };
  if (aqi <= 100) return { label: "Moderate", tone: "moderate" };
  if (aqi <= 150) return { label: "Poor", tone: "poor" };
  if (aqi <= 200) return { label: "Very poor", tone: "very-poor" };
  return { label: "Severe", tone: "severe" };
}

export function formatLocation(location: Location) {
  return [location.name, location.admin1, location.country]
    .filter(Boolean)
    .join(", ");
}

export function isLocation(value: unknown): value is Location {
  if (!value || typeof value !== "object") return false;
  const place = value as Record<string, unknown>;
  return (
    typeof place.name === "string" &&
    place.name.trim().length > 0 &&
    place.name.length <= 160 &&
    typeof place.latitude === "number" &&
    Number.isFinite(place.latitude) &&
    place.latitude >= -90 &&
    place.latitude <= 90 &&
    typeof place.longitude === "number" &&
    Number.isFinite(place.longitude) &&
    place.longitude >= -180 &&
    place.longitude <= 180
  );
}

export function formatPollutant(value: number | null, digits = 1) {
  return typeof value === "number" && Number.isFinite(value)
    ? value.toFixed(digits)
    : "—";
}
