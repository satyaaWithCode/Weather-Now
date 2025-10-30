


import React, { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Real-photo WeatherBackground
 * - Uses curated Unsplash image arrays per weather type (clear/cloudy/rain/storm/night)
 * - Preloads images and crossfades between them smoothly
 * - Falls back to gradient if images fail
 *
 * Replace the URLs in `IMAGES` with your own Pexels/Unsplash choices if you'd like.
 */

const IMAGES = {
  clear: [
    // clear day samples (replace with Pexels if desired)
     "https://images.pexels.com/photos/314726/pexels-photo-314726.jpeg?auto=compress&cs=tinysrgb&w=1800&h=1200&dpr=1",
    "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=1800&q=80",
    "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1800&q=80",
    "https://images.unsplash.com/photo-1503264116251-35a269479413?auto=format&fit=crop&w=1800&q=80",
  ],
  cloudy: [
    "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=1800&q=80",
    "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1800&q=80",
    "https://images.unsplash.com/photo-1506111583091-5f0b4a484e24?auto=format&fit=crop&w=1800&q=80",
  ],
  rain: [
    "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1800&q=80",
    "https://images.unsplash.com/photo-1499346030926-9a72daac6c63?auto=format&fit=crop&w=1800&q=80",
    "https://images.unsplash.com/photo-1527766833261-b09c3163a791?auto=format&fit=crop&w=1800&q=80",
  ],
  storm: [
    "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1800&q=80",
    "https://images.unsplash.com/photo-1501785888041-6a1a6f3f02c5?auto=format&fit=crop&w=1800&q=80", // alternate
  ],
  night: [
    "https://images.unsplash.com/photo-1501785888041-5f5f5d2f2d5f?auto=format&fit=crop&w=1800&q=80", // sample starry (swap if you want)
    "https://images.unsplash.com/photo-1534278931823-9a8f0f0b7bde?auto=format&fit=crop&w=1800&q=80",
  ],
};

// gradient fallback CSS classes for each effect (used briefly while images load)
const GRADIENTS = {
  clear: "from-sky-300 via-blue-300 to-sky-200",
  cloudy: "from-slate-300 via-slate-400 to-gray-400",
  rain: "from-sky-600 via-blue-700 to-slate-800",
  storm: "from-gray-800 via-slate-700 to-gray-900",
  night: "from-indigo-900 via-slate-900 to-black",
};

/** Preload a single image and return a Promise that resolves on load. */
function preloadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = src;
    img.onload = () => resolve(src);
    img.onerror = reject;
  });
}

