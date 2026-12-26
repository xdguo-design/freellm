import React, { useEffect, useRef, useState } from 'react';
import { RotateCw, Shirt, Sparkles } from 'lucide-react';
import { useRafVisibility } from '../../hooks/useRafVisibility';
import { StudioLightEnv, StudioPbrRenderer, clamp, lerp } from './webgl/pbrEngine';
import { OUTFITS, OutfitId, buildFashionScene } from './webgl/fashionGeometry';

const VIEWS = [
  { label: '全身', yaw: 0.28, pitch: 0.08, dist: 5.5, targetY: -0.18 },
  { label: '背面', yaw: Math.PI - 0.16, pitch: 0.08, dist: 5.5, targetY: -0.18 },
  { label: '侧面', yaw: Math.PI / 2 - 0.05, pitch: 0.06, dist: 5.4, targetY: -0.18 },
  { label: '细节', yaw: 0.16, pitch: 0.12, dist: 3.1, targetY: 0.45 },
];

export function Showcase3dFashion() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<StudioPbrRenderer | null>(null);
  const { shouldAnimate } = useRafVisibility(canvasRef);

  const [outfitId, setOutfitId] = useState<OutfitId>('denim');
  const [colorIdx, setColorIdx] = useState(0);
  const [autoSpin, setAutoSpin] = useState(true);
  const [activeView, setActiveView] = useState(0);
  const [webglError, setWebglError] = useState(false);

  const camRef = useRef({
    yaw: 0.28, pitch: 0.08, dist: 5.5, targetY: -0.18,
    tYaw: 0.28, tPitch: 0.08, tDist: 5.5, tTargetY: -0.18,
    vx: 0, vy: 0, dragging: false, lx: 0, ly: 0, time: 0,
  });

  const outfit = OUTFITS.find((o) => o.id === outfitId) ?? OUTFITS[0];
  const color = outfit.colors[colorIdx] ?? outfit.colors[0];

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
    rendererRef.current?.setScene(buildFashionScene(outfit, color));
  }, [outfit, color]);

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

    const env: StudioLightEnv = {
      bgTop: [0.95, 0.93, 0.90],
      bgMid: [0.89, 0.87, 0.83],
      bgBot: [0.78, 0.75, 0.71],
      keyDir: [0.46, 0.65, 0.72],
      keyColor: [1.0, 0.97, 0.93],
      keyIntensity: 2.0,
      fillDir: [-0.68, 0.36, 0.56],
      fillColor: [0.88, 0.92, 0.98],
      fillIntensity: 0.95,
      rimDir: [-0.52, 0.42, -0.78],
      rimColor: [1.0, 0.96, 0.89],
      rimIntensity: 1.25,
      ambient: 0.46,
      envIntensity: 0.88,
      exposure: 1.0,
      softboxStrength: 0.9,
    };

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const c = camRef.current;
      c.time += dt;
      if (!c.dragging) {
        c.tYaw += c.vx;
        c.tPitch = clamp(c.tPitch + c.vy, -0.25, 0.65);
        c.vx *= 0.9;
        c.vy *= 0.9;
        if (autoSpin && Math.abs(c.vx) < 0.001) c.tYaw += dt * 0.32;
      }
      c.yaw = lerp(c.yaw, c.tYaw, 0.14);
      c.pitch = lerp(c.pitch, c.tPitch, 0.14);
      c.dist = lerp(c.dist, c.tDist, 0.14);
      c.targetY = lerp(c.targetY, c.tTargetY, 0.14);

      const eye: [number, number, number] = [
        Math.sin(c.yaw) * Math.cos(c.pitch) * c.dist,
        c.targetY + Math.sin(c.pitch) * c.dist,
        Math.cos(c.yaw) * Math.cos(c.pitch) * c.dist,
      ];
      renderer.render(eye, [0, c.targetY, 0], env, c.time);
      if (shouldAnimate) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [autoSpin, shouldAnimate]);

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
    camRef.current.tYaw -= dx * 0.01;
    camRef.current.tPitch = clamp(camRef.current.tPitch + dy * 0.008, -0.25, 0.65);
    camRef.current.vx = -dx * 0.003;
    camRef.current.vy = dy * 0.002;
  };
  const onPointerUp = () => {
    camRef.current.dragging = false;
  };
  const onWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    camRef.current.tDist = clamp(camRef.current.tDist + e.deltaY * 0.004, 2.8, 7.6);
  };

  if (webglError) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#e8e3dc] p-6 text-center text-sm text-stone-700">
        当前设备暂不支持实时三维试衣，请更新浏览器或开启硬件加速后重试。
      </div>
    );
  }

  return (
    <div
      className="relative h-full w-full overflow-hidden text-stone-900 select-none"
      style={{
        background: 'radial-gradient(circle at 50% 18%, #f8f5f0 0%, #e4dfd7 58%, #cbc4b9 100%)',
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

      {/* Top Left Title */}
      <div className="pointer-events-none absolute top-3 left-3 max-w-[70%] rounded-xl border border-white/70 bg-white/78 px-3 py-2 shadow-sm backdrop-blur-md">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.12em] text-stone-500">
          <Shirt className="h-3 w-3 text-stone-700" />
          <span>{outfit.fit}</span>
        </div>
        <div className="mt-0.5 text-xs font-bold leading-snug text-stone-900 sm:text-sm">{outfit.title}</div>
        <div className="text-[10px] text-stone-500">{outfit.fabric} · {outfit.price}</div>
      </div>

      {/* Top Right Spin */}
      <div className="absolute top-3 right-3">
        <button
          type="button"
          onClick={() => setAutoSpin((v) => !v)}
          aria-label="自动旋转"
          className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition ${
            autoSpin ? 'border-stone-900 bg-stone-900 text-white' : 'border-white/70 bg-white/80 text-stone-700 hover:bg-white'
          }`}
        >
          <RotateCw className={`h-3.5 w-3.5 ${autoSpin ? 'animate-spin' : ''}`} style={{ animationDuration: '8s' }} />
        </button>
      </div>

      {/* Bottom Dock */}
      <div className="absolute inset-x-2.5 bottom-2.5 flex flex-col gap-2 rounded-2xl border border-white/75 bg-white/86 p-2.5 shadow-lg backdrop-blur-md sm:inset-x-3 sm:bottom-3 sm:p-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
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
                className={`flex min-h-[34px] shrink-0 items-center gap-1 rounded-full px-3 text-[11px] font-semibold transition ${
                  active ? 'bg-stone-900 text-white shadow-sm' : 'bg-stone-200/75 text-stone-700 hover:bg-stone-300/80'
                }`}
              >
                {active && <Sparkles className="h-3 w-3 text-amber-300" />}
                {item.shortLabel}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {outfit.colors.map((sw, idx) => (
              <button
                key={sw.name}
                type="button"
                title={sw.name}
                aria-label={sw.name}
                onClick={() => setColorIdx(idx)}
                className={`h-6 w-6 rounded-full border transition ${
                  idx === colorIdx ? 'scale-110 border-stone-900 ring-2 ring-stone-900/20' : 'border-white shadow-sm hover:scale-105'
                }`}
                style={{ backgroundColor: sw.swatch }}
              />
            ))}
            <span className="text-[11px] font-medium text-stone-700">{color.name}</span>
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
                  camRef.current.tTargetY = v.targetY;
                }}
                className={`min-h-[30px] rounded-lg px-2.5 text-[11px] font-semibold transition ${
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
