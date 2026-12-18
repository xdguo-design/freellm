import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BESPOKE_IMAGES, SKILL_SHOWCASE_IMAGES } from '../utils/mediaRegistry';

interface RippleWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  speed: number;
}

const RIPPLE_THEMES = {
  sapphire: {
    label: '深海青瓷',
    bg: '#0E1722',
    grid: 'rgba(128, 213, 203, 0.08)',
    ringA: '128, 213, 203',
    ringB: '183, 196, 255',
    core: '#80D5CB',
  },
  cobalt: {
    label: '靛蓝墨韵',
    bg: '#0F1426',
    grid: 'rgba(183, 196, 255, 0.09)',
    ringA: '183, 196, 255',
    ringB: '99, 179, 237',
    core: '#B7C4FF',
  },
  terracotta: {
    label: '暖铜微光',
    bg: '#1B1412',
    grid: 'rgba(255, 181, 156, 0.08)',
    ringA: '255, 181, 156',
    ringB: '245, 208, 150',
    core: '#FFB59C',
  },
} as const;

export function RippleEffectDemo({
  compact = false,
  fillHeight = false,
}: {
  compact?: boolean;
  fillHeight?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wavesRef = useRef<RippleWave[]>([]);
  const isVisibleRef = useRef(true);
  const [themeKey, setThemeKey] = useState<keyof typeof RIPPLE_THEMES>('sapphire');
  const [rippleCount, setRippleCount] = useState(3);
  const [autoRain, setAutoRain] = useState(true);
  const themeRef = useRef<(typeof RIPPLE_THEMES)[keyof typeof RIPPLE_THEMES]>(
    RIPPLE_THEMES.sapphire
  );

  useEffect(() => {
    themeRef.current = RIPPLE_THEMES[themeKey];
  }, [themeKey]);

  const spawnRipple = useCallback((x: number, y: number, strong = true) => {
    wavesRef.current.push({
      x,
      y,
      radius: 4,
      maxRadius: strong ? 155 : 110,
      alpha: strong ? 0.92 : 0.65,
      speed: strong ? 2.1 : 1.5,
    });
    if (wavesRef.current.length > 18) {
      wavesRef.current.shift();
    }
    setRippleCount((c) => c + 1);
  }, []);

  useEffect(() => {
    const target = containerRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '120px' }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(240, rect.width);
      height = Math.max(150, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    wavesRef.current = [
      { x: width * 0.35, y: height * 0.5, radius: 22, maxRadius: 145, alpha: 0.78, speed: 1.4 },
      { x: width * 0.64, y: height * 0.45, radius: 52, maxRadius: 155, alpha: 0.55, speed: 1.5 },
      { x: width * 0.5, y: height * 0.65, radius: 84, maxRadius: 165, alpha: 0.35, speed: 1.3 },
    ];

    let autoTimer = 0;
    let lastDrawn = false;
    const renderFrame = () => {
      if (!isVisibleRef.current && lastDrawn) {
        if (!reducedMotion) {
          rafId = window.requestAnimationFrame(renderFrame);
        }
        return;
      }
      lastDrawn = true;

      const theme = themeRef.current;
      ctx.fillStyle = theme.bg;
      ctx.fillRect(0, 0, width, height);

      // Subtle architectural grid under water surface
      ctx.strokeStyle = theme.grid;
      ctx.lineWidth = 1;
      for (let gx = 0; gx < width; gx += 28) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = 0; gy < height; gy += 28) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      if (autoRain && !reducedMotion) {
        autoTimer += 1;
        if (autoTimer % 75 === 0) {
          wavesRef.current.push({
            x: width * (0.2 + Math.random() * 0.6),
            y: height * (0.25 + Math.random() * 0.5),
            radius: 4,
            maxRadius: 135 + Math.random() * 35,
            alpha: 0.78,
            speed: 1.45,
          });
        }
      }

      const nextWaves: RippleWave[] = [];
      for (const w of wavesRef.current) {
        if (!reducedMotion) {
          w.radius += w.speed;
          w.alpha = Math.max(0, (1 - w.radius / w.maxRadius) * 0.9);
        }
        if (w.alpha > 0.02 && w.radius < w.maxRadius) {
          ctx.beginPath();
          ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${theme.ringA}, ${w.alpha.toFixed(3)})`;
          ctx.lineWidth = 2;
          ctx.stroke();

          if (w.radius > 16) {
            ctx.beginPath();
            ctx.arc(w.x, w.y, w.radius * 0.68, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(${theme.ringB}, ${(w.alpha * 0.65).toFixed(3)})`;
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }

          if (w.radius > 34) {
            ctx.beginPath();
            ctx.arc(w.x, w.y, w.radius * 0.38, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(${theme.ringA}, ${(w.alpha * 0.35).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }

          if (w.radius < 22) {
            ctx.beginPath();
            ctx.arc(w.x, w.y, 3.5, 0, Math.PI * 2);
            ctx.fillStyle = theme.core;
            ctx.fill();
          }
          nextWaves.push(w);
        }
      }
      wavesRef.current = nextWaves;

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();
    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [autoRain]);

  const handleSurfaceClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    spawnRipple(e.clientX - rect.left, e.clientY - rect.top, true);
  };

  return (
    <div
      ref={containerRef}
      data-testid="skill-ripple-demo"
      data-ripple-count={rippleCount}
      className={`flex flex-col rounded-lg overflow-hidden border border-dark-outline-variant/80 bg-[#0B111A] ${
        fillHeight ? 'h-full' : ''
      }`}
    >
      {/* Integrated Studio Instrument Top Bar — never covers the water canvas */}
      <div className="px-3.5 py-2 bg-[#080D14] border-b border-white/10 flex items-center justify-between gap-2 font-mono text-[11px]">
        <span className="text-dark-secondary tabular-nums truncate">
          点击水面触发谐波扩散 · 累计 {rippleCount} 次
        </span>
        <span className="text-dark-on-surface-variant shrink-0">60 FPS · Canvas 2D</span>
      </div>

      <div className={fillHeight ? 'relative flex-1 min-h-[220px]' : 'relative'}>
        <canvas
          ref={canvasRef}
          onClick={handleSurfaceClick}
          aria-label="水波纹物理扩散实时演示画布，点击任意位置触发波纹"
          className={`w-full block cursor-crosshair ${
            fillHeight ? 'h-full min-h-[220px]' : compact ? 'h-44' : 'h-60 lg:h-72'
          }`}
        />
      </div>

      <div className="px-3.5 py-2.5 bg-[#0E141D] border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 p-0.5 rounded bg-white/5 border border-white/10">
          {(Object.keys(RIPPLE_THEMES) as Array<keyof typeof RIPPLE_THEMES>).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setThemeKey(key)}
              className={`px-2.5 py-1 rounded font-label text-label-sm transition-colors whitespace-nowrap ${
                themeKey === key
                  ? 'bg-dark-primary text-dark-on-primary'
                  : 'text-dark-on-surface-variant hover:text-white'
              }`}
            >
              {RIPPLE_THEMES[key].label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const canvas = canvasRef.current;
              const w = canvas ? canvas.getBoundingClientRect().width : 300;
              const h = canvas ? canvas.getBoundingClientRect().height : 180;
              spawnRipple(w * (0.25 + Math.random() * 0.5), h * (0.3 + Math.random() * 0.4), true);
            }}
            className="px-3 py-1 rounded bg-dark-secondary text-dark-on-secondary font-label text-label-sm hover:opacity-90 whitespace-nowrap"
          >
            激起波纹
          </button>
          <button
            type="button"
            onClick={() => setAutoRain((v) => !v)}
            className="px-2.5 py-1 rounded border border-white/15 text-dark-on-surface-variant hover:text-white font-mono text-label-sm whitespace-nowrap"
          >
            {autoRain ? '自动雨滴：开' : '自动雨滴：关'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function GlassKineticDemo() {
  const [tilt, setTilt] = useState({ rx: -4, ry: 6, gx: 65, gy: 30 });
  const [frosted, setFrosted] = useState(true);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: Math.round((0.5 - py) * 16),
      ry: Math.round((px - 0.5) * 18),
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
    });
  };

  return (
    <div
      data-testid="skill-glass-demo"
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ rx: -4, ry: 6, gx: 65, gy: 30 })}
      className="h-72 relative overflow-hidden flex flex-col items-center justify-center p-5 select-none bg-[#0D1B2A]"
      style={{ perspective: '780px' }}
    >
      <img
        src={SKILL_SHOWCASE_IMAGES.crystalRefraction}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-80 pointer-events-none"
      />
      <div className="relative z-10 flex flex-col items-center">
        <div
          className="w-64 p-4 rounded-lg border border-white/30 text-white shadow-xl transition-transform duration-150"
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            background: frosted
              ? `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.34), rgba(15,23,42,0.22) 68%)`
              : 'rgba(11, 17, 26, 0.82)',
            backdropFilter: frosted ? 'blur(14px)' : 'none',
          }}
        >
          <div className="flex items-center justify-between font-mono text-[11px] text-white/85">
            <span>SPECULAR GLASS</span>
            <span className="tabular-nums">
              {tilt.rx}° / {tilt.ry}°
            </span>
          </div>
          <div className="font-headline text-title-md mt-2">微光折射质感卡片</div>
          <p className="font-body text-label-sm text-white/85 mt-1">
            移动鼠标观察实时高光跟随与玻璃背景折射
          </p>
        </div>
        <button
          type="button"
          onClick={() => setFrosted((f) => !f)}
          className="mt-3.5 px-3 py-1 rounded bg-black/55 hover:bg-black/75 text-white font-label text-label-sm border border-white/25 backdrop-blur-sm"
        >
          {frosted ? '切换对比：关闭折射层' : '开启流体微光玻璃'}
        </button>
      </div>
    </div>
  );
}

