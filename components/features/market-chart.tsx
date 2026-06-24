"use client";

import { Line, LineChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { MarketPrice } from "@/types/domain";
import { formatDate } from "@/lib/utils";

export function MarketChart({ price }: { price: MarketPrice }) {
  const data = price.history.map((point) => ({
    date: formatDate(point.date),
    price: point.price,
    msp: point.msp || null
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ left: 0, right: 8, top: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
          <XAxis dataKey="date" tickLine={false} axisLine={false} />
          <YAxis tickLine={false} axisLine={false} width={48} />
          <Tooltip />
          <Line type="monotone" dataKey="price" name="Market" stroke="#0f766e" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="msp" name="MSP" stroke="#f59e0b" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
