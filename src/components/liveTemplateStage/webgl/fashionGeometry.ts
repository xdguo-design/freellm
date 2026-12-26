import {
  MeshData,
  RGB,
  Vec3,
  buildLoft,
  buildSphere,
  lerp,
} from './pbrEngine';

export type OutfitId = 'denim' | 'trench' | 'knit' | 'tech';

export interface OutfitColorway {
  name: string;
  swatch: string;
  primary: RGB;
  secondary: RGB;
  accent: RGB;
  roughness: number;
  clearcoat: number;
  sheen: number;
}

export interface OutfitSpec {
  id: OutfitId;
  shortLabel: string;
  title: string;
  fabric: string;
  fit: string;
  price: string;
  colors: OutfitColorway[];
}

export const OUTFITS: OutfitSpec[] = [
  {
    id: 'denim',
    shortLabel: '牛仔工装',
    title: '复古赤耳丹宁工装套装',
    fabric: '14盎司原色赤耳牛仔',
    fit: '微廓形 · 直筒裤',
    price: '¥1,480',
    colors: [
      { name: '原色靛蓝', swatch: '#2e4a6e', primary: [0.10, 0.21, 0.36], secondary: [0.06, 0.12, 0.22], accent: [0.76, 0.56, 0.26], roughness: 0.78, clearcoat: 0, sheen: 0.32 },
      { name: '水洗炭灰', swatch: '#4b5057', primary: [0.18, 0.20, 0.23], secondary: [0.10, 0.11, 0.13], accent: [0.70, 0.66, 0.58], roughness: 0.8, clearcoat: 0, sheen: 0.3 },
      { name: '复古橄榄', swatch: '#4f5e46', primary: [0.19, 0.25, 0.16], secondary: [0.11, 0.14, 0.10], accent: [0.74, 0.58, 0.34], roughness: 0.78, clearcoat: 0, sheen: 0.3 },
    ],
  },
  {
    id: 'trench',
    shortLabel: '长款风衣',
    title: '双排扣廓形剪裁风衣',
    fabric: '高密防泼水棉斜纹',
    fit: '及小腿 · A字垂坠',
    price: '¥2,680',
    colors: [
      { name: '经典卡其', swatch: '#b89f7c', primary: [0.58, 0.45, 0.31], secondary: [0.10, 0.09, 0.08], accent: [0.22, 0.14, 0.08], roughness: 0.58, clearcoat: 0.12, sheen: 0.28 },
      { name: '燕麦暖灰', swatch: '#c9c2b6', primary: [0.64, 0.60, 0.54], secondary: [0.14, 0.13, 0.12], accent: [0.34, 0.28, 0.22], roughness: 0.62, clearcoat: 0.08, sheen: 0.3 },
      { name: '曜石深藏', swatch: '#27313d', primary: [0.06, 0.09, 0.13], secondary: [0.05, 0.06, 0.08], accent: [0.56, 0.46, 0.32], roughness: 0.52, clearcoat: 0.18, sheen: 0.26 },
    ],
  },
  {
    id: 'knit',
    shortLabel: '针织百褶',
    title: '粗针开衫 × 风琴百褶裙',
    fabric: '美利奴羊毛混纺',
    fit: '落肩短款 · 高腰百褶',
    price: '¥1,690',
    colors: [
      { name: '焦糖奶咖', swatch: '#9c6644', primary: [0.46, 0.23, 0.12], secondary: [0.76, 0.69, 0.58], accent: [0.85, 0.78, 0.66], roughness: 0.88, clearcoat: 0, sheen: 0.55 },
      { name: '雾蓝冰灰', swatch: '#7b93a8', primary: [0.30, 0.41, 0.51], secondary: [0.12, 0.14, 0.18], accent: [0.86, 0.88, 0.90], roughness: 0.86, clearcoat: 0, sheen: 0.52 },
      { name: '鼠尾草绿', swatch: '#7d8f7d', primary: [0.30, 0.38, 0.30], secondary: [0.72, 0.68, 0.60], accent: [0.88, 0.83, 0.74], roughness: 0.88, clearcoat: 0, sheen: 0.54 },
    ],
  },
  {
    id: 'tech',
    shortLabel: '机能冲锋',
    title: '三层压胶户外冲锋套装',
    fabric: '三层防风防水科技膜',
    fit: '立体袖肘 · 束脚工装',
    price: '¥2,290',
    colors: [
      { name: '冰川岩橙', swatch: '#37464f', primary: [0.12, 0.17, 0.21], secondary: [0.06, 0.07, 0.08], accent: [0.88, 0.30, 0.10], roughness: 0.36, clearcoat: 0.48, sheen: 0.18 },
      { name: '极光银白', swatch: '#cfd6dc', primary: [0.68, 0.72, 0.76], secondary: [0.09, 0.11, 0.13], accent: [0.08, 0.52, 0.78], roughness: 0.32, clearcoat: 0.55, sheen: 0.15 },
      { name: '暗夜墨绿', swatch: '#263a35', primary: [0.07, 0.14, 0.12], secondary: [0.06, 0.07, 0.07], accent: [0.58, 0.82, 0.18], roughness: 0.38, clearcoat: 0.42, sheen: 0.16 },
    ],
  },
];

