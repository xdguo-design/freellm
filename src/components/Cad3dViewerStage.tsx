import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Minus, Plus } from 'lucide-react';
import { AppIcon } from './AppIcon';

type Vec3 = [number, number, number];
type Face = [number, number, number];
type ModelId = 'icosa' | 'geodesic' | 'octa' | 'cube';
type RenderMode = 'shaded-wire' | 'shaded' | 'wire';

interface Mesh {
  verts: Vec3[];
  faces: Face[];
  edges: [number, number][];
}

const normalize = ([x, y, z]: Vec3): Vec3 => {
  const len = Math.hypot(x, y, z) || 1;
  return [x / len, y / len, z / len];
};

const buildEdges = (faces: Face[]): [number, number][] => {
  const seen = new Set<string>();
  const edges: [number, number][] = [];
  for (const f of faces) {
    for (let i = 0; i < 3; i++) {
      const a = f[i];
      const b = f[(i + 1) % 3];
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      if (!seen.has(key)) {
        seen.add(key);
        edges.push([a, b]);
      }
    }
  }
  return edges;
};

const ICOSA = (() => {
  const phi = (1 + Math.sqrt(5)) / 2;
  const verts: Vec3[] = (
    [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
    ] as Vec3[]
  ).map(normalize);
  const faces: Face[] = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ];
  return { verts, faces };
})();

const subdivide = (base: { verts: Vec3[]; faces: Face[] }) => {
  const verts = base.verts.slice();
  const cache = new Map<string, number>();
  const mid = (a: number, b: number) => {
    const key = a < b ? `${a}-${b}` : `${b}-${a}`;
    const hit = cache.get(key);
    if (hit !== undefined) return hit;
    const va = verts[a];
    const vb = verts[b];
    verts.push(normalize([(va[0] + vb[0]) / 2, (va[1] + vb[1]) / 2, (va[2] + vb[2]) / 2]));
    cache.set(key, verts.length - 1);
    return verts.length - 1;
  };
  const faces: Face[] = [];
  for (const [a, b, c] of base.faces) {
    const ab = mid(a, b);
    const bc = mid(b, c);
    const ca = mid(c, a);
    faces.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
  }
  return { verts, faces };
};

const OCTA = {
  verts: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]] as Vec3[],
  faces: [
    [0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4],
    [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5],
  ] as Face[],
};

const CUBE = (() => {
  const s = 0.62;
  const verts: Vec3[] = [
    [-s, -s, -s], [s, -s, -s], [s, s, -s], [-s, s, -s],
    [-s, -s, s], [s, -s, s], [s, s, s], [-s, s, s],
  ];
  const faces: Face[] = [
    [4, 5, 6], [4, 6, 7], [1, 0, 3], [1, 3, 2],
    [5, 1, 2], [5, 2, 6], [0, 4, 7], [0, 7, 3],
    [7, 6, 2], [7, 2, 3], [0, 1, 5], [0, 5, 4],
  ];
  return { verts, faces };
})();

const withEdges = (m: { verts: Vec3[]; faces: Face[] }, quadEdges = false): Mesh => {
  let edges = buildEdges(m.faces);
  if (quadEdges) {
    // Hide cube triangle diagonals so wireframe reads as clean quads
    edges = edges.filter(([a, b]) => {
      const va = m.verts[a];
      const vb = m.verts[b];
      const diff = [0, 1, 2].filter((i) => Math.abs(va[i] - vb[i]) > 1e-6).length;
      return diff === 1;
    });
  }
  return { ...m, edges };
};

const MESHES: Record<ModelId, Mesh> = {
  icosa: withEdges(ICOSA),
  geodesic: withEdges(subdivide(ICOSA)),
  octa: withEdges(OCTA),
  cube: withEdges(CUBE, true),
};

const MODEL_OPTIONS: { id: ModelId; label: string }[] = [
  { id: 'icosa', label: '二十面体' },
  { id: 'geodesic', label: '测地球' },
  { id: 'octa', label: '八面体' },
  { id: 'cube', label: '立方体' },
];

