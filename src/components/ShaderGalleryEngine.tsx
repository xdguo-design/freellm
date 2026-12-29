import React, { useEffect, useRef } from 'react';

export type ShaderKind =
  | 'mesh-breeze'
  | 'mist-silk'
  | 'glacier-aurora'
  | 'sunlit-caustics'
  | 'ink-marble'
  | 'topo-paper'
  | 'frosted-bokeh'
  | 'pearl-chrome'
  | 'obsidian-silk';

const VERTEX_SHADER = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const COMMON_GLSL = `
precision mediump float;
varying vec2 v_uv;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

mat2 rot(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = m * p * 2.03 + 1.3;
    a *= 0.5;
  }
  return v;
}

float grain(vec2 frag) {
  return (hash21(frag) - 0.5) * 0.018;
}
`;

const FRAGMENT_SHADERS: Record<ShaderKind, string> = {
  // 1. FreeLLM-harmonized calm Stripe-grade mesh breeze (airy cloud white, glacier sky, cobalt, mint teal)
  'mesh-breeze': `${COMMON_GLSL}
void main() {
  vec2 uv = gl_FragCoord.xy / max(u_res, vec2(1.0));
  vec2 m = (u_mouse - 0.5) * 0.22;
  float t = u_time * 0.28;

  vec2 p1 = vec2(0.22 + sin(t * 0.9) * 0.16, 0.72 + cos(t * 0.7) * 0.14) + m * 0.6;
  vec2 p2 = vec2(0.80 + cos(t * 0.8) * 0.15, 0.68 + sin(t * 0.65) * 0.16) - m * 0.5;
  vec2 p3 = vec2(0.45 + sin(t * 0.6 + 2.0) * 0.22, 0.24 + cos(t * 0.85) * 0.14) + m * 0.35;
  vec2 p4 = vec2(0.76 + sin(t * 0.75 + 4.1) * 0.14, 0.28 + cos(t * 0.55) * 0.18);

  float w1 = exp(-dot(uv - p1, uv - p1) * 3.1);
  float w2 = exp(-dot(uv - p2, uv - p2) * 3.0);
  float w3 = exp(-dot(uv - p3, uv - p3) * 3.3);
  float w4 = exp(-dot(uv - p4, uv - p4) * 3.5);

  vec3 base = vec3(0.945, 0.968, 0.980);
  vec3 cSky = vec3(0.74, 0.89, 0.94);
  vec3 cCobalt = vec3(0.18, 0.38, 0.84);
  vec3 cMint = vec3(0.14, 0.64, 0.60);
  vec3 cPearl = vec3(0.84, 0.88, 0.97);

  vec3 col = mix(base, cSky, clamp(w1 * 1.1, 0.0, 0.95));
  col = mix(col, cMint, clamp(w2 * 0.42, 0.0, 0.55));
  col = mix(col, cCobalt, clamp(w3 * 0.34, 0.0, 0.48));
  col = mix(col, cPearl, clamp(w4 * 0.68, 0.0, 0.7));

  float sheen = smoothstep(0.15, 0.95, fbm(uv * 2.4 + vec2(t * 0.35, -t * 0.22)));
  col = mix(col, vec3(0.99, 0.995, 1.0), sheen * 0.24);
  col += grain(gl_FragCoord.xy);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`,

  // 2. Domain-warped alabaster, glacier blue, periwinkle & warm champagne silk (Linear/Apple hero ready)
  'mist-silk': `${COMMON_GLSL}
void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  vec2 p = uv * 1.65 + (u_mouse - 0.5) * 0.35;
  float t = u_time * 0.16;

  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(4.2, 1.6 - t * 0.7)));
  vec2 r = vec2(
    fbm(p + 2.5 * q + vec2(1.7, 7.2) + t * 0.55),
    fbm(p + 2.5 * q + vec2(6.3, 2.4) - t * 0.4)
  );
  float f = fbm(p + 2.0 * r);

  vec3 cloud = vec3(0.96, 0.975, 0.985);
  vec3 glacier = vec3(0.76, 0.87, 0.93);
  vec3 slateBlue = vec3(0.32, 0.48, 0.74);
  vec3 champagne = vec3(0.95, 0.90, 0.83);

  vec3 col = mix(glacier, cloud, smoothstep(0.18, 0.62, f));
  col = mix(col, slateBlue, smoothstep(0.55, 0.98, length(q)) * 0.46);
  col = mix(col, champagne, smoothstep(0.45, 0.85, r.x * r.y * 1.8) * 0.55);

  float fold = pow(clamp(dot(normalize(vec3(r - q, 0.42)), normalize(vec3(0.25, 0.55, 0.82))), 0.0, 1.0), 6.0);
  col += vec3(1.0) * fold * 0.18;
  col += grain(gl_FragCoord.xy);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`,

  // 3. Calm Nordic glacier aurora over soft slate-blue sky (refined, airy, zero harsh neon)
  'glacier-aurora': `${COMMON_GLSL}
void main() {
  vec2 uv = gl_FragCoord.xy / max(u_res, vec2(1.0));
  vec2 p = uv * 2.0 - 1.0;
  p.x *= u_res.x / max(u_res.y, 1.0);

  vec3 topCol = vec3(0.11, 0.20, 0.36);
  vec3 midCol = vec3(0.20, 0.38, 0.54);
  vec3 lowCol = vec3(0.78, 0.90, 0.93);
  vec3 col = mix(lowCol, midCol, smoothstep(0.0, 0.55, uv.y));
  col = mix(col, topCol, smoothstep(0.45, 1.0, uv.y));

  float t = u_time * 0.24;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float wave = sin(p.x * (1.1 + fi * 0.45) + t * (0.7 + fi * 0.25) + (u_mouse.x - 0.5) * 1.3) * 0.18;
    wave += fbm(vec2(p.x * 1.4 + fi * 2.7, t * 0.4)) * 0.24;
    float yDist = abs(uv.y - (0.48 + fi * 0.1 + wave * 0.34));
    float veil = exp(-yDist * (5.2 + fi * 1.5)) * smoothstep(0.08, 0.42, uv.y);
    float shimmer = 0.68 + 0.32 * noise(vec2(p.x * 8.0 + t + fi * 4.0, uv.y * 1.5));
    vec3 ribbon = mix(vec3(0.42, 0.88, 0.84), vec3(0.72, 0.84, 0.98), uv.y * 0.8 + fi * 0.18);
    col += ribbon * veil * shimmer * 0.38;
  }

  col += grain(gl_FragCoord.xy) * 0.7;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`,

  // 4. Sunlit crystal pool caustics on pale porcelain sky water (fresh & luminous!)
  'sunlit-caustics': `${COMMON_GLSL}
void main() {
  vec2 uv = gl_FragCoord.xy / min(u_res.x, u_res.y) * 2.8;
  uv += (u_mouse - 0.5) * 0.55;
  float t = u_time * 0.28;

  vec2 p = uv;
  float c = 0.0;
  for (int i = 0; i < 4; i++) {
    p = rot(0.92) * p * 1.24 + vec2(t * 0.26, -t * 0.18);
    vec2 q = sin(p + cos(p.yx * 1.05 + t * 0.9));
    c += pow(max(1.0 - abs(q.x * q.y), 0.0), 3.6) * 0.30;
  }

  vec3 shallow = vec3(0.76, 0.90, 0.94);
  vec3 cerulean = vec3(0.44, 0.72, 0.86);
  vec3 porcelain = vec3(0.97, 0.99, 1.0);

  float v = clamp(c * 0.82, 0.0, 1.0);
  vec3 col = mix(cerulean, shallow, smoothstep(0.05, 0.65, v));
  col = mix(col, porcelain, pow(v, 2.2) * 0.88);
  col = mix(col, vec3(0.91, 0.96, 0.98), 0.22);
  col += grain(gl_FragCoord.xy) * 0.5;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`,

  // 5. Refined ivory pearl, cobalt indigo & delicate warm gold marbling
  'ink-marble': `${COMMON_GLSL}
void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y) * 1.95;
  uv += (u_mouse - 0.5) * 0.28;
  float t = u_time * 0.13;
  vec2 p = uv;
  for (int i = 0; i < 3; i++) {
    p += vec2(fbm(p * 1.25 + t), fbm(p * 1.25 - t + 4.1)) * 0.55;
  }
  float swirl = sin(p.x * 3.3 + fbm(p * 1.8) * 3.8);
  float vein = pow(max(1.0 - abs(swirl), 0.0), 7.5);
  vec3 pearl = vec3(0.965, 0.96, 0.945);
  vec3 mistBlue = vec3(0.76, 0.84, 0.91);
  vec3 indigo = vec3(0.14, 0.26, 0.52);
  vec3 gold = vec3(0.82, 0.67, 0.38);

  vec3 col = mix(indigo, mistBlue, smoothstep(-0.85, 0.15, swirl));
  col = mix(col, pearl, smoothstep(-0.05, 0.82, swirl));
  col = mix(col, gold, vein * 0.58);
  col += grain(gl_FragCoord.xy) * 0.5;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`,

  // 6. Crisp architectural alabaster paper with drifting slate-cobalt topographic contours
  'topo-paper': `${COMMON_GLSL}
void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y) * 2.1;
  uv += (u_mouse - 0.5) * 0.28;
  float h = fbm(uv + vec2(u_time * 0.055, -u_time * 0.04));

  float minorDist = abs(fract(h * 11.0) - 0.5);
  float majorDist = abs(fract(h * 3.0) - 0.5);
  float minor = smoothstep(0.065, 0.015, minorDist);
  float major = smoothstep(0.05, 0.012, majorDist);

  vec3 paper = mix(vec3(0.94, 0.965, 0.978), vec3(0.98, 0.985, 0.992), h);
  vec3 tint = mix(paper, vec3(0.83, 0.91, 0.95), smoothstep(0.32, 0.72, h) * 0.45);
  vec3 inkMinor = vec3(0.45, 0.59, 0.73);
  vec3 inkMajor = vec3(0.04, 0.24, 0.58);

  vec3 col = mix(tint, inkMinor, minor * 0.26);
  col = mix(col, inkMajor, major * 0.46);
  col += grain(gl_FragCoord.xy) * 0.45;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`,

  // 7. Translucent frosted glass lens bokeh floating softly over airy sky-mist
  'frosted-bokeh': `${COMMON_GLSL}
void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  vec3 col = mix(vec3(0.91, 0.955, 0.972), vec3(0.97, 0.985, 0.992), uv.y + 0.5);
  float t = u_time * 0.22;

  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float seed = hash21(vec2(fi, fi * 3.1));
    vec2 p = vec2(
      sin(t * (0.45 + seed * 0.45) + fi * 2.1) * 0.56,
      cos(t * (0.38 + seed * 0.4) + fi * 1.6) * 0.36
    );
    p += (u_mouse - 0.5) * (0.10 + seed * 0.14);
    float rad = 0.16 + seed * 0.18;
    float d = length(uv - p);
    float soft = smoothstep(rad, rad * 0.15, d);
    float ringD = (d - rad * 0.88) * 26.0;
    float rim = exp(-(ringD * ringD));

    vec3 tint = vec3(0.22, 0.52, 0.85);
    if (i == 1 || i == 4) tint = vec3(0.14, 0.66, 0.62);
    if (i == 2 || i == 5) tint = vec3(0.56, 0.72, 0.92);
    if (i == 3) tint = vec3(0.93, 0.82, 0.68);

    col = mix(col, tint, soft * 0.18);
    col += vec3(1.0) * rim * 0.32;
  }
  col += grain(gl_FragCoord.xy) * 0.5;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`,

  // 8. Sculptural liquid pearl & silver metaballs gliding over misty alabaster
  'pearl-chrome': `${COMMON_GLSL}
void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y) * 2.0;
  float t = u_time * 0.46;
  float f = 0.0;
  vec2 grad = vec2(0.0);

  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    vec2 c = vec2(
      sin(t * (0.55 + fi * 0.12) + fi * 1.7),
      cos(t * (0.48 + fi * 0.15) + fi * 2.2)
    ) * 0.56;
    if (i == 0) c = (u_mouse - 0.5) * 1.05;
    vec2 d = uv - c;
    float d2 = dot(d, d) + 0.032;
    float w = 0.125 / d2;
    f += w;
    grad += -2.0 * w * d / d2;
  }

  vec3 bg = mix(vec3(0.92, 0.955, 0.972), vec3(0.84, 0.91, 0.945), clamp(length(uv) * 0.48, 0.0, 1.0));
  float shadow = smoothstep(0.75, 1.38, f) * 0.12;
  bg -= vec3(0.08, 0.12, 0.16) * shadow;

  float mask = smoothstep(1.36, 1.48, f);
  vec3 n = normalize(vec3(grad * 0.17, 1.0));
  vec3 light1 = normalize(vec3(0.55, 0.72, 0.78));
  vec3 light2 = normalize(vec3(-0.6, -0.35, 0.7));
  float spec = pow(max(dot(reflect(-light1, n), vec3(0.0, 0.0, 1.0)), 0.0), 20.0);
  float fill = max(dot(n, light2), 0.0);
  float fres = pow(1.0 - max(n.z, 0.0), 2.5);

  vec3 pearlBase = mix(vec3(0.80, 0.88, 0.95), vec3(0.96, 0.98, 1.0), max(n.y * 0.5 + 0.5, 0.0));
  vec3 rimTint = mix(vec3(0.18, 0.42, 0.82), vec3(0.18, 0.68, 0.66), n.x * 0.5 + 0.5);
  vec3 metal = mix(pearlBase, rimTint, fres * 0.58) + vec3(0.92, 0.97, 1.0) * fill * 0.16 + vec3(1.0) * spec * 0.95;

  vec3 col = mix(bg, metal, mask);
  col += grain(gl_FragCoord.xy) * 0.4;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`,

  // 9. Restrained architectural dark-mode option: midnight slate silk with subtle teal-blue rim
  'obsidian-silk': `${COMMON_GLSL}
void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  vec2 p = uv * 1.8 + (u_mouse - 0.5) * 0.32;
  float t = u_time * 0.16;

  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(4.4, 1.2 - t * 0.65)));
  float f = fbm(p + 2.2 * q + vec2(t * 0.25, -t * 0.2));

  vec3 deep = vec3(0.055, 0.086, 0.145);
  vec3 slate = vec3(0.09, 0.16, 0.28);
  vec3 teal = vec3(0.05, 0.40, 0.44);
  vec3 silver = vec3(0.55, 0.72, 0.88);

  vec3 col = mix(deep, slate, smoothstep(0.18, 0.68, f));
  col = mix(col, teal, smoothstep(0.52, 0.92, q.x) * 0.52);
  float rim = pow(clamp(dot(normalize(vec3(q - 0.5, 0.38)), normalize(vec3(0.35, 0.6, 0.75))), 0.0, 1.0), 8.0);
  col += silver * rim * 0.24;
  col += grain(gl_FragCoord.xy) * 0.5;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`,
};

