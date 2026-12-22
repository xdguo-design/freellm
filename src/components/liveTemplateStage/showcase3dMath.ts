export type Vec3 = [number, number, number];
export type RGB = [number, number, number];

export function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function norm3(x: number, y: number, z: number): Vec3 {
  const len = Math.hypot(x, y, z) || 1;
  return [x / len, y / len, z / len];
}

export function dot3(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

export function rotYawPitch(v: Vec3, cy: number, sy: number, cp: number, sp: number): Vec3 {
  const x1 = v[0] * cy + v[2] * sy;
  const z1 = -v[0] * sy + v[2] * cy;
  return [x1, v[1] * cp - z1 * sp, v[1] * sp + z1 * cp];
}

export function makeProjector(ox: number, oy: number, scale: number, camZ: number) {
  return (p: Vec3): Vec3 => {
    const s = camZ / Math.max(0.8, camZ - p[2]);
    return [ox + p[0] * s * scale, oy - p[1] * s * scale, p[2]];
  };
}

export function faceNormal(r0: Vec3, r1: Vec3, r2: Vec3): Vec3 {
  const ux = r1[0] - r0[0];
  const uy = r1[1] - r0[1];
  const uz = r1[2] - r0[2];
  const vx = r2[0] - r0[0];
  const vy = r2[1] - r0[1];
  const vz = r2[2] - r0[2];
  return norm3(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
}

/**
 * Multi-light PBR-inspired shading returning RGB + specular/Fresnel sheen energy.
 * Uses a key light, cool rim light, hemisphere sky/ground bounce, and a clearcoat lobe.
 */
export function shadePbr(
  n: Vec3,
  base: RGB,
  opts: {
    keyDir: Vec3;
    rimDir?: Vec3;
    ambient?: number;
    keyStrength?: number;
    rimStrength?: number;
    rimColor?: RGB;
    specColor?: RGB;
    roughness?: number;
    clearcoat?: number;
    hemiSky?: RGB;
    hemiGround?: RGB;
    hemiStrength?: number;
    tint?: RGB;
  }
): string {
  const [nx, ny, nz] = n;
  const key = opts.keyDir;
  const rim = opts.rimDir ?? norm3(-0.68, 0.42, -0.58);
  const amb = opts.ambient ?? 0.28;
  const kStr = opts.keyStrength ?? 0.72;
  const rStr = opts.rimStrength ?? 0.32;
  const rough = opts.roughness ?? 0.45;
  const coat = opts.clearcoat ?? 0;
  const specCol = opts.specColor ?? [255, 255, 255];
  const rimCol = opts.rimColor ?? [210, 228, 255];
  const tint = opts.tint ?? [1, 1, 1];

  const ndl = Math.max(0, nx * key[0] + ny * key[1] + nz * key[2]);
  // Wrap diffuse slightly for softer studio falloff
  const wrapDiff = Math.max(0, (nx * key[0] + ny * key[1] + nz * key[2] + 0.22) / 1.22);
  const fresnel = Math.pow(1 - clamp(Math.abs(nz), 0, 1), 2.6);
  const rimDot = Math.max(0, nx * rim[0] + ny * rim[1] + nz * rim[2]);
  const rimEnergy = (rimDot * 0.55 + fresnel * 0.85) * rStr;

  // Half-vector with view = (0, 0, 1)
  const hx = key[0];
  const hy = key[1];
  const hz = key[2] + 1;
  const hLen = Math.hypot(hx, hy, hz) || 1;
  const ndh = Math.max(0, (nx * hx + ny * hy + nz * hz) / hLen);
  const shininess = 4 + (1 - rough) * 44;
  const spec = Math.pow(ndh, shininess) * (1 - rough * 0.7) * 0.48;
  const coatSpec = coat > 0 ? Math.pow(ndh, 54) * coat * 0.95 : 0;

  // Hemisphere bounce (sky from +Y, ground from -Y)
  const hemiT = ny * 0.5 + 0.5;
  const hSky = opts.hemiSky ?? [220, 232, 248];
  const hGnd = opts.hemiGround ?? [42, 38, 36];
  const hStr = opts.hemiStrength ?? 0.14;
  const br = hGnd[0] + (hSky[0] - hGnd[0]) * hemiT;
  const bg = hGnd[1] + (hSky[1] - hGnd[1]) * hemiT;
  const bb = hGnd[2] + (hSky[2] - hGnd[2]) * hemiT;

  const diffMix = amb + (wrapDiff * 0.55 + ndl * 0.45) * kStr;
  const r = clamp(Math.round((base[0] * diffMix + br * hStr + rimCol[0] * rimEnergy + specCol[0] * (spec + coatSpec)) * tint[0]), 0, 255);
  const g = clamp(Math.round((base[1] * diffMix + bg * hStr + rimCol[1] * rimEnergy + specCol[1] * (spec + coatSpec)) * tint[1]), 0, 255);
  const b = clamp(Math.round((base[2] * diffMix + bb * hStr + rimCol[2] * rimEnergy + specCol[2] * (spec + coatSpec)) * tint[2]), 0, 255);
  return `rgb(${r},${g},${b})`;
}

export function traceQuad(ctx: CanvasRenderingContext2D, p: Vec3[]) {
  ctx.beginPath();
  ctx.moveTo(p[0][0], p[0][1]);
  ctx.lineTo(p[1][0], p[1][1]);
  ctx.lineTo(p[2][0], p[2][1]);
  ctx.lineTo(p[3][0], p[3][1]);
  ctx.closePath();
}
