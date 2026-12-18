import fs from 'fs';
import path from 'path';
import { encodeAnimatedGif, type GifFrame } from '../src/utils/gifEncoder.ts';

const OUT_DIR = path.resolve(process.cwd(), 'src/assets/images');
const W = 480;
const H = 240;
const FRAMES = 24;

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function buildLinearPalette(
  stops: Array<[number, number, number]>,
  size = 64
): Uint8Array {
  const pal = new Uint8Array(size * 3);
  for (let i = 0; i < size; i++) {
    const t = i / (size - 1);
    const scaled = t * (stops.length - 1);
    const idx = Math.min(stops.length - 2, Math.floor(scaled));
    const localT = scaled - idx;
    const a = stops[idx];
    const b = stops[idx + 1];
    pal[i * 3] = Math.round(a[0] + (b[0] - a[0]) * localT);
    pal[i * 3 + 1] = Math.round(a[1] + (b[1] - a[1]) * localT);
    pal[i * 3 + 2] = Math.round(a[2] + (b[2] - a[2]) * localT);
  }
  return pal;
}

/**
 * 1. Water Ripple & Caustic Harmonic Interference GIF
 */
function generateRippleGif(): Uint8Array {
  const pal = buildLinearPalette([
    [11, 18, 28],     // deep ocean dark slate
    [16, 40, 62],     // midnight blue
    [0, 106, 99],     // deep teal
    [56, 178, 172],   // turquoise caustic
    [160, 232, 224],  // luminous crest
    [226, 244, 255],  // bright highlight
  ]);

  const sources = [
    { cx: W * 0.36, cy: H * 0.52, phase: 0.0 },
    { cx: W * 0.67, cy: H * 0.44, phase: 0.45 },
    { cx: W * 0.52, cy: H * 0.66, phase: 0.72 },
  ];

  const frames: GifFrame[] = [];
  for (let f = 0; f < FRAMES; f++) {
    const t = f / FRAMES;
    const pixels = new Uint8Array(W * H);

    for (let y = 0; y < H; y++) {
      const gridY = y % 24 === 0;
      for (let x = 0; x < W; x++) {
        const gridX = x % 24 === 0;
        let energy = gridX || gridY ? 0.07 : 0.0;

        for (const s of sources) {
          const dx = x - s.cx;
          const dy = y - s.cy;
          const dist = Math.sqrt(dx * dx + dy * dy);
          // Expand continuously with phase wrap
          const ringT = (t + s.phase) % 1;
          const radius = ringT * 170;
          const delta = Math.abs(dist - radius);
          if (delta < 10 && dist < 170) {
            const fade = (1 - ringT) * Math.exp(-(delta * delta) / 14);
            energy += fade * 0.92;
          }
          // Harmonic inner ripple
          const innerR = ((ringT + 0.5) % 1) * 145;
          const delta2 = Math.abs(dist - innerR);
          if (delta2 < 7 && dist < 145) {
            energy += (1 - ((ringT + 0.5) % 1)) * Math.exp(-(delta2 * delta2) / 9) * 0.45;
          }
          // Center drop dot
          if (dist < 4.5 && ringT < 0.25) {
            energy += (1 - ringT / 0.25) * 0.85;
          }
        }

        const idx = clamp(Math.round(energy * 63), 0, 63);
        pixels[y * W + x] = idx;
      }
    }
    frames.push({ pixels, delayCs: 6 });
  }
  return encodeAnimatedGif(W, H, pal, frames, 6);
}

/**
 * 2. Magic UI Border Beam + Cursor Spotlight Grid GIF
 */