export function EditorialBeforeAfterDemo() {
  const [mode, setMode] = useState<'after' | 'before'>('after');

  return (
    <div
      data-testid="skill-editorial-demo"
      className="h-72 relative overflow-hidden bg-[#0E1520] flex flex-col justify-between p-4 text-white"
    >
      <img
        src={mode === 'after' ? BESPOKE_IMAGES.ontologyBridge : SKILL_SHOWCASE_IMAGES.wireframeBefore}
        alt=""
        aria-hidden="true"
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 pointer-events-none ${
          mode === 'after' ? 'opacity-40' : 'opacity-25'
        }`}
      />
      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="font-mono text-label-sm text-dark-secondary">
          {mode === 'after' ? '使用 Skill 后 · 清晰编辑部层级' : '使用前 · 常见 AI 味胶囊堆砌'}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setMode('before')}
            className={`px-2.5 py-0.5 rounded font-label text-label-sm ${
              mode === 'before'
                ? 'bg-dark-tertiary text-dark-on-tertiary'
                : 'bg-white/10 text-white/80 hover:bg-white/20'
            }`}
          >
            美化前
          </button>
          <button
            type="button"
            onClick={() => setMode('after')}
            className={`px-2.5 py-0.5 rounded font-label text-label-sm ${
              mode === 'after'
                ? 'bg-dark-primary text-dark-on-primary'
                : 'bg-white/10 text-white/80 hover:bg-white/20'
            }`}
          >
            美化后
          </button>
        </div>
      </div>

      {mode === 'before' ? (
        <div className="relative z-10 my-auto p-3.5 rounded-xl bg-gradient-to-r from-purple-700/80 to-pink-600/80 border-l-4 border-purple-300 backdrop-blur-sm flex flex-col gap-2">
          <div className="flex gap-1">
            <span className="px-2 py-0.5 rounded-full bg-purple-200 text-purple-900 text-[10px]">✨ AI POWERED</span>
            <span className="px-2 py-0.5 rounded-full bg-green-200 text-green-900 text-[10px]">● ONLINE</span>
            <span className="px-2 py-0.5 rounded-full bg-blue-200 text-blue-900 text-[10px]">v4.8 PRO</span>
          </div>
          <div className="font-bold text-body-md text-white">// 01_ULTIMATE_AI_DASHBOARD</div>
          <p className="text-label-sm text-white/85">刺眼渐变 + 胶囊三明治 + 伪代码前缀，信息可读性极差。</p>
        </div>
      ) : (
        <div className="relative z-10 my-auto p-4 rounded-lg bg-[#0F1724]/88 border border-white/15 backdrop-blur-md flex items-center gap-3.5">
          <img
            src={BESPOKE_IMAGES.ontologyBridge}
            alt="杂志级图文插图示例"
            className="w-24 h-20 rounded object-cover shrink-0 border border-white/15"
          />
          <div className="flex flex-col gap-1 min-w-0">
            <div className="font-mono text-[11px] text-dark-secondary">
              工程专栏 · 2026-12 · 8 分钟阅读
            </div>
            <div className="font-headline text-title-sm text-white truncate">
              01. 动态本体驱动的企业级语义检索
            </div>
            <p className="font-body text-label-sm text-white/75 line-clamp-2">
              克制留白、真配图与清晰字号阶梯，阅读扫视效率提升 2.1 倍。
            </p>
          </div>
        </div>
      )}

      <div className="relative z-10 font-mono text-[11px] text-white/70">
        点击右上角「美化前 / 美化后」即时对比去 AI 味排版规则
      </div>
    </div>
  );
}

export function ContextCompressionDemo() {
  const [compressed, setCompressed] = useState(true);

  return (
    <div
      data-testid="skill-context-demo"
      className="h-72 relative overflow-hidden bg-[#0B111A] text-dark-on-surface p-4 flex flex-col justify-between"
    >
      <img
        src={SKILL_SHOWCASE_IMAGES.neonRackMatrix}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-28 pointer-events-none"
      />
      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="font-mono text-label-sm text-dark-secondary">
          {compressed ? '已启用 context-mode · 节省 98.6%' : '原始工具输出 · 上下文即将溢出'}
        </span>
        <button
          type="button"
          onClick={() => setCompressed((c) => !c)}
          className="px-2.5 py-0.5 rounded bg-dark-primary text-dark-on-primary font-label text-label-sm"
        >
          {compressed ? '对比原始 128K' : '一键压缩至 1.8K'}
        </button>
      </div>

      <div className="relative z-10 my-auto flex flex-col gap-2.5 p-3.5 rounded-lg bg-[#0B111A]/80 border border-white/12 backdrop-blur-sm">
        <div className="flex items-center justify-between font-mono text-label-sm tabular-nums">
          <span>Token 占用体积</span>
          <span className={compressed ? 'text-dark-secondary' : 'text-dark-tertiary'}>
            {compressed ? '1,780 tokens' : '128,400 tokens'}
          </span>
        </div>
        <div className="h-3 rounded bg-dark-surface-container-high overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              compressed ? 'bg-dark-secondary' : 'bg-dark-tertiary'
            }`}
            style={{ width: compressed ? '6%' : '96%' }}
          />
        </div>
        <pre className="p-2.5 rounded bg-dark-surface-container font-mono text-[11px] text-dark-on-surface-variant overflow-hidden whitespace-pre-wrap line-clamp-3">
          {compressed
            ? '{"failedTests": 1, "file": "src/auth.ts:42", "rootCause": "missing nonce check"}'
            : '[INFO] webpack compiling 1482 modules... [DEBUG] node_modules/lodash/... (126,620 tokens omitted) ... TypeError at line 42'}
        </pre>
      </div>

      <div className="relative z-10 font-mono text-[11px] text-white/65">
        高密度结构化载荷 · 保留行号与根因栈顶
      </div>
    </div>
  );
}

