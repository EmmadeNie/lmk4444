import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

// Placeholder imagery sampled from the "Summer mountains" reference. These colours belong to
// the artwork only and are deliberately kept out of the design-system tokens in styles.css.
const INK = "#111922";
const PALETTES = {
  all: ["#2c4a4e", "#3a615e", "#649a70", "#7dcd86", "#e6eb9a", "#e0b25a", "#d4613f", INK],
  green: ["#2c4a4e", "#3a615e", "#649a70", "#7dcd86", "#e6eb9a", INK],
  warm: ["#d4613f", "#e0b25a", "#e6eb9a", "#3a615e", "#2c4a4e", INK],
  deep: [INK, "#2c4a4e", "#3a615e", "#649a70", "#7dcd86"],
  dusk: ["#d4613f", "#e0b25a", "#2c4a4e", "#3a615e", INK],
  moss: ["#3a615e", "#649a70", "#7dcd86", "#e0b25a", INK],
} as const;

export type MountainMood = keyof typeof PALETTES;

/**
 * facets: overlapping translucent triangles (the reference look).
 * ridges: layered mountain silhouettes receding into the distance.
 * lines: fine-line peaks drawn as outlines, like a tattoo sketch.
 * sunset: a low sun behind layered peaks.
 */
export type MountainVariant = "facets" | "ridges" | "lines" | "sunset";
const MOUNTAIN_VARIANTS: MountainVariant[] = ["facets", "ridges", "lines", "sunset"];
const MOUNTAIN_MOODS = Object.keys(PALETTES) as MountainMood[];

type MountainArtProps = {
  seed?: number;
  mood?: MountainMood;
  variant?: MountainVariant;
  /** Warm wedges hanging from the top-left, as in the reference (facets only). */
  stripes?: boolean;
  /** Number of shapes. */
  density?: number;
  /** Picks a variant and mood from a number (overrides both), so a list of placeholders varies. */
  look?: number;
  className?: string;
};

function mountainStyle(index: number): { variant: MountainVariant; mood: MountainMood } {
  return {
    variant: MOUNTAIN_VARIANTS[index % MOUNTAIN_VARIANTS.length] ?? "facets",
    mood: MOUNTAIN_MOODS[(index * 3 + 1) % MOUNTAIN_MOODS.length] ?? "all",
  };
}

export function MountainArt({
  seed = 1,
  mood = "all",
  variant = "facets",
  stripes = false,
  density = 18,
  look,
  className,
}: MountainArtProps) {
  if (look !== undefined) ({ variant, mood } = mountainStyle(look));
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let frame = 0;
    const render = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() =>
        drawMountains(canvas, { seed, colors: PALETTES[mood], variant, stripes, density }),
      );
    };
    render();
    if (typeof ResizeObserver === "undefined") return () => cancelAnimationFrame(frame);
    const observer = new ResizeObserver(render);
    observer.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [seed, mood, variant, stripes, density]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={cn("block h-full w-full bg-[#111922]", className)}
    />
  );
}

type DrawOptions = {
  seed: number;
  colors: readonly string[];
  variant: MountainVariant;
  stripes: boolean;
  density: number;
};

function random(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function drawMountains(canvas: HTMLCanvasElement, options: DrawOptions) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.round(canvas.clientWidth * dpr);
  const height = Math.round(canvas.clientHeight * dpr);
  if (!width || !height) return;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const next = random(options.seed);

  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, width, height);

  const pick = () => options.colors[Math.floor(next() * options.colors.length)] ?? INK;
  const draw = { facets, ridges, lines, sunset }[options.variant];
  draw(ctx, width, height, next, pick, options);

  // Darken slightly, then add paper grain.
  ctx.globalAlpha = 0.22;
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
}

type Painter = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  next: () => number,
  pick: () => string,
  options: DrawOptions,
) => void;

