/**
 * Lightweight zero-dependency WebGL1 PBR studio engine.
 * Supports smooth vertex normals, hardware depth testing, analytic studio softbox IBL,
 * GGX specular, clearcoat, cloth sheen, animated water ripples, ACES filmic tone mapping,
 * and automatic resource cleanup.
 */

export type Vec3 = [number, number, number];
export type RGB = [number, number, number];

export interface PbrMaterial {
  color: RGB; // 0..1 linear-ish sRGB base color
  metalness: number; // 0..1
  roughness: number; // 0.04..1
  clearcoat?: number; // 0..1 (car paint / glass / wet stone)
  sheen?: number; // 0..1 (fabric / velvet / knitwear)
  emissive?: RGB; // 0..2 self-glow color
  alpha?: number; // 0..1
  water?: number; // >0 enables animated ripple normal perturbation
  grid?: number; // >0 enables subtle studio turntable radial rings
  noise?: number; // >0 subtle surface micro-grain / fabric weave
  doubleSided?: boolean;
}

export interface MeshData {
  positions: number[];
  normals: number[];
  indices: number[];
  material: PbrMaterial;
  transform?: number[]; // optional 4x4 column-major matrix
  dynamicSpin?: { axis: Vec3; pivot: Vec3; rate: number };
}

export interface GpuMesh {
  vbo: WebGLBuffer;
  nbo: WebGLBuffer;
  ibo: WebGLBuffer;
  count: number;
  material: PbrMaterial;
  transform: Float32Array;
  dynamicSpin?: { axis: Vec3; pivot: Vec3; rate: number };
}

export interface StudioLightEnv {
  bgTop: RGB;
  bgMid: RGB;
  bgBot: RGB;
  keyDir: Vec3;
  keyColor: RGB;
  keyIntensity: number;
  fillDir: Vec3;
  fillColor: RGB;
  fillIntensity: number;
  rimDir: Vec3;
  rimColor: RGB;
  rimIntensity: number;
  ambient: number;
  envIntensity: number;
  exposure: number;
  softboxStrength: number;
}

export const VERT_SRC = `
attribute vec3 aPos;
attribute vec3 aNor;

uniform mat4 uProj;
uniform mat4 uView;
uniform mat4 uModel;
uniform mat3 uNormalMat;

varying vec3 vWorldPos;
varying vec3 vNormal;

void main() {
  vec4 wp = uModel * vec4(aPos, 1.0);
  vWorldPos = wp.xyz;
  vNormal = normalize(uNormalMat * aNor);
  gl_Position = uProj * uView * wp;
}
`;

