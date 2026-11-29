"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { aqiCategory, isLocation, type AirReading, type Location } from "@/lib/air";

type AlertThreshold = 50 | 100 | 150 | 200;
type AlertPermission = NotificationPermission | "unsupported";

type AirState = {
  location: Location;
  reading: AirReading | null;
  loading: boolean;
  error: string | null;
  updatedAt: Date | null;
  setLocation: (location: Location) => void;
  refresh: () => void;
  locateMe: () => void;
  locating: boolean;
  alertThreshold: AlertThreshold;
  alertsEnabled: boolean;
  alertPermission: AlertPermission;
  setAlertPreferences: (
    enabled: boolean,
    threshold: AlertThreshold,
  ) => Promise<{ enabled: boolean; permission: AlertPermission }>;
};

const initialLocation: Location = {
  name: "New York",
  latitude: 40.7128,
  longitude: -74.006,
  country: "United States",
};

const AirContext = createContext<AirState | null>(null);

export function AirProvider({ children }: { children: React.ReactNode }) {
  const [location, setLocationState] = useState(initialLocation);
  const [reading, setReading] = useState<AirReading | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [locating, setLocating] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const [alertThreshold, setAlertThreshold] = useState<AlertThreshold>(100);
  const [alertsEnabled, setAlertsEnabled] = useState(false);
  const [alertPermission, setAlertPermission] = useState<AlertPermission>("default");
  const [alertSettingsLoaded, setAlertSettingsLoaded] = useState(false);
  const lastNotified = useRef("");

  const setLocation = useCallback((next: Location) => {
    if (!isLocation(next)) {
      throw new Error("Cannot select a location with invalid coordinates.");
    }
    if (
      next.latitude === location.latitude &&
      next.longitude === location.longitude &&
      next.name === location.name
    ) {
      return;
    }
    setLocationState(next);
    setReading(null);
    setUpdatedAt(null);
    setLoading(true);
    setError(null);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("aeris-location", JSON.stringify(next));
    }
  }, [location]);

  const refresh = useCallback(() => setRefreshKey((key) => key + 1), []);

  const locateMe = useCallback(() => {
    if (!navigator.geolocation) {
      setError("Location access is not available in this browser.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          name: "Your location",
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setError(null);
        setLocating(false);
      },
      (geoError) => {
        setError(
          geoError.code === geoError.PERMISSION_DENIED
            ? "Location permission was denied. Search for a city instead."
            : "Could not determine your location. Please try again or search for a city.",
        );
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  }, [setLocation]);

  const setAlertPreferences = useCallback(
    async (enabled: boolean, threshold: AlertThreshold) => {
      let permission: AlertPermission =
        "Notification" in window ? Notification.permission : "unsupported";
      if (enabled && permission === "default") {
        permission = await Notification.requestPermission();
      }
      const effectiveEnabled = enabled && permission === "granted";
      const preferences = { enabled: effectiveEnabled, threshold };
      window.localStorage.setItem("aeris-alert-settings", JSON.stringify(preferences));
      setAlertThreshold(threshold);
      setAlertsEnabled(effectiveEnabled);
      setAlertPermission(permission);
      return { enabled: effectiveEnabled, permission };
    },
    [],
  );

  useEffect(() => {
    const currentNotificationPermission: AlertPermission =
      "Notification" in window ? Notification.permission : "unsupported";
    const saved = window.localStorage.getItem("aeris-location");
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Location;
        if (isLocation(parsed)) {
          setLocationState(parsed);
        } else {
          window.localStorage.removeItem("aeris-location");
        }
      } catch {
        window.localStorage.removeItem("aeris-location");
      }
    }
    const savedAlerts = window.localStorage.getItem("aeris-alert-settings");
    if (savedAlerts) {
      try {
        const parsed = JSON.parse(savedAlerts) as { enabled?: unknown; threshold?: unknown };
        const threshold = parsed.threshold;
        if (
          parsed.enabled === true &&
          (threshold === 50 || threshold === 100 || threshold === 150 || threshold === 200)
        ) {
          setAlertsEnabled(currentNotificationPermission === "granted");
          setAlertThreshold(threshold);
          if (currentNotificationPermission !== "granted") {
            window.localStorage.setItem(
              "aeris-alert-settings",
              JSON.stringify({ enabled: false, threshold }),
            );
          }
        } else if (
          threshold === 50 ||
          threshold === 100 ||
          threshold === 150 ||
          threshold === 200
        ) {
          setAlertThreshold(threshold);
        } else {
          window.localStorage.removeItem("aeris-alert-settings");
        }
      } catch {
        window.localStorage.removeItem("aeris-alert-settings");
      }
    }
    setAlertPermission(currentNotificationPermission);
    setAlertSettingsLoaded(true);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const controller = new AbortController();
    let active = true;
    let timedOut = false;
    const timeout = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 20000);
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          latitude: String(location.latitude),
          longitude: String(location.longitude),
        });
        const response = await fetch(`/api/air-quality?${params}`, {
          signal: controller.signal,
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "Unable to load air quality.");
        setReading(data as AirReading);
        setUpdatedAt(new Date());
      } catch (requestError) {
        if (requestError instanceof Error && requestError.name === "AbortError") {
          if (timedOut) setError("The air quality request timed out. Please try again.");
          return;
        }
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load air quality. Please try again.",
        );
      } finally {
        window.clearTimeout(timeout);
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [hydrated, location.latitude, location.longitude, refreshKey]);

  useEffect(() => {
    const timer = window.setInterval(refresh, 15 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  useEffect(() => {
    if (!alertSettingsLoaded || !alertsEnabled || !reading) {
      if (!alertsEnabled) lastNotified.current = "";
      return;
    }
    if (reading.current.aqi < alertThreshold) {
      lastNotified.current = "";
      return;
    }
    if (alertPermission !== "granted") return;
    const notificationKey = `${location.latitude.toFixed(3)},${location.longitude.toFixed(3)}:${alertThreshold}`;
    if (lastNotified.current === notificationKey) return;
    lastNotified.current = notificationKey;
    try {
      new Notification(`Air quality alert · ${location.name}`, {
        body: `AQI is ${reading.current.aqi} (${aqiCategory(reading.current.aqi).label}), at or above your alert threshold of ${alertThreshold}.`,
        tag: notificationKey,
      });
    } catch (error) {
      lastNotified.current = "";
      console.error("Could not display the AQI browser notification:", error);
    }
  }, [
    alertPermission,
    alertSettingsLoaded,
    alertThreshold,
    alertsEnabled,
    location,
    reading,
  ]);

  const value = useMemo(
    () => ({
      location,
      reading,
      loading,
      error,
      updatedAt,
      setLocation,
      refresh,
      locateMe,
      locating,
      alertThreshold,
      alertsEnabled,
      alertPermission,
      setAlertPreferences,
    }),
    [
      location,
      reading,
      loading,
      error,
      updatedAt,
      setLocation,
      refresh,
      locateMe,
      locating,
      alertThreshold,
      alertsEnabled,
      alertPermission,
      setAlertPreferences,
    ],
  );
  return <AirContext.Provider value={value}>{children}</AirContext.Provider>;
}

export function useAir() {
  const value = useContext(AirContext);
  if (!value) throw new Error("useAir must be used within AirProvider.");
  return value;
}
