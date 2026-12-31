import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const css = readFileSync("src/app/globals.css", "utf8");
const tokens = (block: string) => Object.fromEntries([...block.matchAll(/--color-([\w]+): (#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]]));
const light = tokens(css.slice(css.indexOf("@theme"), css.indexOf("--font-sans")));
const dark = tokens(css.slice(css.indexOf('[data-theme="dark"] {')));
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const luminance = (c: number[]) => c.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a: number[], b: number[]) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const mix = (top: string, base: string, amount: number) => rgb(top).map((v, i) => v * amount + rgb(base)[i] * (1 - amount));

it.each([["light", light], ["dark", dark]])("R-THEME-1: %s text is readable (4.5:1)", (_, t) => {
  for (const bg of ["bg", "surface", "field"]) for (const text of ["ink", "soft", "faint", "accent", "good", "warn", "bad"])
    expect(contrast(rgb(t[text]), rgb(t[bg])), `${text} on ${bg}`).toBeGreaterThanOrEqual(4.5);
  // Tinted badges and icon tiles
  for (const c of ["good", "warn", "bad"]) expect(contrast(rgb(t[c]), mix(t[c], t.surface, 0.15)), `${c} badge`).toBeGreaterThanOrEqual(4.5);
  expect(contrast(rgb(t.accent), mix(t.violet, t.surface, 0.2)), "accent badge").toBeGreaterThanOrEqual(4.5);
  expect(Object.keys(t).sort()).toEqual(Object.keys(light).sort());
});
