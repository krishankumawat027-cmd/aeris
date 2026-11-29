"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { ArrowUp, Bot, LoaderCircle, Sparkles, UserRound } from "lucide-react";
import { useAir } from "@/components/air-provider";
import { aqiCategory } from "@/lib/air";

type Message = { role: "user" | "assistant"; content: string };
const suggestions = [
  "Is it safe to go outside today?",
  "Should I exercise outdoors?",
  "What does PM2.5 mean?",
  "How can I protect myself?",
];

export function AssistantView() {
  const { location, reading } = useAir();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const aqi = reading?.current.aqi;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  async function sendMessage(event?: FormEvent<HTMLFormElement>, preset?: string) {
    event?.preventDefault();
    const message = (preset ?? input).trim();
    if (!message || sending || !reading) return;
    setInput("");
    setError("");
    const updatedMessages = [...messages, { role: "user" as const, content: message }];
    setMessages(updatedMessages);
    setSending(true);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          location: {
            name: location.name,
            latitude: location.latitude,
            longitude: location.longitude,
            country: location.country,
            admin1: location.admin1,
          },
          history: messages.slice(-8),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "The assistant could not respond.");
      setMessages([...updatedMessages, { role: "assistant", content: data.answer }]);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "The assistant could not respond. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-6">
      <section>
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#eaf5ee] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[1px] text-[#287858] dark:bg-[#20332a]"><Sparkles size={11} /> Your air quality companion</div>
        <h1 className="font-display text-[27px] font-extrabold tracking-[-1px] sm:text-[32px]">Let&apos;s make sense of the air.</h1>
        <p className="mt-1.5 text-[12px] text-[#818d85]">Ask a question. Answers use current readings for {location.name}.</p>
      </section>
      <div className="grid gap-5 lg:grid-cols-[1fr_265px]">
        <section className="card flex min-h-[570px] flex-col overflow-hidden">
          <div className="flex items-center gap-3 border-b border-[#edf1ee] px-5 py-4">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#eaf5ee] text-[#287858] dark:bg-[#26372e]"><Bot size={18} /></div>
            <div className="min-w-0 flex-1"><h2 className="text-[12px] font-bold">Aeris assistant</h2><p className="mt-0.5 truncate text-[10px] text-[#8b9690]">{reading ? `Using latest ${reading.current.aqi} AQI estimate · ${location.name}` : "Waiting for current air data…"}</p></div>
            <span className="flex items-center gap-1.5 text-[9px] text-[#8b9690]"><i className={`h-1.5 w-1.5 rounded-full ${reading ? "bg-[#4ba978]" : "bg-[#d5a34d]"}`} />{reading ? "Data connected" : "Data unavailable"}</span>
          </div>
          <div className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
            {!messages.length && (
              <div className="mx-auto mt-10 max-w-[410px] text-center">
                <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-[#eaf5ee] text-[#287858] dark:bg-[#26372e]"><Sparkles size={20} /></div>
                <h3 className="font-display text-[16px] font-extrabold">Hi, I&apos;m Aeris.</h3>
                <p className="mt-2 text-[11px] leading-[1.7] text-[#89958e]">{reading ? `I can help explain current air quality in ${location.name} and what it might mean for your day.` : "Live readings are still loading. You can ask once data is available."}</p>
                <div className="mt-6 grid gap-2 sm:grid-cols-2">
                  {suggestions.map((question) => <button key={question} disabled={!reading || sending} onClick={() => void sendMessage(undefined, question)} className="rounded-xl border border-[#e9eeeb] px-3 py-3 text-left text-[10px] font-medium text-[#57655d] transition hover:border-[#c5ddcd] hover:bg-[#f8fbf8] disabled:opacity-50 dark:border-[#293831] dark:text-[#c2ccc5] dark:hover:bg-[#20332a]">{question}</button>)}
                </div>
              </div>
            )}
            {messages.map((message, index) => (
              <div key={`${message.role}-${index}`} className={`flex gap-2.5 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                {message.role === "assistant" && <div className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#eaf5ee] text-[#287858] dark:bg-[#26372e]"><Bot size={14} /></div>}
                <div className={`max-w-[82%] whitespace-pre-wrap rounded-2xl px-3.5 py-3 text-[11px] leading-[1.7] ${message.role === "user" ? "rounded-br-md bg-[#1d7253] text-white" : "rounded-bl-md bg-[#f3f6f3] text-[#4c5a51] dark:bg-[#26372e] dark:text-[#d1d9d3]"}`}>{message.content}</div>
                {message.role === "user" && <div className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#f1f3f1] text-[#738078] dark:bg-[#26372e]"><UserRound size={14} /></div>}
              </div>
            ))}
            {sending && <div className="flex items-center gap-2 text-[10px] text-[#89958e]"><LoaderCircle size={14} className="animate-spin" /> Checking your question against current readings…</div>}
            <div ref={bottomRef} />
          </div>
          {error && <p role="alert" className="px-5 pb-2 text-[10px] text-[#b25b42]">{error} <button onClick={() => setError("")} className="ml-1 font-bold underline">Dismiss</button></p>}
          <form onSubmit={(event) => void sendMessage(event)} className="border-t border-[#edf1ee] p-4 sm:px-5">
            <div className="flex items-center gap-2 rounded-xl border border-[#e8ede9] bg-[#fafcfb] p-1.5 pl-3 dark:border-[#293831] dark:bg-[#17231d]">
              <input value={input} onChange={(event) => setInput(event.target.value)} maxLength={1000} disabled={!reading || sending} placeholder={reading ? "Ask about today's air quality…" : "Waiting for live air data…"} aria-label="Ask the air quality assistant" className="h-9 min-w-0 flex-1 bg-transparent text-[11px] outline-none placeholder:text-[#a1aaa5] disabled:opacity-50" />
              <button type="submit" disabled={!input.trim() || !reading || sending} aria-label="Send message" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#1d7253] text-white transition hover:bg-[#165a42] disabled:cursor-not-allowed disabled:opacity-40"><ArrowUp size={16} /></button>
            </div>
            <p className="mt-2 text-center text-[9px] text-[#a0aaa4]">General information only—not medical advice. Current data is refreshed regularly.</p>
          </form>
        </section>
        <aside className="space-y-4">
          <div className="card p-5">
            <h2 className="font-display text-[13px] font-extrabold">Context right now</h2>
            <p className="mt-1 text-[10px] text-[#8b9690]">{location.name} · current model estimate</p>
            {reading ? (
              <div className="mt-5">
                <div className="font-display text-[38px] font-extrabold leading-none tracking-[-2px]">{aqi}</div>
                <div className="mt-2 text-[11px] font-bold text-[#3c8961]">{aqiCategory(aqi!).label} · US AQI</div>
                <div className="mt-4 space-y-2 border-t border-[#edf1ee] pt-3">
                  {[["PM2.5", reading.current.pm25], ["PM10", reading.current.pm10], ["O₃", reading.current.o3]].map(([label, amount]) => <div key={String(label)} className="flex justify-between text-[10px]"><span className="text-[#829087]">{label}</span><span className="font-semibold">{typeof amount === "number" ? `${amount.toFixed(1)} µg/m³` : "Unavailable"}</span></div>)}
                </div>
              </div>
            ) : <p className="mt-4 text-[11px] text-[#89958e]">Live measurements are not available yet. The assistant will remain disabled until a reading is loaded.</p>}
          </div>
          <div className="rounded-2xl bg-[#f0f6f1] p-5 dark:bg-[#20332a]">
            <h2 className="font-display text-[12px] font-extrabold">How Aeris works</h2>
            <ul className="mt-3 space-y-2.5 text-[10px] leading-[1.6] text-[#758279]">
              <li>• Uses the latest available local AQI and pollutant model estimates.</li>
              <li>• Never invents nearby readings or claims a diagnosis.</li>
              <li>• AI answers require an OpenAI API key configured by the service operator.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
