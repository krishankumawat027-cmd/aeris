"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { AirReading } from "@/lib/air";

function tickLabel(value: string) {
  const date = new Date(`${value}:00Z`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleTimeString([], { hour: "numeric", timeZone: "UTC" });
}

function dateLabel(value: string) {
  const date = new Date(`${value}T12:00:00Z`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString([], { weekday: "short", timeZone: "UTC" });
}

export function AqiTrendChart({
  reading,
  variant = "hourly",
}: {
  reading: AirReading;
  variant?: "hourly" | "daily" | "history";
}) {
  const data =
    variant === "hourly"
      ? reading.hourly.filter((item) => item.aqi !== null)
      : variant === "history"
        ? reading.history.filter((item) => item.aqi !== null)
        : reading.daily.filter((item) => item.aqi !== null);
  const labelKey = variant === "hourly" ? "time" : "date";
  const xFormat = variant === "hourly" ? tickLabel : dateLabel;
  const valueLabel = variant === "history" ? "Historical estimate" : "Forecast estimate";
  if (!data.length) {
    return <div className="grid h-[220px] place-items-center text-[12px] text-[#87938c]">Forecast data is not available for this location.</div>;
  }
  return (
    <div className="h-[220px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -16 }}>
          <CartesianGrid stroke="#edf1ee" strokeDasharray="3 5" vertical={false} />
          <XAxis
            dataKey={labelKey}
            tickFormatter={xFormat}
            tick={{ fill: "#98a39c", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            minTickGap={variant === "hourly" ? 28 : 10}
          />
          <YAxis
            domain={[0, "dataMax + 25"]}
            tick={{ fill: "#98a39c", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            width={36}
          />
          <Tooltip
            labelFormatter={(value) => xFormat(String(value))}
            contentStyle={{ borderRadius: 12, borderColor: "#e9eeeb", fontSize: 11, boxShadow: "0 6px 24px #17241f12" }}
            formatter={(value) => [`${value} AQI`, valueLabel]}
          />
          <Line
            type="monotone"
            dataKey="aqi"
            stroke="#298361"
            strokeWidth={2.5}
            dot={variant !== "hourly" ? { r: 3, fill: "#298361", strokeWidth: 0 } : false}
            activeDot={{ r: 4, fill: "#298361", stroke: "white", strokeWidth: 2 }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
