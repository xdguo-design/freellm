import React, { useEffect, useRef, useState } from 'react';
import { useRafVisibility } from '../../hooks/useRafVisibility';
import { Eye, Home, Moon, RotateCw, Sun, Sunrise } from 'lucide-react';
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

type LightingMode = 'day' | 'dusk' | 'night';

interface FacadePalette {
  name: string;
  swatch: string;
  wall: RGB;
  slab: RGB;
  wood: RGB;
  stone: RGB;
}

const FACADES: FacadePalette[] = [
  { name: '暖白石灰石', swatch: '#ebe6dc', wall: [236, 231, 222], slab: [212, 206, 198], wood: [164, 114, 72], stone: [112, 110, 106] },
  { name: '极简清水灰', swatch: '#b9bec2', wall: [184, 190, 194], slab: [128, 134, 140], wood: [148, 102, 64], stone: [82, 86, 92] },
  { name: '侘寂沙岩', swatch: '#d8c5a8', wall: [216, 197, 168], slab: [176, 158, 132], wood: [134, 92, 58], stone: [120, 108, 92] },
];

const VIEWS = [
  { label: '全景', yaw: -0.68, pitch: 0.34, zoom: 1.0 },
  { label: '庭院', yaw: -0.22, pitch: 0.16, zoom: 1.24 },
  { label: '鸟瞰', yaw: -0.62, pitch: 0.88, zoom: 0.92 },
  { label: '室内', yaw: -0.45, pitch: 0.62, zoom: 1.38, cutaway: true },
];

type FaceItem = { pts: Vec3[]; z: number; fill: string; stroke?: string; lineWidth?: number; glow?: string };

