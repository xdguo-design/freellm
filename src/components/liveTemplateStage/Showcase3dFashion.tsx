import React, { useEffect, useRef, useState } from 'react';

type Vec3 = [number, number, number];
type Face3 = { pts: [Vec3, Vec3, Vec3, Vec3]; part: string; ds?: boolean };
type ViewKey = 'front' | 'back' | 'side' | 'collar';
type SizeKey = 'S' | 'M' | 'L' | 'XL';
type RenderMode = 'solid' | 'wire' | 'both';

const PALETTES = [
  { name: '暖沙卡其斜纹棉', base: [198, 166, 130], dark: [128, 102, 74], trim: [96, 74, 52], btn: [212, 175, 110], swatch: '#c6a682' },
  { name: '炭黑水洗丹宁', base: [56, 61, 68], dark: [30, 33, 38], trim: [84, 90, 99], btn: [196, 198, 205], swatch: '#383d44' },
  { name: '军绿工装帆布', base: [92, 112, 86], dark: [54, 68, 50], trim: [68, 84, 62], btn: [204, 170, 108], swatch: '#5c7056' },
  { name: '雾霾蓝灯芯绒', base: [98, 126, 152], dark: [58, 78, 98], trim: [74, 98, 120], btn: [226, 224, 214], swatch: '#627e98' },
];

const SIZES: Record<SizeKey, string> = {
  S: '胸围 112 · 衣长 65 · 肩宽 49',
  M: '胸围 118 · 衣长 68 · 肩宽 52',
  L: '胸围 124 · 衣长 71 · 肩宽 54',
  XL: '胸围 130 · 衣长 74 · 肩宽 57',
};

const VIEWS: Record<ViewKey, { yaw: number; pitch: number; zoom: number; ty: number; label: string }> = {
  front: { yaw: 0.28, pitch: 0.14, zoom: 1.0, ty: 0.0, label: '正面' },
  back: { yaw: Math.PI + 0.18, pitch: 0.16, zoom: 1.0, ty: 0.0, label: '背面' },
  side: { yaw: Math.PI * 0.5, pitch: 0.12, zoom: 1.04, ty: 0.0, label: '侧面' },
  collar: { yaw: 0.36, pitch: 0.34, zoom: 1.66, ty: -0.64, label: '领口' },
};

