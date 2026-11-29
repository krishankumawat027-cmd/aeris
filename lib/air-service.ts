import type { AirReading } from "@/lib/air";

type OpenMeteoHourly = {
  time?: unknown;
  us_aqi?: unknown;
  pm2_5?: unknown;
};

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function average(values: number[]) {
  return values.length
    ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length)
    : null;
}

function numericValue(value: unknown) {
  return isNumber(value) ? value : null;
}

export async function getAirReading(
  latitude: number,
  longitude: number,
): Promise<AirReading> {
  const weatherUrl = new URL("https://api.open-meteo.com/v1/forecast");
  weatherUrl.search = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: "temperature_2m,relative_humidity_2m,wind_speed_10m",
    timezone: "auto",
  }).toString();
  const weatherPromise = fetch(weatherUrl, {
    next: { revalidate: 900 },
    signal: AbortSignal.timeout(10000),
  })
    .then(async (response) => {
      if (!response.ok) {
        console.error("Open-Meteo weather request failed:", response.status);
        return null;
      }
      const data = await response.json();
      return data.current ?? null;
    })
    .catch((error: unknown) => {
      console.error("Open-Meteo weather request failed:", error);
      return null;
    });

  const airUrl = new URL("https://air-quality-api.open-meteo.com/v1/air-quality");
  airUrl.search = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current:
      "us_aqi,pm2_5,pm10,nitrogen_dioxide,sulphur_dioxide,carbon_monoxide,ozone",
    hourly: "us_aqi,pm2_5",
    past_days: "7",
    forecast_days: "7",
    timezone: "auto",
  }).toString();

  const airResponse = await fetch(airUrl, {
    next: { revalidate: 900 },
    signal: AbortSignal.timeout(15000),
  });
  if (!airResponse.ok) {
    throw new Error("The live air quality service is temporarily unavailable.");
  }

  const [air, weather] = await Promise.all([airResponse.json(), weatherPromise]);
  const current = air.current;
  const hourly = air.hourly as OpenMeteoHourly | undefined;
  const times = hourly?.time;
  const aqiValues = hourly?.us_aqi;
  const pm25Values = hourly?.pm2_5;
  if (
    !isNumber(current?.us_aqi) ||
    typeof current?.time !== "string" ||
    !Array.isArray(times) ||
    !Array.isArray(aqiValues) ||
    !Array.isArray(pm25Values)
  ) {
    throw new Error("The air quality service returned incomplete data.");
  }

  const hourlyValues = times.map((time, index) => ({
    time: typeof time === "string" ? time : "",
    aqi: numericValue(aqiValues[index]),
    pm25: numericValue(pm25Values[index]),
  })).filter((item) => item.time.length > 0);

  const forecastStart = hourlyValues.findIndex(
    (item) => item.time >= current.time,
  );
  const forecast = forecastStart < 0
    ? []
    : hourlyValues.slice(forecastStart, forecastStart + 24);
  const currentDate = current.time.slice(0, 10);
  const grouped = new Map<string, { aqi: number[]; pm25: number[] }>();
  for (const item of hourlyValues) {
    const date = item.time.slice(0, 10);
    if (!grouped.has(date)) grouped.set(date, { aqi: [], pm25: [] });
    const values = grouped.get(date)!;
    if (item.aqi !== null) values.aqi.push(item.aqi);
    if (item.pm25 !== null) values.pm25.push(item.pm25);
  }

  const asDailyAverages = (entry: [string, { aqi: number[]; pm25: number[] }]) => ({
    date: entry[0],
    aqi: average(entry[1].aqi),
    pm25: average(entry[1].pm25),
  });

  const history = Array.from(grouped.entries())
    .filter(([date]) => date < currentDate)
    .slice(-7)
    .map(asDailyAverages);
  const daily = Array.from(grouped.entries())
    .filter(([date]) => date >= currentDate)
    .slice(0, 7)
    .map(asDailyAverages);

  return {
    latitude: numericValue(air.latitude) ?? latitude,
    longitude: numericValue(air.longitude) ?? longitude,
    timezone: typeof air.timezone === "string" ? air.timezone : "UTC",
    updatedAt: current.time,
    current: {
      aqi: current.us_aqi,
      pm25: numericValue(current.pm2_5),
      pm10: numericValue(current.pm10),
      no2: numericValue(current.nitrogen_dioxide),
      so2: numericValue(current.sulphur_dioxide),
      co: numericValue(current.carbon_monoxide),
      o3: numericValue(current.ozone),
      temperature: numericValue(weather?.temperature_2m),
      humidity: numericValue(weather?.relative_humidity_2m),
      windSpeed: numericValue(weather?.wind_speed_10m),
    },
    hourly: forecast,
    history,
    daily,
    source: "Open-Meteo",
  };
}
