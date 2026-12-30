"use client";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type Day = { label: string; youtube: number; instagram: number };

export default function ActivityChart({ data }: { data: Day[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 8, right: 0, left: -28, bottom: 0 }} accessibilityLayer>
        <CartesianGrid vertical={false} stroke="#ffffff12" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "#8e98c0", fontSize: 12 }} minTickGap={24} />
        <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#8e98c0", fontSize: 12 }} />
        <Tooltip cursor={{ fill: "#ffffff0a" }} contentStyle={{ background: "#151c40", border: "1px solid #ffffff22", borderRadius: 12, fontSize: 13 }} labelStyle={{ color: "#eef0fc", fontWeight: 600 }} itemStyle={{ color: "#b4bcdd" }} />
        <Bar dataKey="youtube" name="YouTube" stackId="a" fill="#e5484d" stroke="#0e1430" strokeWidth={1} maxBarSize={22} isAnimationActive={false} />
        <Bar dataKey="instagram" name="Instagram" stackId="a" fill="#8b5cf6" stroke="#0e1430" strokeWidth={1} maxBarSize={22} radius={[4, 4, 0, 0]} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}
