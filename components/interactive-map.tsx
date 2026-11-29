"use client";

import { useMemo } from "react";
import { Circle, MapContainer, Marker, Popup, TileLayer, useMapEvents } from "react-leaflet";
import L from "leaflet";
import type { AirReading } from "@/lib/air";
import { aqiCategory, formatPollutant } from "@/lib/air";

const iconForAqi = (aqi: number) => {
  const color =
    aqi <= 50 ? "#3d9b6b" : aqi <= 100 ? "#d9a83b" : aqi <= 150 ? "#e58a52" : aqi <= 200 ? "#cf6559" : "#a94455";
  return L.divIcon({
    className: "",
    html: `<div class="aqi-marker" style="background:${color}">${Math.round(aqi)}</div>`,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
  });
};

function MapClickHandler({ onMapClick }: { onMapClick: (latitude: number, longitude: number) => void }) {
  useMapEvents({
    click(event) {
      onMapClick(event.latlng.lat, event.latlng.lng);
    },
  });
  return null;
}

export default function InteractiveMap({
  latitude,
  longitude,
  reading,
  inspected,
  onMapClick,
}: {
  latitude: number;
  longitude: number;
  reading: AirReading | null;
  inspected: AirReading | null;
  onMapClick: (latitude: number, longitude: number) => void;
}) {
  const icon = useMemo(
    () => (reading ? iconForAqi(reading.current.aqi) : null),
    [reading],
  );
  const inspectedIcon = useMemo(
    () => (inspected ? iconForAqi(inspected.current.aqi) : null),
    [inspected],
  );
  return (
    <MapContainer center={[latitude, longitude]} zoom={11} scrollWheelZoom className="h-full w-full">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapClickHandler onMapClick={onMapClick} />
      {icon && reading && (
        <Marker position={[latitude, longitude]} icon={icon}>
          <Popup>
            <div className="min-w-[155px] text-[11px]">
              <p className="font-bold">Selected location</p>
              <p className="mt-1">{reading.current.aqi} AQI · {aqiCategory(reading.current.aqi).label}</p>
              <p className="mt-1 text-[10px] text-[#64736a]">PM2.5 {formatPollutant(reading.current.pm25)} · PM10 {formatPollutant(reading.current.pm10)} µg/m³</p>
              <p className="mt-1 text-[9px] text-[#839087]">Modelled estimate · Open-Meteo</p>
            </div>
          </Popup>
        </Marker>
      )}
      {inspected && inspectedIcon && (
        <>
          <Marker position={[inspected.latitude, inspected.longitude]} icon={inspectedIcon}>
            <Popup>
              <div className="min-w-[170px] text-[11px]">
                <p className="font-bold">Map selection</p>
                <p className="mt-1">{inspected.current.aqi} AQI · {aqiCategory(inspected.current.aqi).label}</p>
                <p className="mt-1 text-[10px] text-[#64736a]">PM2.5 {formatPollutant(inspected.current.pm25)} · PM10 {formatPollutant(inspected.current.pm10)} µg/m³</p>
                <p className="mt-1 text-[10px] text-[#64736a]">NO₂ {formatPollutant(inspected.current.no2)} · O₃ {formatPollutant(inspected.current.o3)} µg/m³</p>
                <p className="mt-1 text-[9px] text-[#839087]">Modelled estimate · Open-Meteo</p>
              </div>
            </Popup>
          </Marker>
          <Circle
            center={[inspected.latitude, inspected.longitude]}
            radius={650}
            pathOptions={{ color: "#43886b", fillColor: "#4e9a75", fillOpacity: 0.1, weight: 1 }}
          />
        </>
      )}
    </MapContainer>
  );
}