const MODE_OPTIONS: { id: RenderMode; label: string }[] = [
  { id: 'shaded-wire', label: '实体+线框' },
  { id: 'shaded', label: '实体' },
  { id: 'wire', label: '线框' },
];

type MaterialId = 'matte' | 'metal' | 'glass';
const MATERIAL_OPTIONS: { id: MaterialId; label: string; specPow: number; specMul: number; alpha: number }[] = [
  { id: 'matte', label: '哑光树脂', specPow: 6, specMul: 80, alpha: 0.94 },
  { id: 'metal', label: '拉丝金属', specPow: 14, specMul: 190, alpha: 0.96 },
  { id: 'glass', label: '半透玻璃', specPow: 24, specMul: 230, alpha: 0.55 },
];
const COLOR_OPTIONS = [
  { name: '工程青', hex: '#22D3EE' },
  { name: '警示橙', hex: '#FB923C' },
  { name: '钛银灰', hex: '#CBD5E1' },
  { name: '荧光绿', hex: '#4ADE80' },
];
const SIZE_OPTIONS = [
  { mm: 50, factor: 1, weightG: 18 },
  { mm: 100, factor: 3.2, weightG: 96 },
  { mm: 200, factor: 9.5, weightG: 540 },
];
const PROCESS_OPTIONS = [
  { id: 'fdm', label: 'FDM 打印', factor: 1, lead: '2–3 天' },
  { id: 'sla', label: 'SLA 光固化', factor: 1.8, lead: '3–5 天' },
  { id: 'cnc', label: 'CNC 精加工', factor: 4.5, lead: '7–10 天' },
];
const MODEL_BASE_PRICE: Record<ModelId, number> = { icosa: 89, geodesic: 129, octa: 69, cube: 49 };
const fmtYuan = (n: number) => `¥${n.toLocaleString('zh-CN')}`;

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
    return ok;
  }
}

const hexToRgb = (hex: string): Vec3 => {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full.slice(0, 6), 16);
  if (Number.isNaN(num)) return [34, 211, 238];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
};

const rotate = ([x, y, z]: Vec3, ax: number, ay: number): Vec3 => {
  const cy = Math.cos(ay);
  const sy = Math.sin(ay);
  const x1 = x * cy + z * sy;
  const z1 = -x * sy + z * cy;
  const cx = Math.cos(ax);
  const sx = Math.sin(ax);
  return [x1, y * cx - z1 * sx, y * sx + z1 * cx];
};

/**
 * Fully interactive 3D CAD viewport for the "3D 建模展示台" template detail stage:
 * drag to orbit (with inertia), wheel / buttons to zoom, switch model & render mode,
 * toggle auto-rotate, reset view. Pure Canvas 2D, no external 3D dependency.
 */
