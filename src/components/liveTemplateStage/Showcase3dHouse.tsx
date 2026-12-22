import React, { useEffect, useRef, useState } from 'react';

type Vec3 = [number, number, number];
type Layer = 'base' | '1f' | '2f' | 'roof' | 'interior';
type Face3 = { pts: [Vec3, Vec3, Vec3, Vec3]; part: string; layer: Layer };
type ViewKey = 'pan' | 'yard' | 'bird' | 'interior';
type TimeKey = 'day' | 'dusk' | 'night';

const FACADES = [
  { name: '极简白石', wall: [242, 239, 232], slab: [216, 212, 204], swatch: '#f2efe8' },
  { name: '暖灰洞石', wall: [198, 190, 178], slab: [152, 144, 134], swatch: '#c6beb2' },
  { name: '深空板岩', wall: [82, 89, 98], slab: [54, 60, 68], swatch: '#525962' },
];

const VIEWS: Record<ViewKey, { yaw: number; pitch: number; zoom: number; label: string }> = {
  pan: { yaw: 0.72, pitch: 0.42, zoom: 1.0, label: '全景' },
  yard: { yaw: 0.25, pitch: 0.24, zoom: 1.18, label: '庭院' },
  bird: { yaw: 0.78, pitch: 1.08, zoom: 0.94, label: '鸟瞰' },
  interior: { yaw: 0.56, pitch: 0.76, zoom: 1.32, label: '室内' },
};