export const FRAG_SRC = `
precision highp float;

varying vec3 vWorldPos;
varying vec3 vNormal;

uniform vec3 uCamPos;
uniform vec3 uBaseColor;
uniform float uMetalness;
uniform float uRoughness;
uniform float uClearcoat;
uniform float uSheen;
uniform vec3 uEmissive;
uniform float uAlpha;
uniform float uWater;
uniform float uGrid;
uniform float uNoise;
uniform float uTime;

uniform vec3 uKeyDir;
uniform vec3 uKeyColor;
uniform float uKeyInt;
uniform vec3 uFillDir;
uniform vec3 uFillColor;
uniform float uFillInt;
uniform vec3 uRimDir;
uniform vec3 uRimColor;
uniform float uRimInt;
uniform float uAmbient;
uniform float uEnvInt;
uniform float uExposure;
uniform float uSoftbox;

const float PI = 3.14159265359;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec3 studioEnv(vec3 R, float rough) {
  float y = clamp(R.y, -1.0, 1.0);
  vec3 skyCol = mix(vec3(0.28, 0.34, 0.44), vec3(0.86, 0.92, 1.0), smoothstep(0.0, 0.85, y));
  vec3 gndCol = mix(vec3(0.09, 0.10, 0.12), vec3(0.22, 0.23, 0.25), smoothstep(-0.85, 0.0, y));
  vec3 env = mix(gndCol, skyCol, smoothstep(-0.08, 0.12, y));

  // Overhead studio softbox strip lights for crisp car-paint & glass reflections
  float sharpness = mix(28.0, 2.5, rough * rough);
  float overhead = pow(max(0.0, R.y), sharpness * 0.45) * smoothstep(0.25, 0.95, 1.0 - abs(R.z) * 1.45);
  float stripA = exp(-pow((R.x - 0.12) * 3.8, 2.0) - pow((R.y - 0.78) * 5.2, 2.0));
  float stripB = exp(-pow((R.x + 0.45) * 4.5, 2.0) - pow((R.y - 0.56) * 6.0, 2.0));
  float horizonBand = exp(-pow((R.y - 0.06) * mix(10.0, 2.6, rough), 2.0)) * 0.55;

  env += vec3(1.0, 0.98, 0.95) * (overhead * 1.35 + stripA * 2.2 + stripB * 1.25) * uSoftbox * (1.0 - rough * 0.65);
  env += vec3(0.85, 0.91, 1.0) * horizonBand * uSoftbox;
  return env * uEnvInt;
}

float D_GGX(float NdotH, float r) {
  float a = r * r;
  float a2 = a * a;
  float denom = NdotH * NdotH * (a2 - 1.0) + 1.0;
  return a2 / max(PI * denom * denom, 0.0001);
}

vec3 F_Schlick(float cosTheta, vec3 F0) {
  return F0 + (1.0 - F0) * pow(clamp(1.0 - cosTheta, 0.0, 1.0), 5.0);
}

vec3 acesToneMap(vec3 x) {
  float a = 2.51;
  float b = 0.03;
  float c = 2.43;
  float d = 0.59;
  float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

vec3 evalLight(vec3 N, vec3 V, vec3 L, vec3 lCol, float lInt, vec3 albedo, float rough, float metal, vec3 F0) {
  vec3 H = normalize(V + L);
  float NdotL = max(dot(N, L), 0.0);
  if (NdotL <= 0.0) return vec3(0.0);
  float NdotV = max(dot(N, V), 0.001);
  float NdotH = max(dot(N, H), 0.0);
  float HdotV = max(dot(H, V), 0.0);

  float D = D_GGX(NdotH, rough);
  vec3 F = F_Schlick(HdotV, F0);
  float k = (rough + 1.0);
  k = (k * k) / 8.0;
  float G = (NdotL / (NdotL * (1.0 - k) + k)) * (NdotV / (NdotV * (1.0 - k) + k));

  vec3 spec = (D * G * F) / max(4.0 * NdotV * NdotL, 0.001);
  vec3 kD = (1.0 - F) * (1.0 - metal);
  return (kD * albedo / PI + spec) * lCol * lInt * NdotL;
}

void main() {
  vec3 N = normalize(vNormal);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(uCamPos - vWorldPos);

  vec3 albedo = uBaseColor;

  if (uWater > 0.01) {
    float wx = vWorldPos.x * 3.8 + uTime * 1.1;
    float wz = vWorldPos.z * 4.2 - uTime * 0.85;
    float dx = cos(wx + sin(wz * 0.9)) * 0.065 + cos(vWorldPos.x * 8.1 - uTime * 1.7) * 0.025;
    float dz = sin(wz + cos(wx * 0.8)) * 0.065 + sin(vWorldPos.z * 7.4 + uTime * 1.4) * 0.025;
    N = normalize(N + vec3(dx, 0.0, dz) * uWater);
    float crest = smoothstep(0.5, 1.0, sin(wx * 0.8 + wz * 0.7));
    albedo = mix(albedo, vec3(0.52, 0.84, 0.95), crest * 0.14);
  }

  if (uNoise > 0.001) {
    float weave = sin(vWorldPos.x * 78.0) * sin(vWorldPos.y * 78.0) * 0.5 + 0.5;
    float g = (hash21(floor(vWorldPos.xz * 48.0 + vWorldPos.y * 24.0)) - 0.5) * 0.5 + (weave - 0.5) * 0.5;
    albedo *= 1.0 + g * uNoise;
  }

  if (uGrid > 0.01) {
    float r = length(vWorldPos.xz);
    float rings = smoothstep(0.03, 0.0, abs(fract(r * 1.25) - 0.5)) * smoothstep(3.9, 1.6, r);
    float softGlow = exp(-pow((r - 2.95) * 4.5, 2.0));
    albedo += vec3(0.08, 0.14, 0.22) * rings * uGrid * 0.45;
    albedo += vec3(0.16, 0.46, 0.72) * softGlow * uGrid * 0.35;
  }

  float rough = clamp(uRoughness, 0.04, 1.0);
  vec3 F0 = mix(vec3(0.04), albedo, uMetalness);

  vec3 col = vec3(0.0);
  col += evalLight(N, V, normalize(uKeyDir), uKeyColor, uKeyInt, albedo, rough, uMetalness, F0);
  col += evalLight(N, V, normalize(uFillDir), uFillColor, uFillInt, albedo, rough, uMetalness, F0);
  col += evalLight(N, V, normalize(uRimDir), uRimColor, uRimInt, albedo, rough, uMetalness, F0);

  // Environment IBL reflection
  vec3 R = reflect(-V, N);
  float NdotV = max(dot(N, V), 0.0);
  vec3 F_env = F0 + (max(vec3(1.0 - rough), F0) - F0) * pow(clamp(1.0 - NdotV, 0.0, 1.0), 5.0);
  vec3 envRefl = studioEnv(R, rough) * F_env;
  vec3 kD_env = (1.0 - F_env) * (1.0 - uMetalness);
  col += kD_env * albedo * uAmbient + envRefl;

  // Clearcoat car-paint / glass top lacquer layer
  if (uClearcoat > 0.01) {
    float ccRough = 0.045;
    float Fcc = 0.04 + 0.96 * pow(clamp(1.0 - NdotV, 0.0, 1.0), 5.0);
    vec3 ccEnv = studioEnv(R, ccRough);
    vec3 H = normalize(V + normalize(uKeyDir));
    float ccSpec = D_GGX(max(dot(N, H), 0.0), ccRough) * 0.16;
    col += (ccEnv * Fcc + uKeyColor * ccSpec * uKeyInt * 0.25) * uClearcoat;
  }

  // Velvet / fabric sheen grazing highlight
  if (uSheen > 0.01) {
    float sheenTerm = pow(clamp(1.0 - NdotV, 0.0, 1.0), 3.2);
    col += mix(vec3(1.0), albedo, 0.35) * sheenTerm * uSheen * 0.42;
  }

  // Subtle floor AO darkening near y=0
  float ao = mix(0.76, 1.0, smoothstep(-0.02, 0.55, vWorldPos.y));
  if (uGrid > 0.01) ao = 1.0;
  col *= ao;

  // Emissive lights (DRL, OLED taillight, warm villa windows)
  col += uEmissive;

  // ACES filmic tone map + gamma
  col = acesToneMap(col * uExposure);
  col = pow(col, vec3(1.0 / 2.2));

  gl_FragColor = vec4(col, uAlpha);
}
`;

