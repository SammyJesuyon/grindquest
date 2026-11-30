// Generates PWA / Apple touch icons into /public. Run: node scripts/make-icons.mjs
import { ImageResponse } from "next/og.js";
import { createElement as h } from "react";
import { writeFile } from "node:fs/promises";

const icon = (size, pad) =>
  h(
    "div",
    {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #2a1d36 0%, #120c18 100%)",
      },
    },
    h(
      "div",
      {
        style: {
          width: size - pad * 2,
          height: size - pad * 2,
          borderRadius: (size - pad * 2) * 0.28,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #ff9a3d 0%, #ff5e1a 100%)",
          boxShadow: "0 0 60px rgba(255,122,26,0.6)",
        },
      },
      h(
        "div",
        { style: { fontSize: (size - pad * 2) * 0.46, fontWeight: 900, color: "#1a0f00", letterSpacing: -4 } },
        "GQ",
      ),
    ),
  );

for (const [name, size, pad] of [
  ["icon-192.png", 192, 18],
  ["icon-512.png", 512, 48],
  ["icon-maskable-512.png", 512, 96],
  ["apple-touch-icon.png", 180, 14],
]) {
  const res = new ImageResponse(icon(size, pad), { width: size, height: size });
  await writeFile(new URL(`../public/${name}`, import.meta.url), Buffer.from(await res.arrayBuffer()));
  console.log("wrote", name);
}
