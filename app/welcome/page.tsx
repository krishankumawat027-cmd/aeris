import Link from "next/link";
import {
  ArrowRight,
  ChartNoAxesCombined,
  Map,
  ShieldCheck,
  Wind,
} from "lucide-react";

export default function WelcomePage() {
  return (
    <div className="mx-auto max-w-[1080px] py-8 sm:py-14">
      <section className="relative overflow-hidden rounded-[26px] bg-[#174e3c] px-6 py-12 text-white sm:px-12 sm:py-16">
        <div className="absolute -right-14 -top-20 h-80 w-80 rounded-full border border-white/10" />
        <div className="absolute -right-2 -top-7 h-56 w-56 rounded-full border border-white/10" />
        <div className="relative max-w-[650px]">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[1.4px] text-[#c8e4d1]"><Wind size={13} /> A clearer view of your air</div>
          <h1 className="font-display text-[38px] font-extrabold leading-[1.1] tracking-[-1.8px] sm:text-[55px]">Know the air.<br />Make room to breathe.</h1>
          <p className="mt-5 max-w-[510px] text-[13px] leading-[1.8] text-white/70">Aeris turns live air-quality data into practical, thoughtful guidance—so your next decision feels a little clearer.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/" className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-[12px] font-bold text-[#18553f] transition hover:bg-[#eff7f1]">Explore your dashboard <ArrowRight size={14} /></Link>
            <Link href="/settings" className="rounded-xl border border-white/25 px-5 py-3 text-[12px] font-semibold text-white/90 transition hover:bg-white/10">How we use your data</Link>
          </div>
          <p className="mt-5 text-[10px] text-white/45">Current model estimates · Open-Meteo · No account required</p>
        </div>
      </section>
      <section className="grid gap-4 py-8 sm:grid-cols-3 sm:py-10">
        {[
          { icon: Wind, title: "Current, local conditions", text: "Check current AQI estimates, key pollutants, and weather for your city or current location." },
          { icon: Map, title: "Explore the map", text: "Click a point on the map to request real air-quality data for that coordinate." },
          { icon: ChartNoAxesCombined, title: "Trends with context", text: "See forecasts clearly identified as forecasts—not presented as historical observations." },
        ].map(({ icon: Icon, title, text }) => <article key={title} className="card p-5"><div className="mb-4 grid h-9 w-9 place-items-center rounded-xl bg-[#eaf5ee] text-[#287858] dark:bg-[#26372e]"><Icon size={17} /></div><h2 className="font-display text-[13px] font-extrabold">{title}</h2><p className="mt-2 text-[11px] leading-[1.7] text-[#839087]">{text}</p></article>)}
      </section>
      <div className="flex items-start gap-3 rounded-2xl border border-[#e7ece8] bg-white p-5 dark:border-[#293831] dark:bg-[#1a2721]"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#4c916a]" /><p className="text-[11px] leading-[1.7] text-[#758279]">Aeris shares general information, not medical advice. Location is only accessed with your permission. Current readings and forecast estimates are clearly distinguished.</p></div>
    </div>
  );
}
