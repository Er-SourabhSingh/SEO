// Renders every raster brand asset from public/icon.svg.
import sharp from "sharp";
import { readFile, writeFile } from "node:fs/promises";

const svg = await readFile("public/icon.svg", "utf8");
const png = (size, source = svg) => sharp(Buffer.from(source), { density: 300 }).resize(size, size).png().toBuffer();
// Square corners: iOS and maskable icons are cropped by the platform.
const square = svg.replace('rx="116" fill="url(#bg)"', 'fill="url(#bg)"');
const inner = svg.match(/<rect width="512"[^>]*>([\s\S]*)<\/svg>/)[1];
const maskable = square.replace(inner, `<g transform="translate(51 51) scale(.8)">${inner}</g>`);

await writeFile("public/icon-192.png", await png(192));
await writeFile("public/icon-512.png", await png(512));
await writeFile("public/icon-maskable-512.png", await png(512, maskable));
await writeFile("public/apple-touch-icon.png", await png(180, square));

// ICO container holding PNG images.
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map((s) => png(s)));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
images.forEach((img, i) => {
  const at = 6 + i * 16;
  header.writeUInt8(sizes[i], at);
  header.writeUInt8(sizes[i], at + 1);
  header.writeUInt16LE(1, at + 4);
  header.writeUInt16LE(32, at + 6);
  header.writeUInt32LE(img.length, at + 8);
  header.writeUInt32LE(offset, at + 12);
  offset += img.length;
});
await writeFile("public/favicon.ico", Buffer.concat([header, ...images]));

const mark = svg.replace("<svg ", '<svg x="80" y="80" width="112" height="112" ');
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
<defs><radialGradient id="a" cx=".85" cy=".1" r=".8"><stop offset="0" stop-color="#7c3aed" stop-opacity=".65"/><stop offset="1" stop-color="#7c3aed" stop-opacity="0"/></radialGradient>
<radialGradient id="b" cx=".1" cy="1" r=".8"><stop offset="0" stop-color="#1d8cff" stop-opacity=".45"/><stop offset="1" stop-color="#1d8cff" stop-opacity="0"/></radialGradient></defs>
<rect width="1200" height="630" fill="#070b1d"/><rect width="1200" height="630" fill="url(#a)"/><rect width="1200" height="630" fill="url(#b)"/>
${mark}
<g font-family="Segoe UI, Arial, sans-serif" fill="#fff"><text x="216" y="154" font-size="50" font-weight="700">RankBoost AI</text>
<text x="80" y="330" font-size="70" font-weight="700">Create Better. Rank Smarter.</text><text x="80" y="414" font-size="70" font-weight="700">Grow Faster.</text>
<text x="80" y="510" font-size="32" fill="#b9c2e6">YouTube &amp; Instagram SEO Studio</text></g></svg>`;
await sharp(Buffer.from(og)).png().toFile("public/og.png");
console.log("Brand assets generated");