export function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function mat4Identity(): Float32Array {
  return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
}

export function mat4Perspective(fovRad: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1 / Math.tan(fovRad / 2);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

export function mat4LookAt(eye: Vec3, target: Vec3, up: Vec3 = [0, 1, 0]): Float32Array {
  let zx = eye[0] - target[0];
  let zy = eye[1] - target[1];
  let zz = eye[2] - target[2];
  const zLen = Math.hypot(zx, zy, zz) || 1;
  zx /= zLen; zy /= zLen; zz /= zLen;

  let xx = up[1] * zz - up[2] * zy;
  let xy = up[2] * zx - up[0] * zz;
  let xz = up[0] * zy - up[1] * zx;
  const xLen = Math.hypot(xx, xy, xz) || 1;
  xx /= xLen; xy /= xLen; xz /= xLen;

  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  return new Float32Array([
    xx, yx, zx, 0,
    xy, yy, zy, 0,
    xz, yz, zz, 0,
    -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
    -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
    -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
    1,
  ]);
}

export function mat4RotateAroundPivot(pivot: Vec3, axis: Vec3, angle: number): Float32Array {
  const [px, py, pz] = pivot;
  const [ax, ay, az] = axis;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const t = 1 - c;
  const r00 = t * ax * ax + c;
  const r01 = t * ax * ay - s * az;
  const r02 = t * ax * az + s * ay;
  const r10 = t * ax * ay + s * az;
  const r11 = t * ay * ay + c;
  const r12 = t * ay * az - s * ax;
  const r20 = t * ax * az - s * ay;
  const r21 = t * ay * az + s * ax;
  const r22 = t * az * az + c;
  const tx = px - (r00 * px + r01 * py + r02 * pz);
  const ty = py - (r10 * px + r11 * py + r12 * pz);
  const tz = pz - (r20 * px + r21 * py + r22 * pz);
  return new Float32Array([
    r00, r10, r20, 0,
    r01, r11, r21, 0,
    r02, r12, r22, 0,
    tx, ty, tz, 1,
  ]);
}

export function mat3FromMat4(m: Float32Array): Float32Array {
  return new Float32Array([m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]]);
}

