import React, { useState, useEffect, useRef } from "react";

export default function SearchBar({ onSelect }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(-1);
  const ref = useRef();

  useEffect(() => {
    if (!q || q.trim().length < 2) {
      setResults([]);
      return;
    }
    const id = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
            q
          )}&count=6&language=en`
        );
        const data = await res.json();
        setResults(data.results || []);
      } catch (e) {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(id);
  }, [q]);

  useEffect(() => {
    function onKey(e) {
      if (results.length === 0) return;
      if (e.key === "ArrowDown") {
        setActive((a) => Math.min(a + 1, results.length - 1));
      } else if (e.key === "ArrowUp") {
        setActive((a) => Math.max(a - 1, 0));
      } else if (e.key === "Enter") {
        if (active >= 0) choose(results[active]);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [results, active]);

  function choose(place) {
    setQ(`${place.name}${place.admin1 ? ", " + place.admin1 : ""}`);
    setResults([]);
    onSelect(place);
  }

  return (
    <div className="w-full max-w-xl mx-auto relative">
      <div className="flex items-center gap-3 card">
        <input
          ref={ref}
          className="flex-1 bg-transparent outline-none placeholder:text-slate-400 text-lg"
          placeholder="Search city — e.g. London, Mumbai, San Francisco"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(-1);
          }}
        />
        {q && (
          <button
            onClick={() => { setQ(""); setResults([]); }}
            className="px-3 py-1 rounded-md text-sm hover:bg-slate-100"
          >
            Clear
          </button>
        )}
      </div>

      {/* suggestions */}
      {results.length > 0 && (
        <ul className="mt-2 max-w-xl mx-auto bg-white/95 shadow-lg rounded-xl overflow-hidden">
          {results.map((r, i) => (
            <li
              key={`${r.id}-${i}`}
              onClick={() => choose(r)}
              className={`p-3 cursor-pointer hover:bg-slate-50 flex justify-between items-center ${
                i === active ? "bg-slate-50" : ""
              }`}
            >
              <div>
                <div className="font-medium">{r.name}{r.country ? `, ${r.country}` : ''}</div>
                <div className="text-xs text-slate-500">
                  {r.admin1 ? r.admin1 + " • " : ""}{r.latitude.toFixed(2)}, {r.longitude.toFixed(2)}
                </div>
              </div>
              <div className="text-sm text-slate-400">{r.population ? `${r.population.toLocaleString()} ⬤` : ""}</div>
            </li>
          ))}
        </ul>
      )}

      {loading && <div className="mt-2 text-xs text-slate-500">Looking up cities…</div>}
    </div>
  );
}