function generateBorderBeamGif(): Uint8Array {
  const pal = buildLinearPalette([
    [13, 17, 25],     // outer canvas
    [22, 30, 44],     // card interior
    [41, 64, 114],    // subtle grid highlight
    [59, 130, 246],   // cobalt beam
    [20, 184, 166],   // teal beam
    [224, 242, 254],  // peak white-blue beam core
  ]);

  const cardLeft = 48;
  const cardRight = W - 48;
  const cardTop = 28;
  const cardBottom = H - 28;
  const cardW = cardRight - cardLeft;
  const cardH = cardBottom - cardTop;
  const perim = 2 * (cardW + cardH);

  const perimeterPos = (s: number): [number, number] => {
    const p = ((s % perim) + perim) % perim;
    if (p < cardW) return [cardLeft + p, cardTop];
    if (p < cardW + cardH) return [cardRight, cardTop + (p - cardW)];
    if (p < 2 * cardW + cardH) return [cardRight - (p - cardW - cardH), cardBottom];
    return [cardLeft, cardBottom - (p - 2 * cardW - cardH)];
  };

  const frames: GifFrame[] = [];
  for (let f = 0; f < FRAMES; f++) {
    const t = f / FRAMES;
    const pixels = new Uint8Array(W * H);

    // Moving spotlight inside card
    const spotX = W * 0.5 + Math.cos(t * Math.PI * 2) * (cardW * 0.3);
    const spotY = H * 0.5 + Math.sin(t * Math.PI * 4) * (cardH * 0.22);

    // Two opposing beams tracing card perimeter
    const beamHeadA = t * perim;
    const beamHeadB = (t + 0.5) * perim;
    const trailPtsA: Array<[number, number, number]> = [];
    const trailPtsB: Array<[number, number, number]> = [];
    for (let k = 0; k < 36; k++) {
      const [ax, ay] = perimeterPos(beamHeadA - k * 4.5);
      trailPtsA.push([ax, ay, Math.pow(1 - k / 36, 1.8)]);
      const [bx, by] = perimeterPos(beamHeadB - k * 4.5);
      trailPtsB.push([bx, by, Math.pow(1 - k / 36, 1.8) * 0.72]);
    }

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const insideCard = x >= cardLeft && x <= cardRight && y >= cardTop && y <= cardBottom;
        const onBorder =
          insideCard &&
          (Math.abs(x - cardLeft) <= 1 ||
            Math.abs(x - cardRight) <= 1 ||
            Math.abs(y - cardTop) <= 1 ||
            Math.abs(y - cardBottom) <= 1);

        let val = insideCard ? 0.14 : 0.02;
        if (onBorder) val = 0.26;

        // Dot grid revealed by spotlight inside card
        if (insideCard) {
          const dSpot = Math.hypot(x - spotX, y - spotY);
          const spotGlow = Math.exp(-(dSpot * dSpot) / 3600);
          val += spotGlow * 0.28;
          if (x % 16 === 0 || y % 16 === 0) {
            val += spotGlow * 0.22;
          }
          // Simulated content bars inside card
          if (y >= cardTop + 28 && y <= cardTop + 36 && x >= cardLeft + 24 && x <= cardLeft + 150) {
            val += 0.32 + spotGlow * 0.18;
          }
          if (y >= cardTop + 54 && y <= cardTop + 66 && x >= cardLeft + 24 && x <= cardLeft + 290) {
            val += 0.42 + spotGlow * 0.2;
          }
          if (y >= cardTop + 82 && y <= cardTop + 90 && x >= cardLeft + 24 && x <= cardLeft + 230) {
            val += 0.24 + spotGlow * 0.15;
          }
          if (y >= cardTop + 114 && y <= cardTop + 148 && x >= cardLeft + 24 && x <= cardLeft + 140) {
            const boxEdge =
              Math.abs(x - (cardLeft + 24)) < 1 ||
              Math.abs(x - (cardLeft + 140)) < 1 ||
              Math.abs(y - (cardTop + 114)) < 1 ||
              Math.abs(y - (cardTop + 148)) < 1;
            val += (boxEdge ? 0.38 : 0.1) + spotGlow * 0.2;
          }
          if (y >= cardTop + 114 && y <= cardTop + 148 && x >= cardLeft + 160 && x <= cardLeft + 276) {
            const boxEdge =
              Math.abs(x - (cardLeft + 160)) < 1 ||
              Math.abs(x - (cardLeft + 276)) < 1 ||
              Math.abs(y - (cardTop + 114)) < 1 ||
              Math.abs(y - (cardTop + 148)) < 1;
            val += (boxEdge ? 0.38 : 0.1) + spotGlow * 0.2;
          }
        }

        // Glow around perimeter near beam heads
        const nearBorder =
          Math.abs(x - cardLeft) <= 8 ||
          Math.abs(x - cardRight) <= 8 ||
          Math.abs(y - cardTop) <= 8 ||
          Math.abs(y - cardBottom) <= 8;
        if (nearBorder) {
          for (const [bx, by, strength] of trailPtsA) {
            const d2 = (x - bx) * (x - bx) + (y - by) * (y - by);
            if (d2 < 64) {
              val += strength * Math.exp(-d2 / 14) * 0.85;
            }
          }
          for (const [bx, by, strength] of trailPtsB) {
            const d2 = (x - bx) * (x - bx) + (y - by) * (y - by);
            if (d2 < 56) {
              val += strength * Math.exp(-d2 / 14) * 0.7;
            }
          }
        }

        pixels[y * W + x] = clamp(Math.round(val * 63), 0, 63);
      }
    }
    frames.push({ pixels, delayCs: 6 });
  }
  return encodeAnimatedGif(W, H, pal, frames, 6);
}