export function computeSmoothNormals(positions: number[], indices: number[]): number[] {
  const normals = new Array<number>(positions.length).fill(0);
  for (let i = 0; i < indices.length; i += 3) {
    const i0 = indices[i] * 3;
    const i1 = indices[i + 1] * 3;
    const i2 = indices[i + 2] * 3;
    const ux = positions[i1] - positions[i0];
    const uy = positions[i1 + 1] - positions[i0 + 1];
    const uz = positions[i1 + 2] - positions[i0 + 2];
    const vx = positions[i2] - positions[i0];
    const vy = positions[i2 + 1] - positions[i0 + 1];
    const vz = positions[i2 + 2] - positions[i0 + 2];
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    normals[i0] += nx; normals[i0 + 1] += ny; normals[i0 + 2] += nz;
    normals[i1] += nx; normals[i1 + 1] += ny; normals[i1 + 2] += nz;
    normals[i2] += nx; normals[i2 + 1] += ny; normals[i2 + 2] += nz;
  }
  for (let i = 0; i < normals.length; i += 3) {
    const len = Math.hypot(normals[i], normals[i + 1], normals[i + 2]) || 1;
    normals[i] /= len;
    normals[i + 1] /= len;
    normals[i + 2] /= len;
  }
  return normals;
}

/** Build a smooth lofted mesh from an array of cross-section rings. */
export function buildLoft(rings: Vec3[][], closedRing = true, capStart = false, capEnd = false): { positions: number[]; normals: number[]; indices: number[] } {
  const positions: number[] = [];
  const indices: number[] = [];
  const segs = rings[0].length;
  for (const r of rings) {
    for (const p of r) positions.push(p[0], p[1], p[2]);
  }
  for (let i = 0; i < rings.length - 1; i++) {
    const limit = closedRing ? segs : segs - 1;
    for (let j = 0; j < limit; j++) {
      const j2 = (j + 1) % segs;
      const a = i * segs + j;
      const b = i * segs + j2;
      const c = (i + 1) * segs + j2;
      const d = (i + 1) * segs + j;
      indices.push(a, b, c, a, c, d);
    }
  }
  const addCap = (ring: Vec3[], ringOffset: number, flip: boolean) => {
    let cx = 0, cy = 0, cz = 0;
    for (const p of ring) { cx += p[0]; cy += p[1]; cz += p[2]; }
    cx /= ring.length; cy /= ring.length; cz /= ring.length;
    const centerIdx = positions.length / 3;
    positions.push(cx, cy, cz);
    for (let j = 0; j < segs; j++) {
      const j2 = (j + 1) % segs;
      if (flip) indices.push(centerIdx, ringOffset + j2, ringOffset + j);
      else indices.push(centerIdx, ringOffset + j, ringOffset + j2);
    }
  };
  if (capStart) addCap(rings[0], 0, true);
  if (capEnd) addCap(rings[rings.length - 1], (rings.length - 1) * segs, false);
  return { positions, normals: computeSmoothNormals(positions, indices), indices };
}