export default function WeatherBackground({ weatherCode }) {
  const [isNight, setIsNight] = useState(false);
  const [effect, setEffect] = useState("clear");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loadedImages, setLoadedImages] = useState({}); // map effect -> array of loaded URLs

  // determine day/night by local time (you can also pass timezone if you want)
  useEffect(() => {
    const hour = new Date().getHours();
    setIsNight(hour < 6 || hour >= 18);
  }, []);

  // map weather code to effect
  useEffect(() => {
    if (!weatherCode) {
      setEffect(isNight ? "night" : "clear");
      return;
    }
    if ([0, 1].includes(weatherCode)) setEffect(isNight ? "night" : "clear");
    else if ([2, 3, 45, 48].includes(weatherCode)) setEffect("cloudy");
    else if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(weatherCode)) setEffect("rain");
    else if ([95, 96, 99].includes(weatherCode)) setEffect("storm");
    else if ([71, 73, 75].includes(weatherCode)) setEffect("snow"); // snow uses cloudy/rain images; you can add specific ones
    else setEffect(isNight ? "night" : "clear");
  }, [weatherCode, isNight]);

  // preload images for the active effect (and a bit of others)
  useEffect(() => {
    let mounted = true;
    async function prime() {
      // pick a list: primary effect plus clear/night as backup
      const candidates = new Set([
        ...(IMAGES[effect] || []),
        ...(isNight ? IMAGES.night || [] : IMAGES.clear || []),
      ]);
      const arr = Array.from(candidates);

      // preload all images for this effect
      const results = await Promise.allSettled(arr.map((u) => preloadImage(u)));
      if (!mounted) return;
      const successful = results
        .map((r, i) => (r.status === "fulfilled" ? arr[i] : null))
        .filter(Boolean);
      setLoadedImages((prev) => ({ ...prev, [effect]: successful }));
      // reset current index to 0 so we show first loaded image
      setCurrentIndex(0);
    }
    prime().catch(() => {
      // ignore preload errors - fallback to gradients
    });
    return () => (mounted = false);
  }, [effect, isNight]);

  // auto-rotate background image every 8-12s for motion
  useEffect(() => {
    const idxArr = loadedImages[effect] || [];
    if (!idxArr.length) return;
    const interval = setInterval(() => {
      setCurrentIndex((i) => (i + 1) % idxArr.length);
    }, 9000);
    return () => clearInterval(interval);
  }, [loadedImages, effect]);

  // select the image to show, fallback to null (use gradient)
  const activeImage = useMemo(() => {
    const arr = loadedImages[effect] || [];
    return arr.length ? arr[currentIndex % arr.length] : null;
  }, [loadedImages, effect, currentIndex]);

  // CSS gradient fallback class
  const gradientClass = GRADIENTS[effect] || GRADIENTS.clear;

  return (
    <div className={`fixed inset-0 overflow-hidden bg-gradient-to-b ${gradientClass}`}>
      {/* If we have an active image, show it and crossfade */}
      <AnimatePresence mode="wait">
        {activeImage ? (
          <motion.div
            key={activeImage}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2 }}
            className="absolute inset-0 bg-cover bg-center filter saturate-110"
            style={{
              backgroundImage: `linear-gradient(rgba(0,0,0,${effect === "night" ? 0.25 : 0.12}), rgba(0,0,0,${effect === "storm" ? 0.35 : 0.08})), url('${activeImage}')`,
            }}
          />
        ) : null}
      </AnimatePresence>

      {/* subtle overlay for mood (color tint & vignette) */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            effect === "storm"
              ? "linear-gradient(to bottom, rgba(30,41,59,0.25), rgba(2,6,23,0.45))"
              : effect === "rain"
              ? "linear-gradient(to bottom, rgba(2,6,23,0.08), rgba(2,6,23,0.18))"
              : effect === "cloudy"
              ? "linear-gradient(to bottom, rgba(255,255,255,0.02), rgba(30,41,59,0.06))"
              : effect === "night"
              ? "linear-gradient(to bottom, rgba(0,0,0,0.25), rgba(0,0,0,0.5))"
              : "linear-gradient(to bottom, rgba(255,255,255,0.02), rgba(2,6,23,0.05))",
          mixBlendMode: "multiply",
        }}
      />

      {/* small dynamic layers: sun/moon, drifting clouds, rain, lightning, stars */}
      {/* Sun/moon */}
      <motion.div
        className={`absolute rounded-full ${effect === "night" ? "bg-yellow-100/80" : "bg-yellow-400/95"} shadow-2xl`}
        style={{
          width: 110,
          height: 110,
          right: "8%",
          top: "8%",
          filter: "drop-shadow(0 30px 60px rgba(0,0,0,0.25))",
        }}
        animate={{ y: [0, -8, 0] }}
        transition={{ repeat: Infinity, duration: 9 }}
      />

      {/* drifting soft clouds overlay (subtle) */}
      <div className="absolute inset-0 pointer-events-none">
        <div style={{ position: "absolute", top: "18%", left: "-20%", width: "60%", height: 200, background: "rgba(255,255,255,0.06)", filter: "blur(50px)", borderRadius: 200, transform: "rotate(6deg)", animation: "driftCloud 30s linear infinite" }} />
        <div style={{ position: "absolute", top: "35%", left: "10%", width: "50%", height: 180, background: "rgba(255,255,255,0.05)", filter: "blur(45px)", borderRadius: 200, transform: "rotate(-6deg)", animation: "driftCloud 40s linear infinite", animationDelay: "6s" }} />
        <style>{`
          @keyframes driftCloud {
            0% { transform: translateX(-20%) rotate(6deg); }
            100% { transform: translateX(120%) rotate(6deg); }
          }
        `}</style>
      </div>

      {/* rain layer for rainy/storm */}
      {["rain", "storm"].includes(effect) && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                width: 2,
                height: 60 + Math.random() * 60,
                background: "linear-gradient(180deg, rgba(255,255,255,0.5), rgba(255,255,255,0.05))",
                opacity: 0.6,
                transform: `rotate(${Math.random() * 10 - 5}deg)`,
                animation: `rainFall ${0.4 + Math.random() * 0.8}s linear ${Math.random()}s infinite`,
              }}
            />
          ))}

          <style>{`
            @keyframes rainFall {
              0% { transform: translateY(-120%) translateX(0) rotate(0deg); opacity: 0.6; }
              100% { transform: translateY(120%) translateX(20px) rotate(3deg); opacity: 0.05; }
            }
          `}</style>
        </div>
      )}

      {/* lightning for storm (flash overlay animation) */}
      {effect === "storm" && (
        <StormFlash />
      )}

      {/* stars at night (subtle) */}
      {effect === "night" && (
        <NightStars />
      )}
    </div>
  );
}

/* small lightning flash component */
function StormFlash() {
  const [flash, setFlash] = useState(false);
  useEffect(() => {
    const id = setInterval(() => {
      setFlash(true);
      setTimeout(() => setFlash(false), 160);
    }, 3000 + Math.random() * 7000);
    return () => clearInterval(id);
  }, []);
  return <div style={{ position: "absolute", inset: 0, background: flash ? "rgba(255,255,255,0.55)" : "transparent", transition: "background 120ms linear", pointerEvents: "none" }} />;
}

/* subtle twinkling stars */
function NightStars() {
  const stars = Array.from({ length: 60 }, (_, i) => i);
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {stars.map((s) => (
        <motion.div
          key={s}
          style={{
            position: "absolute",
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            width: Math.random() * 2 + 0.8,
            height: Math.random() * 2 + 0.8,
            borderRadius: 99,
            background: "white",
            opacity: 0.3,
            filter: "blur(0.4px)",
          }}
          animate={{ opacity: [0.05, 0.9, 0.05] }}
          transition={{ repeat: Infinity, duration: 2 + Math.random() * 3, delay: Math.random() * 3 }}
        />
      ))}
    </div>
  );
}