export function SecurityScannerDemo() {
  const [scanned, setScanned] = useState(true);

  const findings = [
    { line: 'L12', issue: '硬编码 API Key 暴露在前端包', fix: '移至服务端 process.env' },
    { line: 'L29', issue: '原始 SQL 字符串拼接风险', fix: '改为参数化占位符查询' },
    { line: 'L44', issue: '未清洗外部链接协议', fix: '校验 https:// 白名单' },
  ];

  return (
    <div
      data-testid="skill-security-demo"
      className="h-72 relative overflow-hidden bg-[#0B111A] text-dark-on-surface p-4 flex flex-col justify-between"
    >
      <img
        src={BESPOKE_IMAGES.geminiSeries}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-28 pointer-events-none"
      />
      <div className="relative z-10 flex items-center justify-between">
        <span className="font-mono text-label-sm text-dark-secondary">
          {scanned ? '已拦截 3 处高危漏洞并给出修复' : '待扫描示例 PR 代码'}
        </span>
        <button
          type="button"
          onClick={() => setScanned((s) => !s)}
          className="px-2.5 py-0.5 rounded bg-dark-secondary text-dark-on-secondary font-label text-label-sm"
        >
          {scanned ? '重置视图' : '运行安全审计'}
        </button>
      </div>

      <div className="relative z-10 my-auto flex flex-col gap-2">
        {findings.map((f) => (
          <div
            key={f.line}
            className="px-3 py-2 rounded bg-[#0E1624]/88 border border-white/15 backdrop-blur-sm flex items-center justify-between gap-2 font-mono text-[11px]"
          >
            <span className={scanned ? 'text-dark-tertiary' : 'text-dark-on-surface-variant'}>
              {f.line} · {f.issue}
            </span>
            <span className="text-dark-secondary shrink-0">
              {scanned ? `→ ${f.fix}` : '待检查'}
            </span>
          </div>
        ))}
      </div>

      <div className="relative z-10 font-mono text-[11px] text-white/65">
        SAST 提交前自动扫描凭证泄露与 SQL 注入风险
      </div>
    </div>
  );
}

