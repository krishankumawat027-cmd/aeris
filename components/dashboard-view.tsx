"use client";

import Link from "next/link";
import {
  ArrowRight,
  Check,
  ChevronRight,
  CircleHelp,
  Cloud,
  Droplets,
  ExternalLink,
  Heart,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Sun,
  Wind,
} from "lucide-react";
import { AqiTrendChart } from "@/components/data-charts";
import { useAir } from "@/components/air-provider";
import { aqiCategory, formatLocation } from "@/lib/air";

function value(value: number | null | undefined, digits = 1) {
  return typeof value === "number" ? value.toFixed(digits) : "—";
}

function Recommendations({ aqi }: { aqi: number }) {
  const recommendations =
    aqi <= 50
      ? [
          ["Enjoy the outdoors", "Conditions are favorable for outdoor plans and exercise."],
          ["Let fresh air in", "Airing out your home can help refresh indoor spaces."],
          ["Keep your routine", "Sensitive groups can follow their usual precautions."],
        ]
      : aqi <= 100
        ? [
            ["Plan outdoor time", "Most people can enjoy the outdoors; take it easier if sensitive."],
            ["Check how you feel", "People with asthma or sensitivities may notice mild effects."],
            ["Ventilate thoughtfully", "Fresh air is generally fine; close windows if symptoms worsen."],
          ]
        : aqi <= 150
          ? [
              ["Reduce strenuous activity", "Choose a gentler workout or move exercise indoors."],
              ["Sensitive groups: take care", "Limit prolonged outdoor time, especially during exertion."],
              ["Keep indoor air cleaner", "Close windows during higher-pollution periods; use filtration if available."],
            ]
          : [
              ["Move activities indoors", "Avoid strenuous outdoor activity while air quality is elevated."],
              ["Protect sensitive groups", "Children, older adults, and people with heart or lung conditions should limit exposure."],
              ["Consider a well-fitting mask", "A well-fitting particulate respirator may reduce particle exposure outdoors."],
            ];
  return (
    <div className="space-y-4">
      {recommendations.map(([title, detail], index) => (
        <div key={title} className="flex items-start gap-3">
          <div className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg ${index === 0 ? "bg-[#eaf5ee] text-[#1b7a5a]" : "bg-[#f5f7f5] text-[#829089] dark:bg-[#26372e]"}`}>
            {index === 0 ? <Check size={14} /> : index === 1 ? <Heart size={14} /> : <ShieldCheck size={14} />}
          </div>
          <div><p className="text-[12px] font-bold">{title}</p><p className="mt-1 text-[11px] leading-[1.55] text-[#7d8982]">{detail}</p></div>
        </div>
      ))}
    </div>
  );
}

export function DashboardView() {
  const { location, reading, loading, error, updatedAt, refresh } = useAir();
  const category = reading ? aqiCategory(reading.current.aqi) : null;
  const pollutants = reading
    ? [
        { name: "PM2.5", description: "Fine particles", value: reading.current.pm25, unit: "µg/m³", icon: Wind, color: "#e48a52" },
        { name: "PM10", description: "Coarse particles", value: reading.current.pm10, unit: "µg/m³", icon: Cloud, color: "#d3a454" },
        { name: "NO₂", description: "Nitrogen dioxide", value: reading.current.no2, unit: "µg/m³", icon: Wind, color: "#647fbd" },
        { name: "SO₂", description: "Sulfur dioxide", value: reading.current.so2, unit: "µg/m³", icon: Cloud, color: "#8f78b9" },
        { name: "CO", description: "Carbon monoxide", value: reading.current.co, unit: "µg/m³", icon: Wind, color: "#5b9e91" },
        { name: "O₃", description: "Ozone", value: reading.current.o3, unit: "µg/m³", icon: Sun, color: "#cf9c55" },
      ]
    : [];
  const updatedLabel = updatedAt
    ? updatedAt.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    : "—";

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#eaf5ee] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[1px] text-[#287858] dark:bg-[#20332a]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#4ba978]" /> Current air quality
          </div>
          <h1 className="font-display text-[27px] font-extrabold tracking-[-1.1px] sm:text-[32px]">Your air, at a glance.</h1>
          <p className="mt-1.5 text-[12px] text-[#818d85]">Here&apos;s the air quality picture for <span className="font-semibold text-[#536159] dark:text-[#c0cdc4]">{formatLocation(location)}</span>.</p>
        </div>
        <button onClick={refresh} className="flex h-9 items-center gap-2 rounded-xl border border-[#e7ece8] bg-white px-3 text-[11px] font-semibold text-[#64736a] transition hover:border-[#cbded1] hover:text-[#1b7a5a] dark:border-[#293831] dark:bg-[#1a2721]">
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </section>

      {error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#f2d8ca] bg-[#fff7f2] px-4 py-3 text-[12px] text-[#9c5839]">
          <span>{error}</span><button onClick={refresh} className="font-bold underline">Try again</button>
        </div>
      )}

      <section className="grid gap-5 xl:grid-cols-[1.45fr_1fr]">
        <div className="card relative min-h-[250px] overflow-hidden p-5 sm:p-7">
          <div className="absolute -right-12 -top-20 h-56 w-56 rounded-full bg-[#eaf5ee] opacity-70 blur-3xl dark:bg-[#20332a]" />
          <div className="relative flex h-full flex-wrap items-center justify-between gap-6">
            <div className="flex min-w-[180px] flex-1 items-center gap-6">
              <div className="relative grid h-[164px] w-[164px] shrink-0 place-items-center rounded-full" style={{ background: reading ? `conic-gradient(${category?.tone === "good" ? "#4ca77a" : category?.tone === "moderate" ? "#e4b54a" : category?.tone === "poor" ? "#e58d52" : category?.tone === "very-poor" ? "#d46d5f" : "#b84d58"} ${Math.min(reading.current.aqi / 300, 1) * 270}deg, #edf2ee 0deg)` : "#edf2ee" }}>
                <div className="grid h-[143px] w-[143px] place-items-center rounded-full bg-white text-center dark:bg-[#1a2721]">
                  {loading && !reading ? <div className="h-10 w-10 animate-pulse rounded-full bg-[#edf2ee]" /> : (
                    <>
                      <div><div className="font-display text-[48px] font-extrabold leading-none tracking-[-3px]">{reading?.current.aqi ?? "—"}</div><div className="mt-2 text-[10px] font-semibold uppercase tracking-[1.4px] text-[#8b9690]">US AQI</div></div>
                    </>
                  )}
                </div>
              </div>
              <div className="min-w-[140px]">
                <p className="text-[11px] font-semibold uppercase tracking-[1.15px] text-[#929d96]">Current conditions</p>
                <h2 className={`mt-2 font-display text-[25px] font-extrabold tracking-[-.7px] ${category?.tone === "good" ? "text-[#33815c]" : category?.tone === "moderate" ? "text-[#b48318]" : category?.tone === "poor" ? "text-[#c56b3e]" : "text-[#bd5b51]"}`}>{category?.label ?? (loading ? "Loading…" : "Unavailable")}</h2>
                <p className="mt-2 max-w-[190px] text-[11px] leading-[1.55] text-[#7f8b83]">
                  {reading && reading.current.aqi <= 50 ? "Air quality is satisfactory. Enjoy your day outside." : reading && reading.current.aqi <= 100 ? "Air quality is acceptable for most people." : reading ? "Take a few precautions to reduce outdoor exposure." : "Live readings will appear here when available."}
                </p>
                <p className="mt-3 text-[10px] text-[#a0aaa4]">Checked {updatedLabel} · model estimate</p>
              </div>
            </div>
            <div className="grid w-full grid-cols-3 gap-2 border-t border-[#edf1ee] pt-4 sm:w-auto sm:min-w-[220px] sm:grid-cols-1 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
              {[
                { icon: Sun, title: "Temperature", value: value(reading?.current.temperature, 0), unit: "°C" },
                { icon: Droplets, title: "Humidity", value: value(reading?.current.humidity, 0), unit: "%" },
                { icon: Wind, title: "Wind speed", value: value(reading?.current.windSpeed, 0), unit: "km/h" },
              ].map(({ icon: Icon, title, value: metric, unit }) => (
                <div key={title} className="flex items-center gap-2.5 sm:gap-3">
                  <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#f2f7f3] text-[#5b8d70] dark:bg-[#26372e]"><Icon size={15} /></div>
                  <div className="min-w-0"><p className="truncate text-[10px] text-[#8b9690]">{title}</p><p className="mt-0.5 text-[13px] font-bold">{metric}<span className="ml-1 text-[10px] font-medium text-[#89958e]">{unit}</span></p></div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card p-5 sm:p-6">
          <div className="mb-5 flex items-start justify-between">
            <div><h2 className="font-display text-[15px] font-extrabold">Today&apos;s outlook</h2><p className="mt-1 text-[10px] text-[#8b9690]">Hourly AQI forecast · next 24 hours</p></div>
            <div className="rounded-lg bg-[#edf6ef] p-2 text-[#348260] dark:bg-[#26372e]"><Wind size={16} /></div>
          </div>
          {reading ? <AqiTrendChart reading={reading} /> : <div className="grid h-[220px] place-items-center text-[11px] text-[#87938c]">{loading ? "Loading forecast…" : "Forecast unavailable"}</div>}
          <div className="mt-3 flex items-center justify-between border-t border-[#edf1ee] pt-3">
            <span className="inline-flex items-center gap-1.5 text-[10px] text-[#89958e]"><span className="h-1.5 w-1.5 rounded-full bg-[#39a06e]" /> Hourly model forecast</span>
            <Link href="/analytics" className="inline-flex items-center gap-1 text-[10px] font-bold text-[#267956]">Explore trends <ArrowRight size={12} /></Link>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-end justify-between">
          <div><h2 className="font-display text-[16px] font-extrabold">Pollutant levels</h2><p className="mt-1 text-[11px] text-[#8b9690]">Current model estimates · µg/m³</p></div>
          <span title="Pollutant concentration units are micrograms per cubic meter." className="rounded-full p-1 text-[#a1aaa5]" role="img" aria-label="Pollutant values are shown in micrograms per cubic meter"><CircleHelp size={15} /></span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {pollutants.length ? pollutants.map(({ name, description, value: pollutantValue, icon: Icon, color }) => (
            <div className="card p-4" key={name}>
              <div className="flex items-center justify-between"><span className="text-[11px] font-bold text-[#57655d] dark:text-[#c6d0c9]">{name}</span><Icon size={14} style={{ color }} /></div>
              <div className="mt-4 font-display text-[23px] font-extrabold tracking-[-.7px]">{value(pollutantValue)}<span className="ml-1 text-[9px] font-semibold tracking-normal text-[#9ba59f]">µg/m³</span></div>
              <p className="mt-1 text-[10px] text-[#929d96]">{description}</p>
            </div>
          )) : Array.from({ length: 6 }).map((_, index) => <div key={index} className="card h-[111px] animate-pulse bg-[#f0f3f0] p-4 dark:bg-[#1a2721]" />)}
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
        <div className="card p-5 sm:p-6">
          <div className="mb-5 flex items-start justify-between">
            <div><h2 className="font-display text-[15px] font-extrabold">A little guidance for today</h2><p className="mt-1 text-[10px] text-[#8b9690]">Practical suggestions based on current AQI</p></div>
            <div className="rounded-lg bg-[#f1f5f1] p-2 text-[#607c6b] dark:bg-[#26372e]"><ShieldCheck size={16} /></div>
          </div>
          {reading ? <Recommendations aqi={reading.current.aqi} /> : <p className="py-4 text-[12px] text-[#89958e]">{loading ? "Checking current conditions…" : "Recommendations appear when live data is available."}</p>}
          <div className="mt-5 border-t border-[#edf1ee] pt-3 text-[10px] text-[#99a39d]">General guidance only; not medical advice.</div>
        </div>
        <div className="relative overflow-hidden rounded-[18px] bg-[#174e3c] p-5 text-white sm:p-6">
          <div className="absolute -right-10 -top-14 h-44 w-44 rounded-full border border-white/10" />
          <div className="absolute -right-2 -top-7 h-32 w-32 rounded-full border border-white/10" />
          <div className="relative">
            <div className="mb-7 flex h-9 w-9 items-center justify-center rounded-xl bg-white/10"><Sparkles size={18} /></div>
            <div className="mb-2 text-[10px] font-bold uppercase tracking-[1.5px] text-[#9fd4b5]">Your air quality companion</div>
            <h2 className="max-w-[280px] font-display text-[21px] font-extrabold leading-[1.3] tracking-[-.5px]">Questions about the air? Let&apos;s make it clearer.</h2>
            <p className="mt-2 max-w-[320px] text-[11px] leading-[1.65] text-white/65">Get a plain-language explanation using today&apos;s local readings—not made-up numbers.</p>
            <Link href="/assistant" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-[11px] font-bold text-[#18553f] transition hover:bg-[#eff7f1]">Ask Aeris <ChevronRight size={14} /></Link>
            <div className="mt-6 flex items-center gap-1.5 text-[9px] text-white/50"><ExternalLink size={11} /> Powered by current Open-Meteo data</div>
          </div>
        </div>
      </section>
      <div className="flex items-center justify-between border-t border-[#e9eeeb] pt-4 text-[10px] text-[#9aa49e]">
        <span>Air quality data from Open-Meteo · US EPA AQI scale</span>
        <Link href="/settings" className="inline-flex items-center gap-1 font-semibold hover:text-[#1b7a5a]">Data & privacy <ArrowRight size={11} /></Link>
      </div>
    </div>
  );
}
