import React, { useEffect, useRef, useState } from 'react';

type Vec3 = [number, number, number];
type Face3 = { pts: [Vec3, Vec3, Vec3, Vec3]; part: string; ds?: boolean };
type ViewKey = 'hero' | 'side' | 'rear' | 'top';

const PAINTS = [
  { name: '星际钛灰', body: [110, 118, 128], spec: [215, 228, 240], swatch: '#6e7680' },
  { name: '冰川裂蓝', body: [78, 138, 178], spec: [195, 236, 255], swatch: '#4e8ab2' },
  { name: '深林暗绿', body: [42, 86, 74], spec: [165, 222, 200], swatch: '#2a564a' },
  { name: '陶瓷暖白', body: [224, 222, 214], spec: [255, 255, 255], swatch: '#e0ded6' },
];

const VIEWS: Record<ViewKey, { yaw: number; pitch: number; zoom: number; label: string }> = {
  hero: { yaw: 0.68, pitch: 0.24, zoom: 1.04, label: '前 45°' },
  side: { yaw: Math.PI * 0.5, pitch: 0.14, zoom: 1.08, label: '正侧' },
  rear: { yaw: Math.PI - 0.52, pitch: 0.22, zoom: 1.04, label: '车尾' },
  top: { yaw: 0.42, pitch: 1.12, zoom: 0.94, label: '俯视' },
};

const WHEEL_POS: Array<[number, number, number, number]> = [
  [-0.86, 0.34, 1.32, -1],
  [0.86, 0.34, 1.32, 1],
  [-0.86, 0.34, -1.32, -1],
  [0.86, 0.34, -1.32, 1],
];

