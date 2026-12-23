import React, { useEffect, useRef, useState } from 'react';
import { useRafVisibility } from '../../hooks/useRafVisibility';
import { Layers, RotateCw, Shirt, Sparkles } from 'lucide-react';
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

type OutfitId = 'denim' | 'trench' | 'knit' | 'tech';

interface Colorway {
  name: string;
  swatch: string;
  primary: RGB;
  secondary: RGB;
  accent: RGB;
  stitch: string;
  roughness: number;
  clearcoat?: number;
}

interface OutfitDef {
  id: OutfitId;
  shortLabel: string;
  title: string;
  subtitle: string;
  price: string;
  fabric: string;
  fit: string;
  tag: string;
  colorways: Colorway[];
}

const OUTFITS: OutfitDef[] = [
  {
    id: 'denim',
    shortLabel: '牛仔工装',
    title: '复古赤耳丹宁工装套装',
    subtitle: 'Vintage Selvedge Chore · Set 01',
    price: '¥1,480',
    fabric: '14oz 冈山赤耳牛仔',
    fit: '微廓形 · 直筒裤',
    tag: 'WORKWEAR',
    colorways: [
      {
        name: '原色靛蓝',
        swatch: '#2e4a6e',
        primary: [46, 74, 110],
        secondary: [34, 52, 78],
        accent: [204, 162, 92],
        stitch: 'rgba(218,168,84,0.85)',
        roughness: 0.72,
      },
      {
        name: '水洗炭灰',
        swatch: '#4a4e54',
        primary: [76, 80, 86],
        secondary: [50, 54, 60],
        accent: [184, 178, 166],
        stitch: 'rgba(210,204,192,0.78)',
        roughness: 0.76,
      },
      {
        name: '复古橄榄',
        swatch: '#4d5c45',
        primary: [79, 94, 70],
        secondary: [58, 66, 52],
        accent: [198, 164, 112],
        stitch: 'rgba(214,180,122,0.82)',
        roughness: 0.74,
      },
    ],
  },
  {
    id: 'trench',
    shortLabel: '长款风衣',
    title: '双排扣廓形剪裁风衣',
    subtitle: 'Tailored Storm Trench · Set 02',
    price: '¥2,680',
    fabric: '高密防水棉斜纹',
    fit: '及小腿 · A字垂坠',
    tag: 'ATELIER',
    colorways: [
      {
        name: '经典卡其',
        swatch: '#b89f7c',
        primary: [186, 161, 126],
        secondary: [52, 48, 44],
        accent: [88, 62, 40],
        stitch: 'rgba(116,92,66,0.68)',
        roughness: 0.56,
        clearcoat: 0.08,
      },
      {
        name: '燕麦暖灰',
        swatch: '#c9c2b6',
        primary: [201, 194, 182],
        secondary: [68, 64, 60],
        accent: [120, 108, 92],
        stitch: 'rgba(130,120,108,0.62)',
        roughness: 0.58,
      },
      {
        name: '曜石深藏',
        swatch: '#27313d',
        primary: [42, 52, 66],
        secondary: [32, 34, 38],
        accent: [148, 128, 96],
        stitch: 'rgba(160,148,128,0.52)',
        roughness: 0.5,
        clearcoat: 0.14,
      },
    ],
  },
  {
    id: 'knit',
    shortLabel: '针织百褶',
    title: '粗针开衫 × 风琴百褶裙',
    subtitle: 'Rib Knit & Pleated Midi · Set 03',
    price: '¥1,690',
    fabric: '美利奴羊毛混纺',
    fit: '落肩短款 · 高腰百褶',
    tag: 'LOOKBOOK',
    colorways: [
      {
        name: '焦糖奶咖',
        swatch: '#9c6644',
        primary: [164, 106, 68],
        secondary: [224, 212, 194],
        accent: [236, 224, 200],
        stitch: 'rgba(244,230,206,0.68)',
        roughness: 0.86,
      },
      {
        name: '雾蓝冰灰',
        swatch: '#7b93a8',
        primary: [126, 150, 172],
        secondary: [56, 62, 72],
        accent: [232, 236, 240],
        stitch: 'rgba(235,240,245,0.65)',
        roughness: 0.86,
      },
      {
        name: '鼠尾草绿',
        swatch: '#7d8f7d',
        primary: [126, 144, 126],
        secondary: [216, 208, 192],
        accent: [238, 228, 208],
        stitch: 'rgba(240,234,218,0.64)',
        roughness: 0.88,
      },
    ],
  },
  {
    id: 'tech',
    shortLabel: '机能冲锋',
    title: '三层压胶户外冲锋套装',
    subtitle: 'Alpine 3L Hardshell · Set 04',
    price: '¥2,290',
    fabric: '3L 防风防水科技膜',
    fit: '立体袖肘 · 束脚工装',
    tag: 'GORPCORE',
    colorways: [
      {
        name: '冰川岩橙',
        swatch: '#37464f',
        primary: [58, 74, 84],
        secondary: [36, 40, 44],
        accent: [235, 112, 54],
        stitch: 'rgba(240,126,64,0.88)',
        roughness: 0.34,
        clearcoat: 0.38,
      },
      {
        name: '极光银白',
        swatch: '#cfd6dc',
        primary: [204, 212, 218],
        secondary: [46, 52, 58],
        accent: [42, 166, 218],
        stitch: 'rgba(56,178,232,0.85)',
        roughness: 0.3,
        clearcoat: 0.42,
      },
      {
        name: '暗夜墨绿',
        swatch: '#263a35',
        primary: [40, 62, 56],
        secondary: [34, 38, 38],
        accent: [186, 228, 86],
        stitch: 'rgba(186,228,86,0.85)',
        roughness: 0.36,
        clearcoat: 0.34,
      },
    ],
  },
];