export function Cad3dViewerStage({
  deviceMode,
  accent = '#22D3EE',
}: {
  deviceMode: 'desktop' | 'mobile';
  accent?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [model, setModel] = useState<ModelId>('icosa');
  const [mode, setMode] = useState<RenderMode>('shaded-wire');
  const [autoRotate, setAutoRotate] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [dragging, setDragging] = useState(false);
  const [hud, setHud] = useState({ ax: 0, ay: 0 });
  const [material, setMaterial] = useState<MaterialId>('matte');
  const [colorIdx, setColorIdx] = useState(-1);
  const [sizeIdx, setSizeIdx] = useState(1);
  const [processIdx, setProcessIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [copied, setCopied] = useState(false);
  const [buyerName, setBuyerName] = useState('');
  const [buyerContact, setBuyerContact] = useState('');
  const [formMsg, setFormMsg] = useState('');
  const activeAccent = colorIdx >= 0 ? COLOR_OPTIONS[colorIdx].hex : accent;

  const stateRef = useRef({
    ax: 0.42,
    ay: 0.65,
    vx: 0,
    vy: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    model,
    mode,
    autoRotate,
    zoom,
    accent,
    material,
  });
  stateRef.current.model = model;
  stateRef.current.mode = mode;
  stateRef.current.autoRotate = autoRotate;
  stateRef.current.zoom = zoom;
  stateRef.current.accent = activeAccent;
  stateRef.current.material = material;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w: rect.width, h: rect.height };
    };
    let size = resize();
    const ro = new ResizeObserver(() => {
      size = resize();
    });
    ro.observe(canvas);

    let raf = 0;
    let last = performance.now();
    let hudTick = 0;

    const draw = (now: number) => {
      const s = stateRef.current;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!s.dragging) {
        // Inertia decay after drag release
        s.ay += s.vy;
        s.ax += s.vx;
        s.vx *= 0.92;
        s.vy *= 0.92;
        if (s.autoRotate && !prefersReduced && Math.abs(s.vy) < 0.002) s.ay += dt * 0.5;
      }
      s.ax = Math.max(-1.35, Math.min(1.35, s.ax));

      const { w, h } = size;
      const [ar, ag, ab] = hexToRgb(s.accent);
      ctx.clearRect(0, 0, w, h);

      const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.7);
      bg.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, 0.16)`);
      bg.addColorStop(0.5, 'rgba(15, 23, 42, 0.6)');
      bg.addColorStop(1, 'rgba(5, 8, 14, 1)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Perspective engineering floor grid that follows yaw
      ctx.save();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.13)';
      ctx.lineWidth = 0.8;
      const horizonY = h * 0.66;
      const shift = ((s.ay % 0.5) / 0.5) * (w * 0.08);
      for (let i = -10; i <= 10; i++) {
        const bx = w * 0.5 + i * (w * 0.08) + shift;
        const tx = w * 0.5 + i * (w * 0.022) + shift * 0.27;
        ctx.beginPath();
        ctx.moveTo(tx, horizonY);
        ctx.lineTo(bx, h + 6);
        ctx.stroke();
      }
      for (let r = 0; r < 6; r++) {
        const gy = horizonY + Math.pow(r / 5, 1.6) * (h - horizonY + 4);
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }
      ctx.restore();

      const scale = Math.min(w, h) * 0.3 * s.zoom;
      const cx = w * 0.5;
      const cy = h * 0.46;
      const camDist = 4.2;
      const project = ([x, y, z]: Vec3) => {
        const f = camDist / (camDist - z);
        return { x: cx + x * scale * f, y: cy + y * scale * f, z, f };
      };

      // Contact shadow
      const sh = ctx.createRadialGradient(cx, h * 0.8, 2, cx, h * 0.8, w * 0.2 * s.zoom);
      sh.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, 0.26)`);
      sh.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = sh;
      ctx.beginPath();
      ctx.ellipse(cx, h * 0.8, w * 0.22 * s.zoom, h * 0.06, 0, 0, Math.PI * 2);
      ctx.fill();

      const mesh = MESHES[s.model];
      const rv = mesh.verts.map((v) => rotate(v, s.ax, s.ay));
      const pv = rv.map(project);

      // Outer counter-rotating cage
      if (s.mode !== 'shaded') {
        const cage = MESHES.icosa.verts.map((v) =>
          project(rotate([v[0] * 1.28, v[1] * 1.28, v[2] * 1.28], -s.ax * 0.6, -s.ay * 0.55)),
        );
        ctx.lineWidth = 0.7;
        for (const [a, b] of MESHES.icosa.edges) {
          const alpha = Math.max(0.08, Math.min(0.32, ((cage[a].z + cage[b].z) * 0.5 + 1.3) * 0.14));
          ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, ${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.moveTo(cage[a].x, cage[a].y);
          ctx.lineTo(cage[b].x, cage[b].y);
          ctx.stroke();
        }
      }

      const light = normalize([0.55, -0.62, 0.56]);
      if (s.mode !== 'wire') {
        const sorted = mesh.faces
          .map((f) => {
            const [v0, v1, v2] = [rv[f[0]], rv[f[1]], rv[f[2]]];
            const e1: Vec3 = [v1[0] - v0[0], v1[1] - v0[1], v1[2] - v0[2]];
            const e2: Vec3 = [v2[0] - v0[0], v2[1] - v0[1], v2[2] - v0[2]];
            const n = normalize([
              e1[1] * e2[2] - e1[2] * e2[1],
              e1[2] * e2[0] - e1[0] * e2[2],
              e1[0] * e2[1] - e1[1] * e2[0],
            ]);
            // Ensure outward normals (meshes are centred at origin)
            const c: Vec3 = [(v0[0] + v1[0] + v2[0]) / 3, (v0[1] + v1[1] + v2[1]) / 3, (v0[2] + v1[2] + v2[2]) / 3];
            if (n[0] * c[0] + n[1] * c[1] + n[2] * c[2] < 0) {
              n[0] = -n[0];
              n[1] = -n[1];
              n[2] = -n[2];
            }
            return { f, n, z: c[2] };
          })
          .filter((it) => it.n[2] > -0.05)
          .sort((a, b) => a.z - b.z);

        const mat = MATERIAL_OPTIONS.find((m) => m.id === s.material) ?? MATERIAL_OPTIONS[0];
        for (const { f, n } of sorted) {
          const diff = Math.max(0, n[0] * light[0] + n[1] * light[1] + n[2] * light[2]);
          const spec = Math.pow(Math.max(0, n[2] * 0.6 + diff * 0.5), mat.specPow);
          const r = Math.min(255, Math.round(14 + diff * ar * 0.62 + spec * mat.specMul));
          const g = Math.min(255, Math.round(22 + diff * ag * 0.62 + spec * mat.specMul));
          const b = Math.min(255, Math.round(38 + diff * ab * 0.62 + spec * mat.specMul));
          ctx.beginPath();
          ctx.moveTo(pv[f[0]].x, pv[f[0]].y);
          ctx.lineTo(pv[f[1]].x, pv[f[1]].y);
          ctx.lineTo(pv[f[2]].x, pv[f[2]].y);
          ctx.closePath();
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${mat.alpha})`;
          ctx.fill();
          if (s.mode === 'shaded') {
            ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${mat.alpha})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }

      if (s.mode !== 'shaded') {
        ctx.lineWidth = s.mode === 'wire' ? 1.1 : 0.9;
        for (const [a, b] of mesh.edges) {
          const front = (rv[a][2] + rv[b][2]) * 0.5;
          if (s.mode === 'shaded-wire' && front < -0.05) continue;
          const alpha = s.mode === 'wire' ? Math.max(0.22, Math.min(0.95, (front + 1.2) * 0.45)) : 0.6;
          ctx.strokeStyle = `rgba(224, 242, 254, ${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.moveTo(pv[a].x, pv[a].y);
          ctx.lineTo(pv[b].x, pv[b].y);
          ctx.stroke();
        }
        for (let i = 0; i < pv.length; i++) {
          if (s.mode === 'shaded-wire' && rv[i][2] < 0) continue;
          ctx.beginPath();
          ctx.arc(pv[i].x, pv[i].y, 1.6 * pv[i].f, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, 0.95)`;
          ctx.fill();
        }
      }

      // XYZ gizmo
      const gx = 34;
      const gy = h - 34;
      const gLen = 18;
      [
        { v: [1, 0, 0] as Vec3, color: '#F87171', label: 'X' },
        { v: [0, -1, 0] as Vec3, color: '#4ADE80', label: 'Y' },
        { v: [0, 0, 1] as Vec3, color: '#38BDF8', label: 'Z' },
      ]
        .map((a) => ({ ...a, r: rotate(a.v, s.ax, s.ay) }))
        .sort((a, b) => a.r[2] - b.r[2])
        .forEach(({ r, color, label }) => {
          const ex = gx + r[0] * gLen;
          const ey = gy + r[1] * gLen;
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(gx, gy);
          ctx.lineTo(ex, ey);
          ctx.stroke();
          ctx.fillStyle = color;
          ctx.font = '600 9px ui-monospace, monospace';
          ctx.fillText(label, ex + 3, ey + 3);
        });

      hudTick += dt;
      if (hudTick > 0.15) {
        hudTick = 0;
        setHud({ ax: s.ax, ay: s.ay });
      }

      raf = window.requestAnimationFrame(draw);
    };

    raf = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = stateRef.current;
    s.dragging = true;
    s.lastX = e.clientX;
    s.lastY = e.clientY;
    s.vx = 0;
    s.vy = 0;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = stateRef.current;
    if (!s.dragging) return;
    const dx = e.clientX - s.lastX;
    const dy = e.clientY - s.lastY;
    s.lastX = e.clientX;
    s.lastY = e.clientY;
    s.vy = dx * 0.008;
    s.vx = dy * 0.008;
    s.ay += s.vy;
    s.ax += s.vx;
  };
  const endDrag = () => {
    stateRef.current.dragging = false;
    setDragging(false);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setZoom((z) => Math.max(0.55, Math.min(1.8, z - e.deltaY * 0.0012)));
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, []);

  const resetView = () => {
    const s = stateRef.current;
    s.ax = 0.42;
    s.ay = 0.65;
    s.vx = 0;
    s.vy = 0;
    setZoom(1);
  };

  const mesh = MESHES[model];
  const deg = (r: number) => Math.round((((r * 180) / Math.PI) % 360 + 360) % 360);
  const modelLabel = MODEL_OPTIONS.find((m) => m.id === model)?.label ?? model;
  const materialLabel = MATERIAL_OPTIONS.find((m) => m.id === material)?.label ?? material;
  const colorLabel = colorIdx >= 0 ? COLOR_OPTIONS[colorIdx].name : '主题色';
  const sizeOpt = SIZE_OPTIONS[sizeIdx] ?? SIZE_OPTIONS[0];
  const processOpt = PROCESS_OPTIONS[processIdx] ?? PROCESS_OPTIONS[0];
  const unitPrice = Math.round(MODEL_BASE_PRICE[model] * sizeOpt.factor * processOpt.factor);
  const totalPrice = unitPrice * qty;
  const quoteSummary = `3D 模型打样｜${modelLabel}｜${materialLabel} · ${colorLabel}｜尺寸 ${sizeOpt.mm}mm｜${processOpt.label}｜数量 ${qty}｜示例总价 ${fmtYuan(totalPrice)}（交期 ${processOpt.lead}）`;

  const onCopy = async () => {
    const ok = await copyText(quoteSummary);
    setCopied(ok);
    setFormMsg(ok ? '报价单已复制，可粘贴发给打样工厂确认。' : '复制失败，请长按选中上方报价文字手动复制。');
    if (ok) window.setTimeout(() => setCopied(false), 2500);
  };
  const onSubmitInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim()) { setFormMsg('请先填写称呼，再提交打样咨询。'); return; }
    if (buyerContact.trim().length < 5) { setFormMsg('请填写可联系的手机号或微信号（至少 5 位）。'); return; }
    const code = `CAD-${Date.now().toString(36).toUpperCase()}`;
    setFormMsg(`已生成咨询编号 ${code}（示例表单，未发送至服务器）。复制报价单后发给工厂即可确认排产。`);
  };
  const compact = deviceMode === 'mobile';
  const chip = (active: boolean) =>
    `px-2 py-1 rounded-md text-[10px] font-semibold whitespace-nowrap transition-colors ${
      active ? 'bg-white text-slate-900' : 'text-slate-300 hover:text-white hover:bg-white/10'
    }`;

  return (
    <div className="flex w-full h-full flex-col overflow-hidden bg-[#05080E]">
    <div className="relative w-full min-h-[240px] flex-1 overflow-hidden bg-[#05080E] text-slate-200 select-none">
      <canvas
        ref={canvasRef}
        className={`block w-full h-full touch-none ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={resetView}
        aria-label="可拖拽旋转的 3D 模型视口"
        role="img"
      />

      {/* Top toolbar */}
      <div className="absolute inset-x-2.5 top-2.5 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto inline-flex flex-wrap items-center gap-0.5 p-0.5 rounded-lg bg-slate-900/75 border border-white/10 backdrop-blur-md">
          {MODEL_OPTIONS.map((m) => (
            <button key={m.id} type="button" onClick={() => setModel(m.id)} className={chip(model === m.id)}>
              {m.label}
            </button>
          ))}
        </div>
        <div className="pointer-events-auto inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-900/75 border border-white/10 backdrop-blur-md">
          {MODE_OPTIONS.map((m) => (
            <button key={m.id} type="button" onClick={() => setMode(m.id)} className={chip(mode === m.id)}>
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Right-side HUD */}
      {!compact && (
        <div className="pointer-events-none absolute right-2.5 top-14 w-36 rounded-lg bg-slate-900/70 border border-white/10 backdrop-blur-md p-2.5 font-mono text-[10px] leading-5 text-slate-300">
          <div className="text-[9px] tracking-[0.14em] uppercase text-slate-500 mb-1">Inspector</div>
          <div className="flex justify-between"><span>Faces</span><span className="text-white tabular-nums">{mesh.faces.length}</span></div>
          <div className="flex justify-between"><span>Verts</span><span className="text-white tabular-nums">{mesh.verts.length}</span></div>
          <div className="flex justify-between"><span>Edges</span><span className="text-white tabular-nums">{mesh.edges.length}</span></div>
          <div className="flex justify-between"><span>Pitch</span><span className="text-white tabular-nums">{deg(hud.ax)}°</span></div>
          <div className="flex justify-between"><span>Yaw</span><span className="text-white tabular-nums">{deg(hud.ay)}°</span></div>
          <div className="flex justify-between"><span>Zoom</span><span className="text-white tabular-nums">{zoom.toFixed(2)}×</span></div>
        </div>
      )}

      {/* Bottom controls */}
      <div className="absolute right-2.5 bottom-2.5 flex items-center gap-1">
        <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-900/75 border border-white/10 backdrop-blur-md">
          <button
            type="button"
            aria-label="缩小"
            onClick={() => setZoom((z) => Math.max(0.55, z - 0.15))}
            className="w-7 h-7 rounded-md inline-flex items-center justify-center hover:bg-white/10"
          >
            <AppIcon name="remove" className="text-[16px]" />
          </button>
          <button
            type="button"
            aria-label="放大"
            onClick={() => setZoom((z) => Math.min(1.8, z + 0.15))}
            className="w-7 h-7 rounded-md inline-flex items-center justify-center hover:bg-white/10"
          >
            <AppIcon name="add" className="text-[16px]" />
          </button>
          <button
            type="button"
            aria-label={autoRotate ? '暂停自动旋转' : '开启自动旋转'}
            aria-pressed={autoRotate}
            onClick={() => setAutoRotate((v) => !v)}
            className={`w-7 h-7 rounded-md inline-flex items-center justify-center ${autoRotate ? 'bg-white/15 text-white' : 'hover:bg-white/10'}`}
          >
            <AppIcon name={autoRotate ? 'pause' : '360'} className="text-[16px]" />
          </button>
          <button
            type="button"
            aria-label="重置视角"
            onClick={resetView}
            className="w-7 h-7 rounded-md inline-flex items-center justify-center hover:bg-white/10"
          >
            <AppIcon name="restart_alt" className="text-[16px]" />
          </button>
        </div>
      </div>

      <div className="pointer-events-none absolute left-16 bottom-3.5 font-mono text-[9px] text-slate-400/90">
        {compact ? '拖拽旋转 · 双击复位' : '拖拽旋转 · 滚轮缩放 · 双击复位'}
      </div>
    </div>

    {/* Config / spec / quote panel */}
    <section aria-label="模型配置与打样报价" className="max-h-[52%] min-h-0 overflow-y-auto border-t border-white/10 bg-[#070B13] text-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 pt-3 sm:px-4">
        <h3 className="text-sm font-bold text-white">配置打样 · {modelLabel}</h3>
        <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-2 py-0.5 text-[10px] font-medium text-amber-300">示例演示 · 模型与报价为虚构示例</span>
      </div>
      <div className="grid gap-4 px-3 py-3 sm:px-4 lg:grid-cols-3">
        <div>
          <div className="mb-1.5 text-[11px] font-semibold tracking-wide text-slate-400">模型 / 渲染（实时同步视口）</div>
          <div className="flex flex-wrap gap-1.5">
            {MODEL_OPTIONS.map((m) => (
              <button key={m.id} type="button" aria-pressed={model === m.id} onClick={() => setModel(m.id)}
                className={`min-h-[38px] rounded-lg border px-2.5 text-[11px] font-semibold transition ${model === m.id ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200' : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'}`}>{m.label}</button>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {MODE_OPTIONS.map((m) => (
              <button key={m.id} type="button" aria-pressed={mode === m.id} onClick={() => setMode(m.id)}
                className={`min-h-[36px] rounded-lg border px-2.5 text-[11px] font-semibold transition ${mode === m.id ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200' : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'}`}>{m.label}</button>
            ))}
          </div>
          <div className="mt-3 mb-1.5 text-[11px] font-semibold tracking-wide text-slate-400">材质（改变高光与透明度）</div>
          <div className="flex flex-wrap gap-1.5">
            {MATERIAL_OPTIONS.map((m) => (
              <button key={m.id} type="button" aria-pressed={material === m.id} onClick={() => setMaterial(m.id)}
                className={`min-h-[38px] rounded-lg border px-2.5 text-[11px] font-semibold transition ${material === m.id ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200' : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'}`}>{m.label}</button>
            ))}
          </div>
          <div className="mt-3 mb-1.5 text-[11px] font-semibold tracking-wide text-slate-400">颜色（实时同步视口）</div>
          <div className="flex flex-wrap items-center gap-2">
            {COLOR_OPTIONS.map((c, i) => (
              <button key={c.name} type="button" title={c.name} aria-label={`颜色 ${c.name}`} aria-pressed={colorIdx === i} onClick={() => setColorIdx(i)}
                className={`h-8 w-8 rounded-full border transition ${colorIdx === i ? 'scale-110 border-cyan-300 ring-2 ring-cyan-300/40' : 'border-white/40 hover:scale-105'}`}
                style={{ backgroundColor: c.hex }} />
            ))}
            <span className="text-[11px] text-slate-300">{colorLabel}</span>
          </div>
          <div className="mt-3 mb-1.5 text-[11px] font-semibold tracking-wide text-slate-400">成品尺寸 / 工艺</div>
          <div className="flex flex-wrap gap-1.5">
            {SIZE_OPTIONS.map((s, i) => (
              <button key={s.mm} type="button" aria-pressed={sizeIdx === i} onClick={() => setSizeIdx(i)}
                className={`min-h-[38px] rounded-lg border px-2.5 text-[11px] font-semibold transition ${sizeIdx === i ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200' : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'}`}>{s.mm} mm</button>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {PROCESS_OPTIONS.map((p, i) => (
              <button key={p.id} type="button" aria-pressed={processIdx === i} onClick={() => setProcessIdx(i)}
                className={`min-h-[38px] rounded-lg border px-2.5 text-[11px] font-semibold transition ${processIdx === i ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200' : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'}`}>{p.label}</button>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-1">
            <span className="mr-1 text-[11px] font-semibold text-slate-400">数量</span>
            <button type="button" aria-label="减少数量" onClick={() => setQty((q) => Math.max(1, q - 1))} className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 hover:bg-white/10"><Minus className="h-3.5 w-3.5" /></button>
            <span className="w-8 text-center text-sm font-bold tabular-nums" aria-live="polite">{qty}</span>
            <button type="button" aria-label="增加数量" onClick={() => setQty((q) => Math.min(99, q + 1))} className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 hover:bg-white/10"><Plus className="h-3.5 w-3.5" /></button>
          </div>
        </div>

        <div>
          <div className="mb-1.5 text-[11px] font-semibold tracking-wide text-slate-400">模型规格（随配置与视角更新）</div>
          <dl className="overflow-hidden rounded-lg border border-white/10 text-[11px]">
            {[
              ['模型', modelLabel], ['顶点 / 面 / 边', `${mesh.verts.length} / ${mesh.faces.length} / ${mesh.edges.length}`],
              ['材质 / 颜色', `${materialLabel} / ${colorLabel}`],
              ['成品尺寸', `${sizeOpt.mm} mm（包围球直径）`], ['预估重量', `约 ${sizeOpt.weightG} g`],
              ['工艺 / 交期', `${processOpt.label} · ${processOpt.lead}`],
              ['当前视角', `俯仰 ${deg(hud.ax)}° · 偏航 ${deg(hud.ay)}°`], ['缩放', `${zoom.toFixed(2)}×`],
            ].map(([k, v], i) => (
              <div key={k} className={`flex justify-between gap-3 px-2.5 py-1.5 ${i % 2 ? 'bg-white/[0.03]' : 'bg-white/[0.06]'}`}>
                <dt className="shrink-0 text-slate-400">{k}</dt><dd className="text-right font-medium text-slate-100">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-[10px] leading-relaxed text-slate-500">拖拽旋转、滚轮或按钮缩放、双击复位；半透玻璃材质可透出背景网格与外框。</p>
        </div>

        <div>
          <div className="mb-1.5 text-[11px] font-semibold tracking-wide text-slate-400">打样报价与咨询</div>
          <div className="rounded-lg border border-white/10 bg-white/5 p-2.5 text-[11px] leading-relaxed">
            <div className="flex justify-between"><span className="text-slate-400">单件价（{sizeOpt.mm}mm · {processOpt.label}）</span><span>{fmtYuan(unitPrice)}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">数量</span><span>× {qty}</span></div>
            <div className="mt-1 flex items-baseline justify-between border-t border-white/10 pt-1.5">
              <span className="font-semibold text-white">示例总价</span>
              <span className="text-lg font-bold text-cyan-300">{fmtYuan(totalPrice)}</span>
            </div>
            <p className="mt-1 text-slate-300">{quoteSummary}</p>
          </div>
          <button type="button" onClick={onCopy} className="mt-2 flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg bg-cyan-500 px-3 text-xs font-bold text-slate-950 transition hover:bg-cyan-400">
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? '已复制报价单' : '复制报价单'}
          </button>
          <form onSubmit={onSubmitInquiry} className="mt-2 grid grid-cols-2 gap-1.5">
            <label className="sr-only" htmlFor="cad-buyer-name">称呼</label>
            <input id="cad-buyer-name" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} placeholder="称呼" className="min-h-[38px] min-w-0 rounded-lg border border-white/15 bg-white/5 px-2.5 text-xs text-white placeholder:text-slate-500" />
            <label className="sr-only" htmlFor="cad-buyer-contact">手机号或微信号</label>
            <input id="cad-buyer-contact" value={buyerContact} onChange={(e) => setBuyerContact(e.target.value)} placeholder="手机号 / 微信号" className="min-h-[38px] min-w-0 rounded-lg border border-white/15 bg-white/5 px-2.5 text-xs text-white placeholder:text-slate-500" />
            <button type="submit" className="col-span-2 min-h-[38px] rounded-lg border border-cyan-400/50 bg-cyan-500/15 px-3 text-xs font-bold text-cyan-200 transition hover:bg-cyan-500/25">提交打样咨询</button>
          </form>
          {formMsg && <p role="status" className="mt-2 rounded-lg bg-emerald-500/10 px-2.5 py-1.5 text-[11px] leading-relaxed text-emerald-300">{formMsg}</p>}
        </div>
      </div>
    </section>
    </div>
  );
}