function ovalRing(cx: number, y: number, cz: number, rx: number, rz: number, segs: number, deform?: (a: number) => number): Vec3[] {
  const out: Vec3[] = [];
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const d = deform ? deform(a) : 1;
    out.push([cx + Math.sin(a) * rx * d, y, cz + Math.cos(a) * rz * d]);
  }
  return out;
}

export function buildFashionScene(outfit: OutfitSpec, color: OutfitColorway): MeshData[] {
  const meshes: MeshData[] = [];
  const SKIN: RGB = [0.76, 0.67, 0.58];
  const CREAM_INNER: RGB = [0.84, 0.82, 0.78];

  // 1. Sculpted atelier stone plinth
  const plinthRings = [
    ovalRing(0, -1.62, 0, 1.08, 1.08, 48),
    ovalRing(0, -1.65, 0, 1.15, 1.15, 48),
    ovalRing(0, -1.78, 0, 1.18, 1.18, 48),
  ];
  meshes.push({
    ...buildLoft(plinthRings, true, true, true),
    material: { color: [0.78, 0.75, 0.70], metalness: 0.04, roughness: 0.42, clearcoat: 0.18, noise: 0.04 },
  });
  // Wide studio floor beneath plinth
  meshes.push({
    ...buildLoft([ovalRing(0, -1.785, 0, 6.2, 6.2, 48), ovalRing(0, -1.80, 0, 6.2, 6.2, 48)], true, true, false),
    material: { color: [0.72, 0.70, 0.66], metalness: 0.0, roughness: 0.68 },
  });

  // 2. Sculpted mannequin head, neck & hands
  meshes.push({
    ...buildSphere(0, 1.32, 0.01, 0.125, 0.18, 0.145, 18, 24),
    material: { color: SKIN, metalness: 0.02, roughness: 0.36, clearcoat: 0.22 },
  });
  meshes.push({
    ...buildLoft([
      ovalRing(0, 1.16, 0.0, 0.064, 0.068, 22),
      ovalRing(0, 1.03, 0.0, 0.068, 0.072, 22),
      ovalRing(0, 0.91, 0.0, 0.095, 0.095, 22),
    ], true, false, false),
    material: { color: SKIN, metalness: 0.02, roughness: 0.38, clearcoat: 0.18 },
  });

  const addHands = () => {
    for (const side of [-1, 1]) {
      meshes.push({
        ...buildSphere(side * 0.415, -0.14, 0.078, 0.036, 0.095, 0.022, 10, 14),
        material: { color: SKIN, metalness: 0.02, roughness: 0.38, clearcoat: 0.18 },
      });
    }
  };
  addHands();

  const addShoes = (shoeCol: RGB, soleCol: RGB, chunky = false) => {
    for (const side of [-1, 1]) {
      const sx = side * 0.165;
      const soleH = chunky ? 0.08 : 0.048;
      const rTop = ovalRing(sx, -1.62 + soleH, 0.075, chunky ? 0.09 : 0.076, chunky ? 0.17 : 0.155, 20, (a) => Math.cos(a) > 0 ? 1.18 : 0.85);
      const rBot = ovalRing(sx, -1.62, 0.075, chunky ? 0.096 : 0.08, chunky ? 0.176 : 0.16, 20, (a) => Math.cos(a) > 0 ? 1.18 : 0.85);
      meshes.push({
        ...buildLoft([
          ovalRing(sx, -1.42, -0.01, 0.066, 0.072, 18),
          ovalRing(sx, -1.52, 0.055, 0.074, 0.118, 18),
          rTop,
        ], true, false, false),
        material: { color: shoeCol, metalness: 0.05, roughness: 0.32, clearcoat: 0.36 },
      });
      meshes.push({
        ...buildLoft([rTop, rBot], true, false, true),
        material: { color: soleCol, metalness: 0.0, roughness: 0.72 },
      });
    }
  };

  const addSleeves = (col: RGB, puffy: number, roughness: number, clearcoat: number, sheen: number) => {
    for (const side of [-1, 1]) {
      const pts = [
        { x: side * 0.295, y: 0.83, z: -0.005, rx: 0.115 * puffy, rz: 0.125 * puffy },
        { x: side * 0.375, y: 0.62, z: -0.015, rx: 0.096 * puffy, rz: 0.104 * puffy },
        { x: side * 0.425, y: 0.39, z: -0.025, rx: 0.085 * puffy, rz: 0.092 * puffy },
        { x: side * 0.432, y: 0.18, z: 0.015, rx: 0.076 * puffy, rz: 0.082 * puffy },
        { x: side * 0.418, y: -0.01, z: 0.055, rx: 0.068 * puffy, rz: 0.072 * puffy },
        { x: side * 0.412, y: -0.065, z: 0.068, rx: 0.060 * puffy, rz: 0.064 * puffy },
      ];
      const rings = pts.map((p, idx) =>
        ovalRing(p.x, p.y, p.z, p.rx, p.rz, 20, (a) => 1 + Math.sin(a * 3 + idx * 0.8 + side) * 0.032)
      );
      meshes.push({
        ...buildLoft(rings, true, true, true),
        material: { color: col, metalness: 0.02, roughness, clearcoat, sheen, noise: 0.055, doubleSided: true },
      });
    }
  };

  const addTrousers = (col: RGB, wide: number, tuck = false) => {
    for (const side of [-1, 1]) {
      const legX = side * (0.145 + wide * 0.02);
      const rings = [0, 0.25, 0.5, 0.76, 1].map((f) =>
        ovalRing(
          legX + side * f * 0.018,
          lerp(-0.08, -1.45, f),
          lerp(0, -0.01, f),
          lerp(0.146, tuck ? 0.074 : 0.112 + wide * 0.04, f),
          lerp(0.158, tuck ? 0.08 : 0.118 + wide * 0.04, f),
          20,
          (a) => 1 + Math.sin(a * 2 + f * 3) * 0.035
        )
      );
      meshes.push({
        ...buildLoft(rings, true, true, true),
        material: { color: col, metalness: 0.02, roughness: 0.74, sheen: 0.28, noise: 0.05 },
      });
    }
  };

  const addButtons = (coords: Vec3[], col: RGB, r = 0.018) => {
    for (const [bx, by, bz] of coords) {
      meshes.push({
        ...buildSphere(bx, by, bz, r, r, r * 0.45, 8, 12),
        material: { color: col, metalness: 0.88, roughness: 0.22, clearcoat: 0.5 },
      });
    }
  };

  const clothMat = {
    color: color.primary,
    metalness: 0.02,
    roughness: color.roughness,
    clearcoat: color.clearcoat,
    sheen: color.sheen,
    noise: 0.06,
    doubleSided: true,
  };

  if (outfit.id === 'denim') {
    // Inner white tee neck
    meshes.push({
      ...buildLoft([ovalRing(0, 0.91, 0.015, 0.125, 0.11, 22), ovalRing(0, 0.68, 0.02, 0.21, 0.14, 22)], true),
      material: { color: CREAM_INNER, metalness: 0, roughness: 0.85, sheen: 0.3 },
    });
    addTrousers(color.secondary, 0.35);
    addShoes([0.20, 0.12, 0.08], [0.08, 0.08, 0.09]);
    const jRings = [
      { y: 0.90, rx: 0.31, rz: 0.158 },
      { y: 0.72, rx: 0.316, rz: 0.188 },
      { y: 0.48, rx: 0.30, rz: 0.18 },
      { y: 0.24, rx: 0.296, rz: 0.175 },
      { y: -0.04, rx: 0.312, rz: 0.184 },
    ].map((s, si) => ovalRing(0, s.y, 0, s.rx, s.rz, 32, (a) => 1 + Math.sin(a * 4 + si * 0.5) * 0.02));
    meshes.push({ ...buildLoft(jRings, true, true, true), material: clothMat });
    // Stand collar
    meshes.push({
      ...buildLoft([ovalRing(0, 0.96, -0.01, 0.145, 0.135, 24), ovalRing(0, 0.87, -0.01, 0.185, 0.158, 24)], true),
      material: clothMat,
    });
    addSleeves(color.primary, 1.05, color.roughness, color.clearcoat, color.sheen);
    addButtons([0, 1, 2, 3, 4].map((i) => [0, lerp(0.76, 0.08, i / 4), 0.188]), color.accent, 0.02);
  } else if (outfit.id === 'trench') {
    addTrousers(color.secondary, -0.15);
    addShoes([0.12, 0.09, 0.08], [0.06, 0.06, 0.07]);
    const tRings = [
      { y: 0.90, rx: 0.30, rz: 0.158 },
      { y: 0.68, rx: 0.308, rz: 0.188 },
      { y: 0.34, rx: 0.252, rz: 0.158 },
      { y: 0.20, rx: 0.242, rz: 0.152 },
      { y: -0.12, rx: 0.315, rz: 0.195 },
      { y: -0.52, rx: 0.388, rz: 0.232 },
      { y: -1.04, rx: 0.478, rz: 0.282 },
    ].map((s, si) => ovalRing(0, s.y, 0, s.rx, s.rz, 36, (a) => 1 + (si >= 4 ? Math.sin(a * 6) * 0.045 * ((si - 3) / 3) : Math.sin(a * 3) * 0.015)));
    meshes.push({ ...buildLoft(tRings, true, true, true), material: clothMat });
    // Sculpted waist belt
    meshes.push({
      ...buildLoft([ovalRing(0, 0.26, 0, 0.262, 0.172, 32), ovalRing(0, 0.18, 0, 0.262, 0.172, 32)], true),
      material: { ...clothMat, roughness: 0.48 },
    });
    meshes.push({
      ...buildSphere(0, 0.22, 0.176, 0.042, 0.042, 0.018, 8, 12),
      material: { color: color.accent, metalness: 0.65, roughness: 0.3 },
    });
    addSleeves(color.primary, 1.0, color.roughness, color.clearcoat, color.sheen);
    const btns: Vec3[] = [];
    for (let r = 0; r < 4; r++) {
      const by = lerp(0.58, -0.02, r / 3);
      btns.push([-0.075, by, 0.185], [0.075, by, 0.185]);
    }
    addButtons(btns, color.accent, 0.019);
  } else if (outfit.id === 'knit') {
    // Exposed legs below pleated midi skirt
    for (const side of [-1, 1]) {
      const lx = side * 0.145;
      meshes.push({
        ...buildLoft([
          ovalRing(lx, -0.74, 0, 0.08, 0.084, 18),
          ovalRing(lx, -1.12, -0.01, 0.07, 0.074, 18),
          ovalRing(lx, -1.43, -0.01, 0.052, 0.056, 18),
        ], true),
        material: { color: SKIN, metalness: 0.02, roughness: 0.38, clearcoat: 0.18 },
      });
    }
    addShoes([0.20, 0.13, 0.10], [0.08, 0.07, 0.07]);
    // 56-segment sculpted accordion pleated midi skirt
    const pleatSegs = 56;
    const skRings: Vec3[][] = [];
    for (let s = 0; s <= 6; s++) {
      const t = s / 6;
      const y = lerp(0.24, -0.82, t);
      const rx = lerp(0.225, 0.48, t);
      const rz = lerp(0.158, 0.35, t);
      const amp = lerp(0.028, 0.095, t);
      const ring: Vec3[] = [];
      for (let i = 0; i < pleatSegs; i++) {
        const ang = (i / pleatSegs) * Math.PI * 2;
        const d = 1 + (i % 2 === 0 ? amp : -amp * 0.8);
        ring.push([Math.sin(ang) * rx * d, y, Math.cos(ang) * rz * d]);
      }
      skRings.push(ring);
    }
    meshes.push({
      ...buildLoft(skRings, true, false, false),
      material: { color: color.secondary, metalness: 0.0, roughness: 0.72, sheen: 0.46, noise: 0.05, doubleSided: true },
    });
    // Ribbed merino cardigan
    const kRings = [
      { y: 0.88, rx: 0.32, rz: 0.162 },
      { y: 0.68, rx: 0.315, rz: 0.19 },
      { y: 0.46, rx: 0.285, rz: 0.175 },
      { y: 0.24, rx: 0.268, rz: 0.165 },
    ].map((s) => ovalRing(0, s.y, 0, s.rx, s.rz, 36, (a) => 1 + Math.sin(a * 16) * 0.015));
    meshes.push({ ...buildLoft(kRings, true, true, true), material: clothMat });
    addSleeves(color.primary, 1.15, color.roughness, 0, color.sheen);
    addButtons([0, 1, 2, 3].map((i) => [0, lerp(0.62, 0.30, i / 3), 0.19]), color.accent, 0.017);
  } else {
    // Alpine 3L hardshell jacket & tapered cargo trousers
    addTrousers(color.secondary, 0.28, true);
    addShoes([0.14, 0.15, 0.17], [0.76, 0.75, 0.72], true);
    const hRings = [
      { y: 0.90, rx: 0.32, rz: 0.168 },
      { y: 0.72, rx: 0.33, rz: 0.198 },
      { y: 0.44, rx: 0.315, rz: 0.19 },
      { y: 0.16, rx: 0.31, rz: 0.185 },
      { y: -0.02, rx: 0.326, rz: 0.194 },
    ].map((s, si) => ovalRing(0, s.y, 0, s.rx, s.rz, 32, (a) => 1 + Math.sin(a * 5 + si * 0.6) * 0.02));
    meshes.push({ ...buildLoft(hRings, true, true, true), material: clothMat });
    // High storm collar & sculpted hood
    meshes.push({
      ...buildLoft([ovalRing(0, 1.04, 0.0, 0.128, 0.128, 24), ovalRing(0, 0.87, -0.01, 0.178, 0.162, 24)], true),
      material: clothMat,
    });
    meshes.push({
      ...buildSphere(0, 0.90, -0.17, 0.19, 0.14, 0.11, 12, 16),
      material: clothMat,
    });
    addSleeves(color.primary, 1.08, color.roughness, color.clearcoat, color.sheen);
    // Waterproof contrast zipper strip
    meshes.push({
      ...buildLoft([
        [[-0.015, 1.02, 0.132], [0.015, 1.02, 0.132], [0.015, 1.02, 0.145], [-0.015, 1.02, 0.145]],
        [[-0.015, 0.46, 0.192], [0.015, 0.46, 0.192], [0.015, 0.46, 0.206], [-0.015, 0.46, 0.206]],
        [[-0.015, -0.02, 0.194], [0.015, -0.02, 0.194], [0.015, -0.02, 0.208], [-0.015, -0.02, 0.208]],
      ], true, true, true),
      material: { color: color.accent, metalness: 0.25, roughness: 0.28, clearcoat: 0.5 },
    });
  }

  return meshes;
}