function buildJacketGeometry() {
  const faces: Face3[] = [];
  const lines: Array<{ a: Vec3; b: Vec3 }> = [];
  const addQuad = (a: Vec3, b: Vec3, c: Vec3, d: Vec3, part: string, ds = false) => {
    faces.push({ pts: [a, b, c, d], part, ds });
  };
  const addLoft = (rings: Vec3[][], closed: boolean, part: string) => {
    for (let i = 0; i < rings.length - 1; i++) {
      const r0 = rings[i];
      const r1 = rings[i + 1];
      const n = r0.length;
      const limit = closed ? n : n - 1;
      for (let j = 0; j < limit; j++) {
        const jn = (j + 1) % n;
        addQuad(r0[j], r0[jn], r1[jn], r1[j], part);
      }
    }
  };
  const addBox = (cx: number, cy: number, cz: number, sx: number, sy: number, sz: number, part: string) => {
    const hx = sx / 2, hy = sy / 2, hz = sz / 2;
    const v: Vec3[] = [
      [cx - hx, cy - hy, cz - hz], [cx + hx, cy - hy, cz - hz],
      [cx + hx, cy + hy, cz - hz], [cx - hx, cy + hy, cz - hz],
      [cx - hx, cy - hy, cz + hz], [cx + hx, cy - hy, cz + hz],
      [cx + hx, cy + hy, cz + hz], [cx - hx, cy + hy, cz + hz],
    ];
    addQuad(v[0], v[3], v[2], v[1], part);
    addQuad(v[4], v[5], v[6], v[7], part);
    addQuad(v[0], v[1], v[5], v[4], part);
    addQuad(v[2], v[3], v[7], v[6], part);
    addQuad(v[1], v[2], v[6], v[5], part);
    addQuad(v[3], v[0], v[4], v[7], part);
  };

  const torsoSlices = [
    { y: -0.92, rx: 0.56, rz: 0.30 },
    { y: -0.78, rx: 0.60, rz: 0.33 },
    { y: -0.45, rx: 0.57, rz: 0.31 },
    { y: -0.10, rx: 0.61, rz: 0.33 },
    { y: 0.26, rx: 0.67, rz: 0.34 },
    { y: 0.56, rx: 0.72, rz: 0.30 },
    { y: 0.74, rx: 0.64, rz: 0.24 },
    { y: 0.84, rx: 0.28, rz: 0.19 },
  ];
  const SEGS = 20;
  const torsoRings: Vec3[][] = torsoSlices.map((s) => {
    const ring: Vec3[] = [];
    for (let j = 0; j < SEGS; j++) {
      const a = (j / SEGS) * Math.PI * 2;
      const x = Math.cos(a) * s.rx;
      const z = Math.sin(a) * s.rz;
      const frontPinch = Math.sin(a) > 0.75 ? -0.025 * Math.cos(a * 4) : 0;
      const y = s.y + (Math.abs(x) > 0.35 && s.y > 0.4 ? -0.04 * (Math.abs(x) - 0.35) : 0);
      ring.push([x, y, z + frontPinch]);
    }
    return ring;
  });
  addLoft(torsoRings.slice(0, 2), true, 'trim');
  addLoft(torsoRings.slice(1), true, 'body');

  const topRing = torsoRings[torsoRings.length - 1];
  const neckCenter: Vec3 = [0, 0.76, 0];
  for (let j = 0; j < SEGS; j++) {
    addQuad(topRing[j], topRing[(j + 1) % SEGS], neckCenter, neckCenter, 'dark', true);
  }
  const botRing = torsoRings[0];
  const botCenter: Vec3 = [0, -0.88, 0];
  for (let j = 0; j < SEGS; j++) {
    addQuad(botRing[(j + 1) % SEGS], botRing[j], botCenter, botCenter, 'dark', true);
  }

  const collarBase: Vec3[] = [];
  const collarTop: Vec3[] = [];
  for (let j = 0; j < 18; j++) {
    const a = -0.35 * Math.PI + (j / 17) * Math.PI * 1.7;
    const ax = Math.cos(a + Math.PI / 2);
    const az = Math.sin(a + Math.PI / 2);
    collarBase.push([ax * 0.27, 0.80, az * 0.20]);
    collarTop.push([ax * 0.30, 0.99 + (az < 0 ? 0.03 : -0.02), az * 0.23]);
  }
  addLoft([collarBase, collarTop], false, 'trim');
  addLoft([collarTop, collarTop.map(([x, y, z]): Vec3 => [x * 0.84, y - 0.01, z * 0.82])], false, 'dark');

  for (const side of [-1, 1]) {
    const stations = [
      { cx: side * 0.62, cy: 0.56, cz: 0.0, r: 0.21, ax: 0.55 },
      { cx: side * 0.78, cy: 0.34, cz: 0.02, r: 0.195, ax: 0.45 },
      { cx: side * 0.89, cy: 0.06, cz: 0.06, r: 0.18, ax: 0.32 },
      { cx: side * 0.95, cy: -0.24, cz: 0.11, r: 0.165, ax: 0.22 },
      { cx: side * 0.98, cy: -0.52, cz: 0.14, r: 0.15, ax: 0.16 },
      { cx: side * 0.99, cy: -0.66, cz: 0.15, r: 0.132, ax: 0.14 },
    ];
    const SSEG = 14;
    const rings: Vec3[][] = stations.map((st) => {
      const r: Vec3[] = [];
      for (let j = 0; j < SSEG; j++) {
        const a = (j / SSEG) * Math.PI * 2;
        const lx = Math.cos(a) * st.r * 0.96;
        const lz = Math.sin(a) * st.r * 1.05;
        r.push([st.cx + lx * Math.cos(st.ax), st.cy + lx * Math.sin(st.ax) * -side, st.cz + lz]);
      }
      return r;
    });
    addLoft(rings.slice(0, 5), true, 'body');
    addLoft(rings.slice(4), true, 'trim');
    const cuff = rings[rings.length - 1];
    const cc: Vec3 = [stations[5].cx, stations[5].cy + 0.04, stations[5].cz];
    for (let j = 0; j < SSEG; j++) {
      addQuad(cuff[(j + 1) % SSEG], cuff[j], cc, cc, 'dark', true);
    }
  }

  addBox(0, -0.04, 0.342, 0.09, 1.72, 0.028, 'trim');
  addBox(0, -0.04, 0.359, 0.018, 1.70, 0.012, 'metal');
  addBox(0, 0.72, 0.368, 0.036, 0.075, 0.014, 'metal');
  for (let i = 0; i < 5; i++) addBox(0.025, 0.56 - i * 0.32, 0.362, 0.032, 0.032, 0.014, 'metal');

  for (const s of [-1, 1]) {
    addBox(s * 0.28, 0.22, 0.345, 0.22, 0.26, 0.025, 'body');
    addBox(s * 0.28, 0.33, 0.36, 0.23, 0.065, 0.022, 'trim');
    addBox(s * 0.28, 0.315, 0.372, 0.028, 0.028, 0.012, 'metal');
  }
  addBox(0, 0.42, -0.325, 1.18, 0.045, 0.022, 'trim');
  addBox(0, 0.78, 0, 1.12, 0.045, 0.055, 'wood');
  addBox(0, 0.98, 0, 0.032, 0.28, 0.032, 'brass');
  addBox(0.055, 1.14, 0, 0.13, 0.032, 0.032, 'brass');
  addBox(0.11, 1.21, 0, 0.032, 0.14, 0.032, 'brass');
  addBox(0.02, 1.27, 0, 0.18, 0.032, 0.032, 'brass');

  lines.push({ a: [-0.46, -0.84, 0.22], b: [-0.52, 0.62, 0.16] });
  lines.push({ a: [0.46, -0.84, 0.22], b: [0.52, 0.62, 0.16] });
  lines.push({ a: [-0.28, 0.42, -0.34], b: [-0.28, -0.82, -0.30] });
  lines.push({ a: [0.28, 0.42, -0.34], b: [0.28, -0.82, -0.30] });

  const pedTop: Vec3[] = [];
  for (let j = 0; j < 32; j++) {
    const a = (j / 32) * Math.PI * 2;
    pedTop.push([Math.cos(a) * 1.18, -1.26, Math.sin(a) * 1.18]);
  }
  return { faces, lines, pedTop };
}

