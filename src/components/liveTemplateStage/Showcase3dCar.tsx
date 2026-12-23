import React, { useEffect, useRef, useState } from 'react';
import { useRafVisibility } from '../../hooks/useRafVisibility';
import { Moon, RotateCw, Sun } from 'lucide-react';
import {
  RGB,
  Vec3,
  clamp,
  faceNormal,
  lerp,
  makeProjector,
  norm3,
  rotYawPitch,
  shadePbr,
  traceQuad,
} from './showcase3dMath';

interface PaintDef {
  name: string;
  swatch: string;
  body: RGB;
  caliper: RGB;
  clearcoat: number;
  roughness: number;
}

const PAINTS: PaintDef[] = [
  { name: '钛金属灰', swatch: '#5f6770', body: [98, 108, 118], caliper: [220, 48, 42], clearcoat: 0.78, roughness: 0.24 },
  { name: '冰川量子蓝', swatch: '#3e7ea6', body: [62, 128, 172], caliper: [232, 184, 52], clearcoat: 0.82, roughness: 0.22 },
  { name: '暗夜祖母绿', swatch: '#234a3e', body: [36, 78, 64], caliper: [228, 172, 68], clearcoat: 0.8, roughness: 0.24 },
  { name: '极光瓷白', swatch: '#e2e5e8', body: [224, 228, 232], caliper: [215, 46, 46], clearcoat: 0.85, roughness: 0.2 },
];

const VIEWS = [
  { label: '前 45°', yaw: -0.62, pitch: 0.22, zoom: 1.05 },
  { label: '正侧', yaw: 0.0, pitch: 0.08, zoom: 1.05 },
  { label: '车尾', yaw: Math.PI - 0.56, pitch: 0.22, zoom: 1.05 },
  { label: '俯视', yaw: -0.48, pitch: 0.78, zoom: 0.96 },
];

type FaceItem = { pts: Vec3[]; z: number; fill: string; stroke?: string; lineWidth?: number; glow?: string };
type LineItem = { pts: Vec3[]; z: number; color: string; width: number; glow?: string };

interface Station {
  x: number;
  wBot: number;
  wMid: number;
  wTop: number;
  yBot: number;
  yMid: number;
  yTop: number;
  isGlass?: boolean;
}

// Fastback GT coupe longitudinal cross-sections (x: -2.28 front nose to +2.24 rear tail)
const STATIONS: Station[] = [
  { x: -2.26, wBot: 0.62, wMid: 0.68, wTop: 0.56, yBot: 0.17, yMid: 0.34, yTop: 0.44 },
  { x: -1.96, wBot: 0.86, wMid: 0.93, wTop: 0.76, yBot: 0.15, yMid: 0.42, yTop: 0.58 },
  { x: -1.52, wBot: 0.94, wMid: 1.0, wTop: 0.84, yBot: 0.15, yMid: 0.52, yTop: 0.71 },
  { x: -1.04, wBot: 0.95, wMid: 0.99, wTop: 0.83, yBot: 0.15, yMid: 0.55, yTop: 0.77 },
  { x: -0.62, wBot: 0.93, wMid: 0.98, wTop: 0.75, yBot: 0.15, yMid: 0.57, yTop: 0.82 },
  { x: -0.18, wBot: 0.93, wMid: 0.97, wTop: 0.72, yBot: 0.15, yMid: 0.58, yTop: 1.15, isGlass: true },
  { x: 0.35, wBot: 0.93, wMid: 0.99, wTop: 0.7, yBot: 0.15, yMid: 0.6, yTop: 1.24, isGlass: true },
  { x: 0.92, wBot: 0.96, wMid: 1.03, wTop: 0.7, yBot: 0.15, yMid: 0.64, yTop: 1.17, isGlass: true },
  { x: 1.44, wBot: 0.96, wMid: 1.04, wTop: 0.76, yBot: 0.16, yMid: 0.68, yTop: 0.96, isGlass: true },
  { x: 1.88, wBot: 0.9, wMid: 0.96, wTop: 0.78, yBot: 0.2, yMid: 0.66, yTop: 0.88 },
  { x: 2.22, wBot: 0.78, wMid: 0.84, wTop: 0.72, yBot: 0.26, yMid: 0.58, yTop: 0.78 },
];