function buildCarFaces(): Face3[] {
  const faces: Face3[] = [];
  const addQuad = (a: Vec3, b: Vec3, c: Vec3, d: Vec3, part: string, ds = false) => {
    faces.push({ pts: [a, b, c, d], part, ds });
  };
  const addLoft = (rings: Vec3[][], closed: boolean, part: string) => {
    for (let i = 0; i < rings.length - 1; i++) {
      const r0 = rings[i], r1 = rings[i + 1];
      const n = r0.length, lim = closed ? n : n - 1;
      for (let j = 0; j < lim; j++) {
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

  const stations = [
    { z: -2.05, y0: 0.28, y1: 0.62, w0: 0.72, w1: 0.66 },
    { z: -1.85, y0: 0.20, y1: 0.78, w0: 0.86, w1: 0.78 },
    { z: -1.35, y0: 0.19, y1: 0.84, w0: 0.92, w1: 0.86 },
    { z: -0.75, y0: 0.18, y1: 0.80, w0: 0.91, w1: 0.85 },
    { z: 0.0, y0: 0.18, y1: 0.77, w0: 0.89, w1: 0.83 },
    { z: 0.72, y0: 0.18, y1: 0.78, w0: 0.91, w1: 0.85 },
    { z: 1.32, y0: 0.19, y1: 0.74, w0: 0.92, w1: 0.84 },
    { z: 1.86, y0: 0.20, y1: 0.58, w0: 0.84, w1: 0.72 },
    { z: 2.14, y0: 0.24, y1: 0.44, w0: 0.64, w1: 0.52 },
  ];
  const bodyRings: Vec3[][] = stations.map((s) => {
    const ym = (s.y0 + s.y1) * 0.52;
    return [
      [-s.w0 * 0.82, s.y0, s.z], [s.w0 * 0.82, s.y0, s.z],
      [s.w0, ym, s.z], [s.w1, s.y1, s.z],
      [s.w1 * 0.42, s.y1 + 0.04, s.z], [-s.w1 * 0.42, s.y1 + 0.04, s.z],
      [-s.w1, s.y1, s.z], [-s.w0, ym, s.z],
    ];
  });
  addLoft(bodyRings, true, 'paint');

  const capRing = (ring: Vec3[], part: string, flip: boolean) => {
    const c: Vec3 = [
      ring.reduce((s, p) => s + p[0], 0) / ring.length,
      ring.reduce((s, p) => s + p[1], 0) / ring.length,
      ring.reduce((s, p) => s + p[2], 0) / ring.length,
    ];
    for (let j = 0; j < ring.length; j++) {
      const jn = (j + 1) % ring.length;
      if (flip) addQuad(ring[jn], ring[j], c, c, part);
      else addQuad(ring[j], ring[jn], c, c, part);
    }
  };
  capRing(bodyRings[0], 'trim', false);
  capRing(bodyRings[bodyRings.length - 1], 'trim', true);

  const cabStations = [
    { z: -1.48, y: 0.82, w: 0.72 },
    { z: -0.95, y: 1.07, w: 0.68 },
    { z: -0.25, y: 1.19, w: 0.66 },
    { z: 0.34, y: 1.16, w: 0.66 },
    { z: 0.95, y: 0.79, w: 0.72 },
  ];
  const cabRings: Vec3[][] = cabStations.map((s) => [
    [-s.w, 0.77, s.z], [s.w, 0.77, s.z],
    [s.w * 0.86, s.y, s.z], [0, s.y + 0.035, s.z], [-s.w * 0.86, s.y, s.z],
  ]);
  addLoft(cabRings, true, 'glass');
  addQuad(cabRings[1][2], cabRings[1][3], cabRings[2][3], cabRings[2][2], 'paint', true);
  addQuad(cabRings[1][3], cabRings[1][4], cabRings[2][4], cabRings[2][3], 'paint', true);
  addQuad(cabRings[2][2], cabRings[2][3], cabRings[3][3], cabRings[3][2], 'paint', true);
  addQuad(cabRings[2][3], cabRings[2][4], cabRings[3][4], cabRings[3][3], 'paint', true);

  addBox(-0.96, 0.83, 0.64, 0.16, 0.07, 0.14, 'paint');
  addBox(0.96, 0.83, 0.64, 0.16, 0.07, 0.14, 'paint');
  addBox(0, 0.44, 2.13, 1.24, 0.048, 0.06, 'drl');
  addBox(0, 0.66, -1.96, 1.38, 0.048, 0.06, 'taillight');
  addBox(0, 0.22, -2.02, 1.46, 0.08, 0.16, 'trim');
  addBox(0, 0.21, 2.10, 1.38, 0.05, 0.14, 'trim');
  addBox(-0.91, 0.19, 0.0, 0.06, 0.05, 2.15, 'trim');
  addBox(0.91, 0.19, 0.0, 0.06, 0.05, 2.15, 'trim');
  return faces;
}

const CAR_FACES = buildCarFaces();

function rotPt(v: Vec3, cy: number, sy: number, cp: number, sp: number): Vec3 {
  const x1 = v[0] * cy + v[2] * sy;
  const z1 = -v[0] * sy + v[2] * cy;
  return [x1, v[1] * cp - z1 * sp, v[1] * sp + z1 * cp];
}

export function Showcase3dCar({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [paintIdx, setPaintIdx] = useState(0);
  const [nightMode, setNightMode] = useState(true);
  const [spinWheels, setSpinWheels] = useState(true);
  const [view, setView] = useState<ViewKey>('hero');

  const stRef = useRef({
    yaw: 0.68, pitch: 0.24, zoom: 1.04, tYaw: 0.68, tPitch: 0.24, tZoom: 1.04,
    wheelAngle: 0, dragging: false, lastX: 0, lastY: 0, velYaw: 0,
    paintIdx, nightMode, spinWheels,
  });

  useEffect(() => {
    stRef.current.paintIdx = paintIdx;
    stRef.current.nightMode = nightMode;
    stRef.current.spinWheels = spinWheels;
  }, [paintIdx, nightMode, spinWheels]);

  useEffect(() => {
    const v = VIEWS[view];
    stRef.current.tYaw = v.yaw;
    stRef.current.tPitch = v.pitch;
    stRef.current.tZoom = v.zoom;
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
      const st = stRef.current;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      if (st.spinWheels) st.wheelAngle += 0.085;
      if (!st.dragging && Math.abs(st.velYaw) > 0.0001) {
        st.tYaw += st.velYaw;
        st.velYaw *= 0.92;
      }
      st.yaw += (st.tYaw - st.yaw) * 0.13;
      st.pitch += (st.tPitch - st.pitch) * 0.13;
      st.zoom += (st.tZoom - st.zoom) * 0.13;

      const scale = Math.min(w, h) * 0.23 * st.zoom;
      const ox = w * 0.5, oy = h * 0.56;
      const camZ = 6.2;
      const cy = Math.cos(st.yaw), sy = Math.sin(st.yaw);
      const cp = Math.cos(st.pitch), sp = Math.sin(st.pitch);
      const project = (p: Vec3): Vec3 => {
        const s = camZ / (camZ - p[2]);
        return [ox + p[0] * s * scale, oy - p[1] * s * scale, p[2]];
      };

      for (const rad of [2.5, 3.05]) {
        ctx.beginPath();
        for (let j = 0; j <= 48; j++) {
          const a = (j / 48) * Math.PI * 2;
          const p = project(rotPt([Math.cos(a) * rad, 0, Math.sin(a) * rad], cy, sy, cp, sp));
          j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]);
        }
        ctx.strokeStyle = st.nightMode ? 'rgba(103,232,249,0.22)' : 'rgba(15,23,42,0.16)';
        ctx.lineWidth = rad === 2.5 ? 1.4 : 0.8;
        ctx.stroke();
      }

      const sc = project(rotPt([0, 0.01, 0], cy, sy, cp, sp));
      const sg = ctx.createRadialGradient(sc[0], sc[1], scale * 0.25, sc[0], sc[1], scale * 2.0);
      sg.addColorStop(0, st.nightMode ? 'rgba(0,0,0,0.82)' : 'rgba(15,23,42,0.34)');
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.ellipse(sc[0], sc[1], scale * 2.0, scale * 0.7, 0, 0, Math.PI * 2); ctx.fill();

      const allFaces: Face3[] = CAR_FACES.slice();
      const spokeLines: Array<{ a: Vec3; b: Vec3 }> = [];
      for (const [wx, wy, wz, side] of WHEEL_POS) {
        const WSEG = 14, rOuter = 0.34, halfW = 0.13;
        const inRing: Vec3[] = [], outRing: Vec3[] = [];
        for (let j = 0; j < WSEG; j++) {
          const a = (j / WSEG) * Math.PI * 2 + st.wheelAngle;
          const dy = Math.sin(a) * rOuter, dz = Math.cos(a) * rOuter;
          inRing.push([wx - side * halfW, wy + dy, wz + dz]);
          outRing.push([wx + side * halfW, wy + dy, wz + dz]);
        }
        for (let j = 0; j < WSEG; j++) {
          const jn = (j + 1) % WSEG;
          allFaces.push({ pts: [inRing[j], inRing[jn], outRing[jn], outRing[j]], part: 'tire', ds: true });
        }
        const centerOut: Vec3 = [wx + side * (halfW + 0.015), wy, wz];
        for (let j = 0; j < WSEG; j++) {
          const jn = (j + 1) % WSEG;
          allFaces.push({ pts: [outRing[j], outRing[jn], centerOut, centerOut], part: 'rim', ds: true });
        }
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2 + st.wheelAngle;
          spokeLines.push({ a: centerOut, b: [wx + side * (halfW + 0.02), wy + Math.sin(a) * 0.25, wz + Math.cos(a) * 0.25] });
        }
      }

      const paint = PAINTS[st.paintIdx];
      const ld: Vec3 = st.nightMode ? [0.42, 0.85, 0.45] : [0.55, 0.82, 0.58];
      const lLen = Math.hypot(ld[0], ld[1], ld[2]);
      const lx = ld[0] / lLen, ly = ld[1] / lLen, lz = ld[2] / lLen;

      const list: Array<{ p: Vec3[]; depth: number; nx: number; ny: number; nz: number; part: string }> = [];
      for (const f of allFaces) {
        const r0 = rotPt(f.pts[0], cy, sy, cp, sp);
        const r1 = rotPt(f.pts[1], cy, sy, cp, sp);
        const r2 = rotPt(f.pts[2], cy, sy, cp, sp);
        const r3 = rotPt(f.pts[3], cy, sy, cp, sp);
        const ux = r1[0] - r0[0], uy = r1[1] - r0[1], uz = r1[2] - r0[2];
        const vx = r2[0] - r0[0], vy = r2[1] - r0[1], vz = r2[2] - r0[2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        nx /= nLen; ny /= nLen; nz /= nLen;
        if (f.ds && nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
        list.push({ p: [project(r0), project(r1), project(r2), project(r3)], depth: (r0[2] + r1[2] + r2[2] + r3[2]) * 0.25, nx, ny, nz, part: f.part });
      }
      list.sort((a, b) => a.depth - b.depth);

      for (const d of list) {
        const diff = Math.max(0, d.nx * lx + d.ny * ly + d.nz * lz);
        const spec = Math.pow(Math.max(0, d.ny * 0.7 + d.nz * 0.5), 14) * (st.nightMode ? 0.52 : 0.35);
        const rim = Math.pow(1 - Math.abs(d.nz), 2.5) * 0.28;
        let fill = '';
        if (d.part === 'drl') fill = st.nightMode ? '#7df9ff' : '#e0f2fe';
        else if (d.part === 'taillight') fill = st.nightMode ? '#ff3b5c' : '#be123c';
        else if (d.part === 'glass') {
          const g = st.nightMode ? 18 + diff * 38 + spec * 90 : 52 + diff * 65 + spec * 110;
          fill = `rgba(${Math.round(g * 0.8)},${Math.round(g * 1.05)},${Math.round(g * 1.35)},0.9)`;
        } else if (d.part === 'tire') {
          const t = Math.round(24 + diff * 26);
          fill = `rgb(${t},${t + 2},${t + 5})`;
        } else if (d.part === 'rim') {
          const m = Math.round(58 + diff * 80 + spec * 70);
          fill = `rgb(${m},${m + 4},${m + 10})`;
        } else if (d.part === 'trim') {
          const tr = Math.round(28 + diff * 34);
          fill = `rgb(${tr},${tr + 2},${tr + 6})`;
        } else {
          const k = (st.nightMode ? 0.34 : 0.52) + diff * 0.62 + rim;
          fill = `rgb(${Math.min(255, Math.round(paint.body[0] * k + paint.spec[0] * spec))},${Math.min(255, Math.round(paint.body[1] * k + paint.spec[1] * spec))},${Math.min(255, Math.round(paint.body[2] * k + paint.spec[2] * spec))})`;
        }
        ctx.beginPath();
        ctx.moveTo(d.p[0][0], d.p[0][1]); ctx.lineTo(d.p[1][0], d.p[1][1]);
        ctx.lineTo(d.p[2][0], d.p[2][1]); ctx.lineTo(d.p[3][0], d.p[3][1]);
        ctx.closePath(); ctx.fillStyle = fill;
        if (d.part === 'drl' && st.nightMode) { ctx.shadowColor = '#22d3ee'; ctx.shadowBlur = 14; }
        else if (d.part === 'taillight' && st.nightMode) { ctx.shadowColor = '#f43f5e'; ctx.shadowBlur = 14; }
        ctx.fill(); ctx.shadowBlur = 0;
        ctx.strokeStyle = fill; ctx.lineWidth = 0.45; ctx.stroke();
      }

      ctx.strokeStyle = st.nightMode ? 'rgba(203,213,225,0.72)' : 'rgba(241,245,249,0.88)';
      ctx.lineWidth = 1.8;
      for (const s of spokeLines) {
        const ra = rotPt(s.a, cy, sy, cp, sp);
        const rb = rotPt(s.b, cy, sy, cp, sp);
        if (ra[2] < -0.5) continue;
        const pa = project(ra), pb = project(rb);
        ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]); ctx.stroke();
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  const isMob = deviceMode === 'mobile';
  return (
    <div
      className={`relative w-full h-full min-h-[340px] overflow-hidden rounded-xl select-none flex flex-col transition-colors duration-300 ${nightMode ? 'text-slate-100' : 'text-slate-900'}`}
      style={{
        background: nightMode
          ? 'radial-gradient(circle at 50% 42%, #132232 0%, #090e18 55%, #04060a 100%)'
          : 'radial-gradient(circle at 50% 24%, #f4f7fb 0%, #dce4ee 56%, #b8c5d6 100%)',
      }}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing touch-none"
        onPointerDown={(e) => {
          stRef.current.dragging = true; stRef.current.lastX = e.clientX; stRef.current.lastY = e.clientY;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const st = stRef.current;
          if (!st.dragging) return;
          const dx = e.clientX - st.lastX, dy = e.clientY - st.lastY;
          st.lastX = e.clientX; st.lastY = e.clientY;
          st.velYaw = dx * 0.008; st.tYaw += st.velYaw;
          st.tPitch = Math.max(0.04, Math.min(1.32, st.tPitch + dy * 0.006));
        }}
        onPointerUp={() => { stRef.current.dragging = false; }}
        onPointerCancel={() => { stRef.current.dragging = false; }}
        onWheel={(e) => {
          e.preventDefault();
          stRef.current.tZoom = Math.max(0.7, Math.min(1.85, stRef.current.tZoom - e.deltaY * 0.0009));
        }}
      />
      <div className="relative z-10 pointer-events-none flex justify-between items-start px-3.5 py-2.5">
        <div>
          <div className={`text-[9px] tracking-[0.2em] uppercase font-semibold ${nightMode ? 'text-cyan-300' : 'text-sky-700'}`}>GLOBAL PREMIERE · 2026</div>
          <div className="text-[14px] font-extrabold">AURA GT-1 纯电轿跑</div>
        </div>
        <span className={`text-[10px] px-2 py-0.5 rounded-full border backdrop-blur-sm ${nightMode ? 'bg-cyan-400/15 border-cyan-300/30 text-cyan-100' : 'bg-slate-900/10 border-slate-900/15'}`}>
          3D 绕车
        </span>
      </div>

      <div className={`relative z-10 mt-auto px-3 pb-2.5 pt-4 flex flex-col gap-1.5 ${nightMode ? 'bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-transparent' : 'bg-gradient-to-t from-slate-200/90 via-slate-200/50 to-transparent'}`}>
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex flex-wrap gap-1">
            {(Object.keys(VIEWS) as ViewKey[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setView(k)}
                className={`px-2 py-1 rounded-full text-[10px] font-medium border transition ${
                  view === k
                    ? nightMode ? 'bg-cyan-300 text-slate-950 border-cyan-300' : 'bg-slate-900 text-white border-slate-900'
                    : nightMode ? 'bg-white/10 text-slate-200 border-white/15' : 'bg-white/70 text-slate-800 border-slate-900/15'
                }`}
              >
                {VIEWS[k].label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            {PAINTS.map((p, i) => (
              <button
                key={p.name}
                type="button"
                title={p.name}
                onClick={() => setPaintIdx(i)}
                className={`w-4 h-4 rounded-full border ${paintIdx === i ? 'border-white scale-110 ring-1 ring-cyan-300' : 'border-white/40'}`}
                style={{ backgroundColor: p.swatch }}
              />
            ))}
            <button
              type="button"
              onClick={() => setNightMode((n) => !n)}
              className={`px-2 py-0.5 rounded-full text-[10px] border ${nightMode ? 'bg-cyan-300/20 border-cyan-300/40 text-cyan-100' : 'bg-slate-900 text-white border-slate-900'}`}
            >
              {nightMode ? '暗夜' : '日间'}
            </button>
            <button
              type="button"
              onClick={() => setSpinWheels((s) => !s)}
              className={`px-2 py-0.5 rounded-full text-[10px] border ${spinWheels ? (nightMode ? 'bg-cyan-300 text-slate-950 border-cyan-300' : 'bg-slate-900 text-white border-slate-900') : 'bg-white/10 border-white/15'}`}
            >
              车轮
            </button>
          </div>
        </div>
        <div className={`grid gap-1.5 px-2.5 py-1.5 rounded-lg border backdrop-blur-md ${isMob ? 'grid-cols-2' : 'grid-cols-4'} ${nightMode ? 'bg-white/5 border-white/10' : 'bg-white/75 border-slate-900/10'}`}>
          <div><div className="text-[11px] font-bold">2.78 s</div><div className="text-[9px] opacity-65">百公里加速</div></div>
          <div><div className="text-[11px] font-bold">820 km</div><div className="text-[9px] opacity-65">CLTC 续航</div></div>
          <div><div className="text-[11px] font-bold">800 V</div><div className="text-[9px] opacity-65">超充平台</div></div>
          <div><div className="text-[11px] font-bold">0.198 Cd</div><div className="text-[9px] opacity-65">风阻系数</div></div>
        </div>
      </div>
    </div>
  );
}
