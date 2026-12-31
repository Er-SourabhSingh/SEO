const MAX_SIDE = 1600;
/** Data URL length. Keeps the whole request under the 4.5 MB limit of hosts such as Vercel. */
const MAX_LENGTH = 2_500_000;

/** Shrinks a photo in the browser. Alt text needs the content of the picture, not its full resolution. */
export async function shrinkImage(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    let scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    for (let attempt = 0; attempt < 6; attempt++, scale *= 0.7) {
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) break;
      // JPEG has no transparency, so transparent areas become white instead of black.
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const data = canvas.toDataURL("image/jpeg", 0.85);
      if (data.startsWith("data:image/jpeg") && data.length <= MAX_LENGTH) return data;
    }
    throw new Error("Image could not be reduced");
  } finally {
    URL.revokeObjectURL(url);
  }
}
