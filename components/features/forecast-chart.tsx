"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ForecastDay } from "@/types/domain";
import { formatDate } from "@/lib/utils";

export function ForecastChart({ data }: { data: ForecastDay[] }) {
  const chartData = data.map((day) => ({
    date: formatDate(day.date),
    rain: day.rainfall,
    max: day.temperatureMax,
    min: day.temperatureMin
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ left: 0, right: 8, top: 10, bottom: 0 }}>
          <defs>
            <linearGradient id="temperature" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0f766e" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#0f766e" stopOpacity={0.04} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
          <XAxis dataKey="date" tickLine={false} axisLine={false} />
          <YAxis tickLine={false} axisLine={false} width={32} />
          <Tooltip />
          <Area type="monotone" dataKey="max" name="Max temp" stroke="#0f766e" fill="url(#temperature)" />
          <Area type="monotone" dataKey="rain" name="Rainfall" stroke="#2563eb" fill="#2563eb22" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
