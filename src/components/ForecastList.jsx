import React from "react";
import { mapWeatherCode } from "../utils/weatherCode";

export default function ForecastList({ daily }) {
  if (!daily) return null;
  // daily contains arrays: time[], temperature_2m_max[], temperature_2m_min[], weathercode[]
  const items = daily.time.map((t, i) => ({
    date: t,
    max: daily.temperature_2m_max[i],
    min: daily.temperature_2m_min[i],
    code: daily.weathercode ? daily.weathercode[i] : null
  }));

  return (
    <div className="max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4">
      {items.map((it) => {
        const wc = mapWeatherCode(it.code);
        const d = new Date(it.date);
        const day = d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
        return (
          <div key={it.date} className="card p-4 flex flex-col items-start">
            <div className="text-2xl">{wc.emoji}</div>
            <div className="mt-2 font-medium">{day}</div>
            <div className="text-slate-500 text-sm mt-1">{wc.label}</div>
            <div className="mt-3 text-lg font-semibold">{Math.round(it.max)}° / <span className="text-slate-500">{Math.round(it.min)}°</span></div>
          </div>
        );
      })}
    </div>
  );
}