export function DocxCraftDemo() {
  const [rendered, setRendered] = useState(true);

  return (
    <div
      data-testid="skill-docx-demo"
      className="h-72 relative overflow-hidden bg-[#111926] p-4 flex flex-col justify-between text-white"
    >
      <img
        src={SKILL_SHOWCASE_IMAGES.editorialSealDesk}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
      />
      <div className="relative z-10 flex items-center justify-between">
        <span className="font-mono text-label-sm text-dark-secondary">
          {rendered ? '结构化 DOCX 排版成品预览' : '原始零散笔记 (Markdown)'}
        </span>
        <button
          type="button"
          onClick={() => setRendered((r) => !r)}
          className="px-2.5 py-0.5 rounded bg-dark-primary text-dark-on-primary font-label text-label-sm"
        >
          {rendered ? '查看原始草稿' : '一键排版成稿'}
        </button>
      </div>

      {rendered ? (
        <div className="relative z-10 my-auto p-4 rounded-lg bg-[#0F1724]/90 border border-white/15 backdrop-blur-md shadow-xl flex flex-col gap-2.5">
          <div className="flex items-center justify-between border-b border-white/15 pb-1.5">
            <span className="font-headline text-title-sm text-white">
              2026 Q4 免费模型选型汇报
            </span>
            <span className="font-mono text-[10px] text-dark-secondary">DOCX · A4</span>
          </div>
          <div className="grid grid-cols-3 gap-2 font-mono text-[11px]">
            <div className="p-2 rounded bg-white/5 border border-white/10">
              <div className="text-white/65">月度降本</div>
              <div className="text-dark-primary font-semibold mt-0.5">-74.2%</div>
            </div>
            <div className="p-2 rounded bg-white/5 border border-white/10">
              <div className="text-white/65">平均 TTFT</div>
              <div className="text-dark-secondary font-semibold mt-0.5">245ms</div>
            </div>
            <div className="p-2 rounded bg-white/5 border border-white/10">
              <div className="text-white/65">通过率</div>
              <div className="text-white font-semibold mt-0.5">96.0%</div>
            </div>
          </div>
        </div>
      ) : (
        <pre className="relative z-10 my-auto p-3 rounded bg-[#0B111A]/90 border border-white/15 font-mono text-[11px] text-white/80 whitespace-pre-wrap">
{`# q4 选型
- deepseek 和 gemini 混用便宜了 74%
- 首字延迟大概 245ms
- 帮我做成可以直接发给老板的 word 表格`}
        </pre>
      )}

      <div className="relative z-10 font-mono text-[11px] text-white/70">
        零散笔记直出高管级 DOCX 报告与 KPI 对齐表
      </div>
    </div>
  );
}

