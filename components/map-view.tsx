"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Info, LocateFixed, MapPin, MousePointer2 } from "lucide-react";
import { useAir } from "@/components/air-provider";
import { aqiCategory, formatPollutant, type AirReading } from "@/lib/air";

const InteractiveMap = dynamic(() => import("@/components/interactive-map"), {
  ssr: false,
  loading: () => <div className="grid min-h-[410px] animate-pulse place-items-center rounded-2xl bg-[#eef3ef] text-[12px] text-[#839087]">Loading map…</div>,
});

export function MapView() {
  const { location, reading, loading } = useAir();
  const [inspected, setInspected] = useState<AirReading | null>(null);
  const [pendingPoint, setPendingPoint] = useState<{ latitude: number; longitude: number } | null>(null);
  const [inspectLoading, setInspectLoading] = useState(false);
  const [inspectError, setInspectError] = useState("");
  const activeRequest = useRef<AbortController | null>(null);

  useEffect(() => {
    activeRequest.current?.abort();
    setInspected(null);
    setPendingPoint(null);
    setInspectError("");
    setInspectLoading(false);
  }, [location.latitude, location.longitude]);

  useEffect(() => () => activeRequest.current?.abort(), []);

  async function inspectPoint(latitude: number, longitude: number) {
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    setInspected(null);
    setPendingPoint({ latitude, longitude });
    setInspectLoading(true);
    setInspectError("");
    try {
      const params = new URLSearchParams({ latitude: String(latitude), longitude: String(longitude) });
      const response = await fetch(`/api/air-quality?${params}`, { signal: controller.signal });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not load readings for this point.");
      setInspected(data as AirReading);
      setPendingPoint(null);
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setInspectError(error instanceof Error ? error.message : "Could not load readings for this point.");
    } finally {
      if (activeRequest.current === controller) setInspectLoading(false);
    }
  }

  const selected = inspected ?? (pendingPoint ? null : reading);
  const selectionPoint = inspected ?? pendingPoint;
  const category = selected ? aqiCategory(selected.current.aqi) : null;
  return (
    <div className="space-y-6">
      <section>
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#eaf5ee] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[1px] text-[#287858] dark:bg-[#20332a]"><MapPin size={11} /> Explore local air</div>
        <h1 className="font-display text-[27px] font-extrabold tracking-[-1px] sm:text-[32px]">Air quality, on the map.</h1>
        <p className="mt-1.5 text-[12px] text-[#818d85]">Select any point to query current air quality for that location.</p>
      </section>
      <div className="grid gap-5 xl:grid-cols-[1fr_280px]">
        <div className="card map-shell overflow-hidden p-2">
          <InteractiveMap
            key={`${location.latitude}-${location.longitude}`}
            latitude={location.latitude}
            longitude={location.longitude}
            reading={reading}
            inspected={inspected}
            onMapClick={inspectPoint}
          />
        </div>
        <aside className="space-y-4">
          <div className="card p-5">
            <div className="mb-4 flex items-center justify-between"><h2 className="font-display text-[14px] font-extrabold">Selected location</h2><span className="rounded-lg bg-[#edf6ef] p-2 text-[#348260] dark:bg-[#26372e]"><MapPin size={15} /></span></div>
            <p className="text-[12px] font-semibold">{selectionPoint ? "Map selection" : location.name}</p>
            <p className="mt-1 text-[10px] text-[#8b9690]">
              {selectionPoint
                ? `${selectionPoint.latitude.toFixed(3)}°, ${selectionPoint.longitude.toFixed(3)}°`
                : `${location.latitude.toFixed(3)}°, ${location.longitude.toFixed(3)}°`}
            </p>
            <div className="my-4 h-px bg-[#edf1ee]" />
            {inspectLoading || (loading && !selected) ? (
              <div className="h-[68px] animate-pulse rounded-xl bg-[#f0f3f0] dark:bg-[#26372e]" />
            ) : category ? (
              <>
                <div className="flex items-end gap-2"><span className="font-display text-[39px] font-extrabold leading-none tracking-[-2px]">{selected?.current.aqi}</span><span className={`mb-1 rounded-full px-2 py-1 text-[9px] font-bold ${category.tone === "good" ? "bg-[#eaf5ee] text-[#31825b]" : category.tone === "moderate" ? "bg-[#fff4d9] text-[#9b741c]" : "bg-[#fff0e8] text-[#b96340]"}`}>{category.label}</span></div>
                <p className="mt-2 text-[10px] text-[#89958e]">Current modelled estimate · US AQI</p>
                <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-[#edf1ee] pt-3 text-[10px]">
                  {[["PM2.5", selected?.current.pm25], ["PM10", selected?.current.pm10], ["NO₂", selected?.current.no2], ["SO₂", selected?.current.so2], ["CO", selected?.current.co], ["O₃", selected?.current.o3]].map(([label, amount]) => (
                    <div className="flex justify-between gap-2" key={String(label)}><span className="text-[#829087]">{label}</span><span className="font-semibold">{formatPollutant(typeof amount === "number" ? amount : null)}</span></div>
                  ))}
                  <p className="col-span-2 text-[9px] text-[#9aa49e]">Pollutants in µg/m³ · modelled estimate from Open-Meteo</p>
                </div>
              </>
            ) : <p className="text-[11px] text-[#89958e]">{pendingPoint ? "Readings unavailable for this point." : "Readings unavailable."}</p>}
            {inspectError && <p role="alert" className="mt-3 text-[10px] text-[#b25b42]">{inspectError}</p>}
            {inspectLoading && <p className="mt-2 text-[10px] text-[#89958e]">Fetching real-time data…</p>}
          </div>
          <div className="card p-5">
            <div className="mb-4 flex items-center gap-2"><span className="rounded-lg bg-[#f2f7f3] p-2 text-[#6e8d78] dark:bg-[#26372e]"><Info size={14} /></span><h2 className="font-display text-[13px] font-extrabold">AQI key</h2></div>
            <div className="space-y-3">
              {[["Good", "0–50", "#3d9b6b"], ["Moderate", "51–100", "#d9a83b"], ["Poor", "101–150", "#e58a52"], ["Very poor", "151–200", "#cf6559"], ["Severe", "201+", "#a94455"]].map(([label, range, color]) => (
                <div key={label} className="flex items-center justify-between text-[10px]"><span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />{label}</span><span className="text-[#96a099]">{range}</span></div>
              ))}
            </div>
          </div>
          <div className="rounded-xl bg-[#edf5ef] p-4 text-[10px] leading-[1.6] text-[#6e7c72] dark:bg-[#20332a]"><MousePointer2 size={13} className="mb-2 text-[#3d8963]" />Map locations are queried on demand. Color markers show the AQI returned for that exact coordinate.</div>
        </aside>
      </div>
      <div className="flex items-center gap-2 text-[10px] text-[#9aa49e]"><LocateFixed size={12} /> Map tiles © OpenStreetMap contributors · Air quality © Open-Meteo</div>
    </div>
  );
}
