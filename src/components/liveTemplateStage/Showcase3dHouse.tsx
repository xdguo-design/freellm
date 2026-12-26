import React, { useEffect, useRef, useState } from 'react';
import { Eye, Home, Moon, RotateCw, Sun, Sunrise } from 'lucide-react';
import { useRafVisibility } from '../../hooks/useRafVisibility';
import { StudioLightEnv, StudioPbrRenderer, clamp, lerp } from './webgl/pbrEngine';
import { FACADES, HouseLightingMode, buildHouseScene } from './webgl/houseGeometry';

const VIEWS = [
  { label: '全景', yaw: -0.68, pitch: 0.34, dist: 10.6 },
  { label: '庭院', yaw: -0.22, pitch: 0.20, dist: 8.6 },
  { label: '鸟瞰', yaw: -0.58, pitch: 0.92, dist: 11.4 },
  { label: '剖视', yaw: -0.45, pitch: 0.62, dist: 8.2, cutaway: true },
];

export function Showcase3dHouse() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<StudioPbrRenderer | null>(null);
  const { shouldAnimate } = useRafVisibility(canvasRef);

  const [lighting, setLighting] = useState<HouseLightingMode>('dusk');
  const [facadeIdx, setFacadeIdx] = useState(0);
  const [cutaway, setCutaway] = useState(false);
  const [autoSpin, setAutoSpin] = useState(true);
  const [activeView, setActiveView] = useState(0);
  const [webglError, setWebglError] = useState(false);

  const camRef = useRef({
    yaw: -0.68, pitch: 0.34, dist: 10.6,
    tYaw: -0.68, tPitch: 0.34, tDist: 10.6,
    vx: 0, vy: 0, dragging: false, lx: 0, ly: 0, time: 0,
  });

  const facade = FACADES[facadeIdx] ?? FACADES[0];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let renderer: StudioPbrRenderer;
    try {
      renderer = new StudioPbrRenderer(canvas);
      rendererRef.current = renderer;
    } catch {
      setWebglError(true);
      return;
    }
    return () => {
      renderer.dispose();
      rendererRef.current = null;
    };
  }, []);

  useEffect(() => {
    rendererRef.current?.setScene(buildHouseScene(facade, lighting, cutaway));
  }, [facade, lighting, cutaway]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const renderer = rendererRef.current;
    if (!canvas || !renderer) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let raf = 0;
    let last = performance.now();

    const env: StudioLightEnv =
      lighting === 'day'
        ? {
            bgTop: [0.49, 0.71, 0.89], bgMid: [0.80, 0.89, 0.96], bgBot: [0.92, 0.95, 0.97],
            keyDir: [0.48, 0.80, 0.45], keyColor: [1.0, 0.98, 0.93], keyIntensity: 2.3,
            fillDir: [-0.65, 0.45, 0.5], fillColor: [0.75, 0.88, 1.0], fillIntensity: 0.85,
            rimDir: [-0.4, 0.35, -0.78], rimColor: [1.0, 1.0, 1.0], rimIntensity: 0.8,
            ambient: 0.46, envIntensity: 1.0, exposure: 0.96, softboxStrength: 0.65,
          }
        : lighting === 'dusk'
          ? {
              bgTop: [0.16, 0.22, 0.36], bgMid: [0.49, 0.36, 0.47], bgBot: [0.84, 0.56, 0.43],
              keyDir: [0.72, 0.28, 0.52], keyColor: [1.0, 0.72, 0.50], keyIntensity: 2.2,
              fillDir: [-0.65, 0.42, 0.4], fillColor: [0.52, 0.62, 0.86], fillIntensity: 0.85,
              rimDir: [-0.45, 0.32, -0.78], rimColor: [1.0, 0.68, 0.45], rimIntensity: 1.15,
              ambient: 0.30, envIntensity: 0.9, exposure: 1.05, softboxStrength: 0.7,
            }
          : {
              bgTop: [0.04, 0.06, 0.12], bgMid: [0.08, 0.12, 0.20], bgBot: [0.05, 0.07, 0.12],
              keyDir: [-0.42, 0.68, 0.55], keyColor: [0.55, 0.72, 1.0], keyIntensity: 1.1,
              fillDir: [0.65, 0.28, 0.45], fillColor: [1.0, 0.72, 0.40], fillIntensity: 0.55,
              rimDir: [-0.4, 0.38, -0.75], rimColor: [0.42, 0.62, 0.96], rimIntensity: 0.9,
              ambient: 0.18, envIntensity: 0.6, exposure: 1.15, softboxStrength: 0.45,
            };

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const c = camRef.current;
      c.time += dt;
      if (!c.dragging) {
        c.tYaw += c.vx;
        c.tPitch = clamp(c.tPitch + c.vy, 0.12, 1.18);
        c.vx *= 0.91;
        c.vy *= 0.91;
        if (autoSpin && Math.abs(c.vx) < 0.001) c.tYaw += dt * 0.2;
      }
      c.yaw = lerp(c.yaw, c.tYaw, 0.14);
      c.pitch = lerp(c.pitch, c.tPitch, 0.14);
      c.dist = lerp(c.dist, c.tDist, 0.14);

      const eye: [number, number, number] = [
        Math.sin(c.yaw) * Math.cos(c.pitch) * c.dist,
        1.0 + Math.sin(c.pitch) * c.dist,
        Math.cos(c.yaw) * Math.cos(c.pitch) * c.dist,
      ];
      renderer.render(eye, [0, 0.95, 0.1], env, c.time);
      if (shouldAnimate) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [lighting, autoSpin, shouldAnimate]);

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    camRef.current.dragging = true;
    camRef.current.lx = e.clientX;
    camRef.current.ly = e.clientY;
    camRef.current.vx = 0;
    camRef.current.vy = 0;
  };
  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!camRef.current.dragging) return;
    const dx = e.clientX - camRef.current.lx;
    const dy = e.clientY - camRef.current.ly;
    camRef.current.lx = e.clientX;
    camRef.current.ly = e.clientY;
    camRef.current.tYaw -= dx * 0.009;
    camRef.current.tPitch = clamp(camRef.current.tPitch + dy * 0.007, 0.12, 1.18);
    camRef.current.vx = -dx * 0.003;
    camRef.current.vy = dy * 0.002;
  };
  const onPointerUp = () => {
    camRef.current.dragging = false;
  };
  const onWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    camRef.current.tDist = clamp(camRef.current.tDist + e.deltaY * 0.007, 6.2, 15.5);
  };

  if (webglError) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-slate-900 p-6 text-center text-sm text-slate-300">
        当前设备暂不支持实时三维看房，请更新浏览器或开启硬件加速后重试。
      </div>
    );
  }

  return (
    <div
      className="relative h-full w-full overflow-hidden text-white select-none"
      style={{
        background:
          lighting === 'day'
            ? 'linear-gradient(180deg, #76aee0 0%, #cce2f5 55%, #ebf2f7 100%)'
            : lighting === 'dusk'
              ? 'linear-gradient(180deg, #273659 0%, #7d5b77 48%, #d78d6c 78%, #2e3746 100%)'
              : 'linear-gradient(180deg, #090e1c 0%, #142038 58%, #0a101d 100%)',
      }}
    >
      <canvas
        ref={canvasRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={onWheel}
        className="block h-full w-full cursor-grab touch-none active:cursor-grabbing"
      />

      {/* Top Left Header */}
      <div className="pointer-events-none absolute top-3 left-3 rounded-xl border border-white/20 bg-slate-950/55 px-3 py-2 backdrop-blur-md">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.14em] text-amber-300">
          <Home className="h-3 w-3" />
          <span>独栋样板间</span>
        </div>
        <div className="text-xs font-bold sm:text-sm">云栖墅 · 现代独栋立体看房</div>
        <div className="text-[10px] text-slate-300">两层挑檐 · 386 ㎡ · 四室三厅 · 恒温泳池</div>
      </div>

      {/* Top Right Lighting & Cutaway */}
      <div className="absolute top-3 right-3 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setCutaway((v) => !v)}
          className={`flex min-h-[36px] items-center gap-1 rounded-full border px-3 text-[11px] font-medium backdrop-blur-md transition ${
            cutaway ? 'border-amber-300 bg-amber-400/25 text-amber-200' : 'border-white/20 bg-slate-950/55 text-white hover:bg-slate-900/70'
          }`}
        >
          <Eye className="h-3.5 w-3.5" />
          <span>{cutaway ? '复原屋顶' : '剖视室内'}</span>
        </button>
        <button
          type="button"
          onClick={() => setAutoSpin((v) => !v)}
          aria-label="自动旋转"
          className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition ${
            autoSpin ? 'border-amber-300 bg-amber-400/25 text-amber-200' : 'border-white/20 bg-slate-950/55 text-slate-200'
          }`}
        >
          <RotateCw className={`h-3.5 w-3.5 ${autoSpin ? 'animate-spin' : ''}`} style={{ animationDuration: '10s' }} />
        </button>
      </div>

      {/* Bottom Dock */}
      <div className="absolute inset-x-2.5 bottom-2.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/20 bg-slate-950/72 p-2.5 backdrop-blur-md sm:inset-x-3 sm:bottom-3 sm:p-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1">
            {([
              { id: 'day', icon: Sun, label: '日间' },
              { id: 'dusk', icon: Sunrise, label: '黄昏' },
              { id: 'night', icon: Moon, label: '夜景' },
            ] as const).map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setLighting(id)}
                className={`flex min-h-[30px] items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold transition ${
                  lighting === id ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                <Icon className="h-3 w-3" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {FACADES.map((f, idx) => (
              <button
                key={f.name}
                type="button"
                title={f.name}
                aria-label={f.name}
                onClick={() => setFacadeIdx(idx)}
                className={`h-6 w-6 rounded-full border transition ${idx === facadeIdx ? 'scale-110 border-amber-300 ring-2 ring-amber-300/35' : 'border-white/50'}`}
                style={{ backgroundColor: f.swatch }}
              />
            ))}
          </div>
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
                camRef.current.tDist = v.dist;
                if (v.cutaway !== undefined) setCutaway(v.cutaway);
                else if (idx === 0) setCutaway(false);
              }}
              className={`min-h-[30px] rounded-lg px-2.5 text-[11px] font-semibold transition ${
                activeView === idx ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-slate-200 hover:bg-white/20'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
export default Showcase3dHouse;
