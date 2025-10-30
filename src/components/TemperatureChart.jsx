import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function TemperatureChart({ hourly }) {
  if (!hourly) return null;

  const data = hourly.time.map((t, i) => ({
    time: new Date(t).getHours() + ":00",
    temp: hourly.temperature_2m[i],
  }));

  return (
    <div className="card mt-10 max-w-4xl mx-auto">
      <h3 className="text-lg font-semibold mb-4 text-slate-700">
        Next 24 Hours
      </h3>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={data}>
          <XAxis dataKey="time" stroke="#64748b" />
          <YAxis stroke="#64748b" domain={["auto", "auto"]} />
          <Tooltip
            contentStyle={{
              backgroundColor: "rgba(255,255,255,0.8)",
              borderRadius: "10px",
              border: "1px solid #e2e8f0",
            }}
          />
          <Line
            type="monotone"
            dataKey="temp"
            stroke="#2563eb"
            strokeWidth={3}
            dot={{ r: 3 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