/** Build a crisp flat-shaded box (distinct vertices per face for razor-sharp architectural edges). */
export function buildBox(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): { positions: number[]; normals: number[]; indices: number[] } {
  const faces: { n: Vec3; v: Vec3[] }[] = [
    { n: [0, 0, 1], v: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]] },
    { n: [0, 0, -1], v: [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]] },
    { n: [1, 0, 0], v: [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]] },
    { n: [-1, 0, 0], v: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]] },
    { n: [0, 1, 0], v: [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]] },
    { n: [0, -1, 0], v: [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]] },
  ];
  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];
  faces.forEach((f, fi) => {
    const base = fi * 4;
    for (const p of f.v) {
      positions.push(p[0], p[1], p[2]);
      normals.push(f.n[0], f.n[1], f.n[2]);
    }
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  });
  return { positions, normals, indices };
}

export function buildSphere(cx: number, cy: number, cz: number, rx: number, ry: number, rz: number, latSegs = 14, lonSegs = 20): { positions: number[]; normals: number[]; indices: number[] } {
  const rings: Vec3[][] = [];
  for (let i = 0; i <= latSegs; i++) {
    const theta = (i / latSegs) * Math.PI;
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const ring: Vec3[] = [];
    for (let j = 0; j < lonSegs; j++) {
      const phi = (j / lonSegs) * Math.PI * 2;
      ring.push([
        cx + Math.cos(phi) * sinT * rx,
        cy + cosT * ry,
        cz + Math.sin(phi) * sinT * rz,
      ]);
    }
    rings.push(ring);
  }
  return buildLoft(rings, true, false, false);
}

export function buildDiscY(cx: number, y: number, cz: number, r: number, segs = 48): { positions: number[]; normals: number[]; indices: number[] } {
  const positions: number[] = [cx, y, cz];
  const normals: number[] = [0, 1, 0];
  const indices: number[] = [];
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    positions.push(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r);
    normals.push(0, 1, 0);
  }
  for (let i = 1; i <= segs; i++) indices.push(0, i + 1, i);
  return { positions, normals, indices };
}

export function buildCylinderZ(cx: number, cy: number, z0: number, z1: number, rOut: number, segs = 28): { positions: number[]; normals: number[]; indices: number[] } {
  const r0: Vec3[] = [];
  const r1: Vec3[] = [];
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    r0.push([cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut, z0]);
    r1.push([cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut, z1]);
  }
  return buildLoft([r0, r1], true, true, true);
}

export class StudioPbrRenderer {
  gl: WebGLRenderingContext;
  program: WebGLProgram;
  meshes: GpuMesh[] = [];
  private uniforms: Record<string, WebGLUniformLocation | null> = {};
  private attrs: { pos: number; nor: number };

