# Aeris — Urban Air Quality Assistant

A responsive Next.js dashboard for current air quality, weather, forecast trends, and location-aware guidance.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Search for a city or use the location button to request browser geolocation permission.

## Environment

Copy `.env.example` to `.env.local` and set `OPENAI_API_KEY` to enable conversational answers from OpenAI. Without a key, the assistant provides limited rule-based guidance tied to the live AQI and pollutants, and clearly identifies that AI is not configured.

The key is only used by the server-side assistant route. The route fetches fresh AQI data from Open-Meteo using validated coordinates; it does not trust client-supplied AQI values. Never add the key to a `NEXT_PUBLIC_` variable. With no key, rule-based answers still use server-fetched AQI and clearly identify the AI as unconfigured.

## Data sources and behavior

- Current pollutant concentrations, US AQI, and hourly/daily forecast: [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api).
- Previous seven full local days are requested from Open-Meteo's retrospective air-quality series. These are historical model estimates, not guaranteed readings from a nearby monitoring station.
- Current weather: [Open-Meteo Forecast API](https://open-meteo.com/en/docs).
- City search: Open-Meteo Geocoding API.
- Map tiles: OpenStreetMap.
- Current AQI and pollutant concentrations are model-based estimates, not direct measurements from a guaranteed local monitoring station. The map queries air quality for a coordinate when a user clicks it; it does not display fabricated station markers.
- Forecast charts are labelled as estimates. Historical observations are not presented because this app's data source does not supply them.
- Location and alert preferences are stored in browser local storage. Browser alerts are opt-in, run while the app is open in that browser, and stay on that device.
- Supabase, authentication, and server-side user profiles are not configured in this workspace. The app does not claim cross-device preference sync.

## Checks

```bash
npm run typecheck
npm run build
```