const VIEWS = [
  { label: '全身', yaw: 0.28, pitch: 0.06, zoom: 1.0 },
  { label: '背面', yaw: Math.PI - 0.16, pitch: 0.06, zoom: 1.0 },
  { label: '侧面', yaw: Math.PI / 2 - 0.05, pitch: 0.05, zoom: 1.02 },
  { label: '细节', yaw: 0.18, pitch: 0.1, zoom: 1.72 },
];

type FaceItem = {
  pts: Vec3[];
  z: number;
  fill: string;
  stroke?: string;
  lineWidth?: number;
};

type LineItem = {
  pts: Vec3[];
  z: number;
  color: string;
  width: number;
  dash?: number[];
};

const SKIN_MANNEQUIN: RGB = [226, 214, 200];
const WHITE_TEE: RGB = [238, 236, 230];
const DARK_SOLE: RGB = [34, 34, 36];
const BRASS: RGB = [208, 174, 108];

export function Showcase3dFashion() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { shouldAnimate } = useRafVisibility(canvasRef);
  const [outfitId, setOutfitId] = useState<OutfitId>('denim');
  const [colorIdx, setColorIdx] = useState(0);
  const [wire, setWire] = useState(false);
  const [autoSpin, setAutoSpin] = useState(true);
  const [activeView, setActiveView] = useState(0);

  const camRef = useRef({
    yaw: 0.28,
    pitch: 0.06,
    zoom: 1.0,
    tYaw: 0.28,
    tPitch: 0.06,
    tZoom: 1.0,
    dragging: false,
    lx: 0,
    ly: 0,
  });

  const outfit = OUTFITS.find((o) => o.id === outfitId) ?? OUTFITS[0];
  const color = outfit.colorways[colorIdx] ?? outfit.colorways[0];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const handleOutfit = outfit;
    const handleColor = color;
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
      cam.yaw = lerp(cam.yaw, cam.tYaw, 0.14);
      cam.pitch = lerp(cam.pitch, cam.tPitch, 0.14);
      cam.zoom = lerp(cam.zoom, cam.tZoom, 0.14);

      const cy = Math.cos(cam.yaw);
      const sy = Math.sin(cam.yaw);
      const cp = Math.cos(cam.pitch);
      const sp = Math.sin(cam.pitch);

      const bg = ctx.createRadialGradient(w * 0.5, h * 0.28, w * 0.04, w * 0.5, h * 0.52, Math.max(w, h) * 0.85);
      bg.addColorStop(0, '#f4f1ec');
      bg.addColorStop(0.55, '#e2ddd4');
      bg.addColorStop(1, '#c7c1b7');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const halo = ctx.createRadialGradient(w * 0.5, h * 0.08, 10, w * 0.5, h * 0.12, w * 0.42);
      halo.addColorStop(0, 'rgba(255,255,255,0.72)');
      halo.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, h * 0.48);

      const unitScale = Math.min(w, h) * 0.255 * cam.zoom;
      const yShift = cam.zoom > 1.3 ? h * 0.24 : h * 0.025;
      const proj = makeProjector(w * 0.5, h * 0.52 + yShift, unitScale, 6.2);
      const keyDir = norm3(0.42, 0.62, 0.68);
      const rimDir = norm3(-0.72, 0.38, -0.58);

      const faces: FaceItem[] = [];
      const lines: LineItem[] = [];
      const xf = (p: Vec3): Vec3 => rotYawPitch(p, cy, sy, cp, sp);

      const pushQuad = (
        pts3: [Vec3, Vec3, Vec3, Vec3],
        base: RGB,
        opts: { roughness?: number; clearcoat?: number; stroke?: string; zBias?: number; doubleSided?: boolean; rim?: number } = {}
      ) => {
        const rp = pts3.map(xf) as [Vec3, Vec3, Vec3, Vec3];
        const n = faceNormal(rp[0], rp[1], rp[2]);
        if (!opts.doubleSided && n[2] < -0.15) return;
        const nn: Vec3 = n[2] < 0 ? [-n[0], -n[1], -n[2]] : n;
        const pp = rp.map(proj);
        const z = (rp[0][2] + rp[1][2] + rp[2][2] + rp[3][2]) * 0.25 + (opts.zBias ?? 0);
        const fill = shadePbr(nn, base, {
          keyDir,
          rimDir,
          ambient: 0.34,
          keyStrength: 0.68,
          rimStrength: opts.rim ?? 0.28,
          roughness: opts.roughness ?? handleColor.roughness,
          clearcoat: opts.clearcoat ?? handleColor.clearcoat ?? 0,
          hemiSky: [248, 244, 236],
          hemiGround: [120, 112, 102],
          hemiStrength: 0.16,
        });
        faces.push({
          pts: pp,
          z,
          fill: wire ? 'rgba(255,255,255,0.08)' : fill,
          stroke: wire ? 'rgba(40,48,60,0.45)' : opts.stroke,
          lineWidth: wire ? 0.6 : 0.4,
        });
      };

      const pushLine = (pts3: Vec3[], colorStr: string, width = 1.2, dash?: number[], zBias = 0.03) => {
        const rp = pts3.map(xf);
        const avgZ = rp.reduce((s, p) => s + p[2], 0) / rp.length + zBias;
        lines.push({ pts: rp.map(proj), z: avgZ, color: colorStr, width, dash });
      };

      const pushTube = (
        rings: Vec3[][],
        base: RGB,
        opts: { roughness?: number; clearcoat?: number; closed?: boolean; zBias?: number; doubleSided?: boolean; rim?: number; capTop?: boolean; capBottom?: boolean; shadeFn?: (i: number, j: number) => RGB } = {}
      ) => {
        const closed = opts.closed !== false;
        const segs = rings[0].length;
        for (let i = 0; i < rings.length - 1; i++) {
          const rA = rings[i];
          const rB = rings[i + 1];
          const limit = closed ? segs : segs - 1;
          for (let j = 0; j < limit; j++) {
            const j2 = (j + 1) % segs;
            const c = opts.shadeFn ? opts.shadeFn(i, j) : base;
            pushQuad([rA[j], rA[j2], rB[j2], rB[j]], c, {
              roughness: opts.roughness,
              clearcoat: opts.clearcoat,
              zBias: opts.zBias,
              doubleSided: opts.doubleSided,
              rim: opts.rim,
            });
          }
        }
        if (opts.capTop) {
          const r0 = rings[0];
          const cy0 = r0[0][1];
          const cx0 = r0.reduce((s, p) => s + p[0], 0) / r0.length;
          const cz0 = r0.reduce((s, p) => s + p[2], 0) / r0.length;
          for (let j = 0; j < segs; j++) {
            const j2 = (j + 1) % segs;
            pushQuad([r0[j2], r0[j], [cx0, cy0, cz0], [cx0, cy0, cz0]], base, { roughness: opts.roughness, zBias: opts.zBias, doubleSided: true });
          }
        }
        if (opts.capBottom) {
          const r1 = rings[rings.length - 1];
          const cy1 = r1[0][1];
          const cx1 = r1.reduce((s, p) => s + p[0], 0) / r1.length;
          const cz1 = r1.reduce((s, p) => s + p[2], 0) / r1.length;
          for (let j = 0; j < segs; j++) {
            const j2 = (j + 1) % segs;
            pushQuad([r1[j], r1[j2], [cx1, cy1, cz1], [cx1, cy1, cz1]], base, { roughness: opts.roughness, zBias: opts.zBias, doubleSided: true });
          }
        }
      };

      const ovalRing = (cx: number, y: number, cz: number, rx: number, rz: number, segs: number, deform?: (ang: number) => number): Vec3[] => {
        const pts: Vec3[] = [];
        for (let i = 0; i < segs; i++) {
          const ang = (i / segs) * Math.PI * 2;
          const d = deform ? deform(ang) : 1;
          pts.push([cx + Math.sin(ang) * rx * d, y, cz + Math.cos(ang) * rz * d]);
        }
        return pts;
      };

      // ---- 1. Studio Plinth + Contact Shadows ----
      const plinthY = -1.62;
      pushTube([ovalRing(0, plinthY, 0, 1.18, 1.18, 36), ovalRing(0, plinthY - 0.05, 0, 1.24, 1.24, 36), ovalRing(0, plinthY - 0.16, 0, 1.26, 1.26, 36)], [216, 210, 200], { roughness: 0.45, clearcoat: 0.12, capTop: true, zBias: -0.6 });

      const shadowScr = proj(xf([0, plinthY - 0.17, 0]));
      const sGrad = ctx.createRadialGradient(shadowScr[0], shadowScr[1], unitScale * 0.25, shadowScr[0], shadowScr[1], unitScale * 1.48);
      sGrad.addColorStop(0, 'rgba(38,34,30,0.34)');
      sGrad.addColorStop(0.6, 'rgba(38,34,30,0.12)');
      sGrad.addColorStop(1, 'rgba(38,34,30,0)');
      ctx.fillStyle = sGrad;
      ctx.beginPath();
      ctx.ellipse(shadowScr[0], shadowScr[1], unitScale * 1.48, unitScale * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();

      // ---- 2. Sculpted Mannequin Body ----
      const headRings: Vec3[][] = [];
      for (let i = 0; i <= 12; i++) {
        const v = i / 12;
        const phi = v * Math.PI;
        const sinP = Math.sin(phi);
        const jawTaper = v > 0.62 ? 1 - (v - 0.62) * 0.38 : 1;
        headRings.push(ovalRing(0, 1.32 + Math.cos(phi) * 0.22, 0.01 + (v > 0.6 ? 0.012 : 0), 0.132 * sinP * jawTaper, 0.155 * sinP * (v > 0.5 ? 0.96 : 1), 22));
      }
      pushTube(headRings, SKIN_MANNEQUIN, { roughness: 0.42, clearcoat: 0.16, rim: 0.36 });
      pushTube([ovalRing(0, 1.15, 0, 0.068, 0.072, 18), ovalRing(0, 1.04, 0, 0.072, 0.076, 18), ovalRing(0, 0.92, 0, 0.095, 0.095, 18)], SKIN_MANNEQUIN, { roughness: 0.45, clearcoat: 0.1 });

      for (const side of [-1, 1]) {
        const wx = side * 0.415;
        pushTube([ovalRing(wx, -0.05, 0.065, 0.036, 0.032, 10), ovalRing(wx - side * 0.015, -0.14, 0.082, 0.04, 0.022, 10), ovalRing(wx - side * 0.022, -0.22, 0.092, 0.024, 0.014, 10)], SKIN_MANNEQUIN, { roughness: 0.44, capBottom: true });
      }

      const drawShoe = (side: number, shoeCol: RGB, chunky = false) => {
        const sx = side * 0.165;
        const soleH = chunky ? 0.075 : 0.045;
        const toeZ = chunky ? 0.27 : 0.24;
        const rSoleTop = ovalRing(sx, -1.62 + soleH, 0.075, chunky ? 0.088 : 0.076, toeZ * 0.65, 16, (a) => (Math.cos(a) > 0 ? 1.15 : 0.86));
        const rSoleBot = ovalRing(sx, -1.62, 0.075, chunky ? 0.094 : 0.08, toeZ * 0.68, 16, (a) => (Math.cos(a) > 0 ? 1.16 : 0.86));
        pushTube([ovalRing(sx, -1.42, -0.01, 0.066, 0.072, 14), ovalRing(sx, -1.52, 0.05, 0.074, 0.115, 14), rSoleTop], shoeCol, { roughness: 0.36, clearcoat: 0.26 });
        pushTube([rSoleTop, rSoleBot], chunky ? [220, 218, 212] : DARK_SOLE, { roughness: 0.65, capBottom: true });
      };

      const drawSleeve = (side: number, col: RGB, cuffCol: RGB | null, opts: { puffy?: number; cuffRoll?: boolean; roughness?: number; clearcoat?: number; stripes?: boolean } = {}) => {
        const puff = opts.puffy ?? 1;
        const pts = [
          { x: side * 0.3, y: 0.83, z: -0.005, rx: 0.115 * puff, rz: 0.125 * puff },
          { x: side * 0.375, y: 0.62, z: -0.015, rx: 0.098 * puff, rz: 0.105 * puff },
          { x: side * 0.425, y: 0.39, z: -0.025, rx: 0.086 * puff, rz: 0.092 * puff },
          { x: side * 0.432, y: 0.18, z: 0.015, rx: 0.076 * puff, rz: 0.082 * puff },
          { x: side * 0.418, y: -0.01, z: 0.055, rx: 0.068 * puff, rz: 0.072 * puff },
          { x: side * 0.412, y: -0.065, z: 0.066, rx: 0.062 * puff, rz: 0.066 * puff },
        ];
        const rings = pts.map((p, idx) =>
          ovalRing(p.x, p.y, p.z, p.rx, p.rz, 14, (ang) => 1 + (idx === 2 ? Math.sin(ang * 3 + side) * 0.06 : Math.sin(ang * 2) * 0.025))
        );
        pushTube(rings, col, {
          roughness: opts.roughness ?? handleColor.roughness,
          clearcoat: opts.clearcoat ?? handleColor.clearcoat,
          shadeFn: (i, j) => {
            if (cuffCol && i === rings.length - 2) return cuffCol;
            if (opts.stripes && i % 2 === 0 && j % 2 === 0) return [col[0] + 10, col[1] + 10, col[2] + 10];
            return col;
          },
        });
        if (opts.cuffRoll) pushLine(rings[rings.length - 2], handleColor.stitch, 1.3, [3, 2], 0.02);
        if (opts.stripes) {
          pushLine(rings[2], handleColor.stitch, 1.5, undefined, 0.022);
          pushLine(rings[4], 'rgba(240,248,255,0.72)', 1.6, undefined, 0.025);
        }
      };

      const drawTrouserLeg = (side: number, col: RGB, wide: number, cargo = false, tuck = false) => {
        const legX = side * (0.145 + wide * 0.02);
        const r = (f: number) => ovalRing(legX + side * (f * 0.018), lerp(-0.08, -1.46, f), lerp(0, -0.01, f), lerp(0.148, tuck ? 0.072 : 0.112 + wide * 0.04, f), lerp(0.16, tuck ? 0.078 : 0.118 + wide * 0.04, f), 16, (a) => 1 + Math.sin(a * 2) * 0.04);
        const rings = [r(0), r(0.24), r(0.5), r(0.76), r(1)];
        pushTube(rings, col, { roughness: cargo ? 0.56 : 0.72 });
        if (handleOutfit.id === 'denim') {
          pushLine(rings.map((rg) => rg[side > 0 ? 4 : 12]), handleColor.stitch, 1.15, [3, 2], 0.02);
        }
        if (cargo) {
          const ox = side * 0.295;
          pushQuad([[ox, -0.32, 0.075], [ox, -0.32, -0.075], [ox + side * 0.02, -0.62, -0.075], [ox + side * 0.02, -0.62, 0.075]], [Math.max(0, col[0] - 8), Math.max(0, col[1] - 8), Math.max(0, col[2] - 8)], { roughness: 0.48, zBias: 0.03 });
          pushLine([[ox + side * 0.006, -0.38, 0.075], [ox + side * 0.006, -0.38, -0.075]], handleColor.stitch, 1.6, undefined, 0.04);
        }
      };

      const segs = 28;
      if (handleOutfit.id === 'denim') {
        pushTube([ovalRing(0, 0.91, 0.015, 0.13, 0.115, 20), ovalRing(0, 0.68, 0.02, 0.22, 0.14, 20)], WHITE_TEE, { roughness: 0.85, zBias: -0.02 });
        drawTrouserLeg(-1, handleColor.secondary, 0.35);
        drawTrouserLeg(1, handleColor.secondary, 0.35);
        drawShoe(-1, [66, 44, 30]);
        drawShoe(1, [66, 44, 30]);

        const jRings = [
          { y: 0.9, rx: 0.31, rz: 0.155 },
          { y: 0.72, rx: 0.315, rz: 0.185 },
          { y: 0.5, rx: 0.3, rz: 0.18 },
          { y: 0.28, rx: 0.295, rz: 0.175 },
          { y: 0.08, rx: 0.305, rz: 0.18 },
          { y: -0.04, rx: 0.312, rz: 0.182 },
        ].map((sl, si) => ovalRing(0, sl.y, 0, sl.rx, sl.rz, segs, (a) => 1 + Math.sin(a * 4 + si * 0.4) * 0.018));
        pushTube(jRings, handleColor.primary, { doubleSided: true });
        drawSleeve(-1, handleColor.primary, handleColor.primary, { puffy: 1.04, cuffRoll: true });
        drawSleeve(1, handleColor.primary, handleColor.primary, { puffy: 1.04, cuffRoll: true });
        pushTube([ovalRing(0, 0.96, -0.01, 0.145, 0.135, 22), ovalRing(0, 0.87, -0.01, 0.185, 0.155, 22)], handleColor.primary, { doubleSided: true, zBias: 0.04 });
        pushQuad([[-0.032, 0.87, 0.172], [0.032, 0.87, 0.172], [0.032, -0.04, 0.188], [-0.032, -0.04, 0.188]], handleColor.primary, { zBias: 0.035 });
        pushLine([[0, 0.86, 0.19], [0, -0.04, 0.205]], handleColor.stitch, 1.4, [3, 2], 0.05);
        for (let b = 0; b < 5; b++) {
          const by = lerp(0.76, 0.08, b / 4);
          pushQuad([[-0.016, by + 0.016, 0.2], [0.016, by + 0.016, 0.2], [0.016, by - 0.016, 0.2], [-0.016, by - 0.016, 0.2]], BRASS, { roughness: 0.22, clearcoat: 0.65, zBias: 0.06 });
        }
        [
          { x0: -0.22, x1: -0.09, y0: 0.64, y1: 0.44, z: 0.192 },
          { x0: -0.24, x1: -0.08, y0: 0.28, y1: 0.04, z: 0.192 },
          { x0: 0.08, x1: 0.24, y0: 0.28, y1: 0.04, z: 0.192 },
        ].forEach((pk) => {
          pushQuad([[pk.x0, pk.y0, pk.z], [pk.x1, pk.y0, pk.z], [pk.x1, pk.y1, pk.z], [pk.x0, pk.y1, pk.z]], handleColor.primary, { zBias: 0.04 });
          pushLine([[pk.x0, pk.y0, pk.z + 0.008], [pk.x0, pk.y1, pk.z + 0.008], [pk.x1, pk.y1, pk.z + 0.008], [pk.x1, pk.y0, pk.z + 0.008]], handleColor.stitch, 1.15, [2, 2], 0.05);
        });
        pushTube([ovalRing(0, -0.05, 0.01, 0.265, 0.165, 22), ovalRing(0, -0.1, 0.01, 0.265, 0.165, 22)], [58, 38, 24], { zBias: 0.015 });
      } else if (handleOutfit.id === 'trench') {
        drawTrouserLeg(-1, handleColor.secondary, -0.18);
        drawTrouserLeg(1, handleColor.secondary, -0.18);
        drawShoe(-1, [42, 34, 30]);
        drawShoe(1, [42, 34, 30]);

        const tRings = [
          { y: 0.9, rx: 0.3, rz: 0.155 },
          { y: 0.68, rx: 0.305, rz: 0.185 },
          { y: 0.36, rx: 0.255, rz: 0.158 },
          { y: 0.22, rx: 0.242, rz: 0.15 },
          { y: -0.05, rx: 0.3, rz: 0.185 },
          { y: -0.38, rx: 0.36, rz: 0.215 },
          { y: -0.74, rx: 0.42, rz: 0.248 },
          { y: -1.04, rx: 0.47, rz: 0.275 },
        ].map((sl, si) => ovalRing(0, sl.y, 0, sl.rx, sl.rz, segs, (a) => 1 + (si >= 4 ? Math.sin(a * 6) * 0.042 * ((si - 3) / 4) : Math.sin(a * 3) * 0.015)));
        pushTube(tRings, handleColor.primary, { doubleSided: true });
        drawSleeve(-1, handleColor.primary, null, { roughness: handleColor.roughness, clearcoat: handleColor.clearcoat });
        drawSleeve(1, handleColor.primary, null, { roughness: handleColor.roughness, clearcoat: handleColor.clearcoat });
        pushQuad([[-0.18, 0.92, 0.12], [-0.04, 0.88, 0.17], [-0.09, 0.56, 0.195], [-0.24, 0.68, 0.165]], handleColor.primary, { zBias: 0.045, doubleSided: true });
        pushQuad([[0.04, 0.88, 0.17], [0.18, 0.92, 0.12], [0.24, 0.68, 0.165], [0.09, 0.56, 0.195]], handleColor.primary, { zBias: 0.045, doubleSided: true });
        for (let r = 0; r < 4; r++) {
          const by = lerp(0.56, -0.02, r / 3);
          for (const bx of [-0.075, 0.075]) {
            pushQuad([[bx - 0.017, by + 0.017, 0.205], [bx + 0.017, by + 0.017, 0.205], [bx + 0.017, by - 0.017, 0.205], [bx - 0.017, by - 0.017, 0.205]], handleColor.accent, { roughness: 0.28, zBias: 0.06 });
          }
        }
        pushTube([ovalRing(0, 0.26, 0, 0.258, 0.168, 28), ovalRing(0, 0.18, 0, 0.258, 0.168, 28)], handleColor.primary, { zBias: 0.035 });
        pushQuad([[-0.038, 0.265, 0.185], [0.038, 0.265, 0.185], [0.038, 0.175, 0.185], [-0.038, 0.175, 0.185]], handleColor.accent, { roughness: 0.3, zBias: 0.065 });
        pushQuad([[-0.12, 0.19, 0.195], [-0.065, 0.19, 0.195], [-0.085, -0.22, 0.22], [-0.145, -0.22, 0.21]], handleColor.primary, { zBias: 0.055, doubleSided: true });
        pushQuad([[0.055, 0.19, 0.195], [0.105, 0.19, 0.195], [0.145, -0.18, 0.22], [0.085, -0.18, 0.21]], handleColor.primary, { zBias: 0.055, doubleSided: true });
        pushQuad([[-0.26, 0.86, -0.165], [0.26, 0.86, -0.165], [0.29, 0.5, -0.198], [-0.29, 0.5, -0.198]], handleColor.primary, { zBias: 0.04, doubleSided: true });
        pushTube([ovalRing(0, 0.99, 0.01, 0.086, 0.088, 18), ovalRing(0, 0.82, 0.01, 0.115, 0.105, 18)], handleColor.secondary, { roughness: 0.82, zBias: -0.01 });
      } else if (handleOutfit.id === 'knit') {
        for (const side of [-1, 1]) {
          const lx = side * 0.145;
          pushTube([ovalRing(lx, -0.72, 0, 0.082, 0.086, 14), ovalRing(lx, -1.1, -0.01, 0.072, 0.078, 14), ovalRing(lx, -1.42, -0.01, 0.054, 0.058, 14)], SKIN_MANNEQUIN, { roughness: 0.42 });
        }
        drawShoe(-1, [62, 42, 34]);
        drawShoe(1, [62, 42, 34]);
        pushTube([ovalRing(0, 0.96, 0, 0.09, 0.09, 18), ovalRing(0, 0.24, 0, 0.22, 0.14, 20)], handleColor.secondary, { roughness: 0.78, zBias: -0.02 });
        const pleatSegs = 48;
        const skRings: Vec3[][] = [];
        for (let s = 0; s <= 5; s++) {
          const t = s / 5;
          const y = lerp(0.24, -0.8, t);
          const rx = lerp(0.225, 0.46, t);
          const rz = lerp(0.155, 0.34, t);
          const amp = lerp(0.025, 0.088, t);
          const ring: Vec3[] = [];
          for (let i = 0; i < pleatSegs; i++) {
            const ang = (i / pleatSegs) * Math.PI * 2;
            const d = 1 + (i % 2 === 0 ? amp : -amp * 0.78);
            ring.push([Math.sin(ang) * rx * d, y, Math.cos(ang) * rz * d]);
          }
          skRings.push(ring);
        }
        pushTube(skRings, handleColor.secondary, {
          roughness: 0.68,
          doubleSided: true,
          shadeFn: (_i, j) => (j % 2 === 0 ? handleColor.secondary : [Math.max(0, handleColor.secondary[0] - 18), Math.max(0, handleColor.secondary[1] - 16), Math.max(0, handleColor.secondary[2] - 14)]),
        });
        const kRings = [
          { y: 0.88, rx: 0.32, rz: 0.16 },
          { y: 0.68, rx: 0.315, rz: 0.188 },
          { y: 0.46, rx: 0.285, rz: 0.175 },
          { y: 0.25, rx: 0.268, rz: 0.165 },
        ].map((sl) => ovalRing(0, sl.y, 0, sl.rx, sl.rz, segs, (a) => 1 + Math.sin(a * 14) * 0.012));
        pushTube(kRings, handleColor.primary, {
          doubleSided: true,
          roughness: 0.88,
          shadeFn: (_i, j) => (j % 2 === 0 ? handleColor.primary : [Math.max(0, handleColor.primary[0] - 12), Math.max(0, handleColor.primary[1] - 10), Math.max(0, handleColor.primary[2] - 8)]),
        });
        drawSleeve(-1, handleColor.primary, handleColor.primary, { puffy: 1.15, roughness: 0.88, stripes: true });
        drawSleeve(1, handleColor.primary, handleColor.primary, { puffy: 1.15, roughness: 0.88, stripes: true });
        for (let b = 0; b < 4; b++) {
          const by = lerp(0.62, 0.3, b / 3);
          pushQuad([[-0.014, by + 0.014, 0.195], [0.014, by + 0.014, 0.195], [0.014, by - 0.014, 0.195], [-0.014, by - 0.014, 0.195]], handleColor.accent, { roughness: 0.18, clearcoat: 0.8, zBias: 0.06 });
        }
        pushLine(kRings[kRings.length - 1], handleColor.stitch, 1.5, [2, 3], 0.04);
      } else {
        drawTrouserLeg(-1, handleColor.secondary, 0.3, true, true);
        drawTrouserLeg(1, handleColor.secondary, 0.3, true, true);
        drawShoe(-1, [48, 52, 56], true);
        drawShoe(1, [48, 52, 56], true);
        const hRings = [
          { y: 0.9, rx: 0.32, rz: 0.165 },
          { y: 0.72, rx: 0.33, rz: 0.195 },
          { y: 0.46, rx: 0.315, rz: 0.19 },
          { y: 0.18, rx: 0.31, rz: 0.185 },
          { y: -0.02, rx: 0.325, rz: 0.192 },
        ].map((sl, si) => ovalRing(0, sl.y, 0, sl.rx, sl.rz, segs, (a) => 1 + Math.sin(a * 5 + si * 0.6) * 0.018));
        pushTube(hRings, handleColor.primary, { doubleSided: true, roughness: handleColor.roughness, clearcoat: handleColor.clearcoat });
        drawSleeve(-1, handleColor.primary, handleColor.primary, { puffy: 1.08, roughness: handleColor.roughness, clearcoat: handleColor.clearcoat, stripes: true });
        drawSleeve(1, handleColor.primary, handleColor.primary, { puffy: 1.08, roughness: handleColor.roughness, clearcoat: handleColor.clearcoat, stripes: true });
        pushTube([ovalRing(0, 1.03, 0.005, 0.125, 0.125, 22), ovalRing(0, 0.87, -0.01, 0.175, 0.16, 22)], handleColor.primary, { doubleSided: true, roughness: 0.32, clearcoat: 0.4, zBias: 0.04 });
        pushQuad([[-0.18, 0.98, -0.11], [0.18, 0.98, -0.11], [0.22, 0.72, -0.22], [-0.22, 0.72, -0.22]], handleColor.primary, { roughness: 0.3, clearcoat: 0.38, zBias: 0.04, doubleSided: true });
        pushLine([[0, 1.01, 0.145], [0, 0.84, 0.18], [0, 0.46, 0.205], [0, -0.02, 0.205]], handleColor.stitch, 2.8, undefined, 0.055);
        pushLine([[-0.22, 0.69, 0.178], [-0.08, 0.64, 0.202]], handleColor.stitch, 2.2, undefined, 0.055);
        pushLine([[0.22, 0.69, 0.178], [0.08, 0.64, 0.202]], handleColor.stitch, 2.2, undefined, 0.055);
        pushLine([[-0.29, 0.56, 0.12], [0, 0.49, 0.206], [0.29, 0.56, 0.12]], 'rgba(235,244,252,0.78)', 1.4, undefined, 0.05);
        pushLine(hRings[hRings.length - 1], handleColor.stitch, 1.6, [4, 2], 0.045);
      }

      faces.sort((a, b) => a.z - b.z);
      lines.sort((a, b) => a.z - b.z);

      for (const f of faces) {
        traceQuad(ctx, f.pts);
        ctx.fillStyle = f.fill;
        ctx.fill();
        if (f.stroke) {
          ctx.strokeStyle = f.stroke;
          ctx.lineWidth = f.lineWidth ?? 0.5;
          ctx.stroke();
        }
      }
      for (const l of lines) {
        ctx.beginPath();
        l.pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
        ctx.strokeStyle = l.color;
        ctx.lineWidth = l.width;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.setLineDash(l.dash ?? []);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      if (shouldAnimate) {
        raf = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [outfit, color, wire, autoSpin, shouldAnimate]);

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
    camRef.current.tPitch = clamp(camRef.current.tPitch + dy * 0.008, -0.35, 0.55);
  };
  const onPointerUp = () => {
    camRef.current.dragging = false;
  };
  const onWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    camRef.current.tZoom = clamp(camRef.current.tZoom - e.deltaY * 0.0012, 0.78, 2.05);
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#ddd7ce] text-stone-900 select-none">
      <canvas
        ref={canvasRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={onWheel}
        className="block h-full w-full cursor-grab touch-none active:cursor-grabbing"
      />

      <div className="pointer-events-none absolute top-3 left-3 max-w-[68%] rounded-xl border border-white/60 bg-white/75 px-3 py-2 shadow-sm backdrop-blur-md">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.14em] text-stone-500 uppercase">
          <Shirt className="h-3 w-3 text-stone-700" />
          <span>{outfit.tag}</span>
        </div>
        <div className="mt-0.5 text-xs font-bold leading-snug text-stone-900 sm:text-sm">
          {outfit.title}
        </div>
        <div className="text-[10px] text-stone-500">{outfit.subtitle}</div>
      </div>

      <div className="absolute top-3 right-3 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setWire((v) => !v)}
          className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-md transition ${
            wire ? 'border-stone-900 bg-stone-900 text-white' : 'border-white/70 bg-white/75 text-stone-700 hover:bg-white'
          }`}
        >
          <Layers className="h-3 w-3" />
          <span className="hidden sm:inline">{wire ? '实体' : '线框'}</span>
        </button>
        <button
          type="button"
          onClick={() => setAutoSpin((v) => !v)}
          aria-label="自动旋转"
          className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-md transition ${
            autoSpin ? 'border-stone-900 bg-stone-900 text-white' : 'border-white/70 bg-white/75 text-stone-700 hover:bg-white'
          }`}
        >
          <RotateCw className={`h-3 w-3 ${autoSpin ? 'animate-spin' : ''}`} style={{ animationDuration: '7s' }} />
        </button>
      </div>

      <div className="absolute inset-x-2.5 bottom-2.5 flex flex-col gap-2 rounded-2xl border border-white/70 bg-white/82 p-2.5 shadow-lg backdrop-blur-md sm:inset-x-3 sm:bottom-3 sm:p-3">
        <div className="flex items-center justify-between gap-2 overflow-x-auto pb-0.5">
          <div className="flex shrink-0 items-center gap-1">
            {OUTFITS.map((item) => {
              const active = item.id === outfitId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setOutfitId(item.id);
                    setColorIdx(0);
                  }}
                  className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                    active ? 'bg-stone-900 text-white shadow-sm' : 'bg-stone-200/75 text-stone-700 hover:bg-stone-300/80'
                  }`}
                >
                  {active && <Sparkles className="h-3 w-3 text-amber-300" />}
                  {item.shortLabel}
                </button>
              );
            })}
          </div>
          <div className="hidden shrink-0 items-center gap-2 text-[11px] text-stone-600 sm:flex">
            <span>{outfit.fabric}</span>
            <span className="font-bold text-stone-900">{outfit.price}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {outfit.colorways.map((sw, idx) => (
              <button
                key={sw.name}
                type="button"
                title={sw.name}
                onClick={() => setColorIdx(idx)}
                className={`h-5 w-5 rounded-full border transition ${
                  idx === colorIdx ? 'scale-110 border-stone-900 ring-2 ring-stone-900/20' : 'border-white shadow-sm hover:scale-105'
                }`}
                style={{ backgroundColor: sw.swatch }}
              />
            ))}
            <span className="ml-0.5 text-[11px] font-medium text-stone-700">{color.name}</span>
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
                  activeView === idx ? 'bg-stone-900 text-white' : 'bg-stone-200/70 text-stone-600 hover:bg-stone-300/75'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
export default Showcase3dFashion;
