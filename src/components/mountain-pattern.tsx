import { useEffect, useState, type CSSProperties } from "react";

// A seamless, repeating tile of layered mountain ridges (the "ridges" look from
// mountain-art.tsx), used as a page "colour" instead of a flat background. Colours come from
// the same "Summer mountains" reference and stay out of the design-system tokens.
const INK = "#111922";
// Back to front, like the dusk ridges in the Installation archive image.
const LAYERS = ["#e0b25a", "#3a615e", INK, "#d4613f", "#2c4a4e"];

function random(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** Ridge heights that start and end at the same value, so the tile repeats sideways. */
function ridgeLine(width: number, base: number, amplitude: number, next: () => number) {
  const first = base - next() * amplitude;
  const points: Array<[number, number]> = [[0, first]];
  let x = 0;
  for (;;) {
    x += width * (0.05 + next() * 0.1);
    if (x >= width * 0.97) break;
    points.push([x, base - next() * amplitude]);
  }
  points.push([width, first]);
  return points;
}

function drawTile(width: number, height: number, seed: number, strength: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  const next = random(seed);

  const colors = LAYERS;
  const layers = colors.length;
  // The front ridge is opaque and its colour also fills the sky, so the bottom edge of one tile
  // flows into the top edge of the next without a seam.
  const front = colors[layers - 1] ?? INK;
  ctx.fillStyle = front;
  ctx.fillRect(0, 0, width, height);

  colors.forEach((color, layer) => {
    const depth = layer / (layers - 1);
    const base = height * (0.3 + depth * 0.62);
    const points = ridgeLine(width, base, height * (0.3 - depth * 0.14), next);
    ctx.globalAlpha = layer === layers - 1 ? 1 : (0.45 + depth * 0.5) * strength;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, height);
    points.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
  });

  // Darken slightly, then add paper grain like the mountain art.
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, width, height);
  ctx.globalAlpha = 1;
  const image = ctx.getImageData(0, 0, width, height);
  const pixels = image.data;
  for (let i = 0; i < pixels.length; i += 4) {
    const noise = (next() - 0.5) * 34;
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
  strength = 0.8,
  width = 960,
  height = 520,
}: {
  seed?: number;
  strength?: number;
  width?: number;
  height?: number;
} = {}): CSSProperties {
  const [url, setUrl] = useState("");

  useEffect(() => {
    // Drawn at 2x so the ridges stay crisp on retina screens.
    setUrl(drawTile(width * 2, height * 2, seed, strength));
  }, [seed, strength, width, height]);

  return {
    backgroundColor: INK,
    backgroundImage: url ? `url(${url})` : undefined,
    backgroundSize: `${width}px ${height}px`,
    backgroundRepeat: "repeat",
  };
}