const facets: Painter = (ctx, width, height, next, pick, { stripes, density }) => {
  if (stripes) {
    ["#d4613f", "#e0b25a", "#d4613f"].forEach((color, i) => {
      const x = width * (0.04 + i * 0.13 + next() * 0.05);
      const bandWidth = width * (0.05 + next() * 0.06);
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + bandWidth, 0);
      ctx.lineTo(x + bandWidth * 0.5, height * (0.35 + next() * 0.25));
      ctx.closePath();
      ctx.fill();
    });
  }
  for (let i = 0; i < density; i++) {
    const size = height * (0.25 + next() * 0.9);
    const x = next() * width * 1.1 - width * 0.05;
    const y = height * (next() * 1.1 - 0.1);
    const hanging = next() < 0.22;
    ctx.globalAlpha = 0.28 + next() * 0.5;
    ctx.fillStyle = pick();
    ctx.beginPath();
    if (hanging) {
      ctx.moveTo(x - size * 0.55, y - size);
      ctx.lineTo(x + size * 0.55, y - size);
      ctx.lineTo(x, y + size * 0.2);
    } else {
      ctx.moveTo(x, y);
      ctx.lineTo(x - size * 0.58, y + size);
      ctx.lineTo(x + size * 0.58, y + size);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;
};

function ridgeLine(width: number, base: number, amplitude: number, next: () => number) {
  const points: Array<[number, number]> = [[0, base - next() * amplitude]];
  let x = 0;
  while (x < width) {
    x += width * (0.06 + next() * 0.12);
    points.push([Math.min(x, width), base - next() * amplitude]);
  }
  return points;
}

const ridges: Painter = (ctx, width, height, next, pick, { density }) => {
  const layers = Math.max(3, Math.min(7, Math.round(density / 4)));
  // Sky wash
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = pick();
  ctx.fillRect(0, 0, width, height * 0.5);
  for (let layer = 0; layer < layers; layer++) {
    const depth = layer / (layers - 1);
    const base = height * (0.35 + depth * 0.55);
    const points = ridgeLine(width, base, height * (0.35 - depth * 0.15), next);
    ctx.globalAlpha = 0.45 + depth * 0.5;
    ctx.fillStyle = pick();
    ctx.beginPath();
    ctx.moveTo(0, height);
    points.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;
};

const lines: Painter = (ctx, width, height, next, pick, { density }) => {
  ctx.lineJoin = "miter";
  ctx.lineWidth = Math.max(1, Math.round(Math.min(width, height) / 220));
  const peaks = Math.max(5, density);
  for (let i = 0; i < peaks; i++) {
    const size = height * (0.2 + next() * 0.7);
    const x = next() * width;
    const y = height - size * (0.3 + next() * 0.9);
    ctx.globalAlpha = 0.55 + next() * 0.45;
    const color = pick();
    ctx.strokeStyle = color === INK ? "#e6eb9a" : color;
    ctx.beginPath();
    ctx.moveTo(x - size * 0.6, y + size);
    ctx.lineTo(x, y);
    ctx.lineTo(x + size * 0.6, y + size);
    // Inner hatch for some peaks, like fine-line shading.
    if (next() < 0.5) {
      for (let h = 1; h <= 3; h++) {
        const t = h / 4;
        ctx.moveTo(x - size * 0.6 * t, y + size * t);
        ctx.lineTo(x - size * 0.6 * t + size * 0.25 * t, y + size * t);
      }
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
};

const sunset: Painter = (ctx, width, height, next, pick, options) => {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, INK);
  sky.addColorStop(1, "#d4613f");
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  const radius = Math.min(width, height) * (0.14 + next() * 0.12);
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = next() < 0.5 ? "#e6eb9a" : "#e0b25a";
  ctx.beginPath();
  ctx.arc(width * (0.25 + next() * 0.5), height * (0.35 + next() * 0.2), radius, 0, Math.PI * 2);
  ctx.fill();
  ridges(ctx, width, height, next, pick, options);
};
