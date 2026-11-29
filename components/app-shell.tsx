"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  Activity,
  Bell,
  ChevronDown,
  CloudSun,
  Compass,
  Leaf,
  LocateFixed,
  Map,
  Menu,
  Moon,
  Search,
  Settings,
  Sparkles,
  Sun,
  Wind,
  X,
} from "lucide-react";
import { AirProvider, useAir } from "@/components/air-provider";
import type { Location } from "@/lib/air";

const navItems = [
  { label: "Overview", href: "/", icon: Activity },
  { label: "Live map", href: "/map", icon: Map },
  { label: "AI assistant", href: "/assistant", icon: Sparkles },
  { label: "Analytics", href: "/analytics", icon: Wind },
  { label: "Alerts", href: "/alerts", icon: Bell },
];
const lowerItems = [{ label: "Settings", href: "/settings", icon: Settings }];

function ShellContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { location, setLocation, locateMe, locating, reading, updatedAt, error, refresh } = useAir();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Location[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const activeNav = navItems.find((item) => item.href === pathname)?.label ?? "Overview";

  useEffect(() => {
    const savedDarkMode = window.localStorage.getItem("aeris-dark-mode") === "true";
    setDarkMode(savedDarkMode);
    document.documentElement.classList.toggle("dark", savedDarkMode);
  }, []);

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!searchRef.current?.contains(event.target as Node)) setResults([]);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, []);

  async function searchPlaces(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (query.trim().length < 2) {
      setSearchError("Enter at least 2 characters.");
      return;
    }
    setSearching(true);
    setSearchError("");
    try {
      const response = await fetch(`/api/geocode?q=${encodeURIComponent(query.trim())}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Location search failed.");
      setResults(data.results ?? []);
      if (!data.results?.length) setSearchError("No matching places found. Try another name.");
    } catch (error) {
      setSearchError(error instanceof Error ? error.message : "Location search failed.");
    } finally {
      setSearching(false);
    }
  }

  function chooseLocation(place: Location) {
    setLocation(place);
    setQuery("");
    setResults([]);
    setSearchError("");
    setMobileOpen(false);
  }

  function toggleTheme() {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.classList.toggle("dark", next);
    window.localStorage.setItem("aeris-dark-mode", String(next));
  }

  function Navigation({ compact = false }: { compact?: boolean }) {
    return (
      <>
        <a href="/welcome" aria-label="Aeris home" onClick={() => setMobileOpen(false)} className="mb-9 flex items-center gap-3 px-1">
          <div className="grid h-10 w-10 place-items-center rounded-[14px] bg-[#1b7a5a] text-white shadow-[0_6px_18px_#1b7a5a33]">
            <Leaf size={21} strokeWidth={2.2} />
          </div>
          <div>
            <div className="font-display text-[18px] font-extrabold tracking-[-.7px]">aeris</div>
            <div className="mt-[-2px] text-[10px] font-semibold tracking-[1.4px] text-[#84918a]">AIR, MADE CLEAR</div>
          </div>
        </a>
        <div className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[1.5px] text-[#9aa59f]">Workspace</div>
        <nav className="space-y-1">
          {navItems.map(({ label, href, icon: Icon }) => {
            const active = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
            return (
              <a
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={`sidebar-link flex items-center gap-3 rounded-xl px-3 py-[11px] text-[13px] font-semibold ${
                  active ? "bg-[#eaf5ee] text-[#1b7a5a] dark:bg-[#26372e]" : "text-[#748078]"
                }`}
              >
                <Icon size={17} strokeWidth={active ? 2.2 : 1.8} />
                <span>{label}</span>
                {href === "/alerts" && (
                  <span className="ml-auto h-[7px] w-[7px] rounded-full bg-[#ef9a56]" />
                )}
              </a>
            );
          })}
        </nav>
        <div className="mb-2 mt-9 px-3 text-[10px] font-bold uppercase tracking-[1.5px] text-[#9aa59f]">Preferences</div>
        <nav className="space-y-1">
          {lowerItems.map(({ label, href, icon: Icon }) => {
            const active = pathname === href;
            return (
              <a
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={`sidebar-link flex items-center gap-3 rounded-xl px-3 py-[11px] text-[13px] font-semibold ${
                  active ? "bg-[#eaf5ee] text-[#1b7a5a] dark:bg-[#26372e]" : "text-[#748078]"
                }`}
              >
                <Icon size={17} />
                <span>{label}</span>
              </a>
            );
          })}
        </nav>
        {!compact && (
          <div className="mt-auto rounded-2xl bg-[#f0f7f1] p-4 dark:bg-[#20332a]">
            <div className="mb-3 grid h-8 w-8 place-items-center rounded-lg bg-white text-[#1b7a5a] dark:bg-[#1a2721]">
              <CloudSun size={17} />
            </div>
            <p className="font-display text-[13px] font-bold">Breathe a little easier.</p>
            <p className="mb-3 mt-1 text-[11px] leading-[1.55] text-[#728078]">Small, informed choices make a meaningful difference.</p>
            <a href="/assistant" onClick={() => setMobileOpen(false)} className="text-[11px] font-bold text-[#1b7a5a]">
              Ask Aeris <span aria-hidden="true">→</span>
            </a>
          </div>
        )}
        {compact && <div className="mt-8 border-t border-[#edf0ed] pt-4 text-[11px] text-[#8b9690]">Data by Open-Meteo</div>}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f9f7] dark:bg-[#121b17]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[242px] flex-col border-r border-[#e9eeeb] bg-white px-5 py-7 dark:border-[#293831] dark:bg-[#1a2721] lg:flex">
        <Navigation />
        <div className="mt-5 border-t border-[#edf0ed] pt-4 text-[11px] text-[#8b9690]">Data by Open-Meteo</div>
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-[#0f1b15]/30 lg:hidden" onClick={() => setMobileOpen(false)}>
          <aside className="flex h-full w-[270px] flex-col bg-white p-5 dark:bg-[#1a2721]" onClick={(event) => event.stopPropagation()}>
            <button aria-label="Close navigation" onClick={() => setMobileOpen(false)} className="mb-5 self-end rounded-lg p-2 text-[#748078]"><X size={18} /></button>
            <Navigation compact />
          </aside>
        </div>
      )}
      <div className="min-h-screen lg:pl-[242px]">
        <header className="sticky top-0 z-20 border-b border-[#e9eeeb] bg-white/90 backdrop-blur-xl dark:border-[#293831] dark:bg-[#1a2721]/90">
          <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-7 xl:px-10">
            <div className="flex min-w-0 items-center gap-3">
              <button onClick={() => setMobileOpen(true)} aria-label="Open navigation" className="rounded-lg p-2 text-[#65736b] lg:hidden"><Menu size={19} /></button>
              <div className="hidden text-[12px] font-medium text-[#99a39d] sm:block">Workspace <span className="px-1.5">/</span> <span className="text-[#293a31] dark:text-[#e7eee9]">{activeNav}</span></div>
              <div className="min-w-0 sm:hidden">
                <div className="truncate text-[12px] font-semibold">{activeNav}</div>
                <div className="truncate text-[10px] text-[#8b9690]">{location.name}</div>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <div ref={searchRef} className="relative">
                <form onSubmit={searchPlaces} className="flex h-9 w-[min(28vw,150px)] min-w-[84px] items-center gap-2 rounded-xl border border-[#e9eeeb] bg-[#fafcfb] px-2.5 sm:w-[230px] sm:px-3 dark:border-[#293831] dark:bg-[#17231d]">
                  <Search size={15} className="shrink-0 text-[#9aa59f]" />
                  <input value={query} onKeyDown={(event) => { if (event.key === "Escape") { setResults([]); setSearchError(""); event.currentTarget.blur(); } }} onChange={(event) => { setQuery(event.target.value); setResults([]); setSearchError(""); }} placeholder="Search a city..." aria-label="Search a city" aria-autocomplete="list" className="w-full min-w-0 bg-transparent text-[12px] outline-none placeholder:text-[#a2aba6]" />
                  {searching && <span className="h-3 w-3 animate-spin rounded-full border-2 border-[#b8cec1] border-t-[#1b7a5a]" />}
                </form>
                {(results.length > 0 || searchError) && (
                  <div className="absolute right-0 top-11 z-40 w-[280px] overflow-hidden rounded-xl border border-[#e7ece8] bg-white p-1 shadow-xl dark:border-[#293831] dark:bg-[#1a2721]">
                    {results.map((place, index) => (
                      <button key={`${place.latitude}-${place.longitude}-${index}`} onClick={() => chooseLocation(place)} className="flex w-full items-start gap-2 rounded-lg px-3 py-2.5 text-left hover:bg-[#f1f6f2] dark:hover:bg-[#26372e]">
                        <Compass size={14} className="mt-0.5 shrink-0 text-[#1b7a5a]" />
                        <span className="min-w-0"><span className="block truncate text-[12px] font-semibold">{place.name}</span><span className="block truncate text-[10px] text-[#87938c]">{[place.admin1, place.country].filter(Boolean).join(", ")}</span></span>
                      </button>
                    ))}
                    {searchError && <p className="px-3 py-2 text-[11px] text-[#ba6941]">{searchError}</p>}
                  </div>
                )}
              </div>
              <button onClick={locateMe} disabled={locating} aria-label="Use my location" title="Use my location" className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-[#e9eeeb] text-[#68766e] hover:bg-[#f4f8f5] disabled:opacity-50 dark:border-[#293831] max-[360px]:hidden sm:h-9 sm:w-9">
                {locating ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#b8cec1] border-t-[#1b7a5a]" /> : <LocateFixed size={16} />}
              </button>
              <button onClick={toggleTheme} aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"} className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-[#e9eeeb] text-[#68766e] hover:bg-[#f4f8f5] dark:border-[#293831] sm:h-9 sm:w-9">
                {darkMode ? <Sun size={16} /> : <Moon size={16} />}
              </button>
              <div className="hidden h-8 w-px bg-[#e9eeeb] sm:block" />
              <div className="hidden min-w-0 sm:block">
                <div className="max-w-[155px] truncate text-[11px] font-bold">{location.name}</div>
                <div className="flex items-center gap-1 text-[10px] text-[#89958e]">
                  <span className={`h-1.5 w-1.5 rounded-full ${reading ? "bg-[#51aa7d]" : "bg-[#efad68]"}`} />
                  {updatedAt ? "Model data ready" : "Connecting"}
                </div>
              </div>
              <ChevronDown size={14} className="hidden text-[#9ba49f] sm:block" />
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8 xl:px-10">
          {error && pathname !== "/" && (
            <div role="alert" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#f2d8ca] bg-[#fff7f2] px-4 py-3 text-[12px] text-[#9c5839]">
              <span>{error}</span><button onClick={refresh} className="font-bold underline">Try again</button>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return <AirProvider><ShellContent>{children}</ShellContent></AirProvider>;
}
