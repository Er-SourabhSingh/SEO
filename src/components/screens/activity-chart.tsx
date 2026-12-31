"use client";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type Day = { label: string; youtube: number; instagram: number };

export default function ActivityChart({ data }: { data: Day[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 8, right: 0, left: -28, bottom: 0 }} accessibilityLayer>
        <CartesianGrid vertical={false} stroke="var(--color-line)" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "var(--color-faint)", fontSize: 12 }} minTickGap={24} />
        <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "var(--color-faint)", fontSize: 12 }} />
        <Tooltip cursor={{ fill: "var(--color-line)" }} contentStyle={{ background: "var(--color-raised)", border: "1px solid var(--color-line)", borderRadius: 12, fontSize: 13 }} labelStyle={{ color: "var(--color-ink)", fontWeight: 600 }} itemStyle={{ color: "var(--color-soft)" }} />
        <Bar dataKey="youtube" name="YouTube" stackId="a" fill="var(--color-youtube)" stroke="var(--color-surface)" strokeWidth={1} maxBarSize={22} isAnimationActive={false} />
        <Bar dataKey="instagram" name="Instagram" stackId="a" fill="var(--color-instagram)" stroke="var(--color-surface)" strokeWidth={1} maxBarSize={22} radius={[4, 4, 0, 0]} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}