function buildHouseFaces(): Face3[] {
  const faces: Face3[] = [];
  const addQuad = (a: Vec3, b: Vec3, c: Vec3, d: Vec3, part: string, layer: Layer) => {
    faces.push({ pts: [a, b, c, d], part, layer });
  };
  const addBox = (cx: number, cy: number, cz: number, sx: number, sy: number, sz: number, part: string, layer: Layer = 'base') => {
    const hx = sx / 2, hy = sy / 2, hz = sz / 2;
    const v: Vec3[] = [
      [cx - hx, cy - hy, cz - hz], [cx + hx, cy - hy, cz - hz],
      [cx + hx, cy + hy, cz - hz], [cx - hx, cy + hy, cz - hz],
      [cx - hx, cy - hy, cz + hz], [cx + hx, cy - hy, cz + hz],
      [cx + hx, cy + hy, cz + hz], [cx - hx, cy + hy, cz + hz],
    ];
    addQuad(v[0], v[3], v[2], v[1], part, layer);
    addQuad(v[4], v[5], v[6], v[7], part, layer);
    addQuad(v[0], v[1], v[5], v[4], part, layer);
    addQuad(v[2], v[3], v[7], v[6], part, layer);
    addQuad(v[1], v[2], v[6], v[5], part, layer);
    addQuad(v[3], v[0], v[4], v[7], part, layer);
  };

  addBox(0, -0.14, 0, 5.2, 0.28, 4.6, 'plinth');
  addBox(0, 0.01, 0, 5.05, 0.04, 4.45, 'lawn');
  addBox(-0.55, 0.05, 0.95, 2.8, 0.06, 1.05, 'wood');
  addBox(1.15, 0.045, 1.25, 1.85, 0.05, 1.15, 'poolRim');
  addBox(1.15, 0.06, 1.25, 1.65, 0.03, 0.95, 'pool');
  for (let i = 0; i < 4; i++) addBox(-1.45, 0.045, 1.0 + i * 0.34, 0.42, 0.03, 0.22, 'slab');

  addBox(-0.35, 0.08, -0.45, 3.25, 0.12, 2.25, 'slab', '1f');
  addBox(-0.35, 0.68, -1.52, 3.25, 1.12, 0.12, 'wall', '1f');
  addBox(-1.92, 0.68, -0.45, 0.12, 1.12, 2.25, 'wall', '1f');
  addBox(1.22, 0.68, -0.82, 0.12, 1.12, 1.48, 'wall', '1f');
  for (let i = 0; i < 6; i++) addBox(-1.58 + i * 0.09, 0.68, 0.62, 0.04, 1.12, 0.06, 'wood', '1f');
  addBox(-1.02, 0.56, 0.62, 0.42, 0.88, 0.06, 'woodDark', '1f');
  addBox(0.25, 0.64, 0.60, 1.82, 0.98, 0.05, 'glass', 'roof');
  addBox(1.22, 0.64, 0.22, 0.05, 0.98, 0.72, 'glass', 'roof');
  addBox(-0.35, 1.28, -0.45, 3.45, 0.14, 2.42, 'slab', 'roof');

  addBox(0.18, 0.16, -0.25, 1.25, 0.02, 0.85, 'rug', 'interior');
  addBox(-0.18, 0.28, -0.48, 1.05, 0.22, 0.36, 'sofa', 'interior');
  addBox(-0.52, 0.28, -0.18, 0.34, 0.22, 0.58, 'sofa', 'interior');
  addBox(0.18, 0.25, -0.18, 0.52, 0.14, 0.32, 'wood', 'interior');
  addBox(-1.18, 0.36, -0.45, 0.88, 0.06, 0.52, 'wood', 'interior');
  addBox(0.68, 0.34, -1.05, 0.82, 0.38, 0.36, 'slab', 'interior');
  for (let i = 0; i < 6; i++) addBox(-0.1 + i * 0.12, 0.22 + i * 0.18, -1.16, 0.28, 0.05, 0.48, 'wood', 'interior');

  addBox(-0.55, 1.32, -0.58, 2.75, 0.09, 1.85, 'slab', '2f');
  addBox(-0.55, 1.88, -1.46, 2.75, 1.04, 0.10, 'wall', '2f');
  addBox(-1.88, 1.88, -0.58, 0.10, 1.04, 1.85, 'wall', '2f');
  addBox(0.78, 1.88, -0.58, 0.10, 1.04, 1.85, 'wall', '2f');
  addBox(0.20, 1.56, 0.68, 2.15, 0.38, 0.04, 'glass', '2f');
  addBox(1.26, 1.56, -0.02, 0.04, 0.38, 1.42, 'glass', '2f');
  addBox(-0.55, 1.88, 0.32, 2.55, 0.98, 0.05, 'glass', 'roof');
  addBox(-0.35, 2.48, -0.35, 3.65, 0.16, 2.65, 'slab', 'roof');
  addBox(-0.35, 2.59, -0.35, 3.25, 0.06, 2.25, 'wall', 'roof');

  addBox(-1.05, 1.48, -0.78, 0.96, 0.22, 1.12, 'bed', 'interior');
  addBox(-1.05, 1.62, -1.24, 0.96, 0.32, 0.10, 'wood', 'interior');
  addBox(-1.26, 1.63, -1.10, 0.32, 0.08, 0.20, 'pillow', 'interior');
  addBox(-0.84, 1.63, -1.10, 0.32, 0.08, 0.20, 'pillow', 'interior');
  addBox(0.28, 1.56, -0.96, 0.72, 0.06, 0.38, 'wood', 'interior');
  addBox(-0.22, 1.72, -0.68, 0.06, 0.72, 1.25, 'wall', 'interior');

  const addTree = (tx: number, tz: number, s: number) => {
    addBox(tx, 0.32 * s, tz, 0.12 * s, 0.64 * s, 0.12 * s, 'woodDark');
    addBox(tx, 0.85 * s, tz, 0.72 * s, 0.56 * s, 0.72 * s, 'tree');
    addBox(tx, 1.25 * s, tz, 0.46 * s, 0.42 * s, 0.46 * s, 'treeLight');
  };
  addTree(-2.05, 1.38, 1.0);
  addTree(-2.12, -1.35, 1.2);
  addTree(2.05, -1.28, 1.05);
  addTree(2.15, 0.05, 0.75);
  for (const [bx, bz] of [[0.15, 1.85], [2.15, 1.85], [-1.05, 1.85]]) {
    addBox(bx, 0.20, bz, 0.07, 0.36, 0.07, 'lamp');
  }
  return faces;
}

const HOUSE_FACES = buildHouseFaces();

