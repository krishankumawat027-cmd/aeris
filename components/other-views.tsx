"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  BellRing,
  CircleHelp,
  ExternalLink,
  MapPin,
  RefreshCw,
  Shield,
  SlidersHorizontal,
} from "lucide-react";
import { AqiTrendChart } from "@/components/data-charts";
import { useAir } from "@/components/air-provider";
import { aqiCategory, type Location } from "@/lib/air";

export function AnalyticsView() {
  const { reading, loading, location } = useAir();
  const [trendMode, setTrendMode] = useState<"history" | "forecast">("history");
  const pollutantData = useMemo(() => {
    if (!reading) return [];
    return [
      { name: "PM2.5", amount: reading.current.pm25 },
      { name: "PM10", amount: reading.current.pm10 },
      { name: "NO₂", amount: reading.current.no2 },
      { name: "SO₂", amount: reading.current.so2 },
      { name: "CO", amount: reading.current.co },
      { name: "O₃", amount: reading.current.o3 },
    ].filter((item): item is { name: string; amount: number } => typeof item.amount === "number");
  }, [reading]);
  return (
    <div className="space-y-6">
      <section>
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#eaf5ee] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[1px] text-[#287858] dark:bg-[#20332a]">Air quality insights</div>
        <h1 className="font-display text-[27px] font-extrabold tracking-[-1px] sm:text-[32px]">Patterns worth knowing.</h1>
        <p className="mt-1.5 text-[12px] text-[#818d85]">Forecast trends and the pollutant mix for {location.name}.</p>
      </section>
      {reading && <div className="flex items-center gap-2 rounded-xl border border-[#e8eeea] bg-white px-4 py-3 text-[11px] dark:bg-[#1a2721]"><span className="h-2 w-2 rounded-full bg-[#3e9a6e]" /><span className="font-semibold">Current AQI estimate: {reading.current.aqi}</span><span className="text-[#8b9690]">· {aqiCategory(reading.current.aqi).label}</span><span className="ml-auto text-[10px] text-[#9aa49e]">Open-Meteo model</span></div>}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="card p-5 sm:p-6">
          <div className="mb-4"><h2 className="font-display text-[15px] font-extrabold">Next 24 hours</h2><p className="mt-1 text-[10px] text-[#8b9690]">Hourly AQI forecast · estimated values</p></div>
          {reading ? <AqiTrendChart reading={reading} /> : <div className="grid h-[220px] place-items-center text-[11px] text-[#89958e]">{loading ? "Loading forecast…" : "Forecast unavailable"}</div>}
          <p className="mt-3 border-t border-[#edf1ee] pt-3 text-[9px] text-[#9aa49e]">Forecast estimates are modelled; they are not historical observations.</p>
        </div>
        <div className="card p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div><h2 className="font-display text-[15px] font-extrabold">{trendMode === "history" ? "Previous 7 days" : "7-day outlook"}</h2><p className="mt-1 text-[10px] text-[#8b9690]">{trendMode === "history" ? "Daily historical model estimates" : "Daily average AQI forecast"}</p></div>
            <div className="flex rounded-lg bg-[#f2f6f3] p-0.5 dark:bg-[#20332a]" role="group" aria-label="Choose AQI trend period">
              <button onClick={() => setTrendMode("history")} aria-pressed={trendMode === "history"} className={`rounded-md px-2 py-1 text-[9px] font-semibold ${trendMode === "history" ? "bg-white text-[#267956] shadow-sm dark:bg-[#1a2721]" : "text-[#819087]"}`}>History</button>
              <button onClick={() => setTrendMode("forecast")} aria-pressed={trendMode === "forecast"} className={`rounded-md px-2 py-1 text-[9px] font-semibold ${trendMode === "forecast" ? "bg-white text-[#267956] shadow-sm dark:bg-[#1a2721]" : "text-[#819087]"}`}>Forecast</button>
            </div>
          </div>
          {reading ? <AqiTrendChart reading={reading} variant={trendMode === "history" ? "history" : "daily"} /> : <div className="grid h-[220px] place-items-center text-[11px] text-[#89958e]">{loading ? "Loading trends…" : "AQI trends unavailable"}</div>}
          <p className="mt-3 border-t border-[#edf1ee] pt-3 text-[9px] text-[#9aa49e]">{trendMode === "history" ? "Historical values are retrospective model estimates, not readings from a local monitoring station." : "Forecast estimates are modelled; they are not historical observations."}</p>
        </div>
      </div>
      <div className="card p-5 sm:p-6">
        <div className="mb-4"><h2 className="font-display text-[15px] font-extrabold">Current pollutant comparison</h2><p className="mt-1 text-[10px] text-[#8b9690]">Current model estimates in µg/m³ · same units across pollutants</p></div>
        {pollutantData.length ? (
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pollutantData} margin={{ top: 10, right: 12, bottom: 0, left: -12 }}>
                <CartesianGrid stroke="#edf1ee" strokeDasharray="3 5" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: "#87938c", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#98a39c", fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, borderColor: "#e9eeeb", fontSize: 11 }} formatter={(amount) => [`${Number(amount).toFixed(2)} µg/m³`, "Concentration"]} />
                <Bar dataKey="amount" radius={[5, 5, 0, 0]} maxBarSize={48}>
                  {pollutantData.map((item, index) => <Cell key={item.name} fill={["#e48a52", "#d3a454", "#647fbd", "#8f78b9", "#5b9e91", "#cf9c55"][index]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : <div className="grid h-[190px] place-items-center text-[11px] text-[#89958e]">{loading ? "Loading pollutant measurements…" : "Pollutant measurements are unavailable."}</div>}
      </div>
      <div className="flex items-center gap-2 text-[10px] text-[#9aa49e]"><CircleHelp size={13} /> Data and forecasts are provided by Open-Meteo. Historical model data is shown only when available.</div>
    </div>
  );
}

const alertThresholds = [50, 100, 150, 200] as const;
export function AlertsView() {
  const {
    reading,
    location,
    alertThreshold,
    alertsEnabled,
    alertPermission,
    setAlertPreferences,
  } = useAir();
  const [notice, setNotice] = useState("");
  const threshold = alertThreshold;
  const enabled = alertsEnabled;

  async function saveSettings(
    nextEnabled: boolean,
    nextThreshold: (typeof alertThresholds)[number] = threshold,
  ) {
    try {
      const result = await setAlertPreferences(nextEnabled, nextThreshold);
      setNotice(
        result.enabled
          ? "Browser alerts are on for this device."
          : nextEnabled && result.permission !== "granted"
            ? result.permission === "unsupported"
              ? "This browser does not support notifications."
              : "Notification permission is required. You can change it in your browser settings."
            : "Alert preferences saved.",
      );
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not save your alert preferences.");
    }
    window.setTimeout(() => setNotice(""), 5000);
  }

  const status = reading ? aqiCategory(reading.current.aqi) : null;
  return (
    <div className="space-y-6">
      <section>
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#fff4df] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[1px] text-[#99751e]"><BellRing size={11} /> Personal alerts</div>
        <h1 className="font-display text-[27px] font-extrabold tracking-[-1px] sm:text-[32px]">A heads-up when it matters.</h1>
        <p className="mt-1.5 text-[12px] text-[#818d85]">Choose when this browser should notify you about local air quality.</p>
      </section>
      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <section className="card p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#fff4df] text-[#a68127]"><BellRing size={18} /></div>
            <div><h2 className="font-display text-[15px] font-extrabold">AQI threshold alert</h2><p className="mt-1 text-[11px] leading-[1.6] text-[#839087]">Receive a browser notification when the current AQI at your selected location reaches this level.</p></div>
          </div>
          <div className="my-5 border-t border-[#edf1ee]" />
          <span className="text-[11px] font-bold">Notify me from</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {alertThresholds.map((level) => <button key={level} onClick={() => void saveSettings(enabled, level)} aria-pressed={threshold === level} className={`rounded-xl border px-4 py-2.5 text-[11px] font-semibold transition ${threshold === level ? "border-[#358561] bg-[#edf6ef] text-[#267956] dark:bg-[#20332a]" : "border-[#e8ede9] text-[#7b8880] hover:border-[#ccd9cf] dark:border-[#293831]"}`}>{level}+ AQI</button>)}
          </div>
          <p className="mt-3 text-[10px] text-[#98a29c]">US EPA scale · 100 is the start of the unhealthy range for sensitive groups.</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button onClick={() => void saveSettings(true)} className="rounded-xl bg-[#1d7253] px-4 py-2.5 text-[11px] font-bold text-white transition hover:bg-[#165a42]">Enable browser alerts</button>
            <button onClick={() => void saveSettings(false)} className="rounded-xl border border-[#e8ede9] px-4 py-2.5 text-[11px] font-semibold text-[#68766e] hover:bg-[#f7faf7] dark:border-[#293831]">Turn off</button>
          </div>
          {notice && <p role="status" className="mt-3 text-[10px] text-[#438262]">{notice}</p>}
          <p className="mt-4 text-[10px] text-[#9ba49e]">Notifications work while this app is open in this browser. Preferences stay on this device; no email or server notification is sent.</p>
        </section>
        <aside className="space-y-4">
          <div className="card p-5">
            <h2 className="font-display text-[13px] font-extrabold">Current status</h2>
            <div className="mt-4 flex items-center justify-between"><div><p className="text-[10px] text-[#87938c]">{location.name}</p><p className="mt-1 font-display text-[27px] font-extrabold">{reading?.current.aqi ?? "—"} <span className="font-sans text-[10px] font-medium text-[#89958e]">AQI</span></p></div><div className="text-right"><span className="text-[10px] font-bold text-[#448764]">{status?.label ?? "Unavailable"}</span><p className="mt-1 text-[9px] text-[#a0aaa4]">Model estimate</p></div></div>
            <div className="mt-4 flex items-center gap-2 border-t border-[#edf1ee] pt-3 text-[10px] text-[#8b9690]"><span className={`h-2 w-2 rounded-full ${enabled ? "bg-[#49a675]" : "bg-[#c6cec9]"}`} />{enabled ? "Browser notifications enabled" : "Browser notifications off"}{alertPermission === "denied" ? " · permission blocked" : ""}</div>
          </div>
          <div className="rounded-xl bg-[#f1f6f2] p-4 text-[10px] leading-[1.6] text-[#758279] dark:bg-[#20332a]"><Shield size={14} className="mb-2 text-[#4f8d69]" />Your location and alert preferences stay in your browser. We do not store them on a server.</div>
        </aside>
      </div>
    </div>
  );
}

export function SettingsView() {
  const { location, setLocation, locateMe, locating } = useAir();
  const [notice, setNotice] = useState("");
  function resetLocation() {
    const fallback: Location = { name: "New York", latitude: 40.7128, longitude: -74.006, country: "United States" };
    setLocation(fallback);
    setNotice("Location reset to New York. You can search for another city at any time.");
    window.setTimeout(() => setNotice(""), 4500);
  }
  return (
    <div className="space-y-6">
      <section>
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#eaf5ee] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[1px] text-[#287858] dark:bg-[#20332a]"><SlidersHorizontal size={11} /> Your preferences</div>
        <h1 className="font-display text-[27px] font-extrabold tracking-[-1px] sm:text-[32px]">Settings & data.</h1>
        <p className="mt-1.5 text-[12px] text-[#818d85]">Manage your preferred location and learn how data is handled.</p>
      </section>
      <div className="grid max-w-[850px] gap-5">
        <section className="card p-5 sm:p-6">
          <div className="flex items-start gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-[#edf6ef] text-[#438262] dark:bg-[#26372e]"><MapPin size={17} /></div><div><h2 className="font-display text-[14px] font-extrabold">Preferred location</h2><p className="mt-1 text-[11px] text-[#87938c]">Used for dashboard readings, forecasts, and alerts.</p></div></div>
          <div className="ml-[52px] mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f7f9f7] p-3.5 dark:bg-[#17231d]"><div><p className="text-[12px] font-bold">{location.name}</p><p className="mt-1 text-[10px] text-[#8b9690]">{location.latitude.toFixed(4)}°, {location.longitude.toFixed(4)}°{location.country ? ` · ${location.country}` : ""}</p></div><button onClick={locateMe} disabled={locating} className="rounded-lg border border-[#e3eae5] bg-white px-3 py-2 text-[10px] font-semibold text-[#637168] hover:border-[#b8d2c1] dark:border-[#293831] dark:bg-[#1a2721]">{locating ? "Locating…" : "Use my location"}</button></div>
          <div className="ml-[52px] mt-3 flex flex-wrap items-center gap-3"><Link href="/" className="text-[10px] font-bold text-[#267956]">Search for a city on the dashboard <ArrowRight size={11} className="ml-1 inline" /></Link><button onClick={resetLocation} className="text-[10px] font-semibold text-[#89958e] hover:text-[#b25b42]">Reset to default</button></div>
          {notice && <p role="status" className="ml-[52px] mt-3 text-[10px] text-[#438262]">{notice}</p>}
        </section>
        <section className="card p-5 sm:p-6">
          <div className="flex items-start gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-[#f0f4f1] text-[#687c6e] dark:bg-[#26372e]"><RefreshCw size={17} /></div><div><h2 className="font-display text-[14px] font-extrabold">Live data & refresh</h2><p className="mt-1 text-[11px] text-[#87938c]">Air quality and weather are refreshed automatically every 15 minutes.</p></div></div>
          <div className="ml-[52px] mt-4 space-y-2 text-[10px] leading-[1.7] text-[#758279]"><p>• Current conditions, retrospective history, and forecasts are Open-Meteo model estimates, not guaranteed station observations.</p><p>• Geocoding: Open-Meteo Geocoding API. Map tiles: OpenStreetMap.</p><p>• AQI uses the US AQI scale. Historical values and forecast values are labelled separately.</p></div>
        </section>
        <section className="card p-5 sm:p-6">
          <div className="flex items-start gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-[#eef3fb] text-[#657fae]"><Shield size={17} /></div><div><h2 className="font-display text-[14px] font-extrabold">Privacy & AI</h2><p className="mt-1 text-[11px] text-[#87938c]">Your settings stay on this device.</p></div></div>
          <div className="ml-[52px] mt-4 space-y-2 text-[10px] leading-[1.7] text-[#758279]"><p>• Location is requested only when you choose “Use my location.” City searches and preferences are saved in local browser storage.</p><p>• Ask Aeris sends your question and selected coordinates to this app. The server verifies current air data; with OPENAI_API_KEY configured, question and readings are sent to OpenAI.</p><p>• Supabase and user authentication are not configured. Preferences remain on this browser; no cross-device sync is provided.</p></div>
          <Link href="/alerts" className="ml-[52px] mt-4 inline-flex items-center gap-1 text-[10px] font-bold text-[#267956]">Manage notification preferences <ArrowRight size={11} /></Link>
        </section>
        <div className="flex items-center gap-2 text-[10px] text-[#9aa49e]"><ExternalLink size={12} /> <a className="underline underline-offset-2" href="https://open-meteo.com/en/docs/air-quality-api" target="_blank" rel="noreferrer">Open-Meteo API documentation</a></div>
      </div>
    </div>
  );
}