export function AuroraMeshDemo() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isVisibleRef = useRef(true);
  const [palette, setPalette] = useState<'teal' | 'cobalt'>('teal');
  const [drifting, setDrifting] = useState(true);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const target = containerRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '120px' }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!drifting || reducedMotion) return;
    let raf = 0;
    let t = 0;
    const step = () => {
      if (isVisibleRef.current) {
        t += 0.025;
        setPhase(t);
      }
      raf = window.requestAnimationFrame(step);
    };
    raf = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(raf);
  }, [drifting]);

  const x1 = Math.round(28 + Math.sin(phase) * 14);
  const y1 = Math.round(35 + Math.cos(phase * 0.8) * 14);
  const x2 = Math.round(74 + Math.cos(phase * 1.1) * 14);
  const y2 = Math.round(68 + Math.sin(phase * 0.9) * 12);

  const bgGradient =
    palette === 'teal'
      ? `radial-gradient(circle at ${x1}% ${y1}%, rgba(0,168,150,0.42), transparent 55%), radial-gradient(circle at ${x2}% ${y2}%, rgba(37,99,235,0.36), transparent 58%), #0E1722`
      : `radial-gradient(circle at ${x1}% ${y1}%, rgba(99,102,241,0.45), transparent 55%), radial-gradient(circle at ${x2}% ${y2}%, rgba(14,165,233,0.36), transparent 58%), #0F1426`;

  return (
    <div
      ref={containerRef}
      data-testid="skill-aurora-demo"
      className="h-72 p-4 flex flex-col justify-between text-white"
      style={{ background: bgGradient }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-dark-secondary">
          AURORA MESH · WCAG AA ≥ 4.5:1
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPalette((p) => (p === 'teal' ? 'cobalt' : 'teal'))}
            className="px-2.5 py-0.5 rounded bg-white/15 hover:bg-white/25 font-label text-label-sm text-white whitespace-nowrap"
          >
            {palette === 'teal' ? '极光青瓷' : '深空靛蓝'}
          </button>
          <button
            type="button"
            onClick={() => setDrifting((d) => !d)}
            className="px-2 py-0.5 rounded border border-white/25 font-mono text-label-sm text-white/90 whitespace-nowrap"
          >
            {drifting ? '漂移：开' : '已暂停'}
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <div className="font-headline text-title-md">低频极光柔光流体舞台</div>
        <p className="font-body text-label-sm text-white/80">
          3 锚点低频相位漂移，离屏自动休眠，保证前景白字清晰可读。
        </p>
      </div>
    </div>
  );
}

