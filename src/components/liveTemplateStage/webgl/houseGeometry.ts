import {
  MeshData,
  RGB,
  buildBox,
  buildSphere,
} from './pbrEngine';

export type HouseLightingMode = 'day' | 'dusk' | 'night';

export interface FacadeSpec {
  name: string;
  swatch: string;
  wall: RGB;
  slab: RGB;
  wood: RGB;
  stone: RGB;
}

export const FACADES: FacadeSpec[] = [
  { name: '暖白石灰石', swatch: '#ebe6dc', wall: [0.80, 0.77, 0.71], slab: [0.64, 0.61, 0.57], wood: [0.42, 0.24, 0.12], stone: [0.28, 0.27, 0.25] },
  { name: '极简清水灰', swatch: '#b9bec2', wall: [0.54, 0.57, 0.60], slab: [0.32, 0.34, 0.37], wood: [0.38, 0.22, 0.11], stone: [0.19, 0.20, 0.22] },
  { name: '侘寂沙岩', swatch: '#d8c5a8', wall: [0.70, 0.58, 0.44], slab: [0.48, 0.41, 0.31], wood: [0.32, 0.18, 0.09], stone: [0.30, 0.26, 0.21] },
];

export function buildHouseScene(facade: FacadeSpec, lighting: HouseLightingMode, cutaway: boolean): MeshData[] {
  const meshes: MeshData[] = [];
  const wallMat = { color: facade.wall, metalness: 0.0, roughness: 0.78, noise: 0.045 };
  const slabMat = { color: facade.slab, metalness: 0.04, roughness: 0.58, noise: 0.03 };
  const woodMat = { color: facade.wood, metalness: 0.02, roughness: 0.56, noise: 0.06 };
  const stoneMat = { color: facade.stone, metalness: 0.05, roughness: 0.68, noise: 0.05 };

  const lawnCol: RGB = lighting === 'night' ? [0.06, 0.12, 0.07] : lighting === 'dusk' ? [0.12, 0.20, 0.10] : [0.18, 0.34, 0.14];
  const waterCol: RGB = lighting === 'day' ? [0.08, 0.44, 0.62] : lighting === 'dusk' ? [0.10, 0.30, 0.46] : [0.04, 0.18, 0.34];
  const glassEm: RGB = lighting === 'day' ? [0, 0, 0] : lighting === 'dusk' ? [0.58, 0.36, 0.14] : [0.88, 0.56, 0.22];
  const glassCol: RGB = lighting === 'day' ? [0.22, 0.42, 0.58] : [0.85, 0.62, 0.34];
  const glassAlpha = lighting === 'day' ? 0.46 : 0.62;

  // 1. Stone plinth & courtyard lawn
  meshes.push({ ...buildBox(-4.2, -0.44, -3.5, 4.2, -0.34, 3.8), material: stoneMat });
  meshes.push({ ...buildBox(-4.15, -0.34, -3.45, 4.15, 0, 3.75), material: { color: lawnCol, metalness: 0, roughness: 0.92, noise: 0.08 } });

  // 2. Timber pool deck & real rippling infinity pool
  meshes.push({ ...buildBox(-3.55, 0.0, 1.25, 0.85, 0.065, 3.25), material: woodMat });
  // Pool recessed dark tile basin + animated water surface
  meshes.push({ ...buildBox(-3.22, 0.066, 1.52, 0.48, 0.072, 2.98), material: { color: [0.03, 0.14, 0.22], metalness: 0.1, roughness: 0.3 } });
  meshes.push({
    ...buildBox(-3.20, 0.076, 1.54, 0.46, 0.095, 2.96),
    material: {
      color: waterCol,
      metalness: 0.2,
      roughness: 0.06,
      clearcoat: 1.0,
      alpha: 0.84,
      water: 1.0,
    },
  });
  // Stepping stones to patio
  for (let s = 0; s < 4; s++) {
    meshes.push({ ...buildBox(1.38, 0.0, 1.45 + s * 0.56, 2.38, 0.055, 1.82 + s * 0.56), material: stoneMat });
  }
  // Poolside loungers
  for (const lx of [-2.85, -1.92]) {
    meshes.push({ ...buildBox(lx, 0.07, 0.88, lx + 0.56, 0.20, 1.40), material: { color: [0.85, 0.82, 0.76], metalness: 0, roughness: 0.82 } });
    meshes.push({ ...buildBox(lx + 0.04, 0.20, 0.90, lx + 0.52, 0.32, 1.06), material: { color: [0.76, 0.72, 0.66], metalness: 0, roughness: 0.86 } });
  }

  // 3. Ground floor structure + rich interior furnishings
  meshes.push({ ...buildBox(-2.8, 0, -2.15, 2.8, 0.15, 1.15), material: stoneMat });
  meshes.push({ ...buildBox(-2.65, 0.15, -1.95, 2.65, 0.19, 0.98), material: { color: [0.46, 0.30, 0.16], metalness: 0, roughness: 0.48 } });
  meshes.push({ ...buildBox(-2.72, 0.15, -2.1, 2.72, 1.56, -1.86), material: wallMat });
  meshes.push({ ...buildBox(-2.72, 0.15, -1.86, -2.48, 1.56, 0.98), material: wallMat });
  meshes.push({ ...buildBox(2.48, 0.15, -1.86, 2.72, 1.56, 0.98), material: wallMat });

  // Living room rug, L-sofa, walnut coffee table, kitchen island, dining table & floating staircase
  meshes.push({ ...buildBox(-2.02, 0.195, -0.78, -0.35, 0.215, 0.52), material: { color: [0.72, 0.67, 0.60], metalness: 0, roughness: 0.94 } });
  meshes.push({ ...buildBox(-1.98, 0.21, -1.48, -0.52, 0.56, -0.96), material: { color: [0.80, 0.76, 0.70], metalness: 0, roughness: 0.88 } });
  meshes.push({ ...buildBox(-1.98, 0.21, -0.96, -1.48, 0.56, 0.22), material: { color: [0.80, 0.76, 0.70], metalness: 0, roughness: 0.88 } });
  meshes.push({ ...buildBox(-1.26, 0.21, -0.62, -0.62, 0.37, 0.06), material: { color: [0.22, 0.13, 0.07], metalness: 0.05, roughness: 0.36, clearcoat: 0.3 } });
  meshes.push({ ...buildBox(0.32, 0.21, -1.52, 1.68, 0.60, -0.82), material: { color: [0.84, 0.82, 0.78], metalness: 0.06, roughness: 0.24, clearcoat: 0.55 } });
  meshes.push({ ...buildBox(0.65, 0.21, -0.15, 1.98, 0.55, 0.56), material: woodMat });
  for (let st = 0; st < 6; st++) {
    meshes.push({ ...buildBox(2.04, 0.20 + st * 0.22, -1.8 + st * 0.24, 2.46, 0.26 + st * 0.22, -1.52 + st * 0.24), material: woodMat });
  }

  // Interior warm glow strip on ceiling
  if (lighting !== 'day') {
    meshes.push({ ...buildBox(-2.2, 1.48, -1.6, 2.2, 1.54, 0.5), material: { color: [1, 0.86, 0.62], metalness: 0, roughness: 0.4, emissive: [0.9, 0.62, 0.28] } });
  }

  if (!cutaway) {
    // 1F Floor-to-ceiling tinted glass facade with dark mullions
    meshes.push({
      ...buildBox(-2.48, 0.18, 0.94, 2.48, 1.54, 0.99),
      material: { color: glassCol, metalness: 0.75, roughness: 0.06, clearcoat: 1.0, emissive: glassEm, alpha: glassAlpha },
    });
    for (const mx of [-1.25, 0, 1.25]) {
      meshes.push({ ...buildBox(mx - 0.028, 0.18, 0.93, mx + 0.028, 1.54, 1.01), material: { color: [0.09, 0.10, 0.12], metalness: 0.8, roughness: 0.3 } });
    }

    // 4. Cantilevered 2F slab & architectural cedar louvers
    meshes.push({ ...buildBox(-3.35, 1.54, -2.28, 3.25, 1.80, 1.52), material: slabMat });
    for (let s = 0; s < 8; s++) {
      meshes.push({ ...buildBox(-3.02 + s * 0.135, 1.80, 0.84, -2.95 + s * 0.135, 3.00, 0.94), material: woodMat });
    }
    meshes.push({ ...buildBox(-2.22, 1.80, -2.04, 2.62, 3.02, -1.80), material: wallMat });
    meshes.push({ ...buildBox(2.40, 1.80, -1.80, 2.62, 3.02, 0.58), material: wallMat });
    meshes.push({ ...buildBox(-2.22, 1.80, -1.80, -2.00, 3.02, 0.58), material: wallMat });
    meshes.push({ ...buildBox(-0.62, 1.81, -1.52, 0.92, 2.14, -0.34), material: { color: [0.85, 0.82, 0.77], metalness: 0, roughness: 0.86 } });
    meshes.push({
      ...buildBox(-2.0, 1.82, 0.54, 2.4, 2.98, 0.59),
      material: { color: glassCol, metalness: 0.75, roughness: 0.06, clearcoat: 1.0, emissive: glassEm, alpha: glassAlpha },
    });
    // Frameless glass balcony railing
    meshes.push({
      ...buildBox(-3.22, 1.80, 1.44, 3.12, 2.26, 1.48),
      material: { color: [0.65, 0.82, 0.95], metalness: 0.5, roughness: 0.06, clearcoat: 1.0, alpha: 0.30 },
    });
    // Overhanging roof slab + skylight
    meshes.push({ ...buildBox(-3.62, 2.98, -2.45, 3.52, 3.24, 1.24), material: slabMat });
    meshes.push({ ...buildBox(-1.05, 3.24, -1.12, 1.25, 3.32, 0.24), material: { color: [0.22, 0.44, 0.62], metalness: 0.8, roughness: 0.08, clearcoat: 1.0 } });
  } else {
    // Cutaway mode exposes 2F floor plan clearly
    meshes.push({ ...buildBox(-2.22, 1.62, -2.02, 2.62, 1.78, 0.58), material: { color: [0.58, 0.42, 0.26], metalness: 0, roughness: 0.5 } });
    meshes.push({ ...buildBox(-1.52, 1.78, -1.52, 0.22, 2.12, -0.34), material: { color: [0.88, 0.85, 0.80], metalness: 0, roughness: 0.84 } });
    meshes.push({ ...buildBox(0.92, 1.78, -1.46, 1.92, 2.14, -0.94), material: woodMat });
  }

  // 5. Organic multi-cluster sculpted trees (goodbye Minecraft boxes!)
  const leafDark: RGB = lighting === 'night' ? [0.05, 0.14, 0.08] : lighting === 'dusk' ? [0.10, 0.22, 0.10] : [0.12, 0.30, 0.11];
  const leafLight: RGB = lighting === 'night' ? [0.08, 0.19, 0.11] : lighting === 'dusk' ? [0.16, 0.29, 0.12] : [0.20, 0.42, 0.15];
  const addTree = (tx: number, tz: number, s: number) => {
    meshes.push({ ...buildBox(tx - 0.075 * s, 0, tz - 0.075 * s, tx + 0.075 * s, 0.96 * s, tz + 0.075 * s), material: { color: [0.22, 0.14, 0.08], metalness: 0, roughness: 0.9 } });
    meshes.push({ ...buildSphere(tx, 1.18 * s, tz, 0.62 * s, 0.48 * s, 0.60 * s, 12, 16), material: { color: leafDark, metalness: 0, roughness: 0.82 } });
    meshes.push({ ...buildSphere(tx + 0.28 * s, 1.38 * s, tz + 0.16 * s, 0.42 * s, 0.36 * s, 0.42 * s, 10, 14), material: { color: leafLight, metalness: 0, roughness: 0.82 } });
    meshes.push({ ...buildSphere(tx - 0.24 * s, 1.50 * s, tz - 0.14 * s, 0.40 * s, 0.34 * s, 0.40 * s, 10, 14), material: { color: leafLight, metalness: 0, roughness: 0.82 } });
  };
  addTree(-3.55, -2.18, 1.18);
  addTree(3.52, -1.92, 0.98);
  addTree(3.42, 1.88, 0.84);

  // Warm garden bollard lamps
  if (lighting !== 'day') {
    for (let b = 0; b < 3; b++) {
      const bz = 1.66 + b * 0.78;
      meshes.push({ ...buildBox(1.14, 0, bz, 1.22, 0.36, bz + 0.08), material: { color: [0.16, 0.16, 0.18], metalness: 0.6, roughness: 0.4 } });
      meshes.push({ ...buildSphere(1.18, 0.39, bz + 0.04, 0.055, 0.055, 0.055, 8, 10), material: { color: [1, 0.85, 0.55], metalness: 0, roughness: 0.2, emissive: [1.5, 0.95, 0.35] } });
    }
  }

  return meshes;
}