const GEO = buildJacketGeometry();

function rotPt(v: Vec3, cy: number, sy: number, cp: number, sp: number): Vec3 {
  const x1 = v[0] * cy + v[2] * sy;
  const z1 = -v[0] * sy + v[2] * cy;
  return [x1, v[1] * cp - z1 * sp, v[1] * sp + z1 * cp];
}

export function Showcase3dFashion({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [palIdx, setPalIdx] = useState(0);
  const [view, setView] = useState<ViewKey>('front');
  const [mode, setMode] = useState<RenderMode>('solid');
  const [autoSpin, setAutoSpin] = useState(true);
  const [size, setSize] = useState<SizeKey>('M');

  const stateRef = useRef({
    yaw: 0.28, pitch: 0.14, zoom: 1.0, ty: 0,
    tYaw: 0.28, tPitch: 0.14, tZoom: 1.0, tTy: 0,
    dragging: false, lastX: 0, lastY: 0, velYaw: 0,
    palIdx, mode, autoSpin,
  });

  useEffect(() => {
    stateRef.current.palIdx = palIdx;
    stateRef.current.mode = mode;
    stateRef.current.autoSpin = autoSpin;
  }, [palIdx, mode, autoSpin]);

  useEffect(() => {
    const v = VIEWS[view];
    stateRef.current.tYaw = v.yaw;
    stateRef.current.tPitch = v.pitch;
    stateRef.current.tZoom = v.zoom;
    stateRef.current.tTy = v.ty;
  }, [view]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let raf = 0;
    const render = () => {
      const st = stateRef.current;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      if (st.autoSpin && !st.dragging) st.tYaw += 0.0045;
      else if (!st.dragging && Math.abs(st.velYaw) > 0.0001) {
        st.tYaw += st.velYaw;
        st.velYaw *= 0.92;
      }
      st.yaw += (st.tYaw - st.yaw) * 0.14;
      st.pitch += (st.tPitch - st.pitch) * 0.14;
      st.zoom += (st.tZoom - st.zoom) * 0.14;
      st.ty += (st.tTy - st.ty) * 0.14;

      const pal = PALETTES[st.palIdx];
      const scale = Math.min(w, h) * 0.31 * st.zoom;
      const ox = w * 0.5;
      const oy = h * 0.49 + st.ty * scale;
      const camZ = 4.6;
      const cy = Math.cos(st.yaw), sy = Math.sin(st.yaw);
      const cp = Math.cos(st.pitch), sp = Math.sin(st.pitch);

      const project = (p: Vec3): Vec3 => {
        const s = camZ / (camZ - p[2]);
        return [ox + p[0] * s * scale, oy - p[1] * s * scale, p[2]];
      };

      const grad = ctx.createRadialGradient(ox, oy + 1.32 * scale, scale * 0.08, ox, oy + 1.32 * scale, scale * 1.12);
      grad.addColorStop(0, 'rgba(0,0,0,0.55)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(ox, oy + 1.32 * scale, scale * 1.12, scale * 0.27, 0, 0, Math.PI * 2);
      ctx.fill();

      const disk = GEO.pedTop.map((v) => project(rotPt(v, cy, sy, cp, sp)));
      ctx.beginPath();
      disk.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
      ctx.closePath();
      ctx.fillStyle = 'rgba(214,184,146,0.12)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(214,184,146,0.34)';
      ctx.lineWidth = 1;
      ctx.stroke();

      const lLen = Math.hypot(0.55, 0.72, 0.68);
      const lx = 0.55 / lLen, ly = 0.72 / lLen, lz = 0.68 / lLen;

      const list: Array<{ p: Vec3[]; depth: number; nx: number; ny: number; nz: number; part: string }> = [];
      for (const f of GEO.faces) {
        const r0 = rotPt(f.pts[0], cy, sy, cp, sp);
        const r1 = rotPt(f.pts[1], cy, sy, cp, sp);
        const r2 = rotPt(f.pts[2], cy, sy, cp, sp);
        const r3 = rotPt(f.pts[3], cy, sy, cp, sp);
        const ux = r1[0] - r0[0], uy = r1[1] - r0[1], uz = r1[2] - r0[2];
        const vx = r2[0] - r0[0], vy = r2[1] - r0[1], vz = r2[2] - r0[2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        nx /= nLen; ny /= nLen; nz /= nLen;
        if (!f.ds && st.mode === 'solid' && nz < -0.18) continue;
        if (f.ds && nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
        list.push({
          p: [project(r0), project(r1), project(r2), project(r3)],
          depth: (r0[2] + r1[2] + r2[2] + r3[2]) * 0.25,
          nx, ny, nz, part: f.part,
        });
      }
      list.sort((a, b) => a.depth - b.depth);

      for (const d of list) {
        const diff = Math.max(0, d.nx * lx + d.ny * ly + d.nz * lz);
        const rim = Math.pow(1 - Math.abs(d.nz), 2.2) * 0.28;
        const spec = d.part === 'metal' || d.part === 'brass'
          ? Math.pow(Math.max(0, d.nz * 0.8 + d.ny * 0.4), 10) * 0.65
          : Math.pow(diff, 6) * 0.08;
        const shade = 0.34 + diff * 0.66 + rim + spec;
        const rgb = d.part === 'trim' ? pal.trim
          : d.part === 'dark' ? pal.dark
            : d.part === 'metal' ? pal.btn
              : d.part === 'brass' ? [212, 174, 108]
                : d.part === 'wood' ? [118, 78, 48]
                  : pal.base;
        const r = Math.min(255, Math.round(rgb[0] * shade));
        const g = Math.min(255, Math.round(rgb[1] * shade));
        const b = Math.min(255, Math.round(rgb[2] * shade));
        ctx.beginPath();
        ctx.moveTo(d.p[0][0], d.p[0][1]);
        ctx.lineTo(d.p[1][0], d.p[1][1]);
        ctx.lineTo(d.p[2][0], d.p[2][1]);
        ctx.lineTo(d.p[3][0], d.p[3][1]);
        ctx.closePath();
        if (st.mode !== 'wire') {
          ctx.fillStyle = `rgb(${r},${g},${b})`;
          ctx.fill();
        }
        ctx.strokeStyle = st.mode === 'wire'
          ? 'rgba(214,184,146,0.58)'
          : st.mode === 'both'
            ? 'rgba(255,248,238,0.16)'
            : `rgba(${r},${g},${b},0.65)`;
        ctx.lineWidth = st.mode === 'wire' ? 0.8 : 0.5;
        ctx.stroke();
      }

      if (st.mode !== 'wire') {
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(245,222,188,0.42)';
        ctx.lineWidth = 1;
        for (const ln of GEO.lines) {
          const ra = rotPt(ln.a, cy, sy, cp, sp);
          const rb = rotPt(ln.b, cy, sy, cp, sp);
          if (ra[2] < -0.15 && rb[2] < -0.15) continue;
          const pa = project(ra), pb = project(rb);
          ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]); ctx.stroke();
        }
        ctx.restore();
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  const isMob = deviceMode === 'mobile';
  return (
    <div
      className="relative w-full h-full min-h-[340px] overflow-hidden rounded-xl select-none text-[#f6efe7] flex flex-col"
      style={{ background: 'radial-gradient(circle at 50% 38%, #342921 0%, #1c1612 52%, #0f0c0a 100%)' }}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing touch-none"
        onPointerDown={(e) => {
          stateRef.current.dragging = true;
          stateRef.current.lastX = e.clientX;
          stateRef.current.lastY = e.clientY;
          setAutoSpin(false);
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const st = stateRef.current;
          if (!st.dragging) return;
          const dx = e.clientX - st.lastX, dy = e.clientY - st.lastY;
          st.lastX = e.clientX; st.lastY = e.clientY;
          st.velYaw = dx * 0.008;
          st.tYaw += st.velYaw;
          st.tPitch = Math.max(-0.55, Math.min(0.85, st.tPitch + dy * 0.006));
        }}
        onPointerUp={() => { stateRef.current.dragging = false; }}
        onPointerCancel={() => { stateRef.current.dragging = false; }}
        onWheel={(e) => {
          e.preventDefault();
          stateRef.current.tZoom = Math.max(0.68, Math.min(2.05, stateRef.current.tZoom - e.deltaY * 0.0009));
        }}
      />
      <div className="relative z-10 pointer-events-none flex justify-between items-start px-3.5 py-2.5">
        <div>
          <div className="text-[9px] tracking-[0.2em] uppercase text-[#d6b892] font-semibold">LOOSE THREAD · 3D</div>
          <div className="text-[13px] font-bold">复古工装立领夹克</div>
        </div>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-sm">
          拖拽 360° 旋转
        </span>
      </div>

      <div className="relative z-10 mt-auto px-3 pb-2.5 pt-4 flex flex-col gap-1.5 bg-gradient-to-t from-black/85 via-black/50 to-transparent">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex flex-wrap gap-1">
            {(Object.keys(VIEWS) as ViewKey[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => { setAutoSpin(false); setView(k); }}
                className={`px-2 py-1 rounded-full text-[10px] font-medium border transition ${
                  view === k ? 'bg-[#d6b892] text-[#19130f] border-[#d6b892]' : 'bg-white/10 text-[#f4ebe0] border-white/15 hover:bg-white/20'
                }`}
              >
                {VIEWS[k].label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            {PALETTES.map((p, i) => (
              <button
                key={p.name}
                type="button"
                title={p.name}
                onClick={() => setPalIdx(i)}
                className={`w-4 h-4 rounded-full border transition ${palIdx === i ? 'border-white scale-110 ring-1 ring-[#d6b892]' : 'border-white/30'}`}
                style={{ backgroundColor: p.swatch }}
              />
            ))}
            <button
              type="button"
              onClick={() => setMode((m) => (m === 'solid' ? 'wire' : m === 'wire' ? 'both' : 'solid'))}
              className={`px-2 py-0.5 rounded-full text-[10px] border ${
                mode !== 'solid' ? 'bg-[#d6b892] text-[#19130f] border-[#d6b892]' : 'bg-white/10 border-white/15'
              }`}
            >
              {mode === 'solid' ? '线框' : mode === 'wire' ? '混合' : '实体'}
            </button>
          </div>
        </div>
        <div className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white/10 border border-white/10 backdrop-blur-md ${isMob ? 'flex-wrap' : ''}`}>
          <span className="text-[10px] text-[#e8d5bd] truncate">
            {PALETTES[palIdx].name} · {SIZES[size]}
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            {(['S', 'M', 'L', 'XL'] as SizeKey[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                className={`px-1.5 py-0.5 rounded text-[9px] font-semibold ${
                  size === s ? 'bg-[#fbf6ef] text-[#1a1410]' : 'bg-white/10 text-[#e8d5bd]'
                }`}
              >
                {s}
              </button>
            ))}
            <span className="text-[13px] font-bold text-[#f3cfa1] ml-1">¥429</span>
          </div>
        </div>
      </div>
    </div>
  );
}
