

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import SearchBar from "./components/SearchBar";
import CurrentWeatherCard from "./components/CurrentWeatherCard";
import ForecastList from "./components/ForecastList";
import WeatherBackground from "./components/WeatherBackground";
import TemperatureChart from "./components/TemperatureChart";

export default function App() {
  const [place, setPlace] = useState(null);
  const [current, setCurrent] = useState(null);
  const [daily, setDaily] = useState(null);
  const [hourly, setHourly] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function fetchWeatherForPlace(p) {
    setPlace(p);
    setLoading(true);
    setError("");
    setCurrent(null);
    setDaily(null);
    setHourly(null);

    try {
      const lat = p.latitude;
      const lon = p.longitude;
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto&forecast_days=4`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Weather API error");
      const data = await res.json();

      setCurrent(data.current_weather || null);
      setDaily(data.daily || null);
      setHourly({
        time: data.hourly.time.slice(0, 24),
        temperature_2m: data.hourly.temperature_2m.slice(0, 24),
      });
    } catch (e) {
      setError("⚠️ Failed to load weather data. Try again.");
    } finally {
      setLoading(false);
    }
  }

  const code = current?.weathercode;

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-start overflow-hidden py-10 px-4">
      {/* Dynamic background */}
      <WeatherBackground weatherCode={code} />

      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        className="text-center mb-10 z-10"
      >
        <h1 className="text-5xl font-extrabold bg-gradient-to-r from-sky-700 to-indigo-500 bg-clip-text text-transparent drop-shadow-lg">
          Weather Now
        </h1>
        <p className="mt-3 text-slate-800 text-lg font-medium">
          Real-time weather experience with style ☀️
        </p>
      </motion.header>

      <SearchBar onSelect={fetchWeatherForPlace} />

      <AnimatePresence mode="wait">
        {loading && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mt-16 text-slate-700 text-lg animate-pulse z-10"
          >
            Fetching latest weather data...
          </motion.div>
        )}

        {error && (
          <motion.div
            key="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mt-10 text-red-600 bg-red-50 border border-red-300 px-4 py-2 rounded-xl z-10"
          >
            {error}
          </motion.div>
        )}

        {current && (
          <motion.div
            key="weather"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="w-full mt-10 z-10"
          >
            <CurrentWeatherCard place={place} current={current} daily={daily} />
            <ForecastList daily={daily} />
            <TemperatureChart hourly={hourly} />
          </motion.div>
        )}

        {!current && !loading && !error && (
          <motion.div
            key="default"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            className="mt-24 text-center card max-w-md mx-auto z-10"
          >
            <h3 className="text-2xl font-semibold mb-3">🌍 Search any city</h3>
            <p className="text-slate-700">
              Try "India", "UK , “New York” or “UK” for live updates
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="mt-20 text-center text-xs text-slate-700 z-10">
        Built with 💙 React + Tailwind + Open-Meteo + Framer Motion + Recharts
      </footer>
    </div>
  );
}