export function BorderBeamSpotlightDemo() {
  const [spot, setSpot] = useState({ x: 52, y: 48, active: false });
  const [beamPaused, setBeamPaused] = useState(false);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpot({
      x: Math.round(((e.clientX - rect.left) / rect.width) * 100),
      y: Math.round(((e.clientY - rect.top) / rect.height) * 100),
      active: true,
    });
  };

  return (
    <div
      data-testid="skill-beam-demo"
      onMouseMove={handleMove}
      onMouseLeave={() => setSpot((s) => ({ ...s, active: false }))}
      className="h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-dark-on-surface relative"
      style={{
        backgroundImage: spot.active
          ? `radial-gradient(180px circle at ${spot.x}% ${spot.y}%, rgba(128,213,203,0.18), transparent 72%), linear-gradient(to right, rgba(148,163,184,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.08) 1px, transparent 1px)`
          : 'linear-gradient(to right, rgba(148,163,184,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.08) 1px, transparent 1px)',
        backgroundSize: spot.active ? '100% 100%, 24px 24px, 24px 24px' : '24px 24px',
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-label-sm text-dark-secondary">
          SPOTLIGHT GRID · ({spot.x}%, {spot.y}%)
        </span>
        <button
          type="button"
          onClick={() => setBeamPaused((p) => !p)}
          className="px-2 py-0.5 rounded bg-dark-surface-container border border-dark-outline-variant font-mono text-label-sm text-dark-on-surface-variant"
        >
          {beamPaused ? '恢复巡航' : '锁定聚光'}
        </button>
      </div>

      <div className="p-3 rounded border border-dark-secondary/45 bg-dark-surface-container/85 flex items-center justify-between gap-3">
        <div>
          <div className="font-title text-title-sm text-dark-on-surface">
            Border Beam + 指针聚光灯网格
          </div>
          <p className="font-body text-label-sm text-dark-on-surface-variant mt-0.5">
            移入画布观察局部网格点亮，离开即休眠不耗 CPU。
          </p>
        </div>
        <span className="font-mono text-label-sm text-dark-primary shrink-0">
          {beamPaused ? 'PAUSED' : 'GPU LAYER'}
        </span>
      </div>
    </div>
  );
}

export function ConstellationDemo() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });
  const isVisibleRef = useRef(true);
  const [linkedCount, setLinkedCount] = useState(0);

  useEffect(() => {
    const target = containerRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '120px' }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 320;
    let height = 160;
    let raf = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(240, rect.width);
      height = Math.max(130, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const nodes = Array.from({ length: 26 }, (_, i) => ({
      x: ((i * 53) % 97) * 0.01 * width,
      y: ((i * 37) % 89) * 0.01 * height,
      vx: ((i % 5) - 2) * 0.28 || 0.22,
      vy: (((i + 2) % 5) - 2) * 0.24 || -0.18,
    }));

    let frameIdx = 0;
    let lastDrawn = false;
    const render = () => {
      if (!isVisibleRef.current && lastDrawn) {
        if (!reducedMotion) raf = window.requestAnimationFrame(render);
        return;
      }
      lastDrawn = true;

      ctx.fillStyle = '#0B111A';
      ctx.fillRect(0, 0, width, height);

      for (const n of nodes) {
        if (!reducedMotion) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 10 || n.x > width - 10) n.vx *= -1;
          if (n.y < 10 || n.y > height - 10) n.vy *= -1;

          if (pointerRef.current.active) {
            const dx = pointerRef.current.x - n.x;
            const dy = pointerRef.current.y - n.y;
            const dSq = dx * dx + dy * dy;
            if (dSq > 100 && dSq < 9000) {
              n.x += dx * 0.018;
              n.y += dy * 0.018;
            }
          }
        }
      }

      let links = 0;
      const maxSq = 88 * 88;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dSq = (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y);
          if (dSq < maxSq) {
            links++;
            const alpha = (1 - Math.sqrt(dSq) / 88) * 0.55;
            ctx.strokeStyle = `rgba(128, 213, 203, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      for (const n of nodes) {
        ctx.fillStyle = '#B7C4FF';
        ctx.beginPath();
        ctx.arc(n.x, n.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      if (frameIdx % 12 === 0) {
        setLinkedCount(links);
      }
      frameIdx++;
      if (!reducedMotion) raf = window.requestAnimationFrame(render);
    };

    render();
    return () => {
      window.removeEventListener('resize', resize);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      data-testid="skill-constellation-demo"
      className="h-72 bg-[#0B111A] flex flex-col"
    >
      {/* Clean top bezel bar — zero collision with floating stars */}
      <div className="px-3.5 py-2 bg-[#080D14] border-b border-white/10 flex items-center justify-between gap-2 font-mono text-[11px] shrink-0">
        <span className="text-dark-secondary tabular-nums truncate">
          移动鼠标磁吸 · 26 节点 · {linkedCount} 条连线
        </span>
        <span className="text-dark-on-surface-variant shrink-0">O(N²) 剪枝</span>
      </div>
      <canvas
        ref={canvasRef}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          pointerRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top, active: true };
        }}
        onMouseLeave={() => {
          pointerRef.current.active = false;
        }}
        aria-label="3D 磁吸粒子连线星图实时演示画布"
        className="w-full flex-1 min-h-0 block cursor-crosshair"
      />
    </div>
  );
}

const DOCK_APPS = [
  { id: 'motion', short: 'FM', label: 'Motion 弹簧', tip: 'Spring 物理弹性缩放' },
  { id: 'shader', short: 'GL', label: 'GLSL 着色器', tip: 'GPU 片段光影渲染' },
  { id: 'glass', short: 'BG', label: 'Specular 玻璃', tip: '径向高光与 3D 视差' },
  { id: 'beam', short: 'BM', label: 'Border Beam', tip: '聚焦光束边框巡航' },
  { id: 'type', short: 'TX', label: 'Text Scramble', tip: '矩阵字符渐进解码' },
  { id: 'cli', short: 'SK', label: 'SKILL.md', tip: '一键写入项目规范' },
] as const;

export function MagneticDockDemo() {
  const [pointerIdx, setPointerIdx] = useState<number | null>(null);
  const [activeId, setActiveId] = useState<(typeof DOCK_APPS)[number]['id']>('motion');

  const activeApp = DOCK_APPS.find((a) => a.id === activeId) ?? DOCK_APPS[0];

  return (
    <div
      data-testid="skill-dock-demo"
      className="h-72 relative overflow-hidden bg-[#0B111A] p-4 flex flex-col justify-between text-dark-on-surface select-none"
    >
      <img
        src={SKILL_SHOWCASE_IMAGES.alpineTwilightDock}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-80 pointer-events-none"
      />
      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="font-mono text-label-sm text-white/90 bg-black/45 px-2 py-0.5 rounded backdrop-blur-sm">
          MAGNETIC DOCK · {activeApp.label}
        </span>
        <span className="font-mono text-label-sm text-white/80 bg-black/45 px-2 py-0.5 rounded backdrop-blur-sm">
          {activeApp.tip}
        </span>
      </div>

      <div
        onMouseLeave={() => setPointerIdx(null)}
        className="mx-auto px-3 py-2.5 rounded-xl bg-dark-surface-container/90 border border-dark-outline-variant flex items-end gap-2.5"
      >
        {DOCK_APPS.map((app, idx) => {
          const dist = pointerIdx === null ? 99 : Math.abs(pointerIdx - idx);
          const scale =
            dist === 0 ? 1.38 : dist === 1 ? 1.18 : dist === 2 ? 1.06 : 1;
          const lift = dist === 0 ? -8 : dist === 1 ? -3 : 0;
          const isSelected = app.id === activeId;

          return (
            <button
              key={app.id}
              type="button"
              onMouseEnter={() => setPointerIdx(idx)}
              onFocus={() => setPointerIdx(idx)}
              onClick={() => setActiveId(app.id)}
              aria-label={app.label}
              className={`w-10 h-10 rounded-lg font-mono text-label-sm font-semibold flex items-center justify-center transition-transform duration-150 ${
                isSelected
                  ? 'bg-dark-secondary text-dark-on-secondary ring-2 ring-dark-primary/70'
                  : 'bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant hover:text-dark-secondary'
              }`}
              style={{
                transform: `translateY(${lift}px) scale(${scale})`,
                transformOrigin: 'bottom center',
              }}
            >
              {app.short}
            </button>
          );
        })}
      </div>

      <div className="relative z-10 flex items-center justify-between font-body text-label-sm text-white/85">
        <span>横向滑过或点击 Dock 图标，体验高斯磁吸放大与基线抬升</span>
        <span className="font-mono text-dark-secondary shrink-0">Transform Only</span>
      </div>
    </div>
  );
}

const SCRAMBLE_PRESETS = [
  'FREELLM · ZERO-COST FRONTEND MOTION LAB',
  'REACT BITS DECRYPTED TEXT · 60 FPS GPU',
  'SHADCN + TAILWIND · ZERO REFLOW RUNTIME',
] as const;

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%*+-/';

export function TextScrambleDemo() {
  const [presetIdx, setPresetIdx] = useState(0);
  const targetText = SCRAMBLE_PRESETS[presetIdx];
  const [displayText, setDisplayText] = useState<string>(targetText);
  const [runSeed, setRunSeed] = useState(1);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setDisplayText(targetText);
      return;
    }

    let step = 0;
    const totalChars = targetText.length;
    const timer = window.setInterval(() => {
      step += 1.25;
      const resolvedCount = Math.floor(step);
      const next = targetText
        .split('')
        .map((ch, idx) => {
          if (ch === ' ' || ch === '·' || ch === '-' || idx < resolvedCount) return ch;
          return GLYPHS[(idx * 7 + Math.floor(step * 3) + runSeed) % GLYPHS.length];
        })
        .join('');
      setDisplayText(next);
      if (resolvedCount >= totalChars) {
        window.clearInterval(timer);
        setDisplayText(targetText);
      }
    }, 24);

    return () => window.clearInterval(timer);
  }, [targetText, runSeed]);

  return (
    <div
      data-testid="skill-scramble-demo"
      onMouseEnter={() => setRunSeed((s) => s + 1)}
      className="h-72 relative overflow-hidden bg-[#0B111A] p-4 flex flex-col justify-between text-dark-on-surface"
    >
      <img
        src={SKILL_SHOWCASE_IMAGES.cyberStage}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none"
      />
      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="font-mono text-label-sm text-dark-secondary">
          DECRYPTED TEXT · 字符矩阵解码
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPresetIdx((i) => (i + 1) % SCRAMBLE_PRESETS.length)}
            className="px-2 py-0.5 rounded bg-black/55 border border-white/15 text-white/85 hover:text-white font-label text-label-sm"
          >
            切换文案
          </button>
          <button
            type="button"
            onClick={() => setRunSeed((s) => s + 1)}
            className="px-2.5 py-0.5 rounded bg-dark-secondary text-dark-on-secondary font-label text-label-sm"
          >
            重新解码
          </button>
        </div>
      </div>

      <div className="relative z-10 my-auto p-4 rounded-lg bg-[#0B111A]/82 border border-white/15 backdrop-blur-md font-mono text-body-md lg:text-title-sm tracking-wide text-dark-primary truncate">
        {displayText}
      </div>

      <p className="relative z-10 font-body text-label-sm text-white/80">
        移入卡片或点击「重新解码」，锁定等宽字符防抖动，左到右逐帧解密显现。
      </p>
    </div>
  );
}

export function HologramFoilDemo() {
  const [foil, setFoil] = useState<'rainbow' | 'titanium'>('rainbow');
  const [pos, setPos] = useState({ rx: -3, ry: 5, gx: 62, gy: 34 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setPos({
      rx: Math.round((0.5 - py) * 14),
      ry: Math.round((px - 0.5) * 16),
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
    });
  };

  const foilOverlay =
    foil === 'rainbow'
      ? `radial-gradient(190px circle at ${pos.gx}% ${pos.gy}%, rgba(255,255,255,0.28), transparent 65%), linear-gradient(115deg, rgba(128,213,203,0.18) 12%, rgba(183,196,255,0.22) 48%, rgba(255,181,156,0.18) 84%)`
      : `radial-gradient(190px circle at ${pos.gx}% ${pos.gy}%, rgba(255,255,255,0.26), transparent 60%), linear-gradient(135deg, rgba(226,232,240,0.14) 0%, rgba(100,116,139,0.08) 50%, rgba(226,232,240,0.18) 100%)`;

  return (
    <div
      data-testid="skill-hologram-demo"
      onMouseMove={handleMove}
      onMouseLeave={() => setPos({ rx: -3, ry: 5, gx: 62, gy: 34 })}
      className="h-72 relative overflow-hidden bg-[#0B101B] p-4 flex flex-col items-center justify-center gap-3 select-none"
      style={{ perspective: '780px' }}
    >
      <img
        src={SKILL_SHOWCASE_IMAGES.obsidianTitanium}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
      />
      <div
        className="relative z-10 w-full max-w-[300px] p-4 rounded-lg border border-white/25 text-white shadow-2xl transition-transform duration-150"
        style={{
          transform: `rotateX(${pos.rx}deg) rotateY(${pos.ry}deg)`,
          background: `${foilOverlay}, rgba(17, 24, 39, 0.84)`,
        }}
      >
        <div className="flex items-center justify-between font-mono text-[11px] text-white/80">
          <span>{foil === 'rainbow' ? 'HOLOGRAM PRISM' : 'BRUSHED TITANIUM'}</span>
          <span className="tabular-nums">
            {pos.rx}° / {pos.ry}°
          </span>
        </div>
        <div className="font-headline text-title-md mt-2">3D 全息镭射折射徽章</div>
        <p className="font-body text-label-sm text-white/80 mt-1">
          双层高光条纹随指针跟手掠过，钛金纹理底座保字迹锐利。
        </p>
      </div>

      <button
        type="button"
        onClick={() => setFoil((f) => (f === 'rainbow' ? 'titanium' : 'rainbow'))}
        className="relative z-10 px-3 py-1 rounded bg-black/55 hover:bg-black/75 text-white font-label text-label-sm border border-white/25"
      >
        {foil === 'rainbow' ? '切换：拉丝钛金膜' : '切换：极光全息膜'}
      </button>
    </div>
  );
}

const TICKER_PRESETS = [
  { label: 'context-mode 压缩前', value: 128400, unit: 'tokens', ratio: '100.0%' },
  { label: 'context-mode 压缩后', value: 1780, unit: 'tokens', ratio: '节省 98.6%' },
  { label: '东京 CN2 网关延迟', value: 38, unit: 'ms RTT', ratio: '稳定直连' },
] as const;

export function KineticNumberTickerDemo() {
  const [idx, setIdx] = useState(1);
  const preset = TICKER_PRESETS[idx];
  const [displayNum, setDisplayNum] = useState<number>(preset.value);
  const prevValRef = useRef<number>(preset.value);

  useEffect(() => {
    const target = preset.value;
    const start = prevValRef.current;
    prevValRef.current = target;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || start === target) {
      setDisplayNum(target);
      return;
    }

    const startTime = performance.now();
    const duration = 520;
    let raf = 0;

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayNum(Math.round(start + (target - start) * eased));
      if (progress < 1) {
        raf = window.requestAnimationFrame(step);
      }
    };
    raf = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(raf);
  }, [preset.value]);

  return (
    <div
      data-testid="skill-ticker-demo"
      className="h-72 relative overflow-hidden bg-[#0B111A] p-4 flex flex-col justify-between text-dark-on-surface"
    >
      <img
        src={BESPOKE_IMAGES.modelBench}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-32 pointer-events-none"
      />
      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="font-mono text-label-sm text-dark-secondary">
          KINETIC TICKER · TABULAR-NUMS
        </span>
        <span className="font-mono text-label-sm text-dark-primary">{preset.ratio}</span>
      </div>

      <div className="relative z-10 my-auto p-4 rounded-lg bg-[#0B111A]/85 border border-white/15 backdrop-blur-md flex items-baseline justify-between gap-2">
        <span className="font-body text-body-md text-white/85">{preset.label}</span>
        <div className="font-mono text-headline-md text-dark-secondary tabular-nums">
          {displayNum.toLocaleString()} <span className="text-label-md text-white/70">{preset.unit}</span>
        </div>
      </div>

      <div className="relative z-10 flex flex-wrap items-center gap-1.5">
        {TICKER_PRESETS.map((p, i) => (
          <button
            key={p.label}
            type="button"
            onClick={() => setIdx(i)}
            className={`px-2.5 py-1 rounded font-label text-label-sm transition-colors ${
              idx === i
                ? 'bg-dark-primary text-dark-on-primary'
                : 'bg-black/55 text-white/80 hover:text-white border border-white/15'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}
