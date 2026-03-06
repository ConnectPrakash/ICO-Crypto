import React from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Cell,
  PieChart, Pie, Legend,
} from "recharts";

const BAR_COLORS = {
  Upcoming: "#f59e0b",
  Active:   "#10b981",
  Ended:    "#ef4444",
};

const PIE_COLORS = ["#f59e0b", "#10b981", "#ef4444"];

const CustomBarTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-white border border-gray-200 shadow-md rounded-lg px-3 py-2 text-xs">
        <p className="text-gray-400 mb-0.5">{label}</p>
        <p className="font-semibold text-gray-700">{payload[0].value} stages</p>
      </div>
    );
  }
  return null;
};

const CustomPieTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-white border border-gray-200 shadow-md rounded-lg px-3 py-2 text-xs">
        <p className="text-gray-400 mb-0.5">{payload[0].name}</p>
        <p className="font-semibold text-gray-700">{payload[0].value} stages</p>
      </div>
    );
  }
  return null;
};

function TokenStatusChart({ summary }) {
  const data = [
    { name: "Upcoming", value: summary?.upcomingStages || 0 },
    { name: "Active",   value: summary?.liveStages     || 0 },
    { name: "Ended",    value: summary?.endedStages     || 0 },
  ];

  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

      {/* ── Bar Chart ─────────────────────────────── */}
      <div className="md:col-span-2">
        <p className="text-xs font-medium text-gray-500 mb-3 uppercase tracking-wide">Stage Breakdown</p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data} barCategoryGap="40%">
            <defs>
              {data.map((d, i) => (
                <linearGradient key={i} id={`grad-${d.name}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor={BAR_COLORS[d.name]} stopOpacity={0.9} />
                  <stop offset="100%" stopColor={BAR_COLORS[d.name]} stopOpacity={0.25} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fill: "#9ca3af", fontSize: 11 }}
              axisLine={false} tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: "#9ca3af", fontSize: 11 }}
              axisLine={false} tickLine={false}
            />
            <Tooltip content={<CustomBarTooltip />} cursor={{ fill: "rgba(0,0,0,0.03)" }} />
            <Bar dataKey="value" radius={[5, 5, 0, 0]}>
              {data.map((d) => (
                <Cell key={d.name} fill={`url(#grad-${d.name})`} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* ── Pie Chart + Legend ────────────────────── */}
      <div className="flex flex-col justify-between">
        <p className="text-xs font-medium text-gray-500 mb-3 uppercase tracking-wide">Distribution</p>

        <ResponsiveContainer width="100%" height={140}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={38}
              outerRadius={60}
              paddingAngle={3}
              dataKey="value"
            >
              {data.map((_, i) => (
                <Cell key={i} fill={PIE_COLORS[i]} />
              ))}
            </Pie>
            <Tooltip content={<CustomPieTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        {/* Legend rows */}
        <div className="space-y-2 mt-2">
          {data.map((d, i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: PIE_COLORS[i] }} />
                <span className="text-xs text-gray-500">{d.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-gray-700">{d.value}</span>
                <span className="text-xs text-gray-400 w-8 text-right">
                  {total > 0 ? Math.round((d.value / total) * 100) : 0}%
                </span>
              </div>
            </div>
          ))}
          <div className="border-t border-gray-100 pt-2 flex items-center justify-between">
            <span className="text-xs text-gray-400">Total</span>
            <span className="text-xs font-bold text-gray-700">{total}</span>
          </div>
        </div>
      </div>

    </div>
  );
}

export default TokenStatusChart;