  constructor(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: false });
    if (!gl) throw new Error('WebGL unavailable');
    this.gl = gl;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(sh) || 'Shader error');
      }
      return sh;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT_SRC));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG_SRC));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(prog) || 'Program link error');
    }
    this.program = prog;
    gl.useProgram(prog);

    this.attrs = {
      pos: gl.getAttribLocation(prog, 'aPos'),
      nor: gl.getAttribLocation(prog, 'aNor'),
    };
    const uNames = [
      'uProj', 'uView', 'uModel', 'uNormalMat', 'uCamPos',
      'uBaseColor', 'uMetalness', 'uRoughness', 'uClearcoat', 'uSheen',
      'uEmissive', 'uAlpha', 'uWater', 'uGrid', 'uNoise', 'uTime',
      'uKeyDir', 'uKeyColor', 'uKeyInt', 'uFillDir', 'uFillColor', 'uFillInt',
      'uRimDir', 'uRimColor', 'uRimInt', 'uAmbient', 'uEnvInt', 'uExposure', 'uSoftbox',
    ];
    for (const n of uNames) this.uniforms[n] = gl.getUniformLocation(prog, n);
  }

  setScene(list: MeshData[]) {
    this.clearMeshes();
    const gl = this.gl;
    for (const m of list) {
      const vbo = gl.createBuffer()!;
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.positions), gl.STATIC_DRAW);

      const nbo = gl.createBuffer()!;
      gl.bindBuffer(gl.ARRAY_BUFFER, nbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.normals), gl.STATIC_DRAW);

      const ibo = gl.createBuffer()!;
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(m.indices), gl.STATIC_DRAW);

      this.meshes.push({
        vbo,
        nbo,
        ibo,
        count: m.indices.length,
        material: m.material,
        transform: m.transform ? new Float32Array(m.transform) : mat4Identity(),
        dynamicSpin: m.dynamicSpin,
      });
    }
  }

  clearMeshes() {
    const gl = this.gl;
    for (const m of this.meshes) {
      gl.deleteBuffer(m.vbo);
      gl.deleteBuffer(m.nbo);
      gl.deleteBuffer(m.ibo);
    }
    this.meshes = [];
  }

  render(eye: Vec3, target: Vec3, env: StudioLightEnv, timeSec: number, wheelAngle = 0) {
    const gl = this.gl;
    const w = gl.canvas.width;
    const h = gl.canvas.height;
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    gl.useProgram(this.program);
    const proj = mat4Perspective(0.66, Math.max(0.2, w / Math.max(1, h)), 0.15, 60);
    const view = mat4LookAt(eye, target);
    const u = this.uniforms;

    gl.uniformMatrix4fv(u.uProj, false, proj);
    gl.uniformMatrix4fv(u.uView, false, view);
    gl.uniform3fv(u.uCamPos, eye);
    gl.uniform1f(u.uTime, timeSec);
    gl.uniform3fv(u.uKeyDir, env.keyDir);
    gl.uniform3fv(u.uKeyColor, env.keyColor);
    gl.uniform1f(u.uKeyInt, env.keyIntensity);
    gl.uniform3fv(u.uFillDir, env.fillDir);
    gl.uniform3fv(u.uFillColor, env.fillColor);
    gl.uniform1f(u.uFillInt, env.fillIntensity);
    gl.uniform3fv(u.uRimDir, env.rimDir);
    gl.uniform3fv(u.uRimColor, env.rimColor);
    gl.uniform1f(u.uRimInt, env.rimIntensity);
    gl.uniform1f(u.uAmbient, env.ambient);
    gl.uniform1f(u.uEnvInt, env.envIntensity);
    gl.uniform1f(u.uExposure, env.exposure);
    gl.uniform1f(u.uSoftbox, env.softboxStrength);

    const drawPass = (transparentPass: boolean) => {
      gl.depthMask(!transparentPass);
      for (const m of this.meshes) {
        const alpha = m.material.alpha ?? 1;
        const isTrans = alpha < 0.99;
        if (isTrans !== transparentPass) continue;

        if (m.material.doubleSided) gl.disable(gl.CULL_FACE);
        else { gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); }

        const model = m.dynamicSpin
          ? mat4RotateAroundPivot(m.dynamicSpin.pivot, m.dynamicSpin.axis, wheelAngle * m.dynamicSpin.rate)
          : m.transform;
        gl.uniformMatrix4fv(u.uModel, false, model);
        gl.uniformMatrix3fv(u.uNormalMat, false, mat3FromMat4(model));
        gl.uniform3fv(u.uBaseColor, m.material.color);
        gl.uniform1f(u.uMetalness, m.material.metalness);
        gl.uniform1f(u.uRoughness, m.material.roughness);
        gl.uniform1f(u.uClearcoat, m.material.clearcoat ?? 0);
        gl.uniform1f(u.uSheen, m.material.sheen ?? 0);
        gl.uniform3fv(u.uEmissive, m.material.emissive ?? [0, 0, 0]);
        gl.uniform1f(u.uAlpha, alpha);
        gl.uniform1f(u.uWater, m.material.water ?? 0);
        gl.uniform1f(u.uGrid, m.material.grid ?? 0);
        gl.uniform1f(u.uNoise, m.material.noise ?? 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, m.vbo);
        gl.enableVertexAttribArray(this.attrs.pos);
        gl.vertexAttribPointer(this.attrs.pos, 3, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, m.nbo);
        gl.enableVertexAttribArray(this.attrs.nor);
        gl.vertexAttribPointer(this.attrs.nor, 3, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ibo);
        gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
      }
    };

    drawPass(false);
    drawPass(true);
    gl.depthMask(true);
  }

  dispose() {
    this.clearMeshes();
    this.gl.deleteProgram(this.program);
  }
}
