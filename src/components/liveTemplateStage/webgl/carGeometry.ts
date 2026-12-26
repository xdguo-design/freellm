import {
  MeshData,
  RGB,
  Vec3,
  buildBox,
  buildCylinderZ,
  buildDiscY,
  buildLoft,
  clamp,
  lerp,
} from './pbrEngine';

export interface CarPaintDef {
  name: string;
  swatch: string;
  body: RGB;
  metalness: number;
  roughness: number;
  clearcoat: number;
  caliper: RGB;
}

export const CAR_PAINTS: CarPaintDef[] = [
  { name: '星钛银灰', swatch: '#626c78', body: [0.32, 0.36, 0.42], metalness: 0.78, roughness: 0.22, clearcoat: 1.0, caliper: [0.85, 0.14, 0.14] },
  { name: '冰川量子蓝', swatch: '#2e6f9e', body: [0.10, 0.32, 0.56], metalness: 0.74, roughness: 0.2, clearcoat: 1.0, caliper: [0.92, 0.68, 0.12] },
  { name: '暗夜墨玉绿', swatch: '#1e4238', body: [0.06, 0.20, 0.15], metalness: 0.72, roughness: 0.21, clearcoat: 1.0, caliper: [0.88, 0.62, 0.18] },
  { name: '极光瓷白', swatch: '#e5e8ec', body: [0.76, 0.79, 0.83], metalness: 0.22, roughness: 0.16, clearcoat: 1.0, caliper: [0.82, 0.15, 0.14] },
];

interface ProfilePt {
  x: number;
  yBot: number;
  yBelt: number;
  yTop: number;
  wBot: number;
  wMid: number;
  wTop: number;
  glass?: boolean;
}

const KEYS: ProfilePt[] = [
  { x: -2.28, yBot: 0.17, yBelt: 0.34, yTop: 0.42, wBot: 0.62, wMid: 0.72, wTop: 0.58 },
  { x: -2.06, yBot: 0.15, yBelt: 0.46, yTop: 0.62, wBot: 0.84, wMid: 0.94, wTop: 0.80 },
  { x: -1.68, yBot: 0.15, yBelt: 0.56, yTop: 0.74, wBot: 0.94, wMid: 1.02, wTop: 0.88 },
  { x: -1.20, yBot: 0.15, yBelt: 0.60, yTop: 0.79, wBot: 0.95, wMid: 1.01, wTop: 0.86 },
  { x: -0.68, yBot: 0.15, yBelt: 0.64, yTop: 0.84, wBot: 0.93, wMid: 0.98, wTop: 0.78 },
  { x: -0.18, yBot: 0.15, yBelt: 0.66, yTop: 1.18, wBot: 0.93, wMid: 0.97, wTop: 0.66, glass: true },
  { x: 0.36, yBot: 0.15, yBelt: 0.69, yTop: 1.25, wBot: 0.94, wMid: 0.99, wTop: 0.64, glass: true },
  { x: 0.94, yBot: 0.15, yBelt: 0.72, yTop: 1.15, wBot: 0.97, wMid: 1.06, wTop: 0.66, glass: true },
  { x: 1.48, yBot: 0.17, yBelt: 0.75, yTop: 0.93, wBot: 0.96, wMid: 1.06, wTop: 0.74, glass: true },
  { x: 1.94, yBot: 0.21, yBelt: 0.72, yTop: 0.85, wBot: 0.90, wMid: 0.96, wTop: 0.78 },
  { x: 2.24, yBot: 0.27, yBelt: 0.64, yTop: 0.77, wBot: 0.76, wMid: 0.84, wTop: 0.70 },
];

function sampleStation(t: number): ProfilePt {
  const f = clamp(t, 0, 1) * (KEYS.length - 1);
  const i = Math.min(Math.floor(f), KEYS.length - 2);
  const u = f - i;
  const s = u * u * (3 - 2 * u); // smoothstep interpolation
  const a = KEYS[i];
  const b = KEYS[i + 1];
  return {
    x: lerp(a.x, b.x, u),
    yBot: lerp(a.yBot, b.yBot, s),
    yBelt: lerp(a.yBelt, b.yBelt, s),
    yTop: lerp(a.yTop, b.yTop, s),
    wBot: lerp(a.wBot, b.wBot, s),
    wMid: lerp(a.wMid, b.wMid, s),
    wTop: lerp(a.wTop, b.wTop, s),
    glass: a.glass && b.glass,
  };
}

/** Smoothly arch side clearance around front & rear wheel wells so tires never look boxed-in. */
function wheelArchLift(x: number, y: number): number {
  const dF = Math.abs(x + 1.36);
  const dR = Math.abs(x - 1.34);
  const d = Math.min(dF, dR);
  if (d < 0.44 && y < 0.66) {
    const t = Math.sqrt(Math.max(0, 1 - (d / 0.44) ** 2));
    return t * 0.14;
  }
  return 0;
}