/**
 * 3. Aurora Mesh Gradient & Flowing Shader Ribbons GIF
 */
function generateAuroraGif(): Uint8Array {
  const pal = buildLinearPalette([
    [12, 16, 28],     // deep obsidian navy
    [22, 34, 68],     // royal midnight
    [0, 106, 99],     // deep emerald teal
    [59, 130, 246],   // luminous sapphire
    [108, 224, 208],  // aurora mint crest
    [248, 214, 176],  // warm horizon highlight
  ]);

  const frames: GifFrame[] = [];
  for (let f = 0; f < FRAMES; f++) {
    const t = (f / FRAMES) * Math.PI * 2;
    const pixels = new Uint8Array(W * H);

    for (let y = 0; y < H; y++) {
      const ny = y / H;
      for (let x = 0; x < W; x++) {
        const nx = x / W;
        const wave1 = Math.sin(nx * 4.2 + t) * 0.14 + Math.cos(nx * 2.1 - t) * 0.08;
        const wave2 = Math.cos(nx * 3.4 - t) * 0.16 + Math.sin(nx * 5.0 + t * 2) * 0.05;
        const band1 = Math.exp(-Math.pow((ny - (0.42 + wave1)) * 5.5, 2));
        const band2 = Math.exp(-Math.pow((ny - (0.62 + wave2)) * 4.8, 2));
        const shimmer = 0.5 + 0.5 * Math.sin(nx * 9.0 + ny * 4.0 + t);
        let val = 0.08 + band1 * (0.58 + shimmer * 0.18) + band2 * (0.44 + (1 - shimmer) * 0.16);
        // Subtle architectural horizon rule
        if (Math.abs(y - H * 0.5) <= 0.5 && x % 6 < 3) val += 0.06;
        pixels[y * W + x] = clamp(Math.round(val * 63), 0, 63);
      }
    }
    frames.push({ pixels, delayCs: 7 });
  }
  return encodeAnimatedGif(W, H, pal, frames, 7);
}

/**
 * 4. Magnetic Particle Constellation Network GIF
 */
