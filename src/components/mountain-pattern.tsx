import { useEffect, useState, type CSSProperties } from "react";

// A seamless, repeating tile of small mountain facets, used as a page "colour" instead of a
// flat background. Colours come from the same "Summer mountains" reference as mountain-art.tsx
// and stay out of the design-system tokens.
const INK = "#111922";
const COLORS = ["#2c4a4e", "#3a615e", "#649a70", "#7dcd86", "#e6eb9a", "#e0b25a", "#d4613f"];

function random(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function drawTile(size: number, seed: number, density: number, strength: number) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  const next = random(seed);

  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < density; i++) {
    const peak = size * (0.12 + next() * 0.38);
    const x = next() * size;
    const y = next() * size;
    const hanging = next() < 0.22;
    ctx.globalAlpha = strength * (0.35 + next() * 0.65);
    ctx.fillStyle = COLORS[Math.floor(next() * COLORS.length)] ?? INK;
    // Draw each triangle at every wrapped offset so the tile repeats without seams.
    for (const dx of [-size, 0, size]) {
      for (const dy of [-size, 0, size]) {
        ctx.beginPath();
        if (hanging) {
          ctx.moveTo(x + dx - peak * 0.55, y + dy - peak);
          ctx.lineTo(x + dx + peak * 0.55, y + dy - peak);
          ctx.lineTo(x + dx, y + dy + peak * 0.2);
        } else {
          ctx.moveTo(x + dx, y + dy);
          ctx.lineTo(x + dx - peak * 0.58, y + dy + peak);
          ctx.lineTo(x + dx + peak * 0.58, y + dy + peak);
        }
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  // Paper grain, wrapped implicitly because it is per pixel.
  ctx.globalAlpha = 1;
  const image = ctx.getImageData(0, 0, size, size);
  const pixels = image.data;
  for (let i = 0; i < pixels.length; i += 4) {
    const noise = (next() - 0.5) * 22;
    pixels[i] = (pixels[i] ?? 0) + noise;
    pixels[i + 1] = (pixels[i + 1] ?? 0) + noise;
    pixels[i + 2] = (pixels[i + 2] ?? 0) + noise;
  }
  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL("image/png");
}

/** Background style that fills an element with a repeating mountain-facet pattern. */
export function useMountainPattern({
  seed = 23,
  density = 44,
  strength = 0.3,
  tile = 560,
}: { seed?: number; density?: number; strength?: number; tile?: number } = {}): CSSProperties {
  const [url, setUrl] = useState("");

  useEffect(() => {
    // Drawn at 2x so the facets stay crisp on retina screens.
    setUrl(drawTile(tile * 2, seed, density, strength));
  }, [seed, density, strength, tile]);

  return {
    backgroundColor: INK,
    backgroundImage: url ? `url(${url})` : undefined,
    backgroundSize: `${tile}px ${tile}px`,
    backgroundRepeat: "repeat",
  };
}