export function Showcase3dCar() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { shouldAnimate } = useRafVisibility(canvasRef);
  const [paintIdx, setPaintIdx] = useState(0);
  const [night, setNight] = useState(true);
  const [spinWheels, setSpinWheels] = useState(true);
  const [autoSpin, setAutoSpin] = useState(true);
  const [activeView, setActiveView] = useState(0);

  const camRef = useRef({
    yaw: -0.62,
    pitch: 0.22,
    zoom: 1.05,
    tYaw: -0.62,
    tPitch: 0.22,
    tZoom: 1.05,
    dragging: false,
    lx: 0,
    ly: 0,
    wheelAngle: 0,
  });

  const paint = PAINTS[paintIdx] ?? PAINTS[0];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cam = camRef.current;
      if (autoSpin && !cam.dragging) cam.tYaw += 0.0042;
      if (spinWheels) cam.wheelAngle += 0.055;
      cam.yaw = lerp(cam.yaw, cam.tYaw, 0.14);
      cam.pitch = lerp(cam.pitch, cam.tPitch, 0.14);
      cam.zoom = lerp(cam.zoom, cam.tZoom, 0.14);

      const cy = Math.cos(cam.yaw);
      const sy = Math.sin(cam.yaw);
      const cp = Math.cos(cam.pitch);
      const sp = Math.sin(cam.pitch);

      // Showroom backdrop
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.22, w * 0.05, w * 0.5, h * 0.52, Math.max(w, h) * 0.85);
      if (night) {
        bg.addColorStop(0, '#1e2733');
        bg.addColorStop(0.5, '#0f141c');
        bg.addColorStop(1, '#070a0f');
      } else {
        bg.addColorStop(0, '#f4f6f9');
        bg.addColorStop(0.55, '#dde3ea');
        bg.addColorStop(1, '#c3ccd6');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Overhead showroom light strip
      const stripGrad = ctx.createLinearGradient(w * 0.2, h * 0.12, w * 0.8, h * 0.12);
      stripGrad.addColorStop(0, 'rgba(255,255,255,0)');
      stripGrad.addColorStop(0.5, night ? 'rgba(190,224,255,0.22)' : 'rgba(255,255,255,0.75)');
      stripGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = stripGrad;
      ctx.fillRect(w * 0.18, h * 0.1, w * 0.64, night ? 4 : 8);

      const unitScale = Math.min(w, h) * 0.165 * cam.zoom;
      const proj = makeProjector(w * 0.5, h * 0.56, unitScale, 7.6);
      const xf = (p: Vec3): Vec3 => rotYawPitch([p[0], p[1] - 0.36, p[2]], cy, sy, cp, sp);

      const keyDir = norm3(0.36, 0.72, 0.6);
      const rimDir = night ? norm3(-0.7, 0.42, -0.58) : norm3(-0.65, 0.5, -0.55);

      const faces: FaceItem[] = [];
      const lines: LineItem[] = [];

      // Floor reflection ellipse & chassis contact shadow
      const centerBot = proj(xf([0, 0, 0]));
      const shGrad = ctx.createRadialGradient(centerBot[0], centerBot[1], unitScale * 0.3, centerBot[0], centerBot[1], unitScale * 2.75);
      shGrad.addColorStop(0, night ? 'rgba(0,0,0,0.78)' : 'rgba(25,35,48,0.42)');
      shGrad.addColorStop(0.55, night ? 'rgba(0,0,0,0.34)' : 'rgba(25,35,48,0.14)');
      shGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = shGrad;
      ctx.beginPath();
      ctx.ellipse(centerBot[0], centerBot[1], unitScale * 2.75, unitScale * 0.92, 0, 0, Math.PI * 2);
      ctx.fill();

      // Subtle showroom light ring on floor
      const ringPts: Vec3[] = [];
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        ringPts.push(proj(xf([Math.cos(a) * 3.1, 0, Math.sin(a) * 2.25])));
      }
      ctx.beginPath();
      ringPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
      ctx.closePath();
      ctx.strokeStyle = night ? 'rgba(84,186,255,0.22)' : 'rgba(60,80,104,0.18)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      const pushQuad = (
        pts3: [Vec3, Vec3, Vec3, Vec3],
        base: RGB,
        opts: { roughness?: number; clearcoat?: number; stroke?: string; zBias?: number; doubleSided?: boolean; glow?: string; unlit?: boolean; alpha?: number } = {}
      ) => {
        const rp = pts3.map(xf) as [Vec3, Vec3, Vec3, Vec3];
        const n = faceNormal(rp[0], rp[1], rp[2]);
        if (!opts.doubleSided && n[2] < -0.22) return;
        const nn: Vec3 = n[2] < 0 ? [-n[0], -n[1], -n[2]] : n;
        const pp = rp.map(proj);
        const z = (rp[0][2] + rp[1][2] + rp[2][2] + rp[3][2]) * 0.25 + (opts.zBias ?? 0);
        let fill: string;
        if (opts.unlit) {
          fill = opts.alpha !== undefined ? `rgba(${base[0]},${base[1]},${base[2]},${opts.alpha})` : `rgb(${base[0]},${base[1]},${base[2]})`;
        } else {
          fill = shadePbr(nn, base, {
            keyDir,
            rimDir,
            ambient: night ? 0.22 : 0.34,
            keyStrength: night ? 0.78 : 0.68,
            rimStrength: night ? 0.56 : 0.28,
            rimColor: night ? [116, 200, 255] : [255, 255, 255],
            roughness: opts.roughness ?? paint.roughness,
            clearcoat: opts.clearcoat ?? paint.clearcoat,
            hemiSky: night ? [58, 92, 134] : [236, 242, 250],
            hemiGround: night ? [18, 22, 28] : [132, 138, 146],
            hemiStrength: 0.22,
          });
        }
        faces.push({ pts: pp, z, fill, stroke: opts.stroke, lineWidth: 0.45, glow: opts.glow });
      };

      const pushLine = (pts3: Vec3[], color: string, width: number, glow?: string, zBias = 0.04) => {
        const rp = pts3.map(xf);
        const avgZ = rp.reduce((s, p) => s + p[2], 0) / rp.length + zBias;
        lines.push({ pts: rp.map(proj), z: avgZ, color, width, glow });
      };

      // ---- 1. Sculpted Fastback Body Loft ----
      const bodyDark: RGB = [26, 30, 36];
      const glassCol: RGB = night ? [22, 34, 48] : [62, 82, 102];

      for (let i = 0; i < STATIONS.length - 1; i++) {
        const a = STATIONS[i];
        const b = STATIONS[i + 1];
        const glassSpan = a.isGlass && b.isGlass;

        for (const side of [-1, 1]) {
          // Lower rocker/door panel
          pushQuad(
            [
              [a.x, a.yBot, side * a.wBot],
              [b.x, b.yBot, side * b.wBot],
              [b.x, b.yMid, side * b.wMid],
              [a.x, a.yMid, side * a.wMid],
            ],
            paint.body,
            { doubleSided: true }
          );
          // Shoulder/window beltline panel
          pushQuad(
            [
              [a.x, a.yMid, side * a.wMid],
              [b.x, b.yMid, side * b.wMid],
              [b.x, b.yTop, side * b.wTop],
              [a.x, a.yTop, side * a.wTop],
            ],
            glassSpan && i >= 5 && i <= 7 ? glassCol : paint.body,
            {
              roughness: glassSpan ? 0.08 : paint.roughness,
              clearcoat: glassSpan ? 0.95 : paint.clearcoat,
              doubleSided: true,
            }
          );
          // Subtle crisp beltline crease line
          pushLine(
            [
              [a.x, a.yMid, side * (a.wMid + 0.008)],
              [b.x, b.yMid, side * (b.wMid + 0.008)],
            ],
            night ? 'rgba(200,225,255,0.28)' : 'rgba(255,255,255,0.45)',
            1.1,
            undefined,
            0.03
          );
        }

        // Top deck (hood / windshield / panoramic roof / fastback hatch / trunk)
        pushQuad(
          [
            [a.x, a.yTop, -a.wTop],
            [b.x, b.yTop, -b.wTop],
            [b.x, b.yTop, b.wTop],
            [a.x, a.yTop, a.wTop],
          ],
          glassSpan ? glassCol : paint.body,
          {
            roughness: glassSpan ? 0.06 : paint.roughness,
            clearcoat: glassSpan ? 1.0 : paint.clearcoat,
            doubleSided: true,
          }
        );

        // Underbody tray
        pushQuad(
          [
            [a.x, a.yBot, a.wBot],
            [b.x, b.yBot, b.wBot],
            [b.x, b.yBot, -b.wBot],
            [a.x, a.yBot, -a.wBot],
          ],
          bodyDark,
          { roughness: 0.9, zBias: -0.05 }
        );
      }

      // Front bumper nose & aero splitter
      const st0 = STATIONS[0];
      pushQuad([[st0.x, st0.yBot, -st0.wBot], [st0.x, st0.yBot, st0.wBot], [st0.x, st0.yMid, st0.wMid], [st0.x, st0.yMid, -st0.wMid]], bodyDark, { roughness: 0.4 });
      pushQuad([[st0.x, st0.yMid, -st0.wMid], [st0.x, st0.yMid, st0.wMid], [st0.x, st0.yTop, st0.wTop], [st0.x, st0.yTop, -st0.wTop]], paint.body);
      // Carbon front splitter lip
      pushQuad([[st0.x - 0.08, 0.14, -0.76], [st0.x - 0.08, 0.14, 0.76], [st0.x + 0.18, 0.14, 0.86], [st0.x + 0.18, 0.14, -0.86]], [24, 28, 34], { roughness: 0.35, clearcoat: 0.45 });

      // Rear fascia & ducktail spoiler + diffuser fins
      const stN = STATIONS[STATIONS.length - 1];
      pushQuad([[stN.x, stN.yBot, stN.wBot], [stN.x, stN.yBot, -stN.wBot], [stN.x, stN.yMid, -stN.wMid], [stN.x, stN.yMid, stN.wMid]], bodyDark, { roughness: 0.42 });
      pushQuad([[stN.x, stN.yMid, stN.wMid], [stN.x, stN.yMid, -stN.wMid], [stN.x, stN.yTop, -stN.wTop], [stN.x, stN.yTop, stN.wTop]], paint.body);
      // Sculpted ducktail wing
      pushQuad([[stN.x - 0.12, stN.yTop + 0.02, -0.68], [stN.x + 0.06, stN.yTop + 0.1, -0.64], [stN.x + 0.06, stN.yTop + 0.1, 0.64], [stN.x - 0.12, stN.yTop + 0.02, 0.68]], [22, 26, 30], { roughness: 0.25, clearcoat: 0.75, doubleSided: true });

      // Full-width glowing Front LED DRL & Rear OLED Taillight bar
      const drlColor = night ? '#d9f6ff' : '#38bdf8';
      pushLine(
        [
          [st0.x - 0.02, st0.yTop - 0.02, -0.58],
          [st0.x - 0.04, st0.yTop - 0.04, 0],
          [st0.x - 0.02, st0.yTop - 0.02, 0.58],
        ],
        drlColor,
        night ? 3.2 : 2.2,
        night ? '#38bdf8' : undefined,
        0.08
      );
      const tailColor = night ? '#ff4d4d' : '#dc2626';
      pushLine(
        [
          [stN.x + 0.02, stN.yTop - 0.05, -0.68],
          [stN.x + 0.03, stN.yTop - 0.05, 0],
          [stN.x + 0.02, stN.yTop - 0.05, 0.68],
        ],
        tailColor,
        night ? 3.6 : 2.4,
        night ? '#ff2a2a' : undefined,
        0.08
      );

      // Subtle interior cockpit seats visible inside glass cabin
      for (const sz of [-0.28, 0.28]) {
        pushQuad([[0.05, 0.58, sz - 0.12], [0.22, 0.58, sz - 0.12], [0.34, 0.94, sz - 0.12], [0.18, 0.94, sz - 0.12]], [32, 36, 42], { roughness: 0.8, zBias: -0.04 });
      }

      // Aerodynamic Side Mirrors
      for (const side of [-1, 1]) {
        pushQuad(
          [
            [-0.56, 0.82, side * 0.82],
            [-0.44, 0.82, side * 1.08],
            [-0.42, 0.9, side * 1.06],
            [-0.54, 0.9, side * 0.82],
          ],
          paint.body,
          { doubleSided: true, zBias: 0.04 }
        );
      }

      // ---- 2. Four Detailed 3D Wheels (Beveled Tires + 10-Spoke Alloy Rims + Brake Calipers) ----
      const wheelCoords: [number, number][] = [
        [-1.36, -0.96],
        [-1.36, 0.96],
        [1.34, -0.99],
        [1.34, 0.99],
      ];
      const wRad = 0.36;
      const wThick = 0.24;
      const wSegs = 20;

      for (const [wx, wz] of wheelCoords) {
        const side = wz > 0 ? 1 : -1;
        const zOut = wz + side * (wThick * 0.5);
        const zIn = wz - side * (wThick * 0.5);

        // Tire tread barrel
        for (let i = 0; i < wSegs; i++) {
          const a1 = (i / wSegs) * Math.PI * 2 + cam.wheelAngle;
          const a2 = ((i + 1) / wSegs) * Math.PI * 2 + cam.wheelAngle;
          const p1: Vec3 = [wx + Math.cos(a1) * wRad, wRad + Math.sin(a1) * wRad, zIn];
          const p2: Vec3 = [wx + Math.cos(a1) * wRad, wRad + Math.sin(a1) * wRad, zOut];
          const p3: Vec3 = [wx + Math.cos(a2) * wRad, wRad + Math.sin(a2) * wRad, zOut];
          const p4: Vec3 = [wx + Math.cos(a2) * wRad, wRad + Math.sin(a2) * wRad, zIn];
          pushQuad([p1, p2, p3, p4], [24, 26, 28], { roughness: 0.78, doubleSided: true });
        }

        // Alloy rim face & 10 crisp spokes
        const hubPts: Vec3[] = [];
        for (let i = 0; i < wSegs; i++) {
          const a = (i / wSegs) * Math.PI * 2 + cam.wheelAngle;
          hubPts.push([wx + Math.cos(a) * (wRad * 0.76), wRad + Math.sin(a) * (wRad * 0.76), zOut + side * 0.004]);
        }
        // Dark brake drum backing
        for (let i = 0; i < 10; i++) {
          const a1 = (i / 10) * Math.PI * 2;
          const a2 = ((i + 1) / 10) * Math.PI * 2;
          pushQuad(
            [
              [wx, wRad, zOut - side * 0.01],
              [wx + Math.cos(a1) * (wRad * 0.72), wRad + Math.sin(a1) * (wRad * 0.72), zOut - side * 0.01],
              [wx + Math.cos(a2) * (wRad * 0.72), wRad + Math.sin(a2) * (wRad * 0.72), zOut - side * 0.01],
              [wx, wRad, zOut - side * 0.01],
            ],
            [42, 46, 52],
            { roughness: 0.35, clearcoat: 0.4, doubleSided: true, zBias: 0.02 }
          );
        }
        // Stationary performance brake caliper
        pushQuad(
          [
            [wx - 0.14, wRad + 0.06, zOut + side * 0.003],
            [wx - 0.04, wRad + 0.16, zOut + side * 0.003],
            [wx + 0.06, wRad + 0.1, zOut + side * 0.003],
            [wx - 0.04, wRad + 0.0, zOut + side * 0.003],
          ],
          paint.caliper,
          { roughness: 0.25, clearcoat: 0.7, doubleSided: true, zBias: 0.03 }
        );
        // 10 machined alloy spokes
        for (let s = 0; s < 10; s++) {
          const a = (s / 10) * Math.PI * 2 + cam.wheelAngle;
          pushLine(
            [
              [wx, wRad, zOut + side * 0.015],
              [wx + Math.cos(a) * (wRad * 0.75), wRad + Math.sin(a) * (wRad * 0.75), zOut + side * 0.01],
            ],
            '#d8dee6',
            2.1,
            undefined,
            0.05
          );
        }
        pushLine([...hubPts, hubPts[0]], '#e2e8f0', 1.4, undefined, 0.045);
      }

      // ---- Depth Sort & Draw ----
      faces.sort((a, b) => a.z - b.z);
      lines.sort((a, b) => a.z - b.z);

      for (const f of faces) {
        if (f.glow) {
          ctx.save();
          ctx.shadowColor = f.glow;
          ctx.shadowBlur = 14;
        }
        traceQuad(ctx, f.pts);
        ctx.fillStyle = f.fill;
        ctx.fill();
        if (f.stroke) {
          ctx.strokeStyle = f.stroke;
          ctx.lineWidth = f.lineWidth ?? 0.5;
          ctx.stroke();
        }
        if (f.glow) ctx.restore();
      }

      for (const l of lines) {
        ctx.save();
        if (l.glow) {
          ctx.shadowColor = l.glow;
          ctx.shadowBlur = 14;
        }
        ctx.beginPath();
        l.pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
        ctx.strokeStyle = l.color;
        ctx.lineWidth = l.width;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.restore();
      }

      if (shouldAnimate) {
        raf = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [paint, night, spinWheels, autoSpin, shouldAnimate]);

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    camRef.current.dragging = true;
    camRef.current.lx = e.clientX;
    camRef.current.ly = e.clientY;
  };
  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!camRef.current.dragging) return;
    const dx = e.clientX - camRef.current.lx;
    const dy = e.clientY - camRef.current.ly;
    camRef.current.lx = e.clientX;
    camRef.current.ly = e.clientY;
    camRef.current.tYaw += dx * 0.011;
    camRef.current.tPitch = clamp(camRef.current.tPitch + dy * 0.008, 0.02, 1.05);
  };
  const onPointerUp = () => {
    camRef.current.dragging = false;
  };
  const onWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    camRef.current.tZoom = clamp(camRef.current.tZoom - e.deltaY * 0.0012, 0.72, 1.85);
  };

  return (
    <div className={`relative h-full w-full overflow-hidden select-none ${night ? 'bg-[#0b1017] text-white' : 'bg-[#dde3ea] text-slate-900'}`}>
      <canvas
        ref={canvasRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={onWheel}
        className="block h-full w-full cursor-grab touch-none active:cursor-grabbing"
      />

      {/* Top Left Title */}
      <div className={`pointer-events-none absolute top-3 left-3 rounded-xl border px-3 py-2 backdrop-blur-md ${night ? 'border-white/15 bg-slate-950/60 text-white' : 'border-white/80 bg-white/75 text-slate-900'}`}>
        <div className="text-[10px] font-semibold tracking-[0.18em] text-sky-400 uppercase">AURA · GT-1</div>
        <div className="text-xs font-bold sm:text-sm">纯电溜背轿跑 · 3D 展厅</div>
        <div className={`text-[10px] ${night ? 'text-slate-300' : 'text-slate-500'}`}>0-100 2.7s · 820km CLTC · 800V</div>
      </div>

      {/* Top Right Lighting & Spin */}
      <div className="absolute top-3 right-3 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setNight((v) => !v)}
          className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-md transition ${
            night ? 'border-white/20 bg-slate-900/70 text-sky-300' : 'border-slate-300 bg-white/80 text-slate-800'
          }`}
        >
          {night ? <Moon className="h-3 w-3" /> : <Sun className="h-3 w-3 text-amber-500" />}
          <span className="hidden sm:inline">{night ? '暗夜' : '日间'}</span>
        </button>
        <button
          type="button"
          onClick={() => setSpinWheels((v) => !v)}
          className={`rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-md transition ${
            spinWheels
              ? night
                ? 'border-sky-400/50 bg-sky-500/20 text-sky-200'
                : 'border-slate-900 bg-slate-900 text-white'
              : night
                ? 'border-white/15 bg-slate-900/60 text-slate-300'
                : 'border-slate-300 bg-white/75 text-slate-700'
          }`}
        >
          轮毂{spinWheels ? '转' : '停'}
        </button>
        <button
          type="button"
          onClick={() => setAutoSpin((v) => !v)}
          aria-label="自动环绕"
          className={`rounded-full border p-1.5 backdrop-blur-md transition ${
            autoSpin ? 'border-sky-400/50 bg-sky-500/20 text-sky-300' : night ? 'border-white/15 bg-slate-900/60 text-slate-300' : 'border-slate-300 bg-white/75 text-slate-700'
          }`}
        >
          <RotateCw className={`h-3.5 w-3.5 ${autoSpin ? 'animate-spin' : ''}`} style={{ animationDuration: '8s' }} />
        </button>
      </div>

      {/* Bottom Dock */}
      <div className={`absolute inset-x-2.5 bottom-2.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border p-2.5 backdrop-blur-md sm:inset-x-3 sm:bottom-3 sm:p-3 ${night ? 'border-white/15 bg-slate-950/72' : 'border-white/80 bg-white/82'}`}>
        <div className="flex items-center gap-1.5">
          {PAINTS.map((p, idx) => (
            <button
              key={p.name}
              type="button"
              title={p.name}
              onClick={() => setPaintIdx(idx)}
              className={`h-5 w-5 rounded-full border transition ${idx === paintIdx ? 'scale-110 border-sky-400 ring-2 ring-sky-400/35' : 'border-white/60 hover:scale-105'}`}
              style={{ backgroundColor: p.swatch }}
            />
          ))}
          <span className={`ml-1 text-[11px] font-medium ${night ? 'text-slate-200' : 'text-slate-700'}`}>{paint.name}</span>
        </div>

        <div className="flex items-center gap-1">
          {VIEWS.map((v, idx) => (
            <button
              key={v.label}
              type="button"
              onClick={() => {
                setActiveView(idx);
                setAutoSpin(false);
                camRef.current.tYaw = v.yaw;
                camRef.current.tPitch = v.pitch;
                camRef.current.tZoom = v.zoom;
              }}
              className={`rounded-md px-2 py-0.5 text-[10px] font-semibold transition ${
                activeView === idx ? 'bg-sky-500 text-white' : night ? 'bg-white/10 text-slate-300 hover:bg-white/20' : 'bg-slate-200/80 text-slate-700 hover:bg-slate-300'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
export default Showcase3dCar;