export function Showcase3dHouse() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { shouldAnimate } = useRafVisibility(canvasRef);
  const [lighting, setLighting] = useState<LightingMode>('dusk');
  const [facadeIdx, setFacadeIdx] = useState(0);
  const [cutaway, setCutaway] = useState(false);
  const [autoSpin, setAutoSpin] = useState(true);
  const [activeView, setActiveView] = useState(0);

  const camRef = useRef({
    yaw: -0.68,
    pitch: 0.34,
    zoom: 1.0,
    tYaw: -0.68,
    tPitch: 0.34,
    tZoom: 1.0,
    dragging: false,
    lx: 0,
    ly: 0,
    time: 0,
  });

  const facade = FACADES[facadeIdx] ?? FACADES[0];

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
      cam.time += 0.03;
      if (autoSpin && !cam.dragging) cam.tYaw += 0.003;
      cam.yaw = lerp(cam.yaw, cam.tYaw, 0.14);
      cam.pitch = lerp(cam.pitch, cam.tPitch, 0.14);
      cam.zoom = lerp(cam.zoom, cam.tZoom, 0.14);

      const cy = Math.cos(cam.yaw);
      const sy = Math.sin(cam.yaw);
      const cp = Math.cos(cam.pitch);
      const sp = Math.sin(cam.pitch);

      // Atmosphere sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      if (lighting === 'day') {
        sky.addColorStop(0, '#7eb4e2');
        sky.addColorStop(0.55, '#cfe3f5');
        sky.addColorStop(1, '#eaf1f6');
      } else if (lighting === 'dusk') {
        sky.addColorStop(0, '#2a385c');
        sky.addColorStop(0.45, '#7c5d78');
        sky.addColorStop(0.75, '#d98f6d');
        sky.addColorStop(1, '#343c4a');
      } else {
        sky.addColorStop(0, '#090e1c');
        sky.addColorStop(0.6, '#141e34');
        sky.addColorStop(1, '#0b101d');
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      const unitScale = Math.min(w, h) * 0.105 * cam.zoom;
      const proj = makeProjector(w * 0.5, h * 0.58, unitScale, 11.5);
      const xf = (p: Vec3): Vec3 => rotYawPitch([p[0], p[1] - 0.85, p[2]], cy, sy, cp, sp);

      const keyDir =
        lighting === 'day' ? norm3(0.45, 0.78, 0.42) : lighting === 'dusk' ? norm3(0.72, 0.28, 0.52) : norm3(-0.4, 0.65, 0.55);
      const tint: RGB = lighting === 'day' ? [1, 1, 1] : lighting === 'dusk' ? [1.04, 0.88, 0.78] : [0.58, 0.68, 0.88];
      const amb = lighting === 'day' ? 0.42 : lighting === 'dusk' ? 0.34 : 0.22;

      const faces: FaceItem[] = [];

      const pushQuad = (
        pts3: [Vec3, Vec3, Vec3, Vec3],
        base: RGB,
        opts: { roughness?: number; clearcoat?: number; stroke?: string; zBias?: number; doubleSided?: boolean; unlit?: boolean; alpha?: number; glow?: string } = {}
      ) => {
        const rp = pts3.map(xf) as [Vec3, Vec3, Vec3, Vec3];
        const n = faceNormal(rp[0], rp[1], rp[2]);
        if (!opts.doubleSided && n[2] < -0.18) return;
        const nn: Vec3 = n[2] < 0 ? [-n[0], -n[1], -n[2]] : n;
        const pp = rp.map(proj);
        const z = (rp[0][2] + rp[1][2] + rp[2][2] + rp[3][2]) * 0.25 + (opts.zBias ?? 0);
        const fill = opts.unlit
          ? opts.alpha !== undefined
            ? `rgba(${base[0]},${base[1]},${base[2]},${opts.alpha})`
            : `rgb(${base[0]},${base[1]},${base[2]})`
          : shadePbr(nn, base, {
              keyDir,
              ambient: amb,
              keyStrength: lighting === 'night' ? 0.42 : 0.68,
              rimStrength: lighting === 'dusk' ? 0.36 : 0.22,
              rimColor: lighting === 'dusk' ? [255, 198, 152] : [210, 232, 255],
              roughness: opts.roughness ?? 0.68,
              clearcoat: opts.clearcoat ?? 0,
              tint,
            });
        faces.push({ pts: pp, z, fill, stroke: opts.stroke, lineWidth: 0.45, glow: opts.glow });
      };

      const pushBox = (
        x0: number,
        y0: number,
        z0: number,
        x1: number,
        y1: number,
        z1: number,
        col: RGB,
        opts: { roughness?: number; clearcoat?: number; stroke?: string; zBias?: number; doubleSided?: boolean; unlit?: boolean; alpha?: number; glow?: string } = {}
      ) => {
        pushQuad([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], col, opts);
        pushQuad([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], col, opts);
        pushQuad([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], col, opts);
        pushQuad([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], col, opts);
        pushQuad([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], col, opts);
        pushQuad([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], col, opts);
      };

      // ---- 1. Courtyard Lawn & Stone Plinth Base ----
      pushBox(-4.2, -0.35, -3.4, 4.2, 0, 3.8, lighting === 'night' ? [34, 58, 42] : [92, 134, 78], { roughness: 0.92, zBias: -0.4 });
      pushBox(-4.25, -0.38, -3.45, 4.25, -0.32, 3.85, facade.stone, { roughness: 0.85, zBias: -0.42 });

      // ---- 2. Shimmering Infinity Pool & Timber Deck ----
      pushBox(-3.6, 0.01, 1.3, 0.8, 0.06, 3.2, facade.wood, { roughness: 0.65, zBias: -0.25 });
      const waterRgb: RGB = lighting === 'day' ? [68, 178, 212] : lighting === 'dusk' ? [76, 138, 168] : [36, 98, 146];
      const ripple = Math.sin(cam.time * 2.2) * 8;
      pushQuad(
        [[-3.2, 0.075, 1.55], [0.4, 0.075, 1.55], [0.4, 0.075, 2.95], [-3.2, 0.075, 2.95]],
        [clamp(waterRgb[0] + ripple, 0, 255), clamp(waterRgb[1] + ripple, 0, 255), clamp(waterRgb[2] + 6, 0, 255)],
        { roughness: 0.06, clearcoat: 0.95, doubleSided: true, zBias: -0.2 }
      );
      for (let s = 0; s < 4; s++) {
        pushBox(1.35, 0.01, 1.45 + s * 0.56, 2.35, 0.05, 1.82 + s * 0.56, facade.stone, { roughness: 0.72, zBias: -0.2 });
      }
      for (const lx of [-2.8, -1.9]) {
        pushBox(lx, 0.07, 0.95, lx + 0.55, 0.22, 1.42, [238, 232, 222], { roughness: 0.75 });
      }

      // ---- 3. Ground Floor Structure & Rich Cutaway Interior ----
      pushBox(-2.8, 0, -2.1, 2.8, 0.14, 1.1, facade.stone, { roughness: 0.78 });
      pushBox(-2.65, 0.14, -1.95, 2.65, 0.18, 0.95, [176, 134, 92], { roughness: 0.55 });
      pushBox(-2.7, 0.14, -2.05, 2.7, 1.55, -1.85, facade.wall);
      pushBox(-2.7, 0.14, -1.85, -2.5, 1.55, 0.95, facade.wall);
      pushBox(2.5, 0.14, -1.85, 2.7, 1.55, 0.95, facade.wall);

      pushBox(-2.0, 0.19, -0.75, -0.4, 0.21, 0.5, [216, 206, 192], { roughness: 0.9 });
      pushBox(-1.95, 0.2, -1.45, -0.55, 0.52, -0.98, [224, 218, 208], { roughness: 0.85 });
      pushBox(-1.95, 0.2, -0.98, -1.5, 0.52, 0.2, [224, 218, 208], { roughness: 0.85 });
      pushBox(-1.25, 0.2, -0.62, -0.62, 0.36, 0.05, [96, 68, 46], { roughness: 0.45 });
      pushBox(0.35, 0.2, -1.5, 1.65, 0.58, -0.82, [232, 228, 222], { roughness: 0.28, clearcoat: 0.4 });
      pushBox(0.65, 0.2, -0.15, 1.95, 0.54, 0.55, [132, 92, 58], { roughness: 0.42 });
      for (let st = 0; st < 6; st++) {
        pushBox(2.05, 0.2 + st * 0.22, -1.8 + st * 0.24, 2.48, 0.26 + st * 0.22, -1.54 + st * 0.24, facade.wood, { roughness: 0.5 });
      }

      const glowWarm = lighting === 'day' ? 0.2 : lighting === 'dusk' ? 0.62 : 0.82;
      const winCol: RGB = lighting === 'day' ? [168, 208, 232] : [255, 206, 128];
      if (!cutaway) {
        pushQuad(
          [[-2.48, 0.22, 0.96], [2.48, 0.22, 0.96], [2.48, 1.5, 0.96], [-2.48, 1.5, 0.96]],
          winCol,
          { unlit: true, alpha: glowWarm * 0.55, doubleSided: true, zBias: 0.05 }
        );
      }

      // ---- 4. Cantilevered 2F Floor Slab & Balcony ----
      if (!cutaway) {
        pushBox(-3.3, 1.54, -2.25, 3.2, 1.78, 1.48, facade.slab, { roughness: 0.52 });
        for (let s = 0; s < 7; s++) {
          pushBox(-2.95 + s * 0.14, 1.78, 0.86, -2.89 + s * 0.14, 2.96, 0.94, facade.wood, { roughness: 0.6 });
        }
        pushBox(-2.2, 1.78, -2.0, 2.6, 2.98, -1.8, facade.wall);
        pushBox(2.4, 1.78, -1.8, 2.6, 2.98, 0.55, facade.wall);
        pushBox(-2.2, 1.78, -1.8, -2.0, 2.98, 0.55, facade.wall);
        pushQuad(
          [[-1.98, 1.84, 0.56], [2.38, 1.84, 0.56], [2.38, 2.94, 0.56], [-1.98, 2.94, 0.56]],
          winCol,
          { unlit: true, alpha: glowWarm * 0.55, doubleSided: true, zBias: 0.05 }
        );
        pushBox(-0.6, 1.79, -1.5, 0.9, 2.1, -0.35, [242, 236, 228], { roughness: 0.85 });
        pushQuad(
          [[-3.2, 1.78, 1.45], [3.1, 1.78, 1.45], [3.1, 2.22, 1.45], [-3.2, 2.22, 1.45]],
          [200, 228, 248],
          { unlit: true, alpha: 0.24, doubleSided: true, stroke: 'rgba(255,255,255,0.45)', zBias: 0.08 }
        );
        pushBox(-3.55, 2.96, -2.4, 3.45, 3.2, 1.18, facade.slab, { roughness: 0.5 });
        pushBox(-1.0, 3.2, -1.1, 1.2, 3.28, 0.2, [130, 176, 212], { roughness: 0.12, clearcoat: 0.85 });
      } else {
        pushBox(-2.2, 1.62, -2.0, 2.6, 1.76, 0.55, [196, 158, 118], { roughness: 0.55 });
        pushBox(-1.5, 1.76, -1.5, 0.2, 2.08, -0.35, [244, 238, 230], { roughness: 0.82 });
        pushBox(0.9, 1.76, -1.45, 1.9, 2.12, -0.95, [120, 84, 54], { roughness: 0.45 });
      }

      // ---- 5. Layered Landscaping Trees & Glowing Garden Bollards ----
      const drawTree = (tx: number, tz: number, s: number) => {
        pushBox(tx - 0.1 * s, 0, tz - 0.1 * s, tx + 0.1 * s, 0.9 * s, tz + 0.1 * s, [104, 74, 52], { roughness: 0.9 });
        const leafBase: RGB = lighting === 'night' ? [38, 76, 52] : lighting === 'dusk' ? [68, 108, 66] : [76, 134, 72];
        pushBox(tx - 0.62 * s, 0.78 * s, tz - 0.62 * s, tx + 0.62 * s, 1.38 * s, tz + 0.62 * s, leafBase, { roughness: 0.82 });
        pushBox(tx - 0.44 * s, 1.32 * s, tz - 0.44 * s, tx + 0.44 * s, 1.82 * s, tz + 0.44 * s, [leafBase[0] + 12, leafBase[1] + 16, leafBase[2] + 8], { roughness: 0.82 });
      };
      drawTree(-3.55, -2.15, 1.15);
      drawTree(3.55, -1.9, 0.95);
      drawTree(3.45, 1.85, 0.8);

      if (lighting !== 'day') {
        for (let b = 0; b < 3; b++) {
          const bz = 1.65 + b * 0.78;
          pushBox(1.15, 0.02, bz, 1.24, 0.34, bz + 0.09, [255, 212, 128], {
            unlit: true,
            glow: '#ffb84d',
            zBias: 0.1,
          });
        }
      }

      // ---- Depth Sort & Render ----
      faces.sort((a, b) => a.z - b.z);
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

      if (shouldAnimate) {
        raf = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [lighting, facade, cutaway, autoSpin, shouldAnimate]);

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
    camRef.current.tYaw += dx * 0.01;
    camRef.current.tPitch = clamp(camRef.current.tPitch + dy * 0.008, 0.08, 1.15);
  };
  const onPointerUp = () => {
    camRef.current.dragging = false;
  };
  const onWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    camRef.current.tZoom = clamp(camRef.current.tZoom - e.deltaY * 0.001, 0.72, 1.8);
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-slate-900 text-white select-none">
      <canvas
        ref={canvasRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={onWheel}
        className="block h-full w-full cursor-grab touch-none active:cursor-grabbing"
      />

      {/* Top Left Header */}
      <div className="pointer-events-none absolute top-3 left-3 rounded-xl border border-white/20 bg-slate-950/55 px-3 py-2 backdrop-blur-md">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.14em] text-amber-300 uppercase">
          <Home className="h-3 w-3" />
          <span>CLOUD VILLA</span>
        </div>
        <div className="text-xs font-bold sm:text-sm">云栖墅 · 现代独栋 3D 看房</div>
        <div className="text-[10px] text-slate-300">2层 · 386㎡ · 4室3厅 · 泳池庭院</div>
      </div>

      {/* Top Right Lighting & Cutaway */}
      <div className="absolute top-3 right-3 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setCutaway((v) => !v)}
          className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-md transition ${
            cutaway ? 'border-amber-300 bg-amber-400/25 text-amber-200' : 'border-white/20 bg-slate-950/55 text-white hover:bg-slate-900/70'
          }`}
        >
          <Eye className="h-3 w-3" />
          <span>{cutaway ? '复原屋顶' : '剖视室内'}</span>
        </button>
        <button
          type="button"
          onClick={() => setAutoSpin((v) => !v)}
          aria-label="自动旋转"
          className={`rounded-full border p-1.5 backdrop-blur-md transition ${
            autoSpin ? 'border-amber-300 bg-amber-400/25 text-amber-200' : 'border-white/20 bg-slate-950/55 text-slate-200'
          }`}
        >
          <RotateCw className={`h-3.5 w-3.5 ${autoSpin ? 'animate-spin' : ''}`} style={{ animationDuration: '9s' }} />
        </button>
      </div>

      {/* Bottom Dock */}
      <div className="absolute inset-x-2.5 bottom-2.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/20 bg-slate-950/68 p-2.5 backdrop-blur-md sm:inset-x-3 sm:bottom-3 sm:p-3">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            {([
              { id: 'day', icon: Sun, label: '日间' },
              { id: 'dusk', icon: Sunrise, label: '黄昏' },
              { id: 'night', icon: Moon, label: '夜景' },
            ] as const).map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setLighting(id)}
                className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold transition ${
                  lighting === id ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                <Icon className="h-3 w-3" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            {FACADES.map((f, idx) => (
              <button
                key={f.name}
                type="button"
                title={f.name}
                onClick={() => setFacadeIdx(idx)}
                className={`h-4 w-4 rounded-full border transition ${idx === facadeIdx ? 'scale-110 border-amber-300 ring-2 ring-amber-300/35' : 'border-white/50'}`}
                style={{ backgroundColor: f.swatch }}
              />
            ))}
          </div>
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
                if (v.cutaway !== undefined) setCutaway(v.cutaway);
                else if (idx === 0) setCutaway(false);
              }}
              className={`rounded-md px-2 py-0.5 text-[10px] font-semibold transition ${
                activeView === idx ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-slate-200 hover:bg-white/20'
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
export default Showcase3dHouse;