function generateConstellationGif(): Uint8Array {
  const pal = buildLinearPalette([
    [13, 18, 29],     // deep slate
    [25, 36, 56],     // faint web
    [67, 97, 238],    // magnetic cobalt line
    [45, 212, 191],   // active teal node
    [224, 247, 250],  // bright node center
  ]);

  const baseNodes = Array.from({ length: 18 }, (_, i) => ({
    bx: 45 + ((i * 89) % (W - 90)),
    by: 34 + ((i * 67) % (H - 68)),
    ax: 14 + (i % 5) * 4,
    ay: 10 + ((i + 2) % 4) * 4,
    phase: (i / 18) * Math.PI * 2,
  }));

  const frames: GifFrame[] = [];
  for (let f = 0; f < FRAMES; f++) {
    const t = (f / FRAMES) * Math.PI * 2;
    const pixels = new Uint8Array(W * H);

    // Subtle background dot grid
    for (let y = 0; y < H; y += 20) {
      for (let x = 0; x < W; x += 20) {
        pixels[y * W + x] = 6;
      }
    }

    const magnetX = W * 0.5 + Math.cos(t) * 120;
    const magnetY = H * 0.5 + Math.sin(t * 2) * 45;

    const nodes = baseNodes.map((n) => {
      let x = n.bx + Math.sin(t + n.phase) * n.ax;
      let y = n.by + Math.cos(t + n.phase) * n.ay;
      const dx = magnetX - x;
      const dy = magnetY - y;
      const d = Math.hypot(dx, dy);
      if (d < 130 && d > 1) {
        const pull = (1 - d / 130) * 18;
        x += (dx / d) * pull;
        y += (dy / d) * pull;
      }
      return { x, y };
    });

    const drawLine = (x0: number, y0: number, x1: number, y1: number, colorIdx: number) => {
      const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
      for (let s = 0; s <= steps; s++) {
        const px = Math.round(x0 + ((x1 - x0) * s) / Math.max(1, steps));
        const py = Math.round(y0 + ((y1 - y0) * s) / Math.max(1, steps));
        if (px >= 0 && px < W && py >= 0 && py < H) {
          if (pixels[py * W + px] < colorIdx) pixels[py * W + px] = colorIdx;
        }
      }
    };

    const drawDisc = (cx: number, cy: number, r: number, colorIdx: number) => {
      const r2 = r * r;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= r2) {
            const px = Math.round(cx + dx);
            const py = Math.round(cy + dy);
            if (px >= 0 && px < W && py >= 0 && py < H) {
              if (pixels[py * W + px] < colorIdx) pixels[py * W + px] = colorIdx;
            }
          }
        }
      }
    };

    // Connect nearby particles
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dist = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
        if (dist < 115) {
          const strength = clamp(Math.round((1 - dist / 115) * 32 + 12), 12, 42);
          drawLine(nodes[i].x, nodes[i].y, nodes[j].x, nodes[j].y, strength);
        }
      }
      // Magnetic pull link to focal cursor
      const dm = Math.hypot(nodes[i].x - magnetX, nodes[i].y - magnetY);
      if (dm < 130) {
        drawLine(nodes[i].x, nodes[i].y, magnetX, magnetY, 48);
      }
    }

    // Draw particles & magnetic focal ring
    for (const n of nodes) {
      drawDisc(n.x, n.y, 4, 46);
      drawDisc(n.x, n.y, 2, 62);
    }
    drawDisc(magnetX, magnetY, 6, 52);
    drawDisc(magnetX, magnetY, 3, 63);

    frames.push({ pixels, delayCs: 6 });
  }
  return encodeAnimatedGif(W, H, pal, frames, 6);
}

function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const specs: Array<{ file: string; gen: () => Uint8Array }> = [
    { file: 'demo_skill_ripple.gif', gen: generateRippleGif },
    { file: 'demo_skill_border_beam.gif', gen: generateBorderBeamGif },
    { file: 'demo_skill_aurora.gif', gen: generateAuroraGif },
    { file: 'demo_skill_constellation.gif', gen: generateConstellationGif },
  ];

  for (const spec of specs) {
    const buf = spec.gen();
    const outPath = path.join(OUT_DIR, spec.file);
    fs.writeFileSync(outPath, buf);
    const kb = (buf.length / 1024).toFixed(1);
    console.log(`Generated ${spec.file} (${kb} KB)`);
  }
}

main();