export function buildCarScene(paint: CarPaintDef, night: boolean): MeshData[] {
  const meshes: MeshData[] = [];

  // 1. Studio reflective turntable floor
  meshes.push({
    ...buildDiscY(0, 0, 0, 4.1, 64),
    material: {
      color: night ? [0.055, 0.068, 0.088] : [0.76, 0.79, 0.84],
      metalness: night ? 0.35 : 0.1,
      roughness: night ? 0.24 : 0.42,
      clearcoat: night ? 0.75 : 0.35,
      grid: night ? 1.0 : 0.4,
    },
  });

  // 2. Sculpted high-station fastback body loft (36 longitudinal stations × 18 smooth cross-section points)
  const stations: ProfilePt[] = [];
  const N = 36;
  for (let i = 0; i <= N; i++) stations.push(sampleStation(i / N));

  const bodyRings: Vec3[][] = [];
  const glassRings: Vec3[][] = [];
  for (const s of stations) {
    const crown = 0.045;
    const archY = wheelArchLift(s.x, s.yBot);
    const ring: Vec3[] = [];
    // Cross-section runs counter-clockwise around the car body for outward smooth normals
    const pts: [number, number][] = [
      [s.yBot, -s.wBot * 0.5],
      [s.yBot + archY * 0.65, -s.wBot * 0.96],
      [lerp(s.yBot, s.yBelt, 0.48), -s.wMid * 1.02],
      [s.yBelt, -s.wMid],
      [lerp(s.yBelt, s.yTop, 0.58), -lerp(s.wMid, s.wTop, 0.56)],
      [s.yTop, -s.wTop * 0.92],
      [s.yTop + crown * 0.85, -s.wTop * 0.42],
      [s.yTop + crown, 0],
      [s.yTop + crown * 0.85, s.wTop * 0.42],
      [s.yTop, s.wTop * 0.92],
      [lerp(s.yBelt, s.yTop, 0.58), lerp(s.wMid, s.wTop, 0.56)],
      [s.yBelt, s.wMid],
      [lerp(s.yBot, s.yBelt, 0.48), s.wMid * 1.02],
      [s.yBot + archY * 0.65, s.wBot * 0.96],
      [s.yBot, s.wBot * 0.5],
    ];
    for (const [py, pz] of pts) ring.push([s.x, py, pz]);
    bodyRings.push(ring);

    // Smooth curved panoramic greenhouse sitting slightly proud of beltline
    if (s.x >= -0.66 && s.x <= 1.56) {
      const gx = clamp((s.x + 0.66) / 2.22, 0, 1);
      const lift = Math.sin(gx * Math.PI) * 0.015;
      glassRings.push([
        [s.x, s.yBelt + 0.05, -(s.wMid * 0.92)],
        [s.x, lerp(s.yBelt, s.yTop, 0.62) + lift, -(lerp(s.wMid, s.wTop, 0.56) + 0.008)],
        [s.x, s.yTop + lift + 0.012, -(s.wTop * 0.92)],
        [s.x, s.yTop + crown + lift + 0.015, 0],
        [s.x, s.yTop + lift + 0.012, s.wTop * 0.92],
        [s.x, lerp(s.yBelt, s.yTop, 0.62) + lift, lerp(s.wMid, s.wTop, 0.56) + 0.008],
        [s.x, s.yBelt + 0.05, s.wMid * 0.92],
      ]);
    }
  }

  meshes.push({
    ...buildLoft(bodyRings, true, true, true),
    material: {
      color: paint.body,
      metalness: paint.metalness,
      roughness: paint.roughness,
      clearcoat: paint.clearcoat,
      doubleSided: true,
    },
  });

  if (glassRings.length >= 2) {
    meshes.push({
      ...buildLoft(glassRings, false, false, false),
      material: {
        color: night ? [0.04, 0.07, 0.11] : [0.09, 0.14, 0.20],
        metalness: 0.9,
        roughness: 0.05,
        clearcoat: 1.0,
        alpha: 0.92,
        doubleSided: true,
      },
    });
  }

  // 3. Aero carbon front splitter, side skirts & rear ducktail wing
  meshes.push({
    ...buildBox(-2.36, 0.125, -0.78, -1.96, 0.165, 0.78),
    material: { color: [0.06, 0.07, 0.085], metalness: 0.35, roughness: 0.3, clearcoat: 0.6 },
  });
  for (const side of [-1, 1]) {
    meshes.push({
      ...buildBox(-1.02, 0.13, side * 0.94, 1.02, 0.18, side * 1.0),
      material: { color: [0.06, 0.07, 0.085], metalness: 0.35, roughness: 0.28, clearcoat: 0.6 },
    });
    // Aerodynamic wing mirrors
    meshes.push({
      ...buildBox(-0.62, 0.80, side * 0.84, -0.44, 0.89, side * 1.12),
      material: { color: paint.body, metalness: paint.metalness, roughness: paint.roughness, clearcoat: 1.0 },
    });
  }
  // Rear ducktail spoiler
  meshes.push({
    ...buildBox(2.04, 0.79, -0.68, 2.30, 0.845, 0.68),
    material: { color: [0.05, 0.06, 0.075], metalness: 0.5, roughness: 0.22, clearcoat: 0.85 },
  });

  // 4. Full-width glowing Front LED DRL & Rear OLED Taillight bar
  const drlEm: RGB = night ? [0.85, 1.35, 1.75] : [0.35, 0.65, 0.85];
  const tailEm: RGB = night ? [1.75, 0.14, 0.10] : [0.95, 0.12, 0.10];
  meshes.push({
    ...buildBox(-2.30, 0.43, -0.62, -2.23, 0.468, 0.62),
    material: { color: [0.9, 0.97, 1.0], metalness: 0.1, roughness: 0.12, emissive: drlEm },
  });
  meshes.push({
    ...buildBox(2.21, 0.67, -0.68, 2.27, 0.715, 0.68),
    material: { color: [1.0, 0.22, 0.20], metalness: 0.1, roughness: 0.12, emissive: tailEm },
  });

  // 5. Four sculpted wheels (beveled tires, recessed alloy barrels, 5-twin spokes, painted calipers)
  const wheels: [number, number][] = [
    [-1.36, -0.96],
    [-1.36, 0.96],
    [1.34, -0.99],
    [1.34, 0.99],
  ];
  const wRad = 0.365;
  for (const [wx, wz] of wheels) {
    const side = wz > 0 ? 1 : -1;
    const zIn = wz - side * 0.135;
    const zOut = wz + side * 0.135;
    const spin = { axis: [0, 0, 1] as Vec3, pivot: [wx, wRad, wz] as Vec3, rate: 1 };

    // Dark wheel-well backing cylinder
    meshes.push({
      ...buildCylinderZ(wx, wRad, zIn - side * 0.04, zIn + side * 0.04, wRad * 1.06, 22),
      material: { color: [0.025, 0.028, 0.032], metalness: 0, roughness: 0.95 },
    });

    // Rubber tire
    meshes.push({
      ...buildCylinderZ(wx, wRad, Math.min(zIn, zOut), Math.max(zIn, zOut), wRad, 32),
      material: { color: [0.055, 0.058, 0.065], metalness: 0.04, roughness: 0.76 },
      dynamicSpin: spin,
    });

    // Brushed alloy outer rim disc
    const zRim = zOut + side * 0.008;
    meshes.push({
      ...buildCylinderZ(wx, wRad, Math.min(zRim - side * 0.015, zRim), Math.max(zRim - side * 0.015, zRim), wRad * 0.72, 28),
      material: { color: [0.16, 0.18, 0.21], metalness: 0.85, roughness: 0.28 },
      dynamicSpin: spin,
    });

    // Stationary performance brake caliper
    const calZ = zOut + side * 0.014;
    meshes.push({
      ...buildBox(wx - 0.14, wRad + 0.04, Math.min(calZ, calZ + side * 0.022), wx - 0.02, wRad + 0.18, Math.max(calZ, calZ + side * 0.022)),
      material: { color: paint.caliper, metalness: 0.4, roughness: 0.26, clearcoat: 0.75 },
    });

    // 10 crisp machined alloy spokes
    for (let s = 0; s < 5; s++) {
      const a = (s / 5) * Math.PI * 2;
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      const px = -dy * 0.024;
      const py = dx * 0.024;
      const r0 = 0.05;
      const r1 = wRad * 0.72;
      const spokeRingA: Vec3[] = [
        [wx + dx * r0 - px, wRad + dy * r0 - py, zOut + side * 0.016],
        [wx + dx * r0 + px, wRad + dy * r0 + py, zOut + side * 0.016],
        [wx + dx * r1 + px * 0.65, wRad + dy * r1 + py * 0.65, zOut + side * 0.016],
        [wx + dx * r1 - px * 0.65, wRad + dy * r1 - py * 0.65, zOut + side * 0.016],
      ];
      const spokeRingB: Vec3[] = spokeRingA.map((p) => [p[0], p[1], zOut + side * 0.036]);
      meshes.push({
        ...buildLoft([spokeRingA, spokeRingB], true, true, true),
        material: { color: [0.80, 0.84, 0.88], metalness: 0.94, roughness: 0.18, clearcoat: 0.6 },
        dynamicSpin: spin,
      });
    }
    // Center hub cap
    meshes.push({
      ...buildCylinderZ(wx, wRad, Math.min(zOut + side * 0.02, zOut + side * 0.044), Math.max(zOut + side * 0.02, zOut + side * 0.044), 0.068, 18),
      material: { color: [0.78, 0.82, 0.86], metalness: 0.95, roughness: 0.16 },
      dynamicSpin: spin,
    });
  }

  return meshes;
}