interface TileHandle {
  kind: ShaderKind;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  mouseX: number;
  mouseY: number;
  visible: boolean;
}

class SharedWebGLShaderEngine {
  private gl: WebGLRenderingContext | null = null;
  private glCanvas: HTMLCanvasElement | null = null;
  private quadBuf: WebGLBuffer | null = null;
  private programs = new Map<ShaderKind, { prog: WebGLProgram; uRes: WebGLUniformLocation | null; uTime: WebGLUniformLocation | null; uMouse: WebGLUniformLocation | null; aPos: number }>();
  private tiles = new Set<TileHandle>();
  private raf = 0;
  private startTs = performance.now();
  private reducedMotion = false;

  private ensureGl() {
    if (this.gl) return this.gl;
    if (typeof document === 'undefined') return null;
    this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 320;
    const gl = c.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true });
    if (!gl) return null;
    this.glCanvas = c;
    this.gl = gl;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    this.quadBuf = buf;
    return gl;
  }

  private getProgram(kind: ShaderKind) {
    const existing = this.programs.get(kind);
    if (existing) return existing;
    const gl = this.ensureGl();
    if (!gl) return null;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADERS[kind]);
    if (!vs || !fs) return null;

    const prog = gl.createProgram();
    if (!prog) return null;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return null;
    }

    const entry = {
      prog,
      uRes: gl.getUniformLocation(prog, 'u_res'),
      uTime: gl.getUniformLocation(prog, 'u_time'),
      uMouse: gl.getUniformLocation(prog, 'u_mouse'),
      aPos: gl.getAttribLocation(prog, 'a_pos'),
    };
    this.programs.set(kind, entry);
    return entry;
  }

  register(handle: TileHandle) {
    this.tiles.add(handle);
    this.renderSingle(handle, (performance.now() - this.startTs) / 1000);
    if (!this.raf && !this.reducedMotion) {
      this.loop();
    }
  }

  unregister(handle: TileHandle) {
    this.tiles.delete(handle);
    if (this.tiles.size === 0 && this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
  }

  private renderSingle(tile: TileHandle, elapsed: number) {
    const gl = this.ensureGl();
    const glCanvas = this.glCanvas;
    if (!gl || !glCanvas) return;
    const entry = this.getProgram(tile.kind);
    if (!entry) return;

    const w = Math.max(160, Math.min(720, Math.round(tile.canvas.clientWidth * 0.85) || 400));
    const h = Math.max(120, Math.min(460, Math.round(tile.canvas.clientHeight * 0.85) || 240));
    if (tile.canvas.width !== w || tile.canvas.height !== h) {
      tile.canvas.width = w;
      tile.canvas.height = h;
    }
    if (glCanvas.width !== w || glCanvas.height !== h) {
      glCanvas.width = w;
      glCanvas.height = h;
    }

    gl.viewport(0, 0, w, h);
    gl.useProgram(entry.prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf);
    gl.enableVertexAttribArray(entry.aPos);
    gl.vertexAttribPointer(entry.aPos, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(entry.uRes, w, h);
    gl.uniform1f(entry.uTime, elapsed);
    gl.uniform2f(entry.uMouse, tile.mouseX, tile.mouseY);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    tile.ctx.drawImage(glCanvas, 0, 0, w, h);
  }

  private loop = () => {
    const elapsed = (performance.now() - this.startTs) / 1000;
    for (const tile of this.tiles) {
      if (tile.visible) {
        this.renderSingle(tile, elapsed);
      }
    }
    if (this.tiles.size > 0) {
      this.raf = requestAnimationFrame(this.loop);
    } else {
      this.raf = 0;
    }
  };
}

let sharedEngine: SharedWebGLShaderEngine | null = null;
function getEngine() {
  if (!sharedEngine) sharedEngine = new SharedWebGLShaderEngine();
  return sharedEngine;
}

export function ShaderCanvas({ kind }: { kind: ShaderKind }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const handleRef = useRef<TileHandle | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const handle: TileHandle = {
      kind,
      canvas,
      ctx,
      mouseX: 0.5,
      mouseY: 0.5,
      visible: true,
    };
    handleRef.current = handle;

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          handle.visible = Boolean(entries[0]?.isIntersecting);
        },
        { rootMargin: '160px' }
      );
      io.observe(canvas);
    }

    const engine = getEngine();
    engine.register(handle);

    return () => {
      io?.disconnect();
      engine.unregister(handle);
      handleRef.current = null;
    };
  }, [kind]);

  return (
    <canvas
      ref={canvasRef}
      onPointerMove={(e) => {
        const h = handleRef.current;
        if (!h) return;
        const rect = e.currentTarget.getBoundingClientRect();
        h.mouseX = (e.clientX - rect.left) / Math.max(rect.width, 1);
        h.mouseY = 1 - (e.clientY - rect.top) / Math.max(rect.height, 1);
      }}
      onPointerLeave={() => {
        const h = handleRef.current;
        if (!h) return;
        h.mouseX = 0.5;
        h.mouseY = 0.5;
      }}
      className="w-full h-full block cursor-crosshair"
    />
  );
}
