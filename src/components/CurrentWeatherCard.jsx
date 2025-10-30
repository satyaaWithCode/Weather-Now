import React from "react";
import { mapWeatherCode } from "../utils/weatherCode";

export default function CurrentWeatherCard({ place, current, daily }) {
  if (!current || !place) return null;
  const wc = mapWeatherCode(current.weathercode);

  return (
    <div className="card max-w-3xl mx-auto my-6 flex gap-6 items-center">
      <div className="text-6xl">{wc.emoji}</div>
      <div>
        <div className="flex items-baseline gap-3">
          <h2 className="text-2xl font-bold">{place.name}{place.admin1 ? `, ${place.admin1}` : ''}</h2>
          <span className="text-sm text-slate-500">{place.country}</span>
        </div>

        <div className="mt-1">
          <div className="text-5xl font-extrabold leading-none">
            {Math.round(current.temperature)}°C
          </div>
          <div className="text-sm text-slate-600 mt-1">
            {wc.label} • Wind {Math.round(current.windspeed)} km/h • {current.winddirection}°
          </div>
        </div>

        {daily && (
          <div className="mt-4 flex gap-3 text-sm text-slate-600">
            <div>Today: {Math.round(daily.temperature_2m_max[0])}° / {Math.round(daily.temperature_2m_min[0])}°</div>
            <div>Next: {Math.round(daily.temperature_2m_max[1])}° / {Math.round(daily.temperature_2m_min[1])}°</div>
          </div>
        )}
      </div>
      <div className="ml-auto text-xs text-slate-400">Updated: {new Date(current.time).toLocaleString()}</div>
    </div>
  );
}