function rotPt(v: Vec3, cy: number, sy: number, cp: number, sp: number): Vec3 {
  const x1 = v[0] * cy + v[2] * sy;
  const z1 = -v[0] * sy + v[2] * cy;
  return [x1, v[1] * cp - z1 * sp, v[1] * sp + z1 * cp];
}

export function Showcase3dHouse({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [facadeIdx, setFacadeIdx] = useState(0);
  const [timeOfDay, setTimeOfDay] = useState<TimeKey>('day');
  const [cutaway, setCutaway] = useState(false);
  const [view, setView] = useState<ViewKey>('pan');

  const stRef = useRef({
    yaw: 0.72, pitch: 0.42, zoom: 1.0, tYaw: 0.72, tPitch: 0.42, tZoom: 1.0,
    dragging: false, lastX: 0, lastY: 0, velYaw: 0, t: 0,
    facadeIdx, timeOfDay, cutaway,
  });

  useEffect(() => {
    stRef.current.facadeIdx = facadeIdx;
    stRef.current.timeOfDay = timeOfDay;
    stRef.current.cutaway = cutaway;
  }, [facadeIdx, timeOfDay, cutaway]);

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
      st.t += 0.025;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      if (!st.dragging && Math.abs(st.velYaw) > 0.0001) {
        st.tYaw += st.velYaw;
        st.velYaw *= 0.92;
      }
      st.yaw += (st.tYaw - st.yaw) * 0.12;
      st.pitch += (st.tPitch - st.pitch) * 0.12;
      st.zoom += (st.tZoom - st.zoom) * 0.12;

      const scale = Math.min(w, h) * 0.14 * st.zoom;
      const ox = w * 0.5, oy = h * 0.62;
      const camZ = 9.5;
      const cy = Math.cos(st.yaw), sy = Math.sin(st.yaw);
      const cp = Math.cos(st.pitch), sp = Math.sin(st.pitch);
      const project = (p: Vec3): Vec3 => {
        const s = camZ / (camZ - p[2]);
        return [ox + p[0] * s * scale, oy - p[1] * s * scale, p[2]];
      };

      const facade = FACADES[st.facadeIdx];
      const ld: Vec3 = st.timeOfDay === 'day' ? [0.62, 0.78, 0.52] : st.timeOfDay === 'dusk' ? [-0.72, 0.36, 0.56] : [0.32, 0.82, 0.38];
      const lLen = Math.hypot(ld[0], ld[1], ld[2]);
      const lx = ld[0] / lLen, ly = ld[1] / lLen, lz = ld[2] / lLen;
      const amb = st.timeOfDay === 'day' ? 0.56 : st.timeOfDay === 'dusk' ? 0.42 : 0.28;
      const tint = st.timeOfDay === 'dusk' ? [1.08, 0.9, 0.82] : st.timeOfDay === 'night' ? [0.68, 0.78, 1.02] : [1, 1, 1];

      const list: Array<{ p: Vec3[]; depth: number; nx: number; ny: number; nz: number; part: string }> = [];
      for (const f of HOUSE_FACES) {
        if (st.cutaway && f.layer === 'roof') continue;
        const r0 = rotPt(f.pts[0], cy, sy, cp, sp);
        const r1 = rotPt(f.pts[1], cy, sy, cp, sp);
        const r2 = rotPt(f.pts[2], cy, sy, cp, sp);
        const r3 = rotPt(f.pts[3], cy, sy, cp, sp);
        const ux = r1[0] - r0[0], uy = r1[1] - r0[1], uz = r1[2] - r0[2];
        const vx = r2[0] - r0[0], vy = r2[1] - r0[1], vz = r2[2] - r0[2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        nx /= nLen; ny /= nLen; nz /= nLen;
        if (nz < -0.15) continue;
        list.push({ p: [project(r0), project(r1), project(r2), project(r3)], depth: (r0[2] + r1[2] + r2[2] + r3[2]) * 0.25, nx, ny, nz, part: f.part });
      }
      list.sort((a, b) => a.depth - b.depth);

      for (const d of list) {
        const diff = Math.max(0, d.nx * lx + d.ny * ly + d.nz * lz);
        const k = amb + diff * 0.56;
        let rgb = facade.wall, alpha = 1, glow = '';
        if (d.part === 'slab') rgb = facade.slab;
        else if (d.part === 'plinth') rgb = [92, 98, 108];
        else if (d.part === 'lawn') rgb = [104, 148, 88];
        else if (d.part === 'wood') rgb = [174, 128, 84];
        else if (d.part === 'woodDark') rgb = [98, 68, 44];
        else if (d.part === 'poolRim') rgb = [214, 218, 222];
        else if (d.part === 'pool') {
          const wave = Math.sin(st.t * 2.2) * 14;
          rgb = st.timeOfDay === 'night' ? [34, 168 + wave, 218] : [68, 186 + wave, 226];
        } else if (d.part === 'tree') rgb = [62, 118, 68];
        else if (d.part === 'treeLight') rgb = [88, 148, 84];
        else if (d.part === 'sofa') rgb = [148, 138, 126];
        else if (d.part === 'rug') rgb = [226, 218, 206];
        else if (d.part === 'bed') rgb = [118, 138, 168];
        else if (d.part === 'pillow') rgb = [248, 246, 242];
        else if (d.part === 'lamp') {
          rgb = st.timeOfDay === 'day' ? [68, 74, 82] : [255, 214, 120];
          if (st.timeOfDay !== 'day') glow = '#fbbf24';
        } else if (d.part === 'glass') {
          if (st.timeOfDay === 'night') { rgb = [255, 210, 128]; alpha = 0.78; glow = '#f59e0b'; }
          else if (st.timeOfDay === 'dusk') { rgb = [252, 198, 124]; alpha = 0.7; }
          else { rgb = [132, 188, 224]; alpha = 0.56; }
        }
        const r = Math.min(255, Math.round(rgb[0] * k * tint[0]));
        const g = Math.min(255, Math.round(rgb[1] * k * tint[1]));
        const b = Math.min(255, Math.round(rgb[2] * k * tint[2]));
        ctx.beginPath();
        ctx.moveTo(d.p[0][0], d.p[0][1]); ctx.lineTo(d.p[1][0], d.p[1][1]);
        ctx.lineTo(d.p[2][0], d.p[2][1]); ctx.lineTo(d.p[3][0], d.p[3][1]);
        ctx.closePath();
        if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = 10; }
        ctx.fillStyle = alpha < 1 ? `rgba(${r},${g},${b},${alpha})` : `rgb(${r},${g},${b})`;
        ctx.fill(); ctx.shadowBlur = 0;
        ctx.strokeStyle = d.part === 'glass' ? 'rgba(255,255,255,0.45)' : 'rgba(15,23,42,0.08)';
        ctx.lineWidth = d.part === 'glass' ? 0.8 : 0.45;
        ctx.stroke();
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  const isDark = timeOfDay !== 'day';
  const isMob = deviceMode === 'mobile';
  const bg = timeOfDay === 'day'
    ? 'linear-gradient(180deg, #9ec5ea 0%, #dcebfa 52%, #edf3ee 100%)'
    : timeOfDay === 'dusk'
      ? 'linear-gradient(180deg, #2d2d56 0%, #8c5268 44%, #e8a472 100%)'
      : 'linear-gradient(180deg, #070d1a 0%, #101d36 58%, #0a1322 100%)';

  return (
    <div className={`relative w-full h-full min-h-[340px] overflow-hidden rounded-xl select-none flex flex-col ${isDark ? 'text-slate-100' : 'text-slate-900'}`} style={{ background: bg }}>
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
          st.tPitch = Math.max(0.12, Math.min(1.36, st.tPitch + dy * 0.006));
        }}
        onPointerUp={() => { stRef.current.dragging = false; }}
        onPointerCancel={() => { stRef.current.dragging = false; }}
        onWheel={(e) => {
          e.preventDefault();
          stRef.current.tZoom = Math.max(0.68, Math.min(1.9, stRef.current.tZoom - e.deltaY * 0.0009));
        }}
      />
      <div className="relative z-10 pointer-events-none flex justify-between items-start px-3.5 py-2.5">
        <div>
          <div className="text-[9px] tracking-[0.2em] uppercase font-bold opacity-75">MODERN VILLA · 3D</div>
          <div className="text-[13px] font-extrabold">云栖墅 · 现代独栋别墅</div>
        </div>
        <span className={`text-[10px] px-2 py-0.5 rounded-full border backdrop-blur-sm ${isDark ? 'bg-white/15 border-white/25' : 'bg-slate-900/10 border-slate-900/15'}`}>
          {cutaway ? '室内剖视' : '外观全景'}
        </span>
      </div>

      <div className={`relative z-10 mt-auto px-3 pb-2.5 pt-4 flex flex-col gap-1.5 ${isDark ? 'bg-gradient-to-t from-slate-950/88 via-slate-950/48 to-transparent' : 'bg-gradient-to-t from-slate-100/92 via-slate-100/52 to-transparent'}`}>
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex flex-wrap gap-1">
            {(Object.keys(VIEWS) as ViewKey[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setView(k);
                  if (k === 'interior') setCutaway(true);
                  else if (k === 'pan') setCutaway(false);
                }}
                className={`px-2 py-1 rounded-full text-[10px] font-medium border transition ${
                  view === k
                    ? isDark ? 'bg-amber-400 text-stone-950 border-amber-400' : 'bg-slate-900 text-white border-slate-900'
                    : isDark ? 'bg-white/10 border-white/20 text-white' : 'bg-white/75 border-slate-900/15'
                }`}
              >
                {VIEWS[k].label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => setCutaway((c) => !c)}
              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                cutaway
                  ? isDark ? 'bg-amber-400 text-stone-950 border-amber-400' : 'bg-slate-900 text-white border-slate-900'
                  : isDark ? 'bg-white/10 border-white/20' : 'bg-white/75 border-slate-900/15'
              }`}
            >
              掀屋顶
            </button>
            {(['day', 'dusk', 'night'] as TimeKey[]).map((tk) => (
              <button
                key={tk}
                type="button"
                onClick={() => setTimeOfDay(tk)}
                className={`px-1.5 py-0.5 rounded-full text-[10px] border ${
                  timeOfDay === tk
                    ? isDark ? 'bg-amber-400 text-stone-950 border-amber-400' : 'bg-slate-900 text-white border-slate-900'
                    : isDark ? 'bg-white/10 border-white/20' : 'bg-white/70 border-slate-900/15'
                }`}
              >
                {tk === 'day' ? '昼' : tk === 'dusk' ? '暮' : '夜'}
              </button>
            ))}
            {FACADES.map((f, i) => (
              <button
                key={f.name}
                type="button"
                title={f.name}
                onClick={() => setFacadeIdx(i)}
                className={`w-3.5 h-3.5 rounded-full border ${facadeIdx === i ? 'border-white scale-110 ring-1 ring-slate-900' : 'border-slate-500/40'}`}
                style={{ backgroundColor: f.swatch }}
              />
            ))}
          </div>
        </div>
        <div className={`grid gap-1.5 px-2.5 py-1.5 rounded-lg border backdrop-blur-md ${isMob ? 'grid-cols-2' : 'grid-cols-4'} ${isDark ? 'bg-white/10 border-white/15' : 'bg-white/75 border-slate-900/10'}`}>
          <div><div className="text-[11px] font-bold">286 ㎡</div><div className="text-[9px] opacity-65">地上建面</div></div>
          <div><div className="text-[11px] font-bold">4室3厅3卫</div><div className="text-[9px] opacity-65">双层挑空</div></div>
          <div><div className="text-[11px] font-bold">140 ㎡</div><div className="text-[9px] opacity-65">庭院泳池</div></div>
          <div><div className="text-[11px] font-bold">室内剖视</div><div className="text-[9px] opacity-65">可掀屋顶</div></div>
        </div>
      </div>
    </div>
  );
}
