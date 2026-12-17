import React, { useCallback, useEffect, useRef, useState } from 'react';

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

export function RippleEffectDemo({ compact = false }: { compact?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wavesRef = useRef<RippleWave[]>([]);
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

    // Seed initial graceful ripples so first paint immediately shows wave geometry
    wavesRef.current = [
      { x: width * 0.35, y: height * 0.5, radius: 22, maxRadius: 145, alpha: 0.78, speed: 1.4 },
      { x: width * 0.64, y: height * 0.45, radius: 52, maxRadius: 155, alpha: 0.55, speed: 1.5 },
      { x: width * 0.5, y: height * 0.65, radius: 84, maxRadius: 165, alpha: 0.35, speed: 1.3 },
    ];

    let autoTimer = 0;
    const renderFrame = () => {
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
          // Outer caustic ring
          ctx.beginPath();
          ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${theme.ringA}, ${w.alpha.toFixed(3)})`;
          ctx.lineWidth = 2;
          ctx.stroke();

          // Secondary harmonic inner ring
          if (w.radius > 16) {
            ctx.beginPath();
            ctx.arc(w.x, w.y, w.radius * 0.68, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(${theme.ringB}, ${(w.alpha * 0.65).toFixed(3)})`;
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }

          // Tertiary subtle echo ring
          if (w.radius > 34) {
            ctx.beginPath();
            ctx.arc(w.x, w.y, w.radius * 0.38, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(${theme.ringA}, ${(w.alpha * 0.35).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }

          // Impact center glow dot during initial drop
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
      data-testid="skill-ripple-demo"
      data-ripple-count={rippleCount}
      className="flex flex-col rounded overflow-hidden border border-dark-outline-variant bg-dark-surface-container-lowest"
    >
      <div className="relative">
        <canvas
          ref={canvasRef}
          onClick={handleSurfaceClick}
          aria-label="水波纹物理扩散实时演示画布，点击任意位置触发波纹"
          className={`w-full block cursor-crosshair ${compact ? 'h-44' : 'h-60 lg:h-72'}`}
        />
        <div className="pointer-events-none absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2">
          <span className="font-mono text-label-sm text-dark-secondary bg-dark-surface-container-lowest/80 px-2 py-0.5 rounded">
            点击水面触发真实波纹 · 累计 {rippleCount} 次扩散
          </span>
          <span className="font-mono text-label-sm text-dark-on-surface-variant bg-dark-surface-container-lowest/80 px-2 py-0.5 rounded">
            60 FPS Canvas
          </span>
        </div>
      </div>

      <div className="px-3 py-2 bg-dark-surface-container border-t border-dark-outline-variant flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {(Object.keys(RIPPLE_THEMES) as Array<keyof typeof RIPPLE_THEMES>).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setThemeKey(key)}
              className={`px-2 py-0.5 rounded font-label text-label-sm transition-colors ${
                themeKey === key
                  ? 'bg-dark-primary text-dark-on-primary'
                  : 'bg-dark-surface-container-high text-dark-on-surface-variant hover:text-dark-on-surface'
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
            className="px-2.5 py-0.5 rounded bg-dark-secondary text-dark-on-secondary font-label text-label-sm hover:opacity-90"
          >
            激起波纹
          </button>
          <button
            type="button"
            onClick={() => setAutoRain((v) => !v)}
            className="px-2 py-0.5 rounded border border-dark-outline-variant text-dark-on-surface-variant hover:text-dark-on-surface font-mono text-label-sm"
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
      className="h-48 rounded overflow-hidden border border-light-outline-variant relative flex flex-col items-center justify-center p-4 select-none"
      style={{
        background:
          'linear-gradient(135deg, #0D1B2A 0%, #16304B 52%, #004E49 100%)',
        perspective: '700px',
      }}
    >
      <div
        className="w-56 p-4 rounded-md border border-white/25 text-white transition-transform duration-150"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          background: frosted
            ? `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.28), rgba(255,255,255,0.06) 65%)`
            : 'rgba(15, 23, 42, 0.72)',
          backdropFilter: frosted ? 'blur(12px)' : 'none',
        }}
      >
        <div className="flex items-center justify-between font-mono text-[11px] text-white/75">
          <span>SPECULAR GLASS</span>
          <span>
            {tilt.rx}° / {tilt.ry}°
          </span>
        </div>
        <div className="font-headline text-title-md mt-2">微光折射质感卡片</div>
        <p className="font-body text-label-sm text-white/80 mt-1">
          移动鼠标观察实时高光跟随与 3D 视差倾角
        </p>
      </div>
      <button
        type="button"
        onClick={() => setFrosted((f) => !f)}
        className="mt-3 px-2.5 py-1 rounded bg-white/15 hover:bg-white/25 text-white font-label text-label-sm border border-white/20"
      >
        {frosted ? '切换对比：关闭折射层' : '开启流体微光玻璃'}
      </button>
    </div>
  );
}

export function EditorialBeforeAfterDemo() {
  const [mode, setMode] = useState<'after' | 'before'>('after');

  return (
    <div
      data-testid="skill-editorial-demo"
      className="h-48 rounded overflow-hidden border border-light-outline-variant bg-light-surface-container-low flex flex-col justify-between p-3.5"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-label-sm text-light-on-surface-variant">
          {mode === 'after' ? '使用 Skill 后 · 清晰编辑部层级' : '使用前 · 常见 AI 味胶囊堆砌'}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setMode('before')}
            className={`px-2 py-0.5 rounded font-label text-label-sm ${
              mode === 'before'
                ? 'bg-light-tertiary text-light-on-tertiary'
                : 'bg-light-surface-container text-light-on-surface-variant'
            }`}
          >
            美化前
          </button>
          <button
            type="button"
            onClick={() => setMode('after')}
            className={`px-2 py-0.5 rounded font-label text-label-sm ${
              mode === 'after'
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-light-surface-container text-light-on-surface-variant'
            }`}
          >
            美化后
          </button>
        </div>
      </div>

      {mode === 'before' ? (
        <div className="p-3 rounded-xl bg-gradient-to-r from-purple-600/15 to-pink-500/15 border-l-4 border-purple-500 flex flex-col gap-1.5">
          <div className="flex gap-1">
            <span className="px-2 py-0.5 rounded-full bg-purple-200 text-purple-900 text-[10px]">✨ AI POWERED</span>
            <span className="px-2 py-0.5 rounded-full bg-green-200 text-green-900 text-[10px]">● ONLINE</span>
            <span className="px-2 py-0.5 rounded-full bg-blue-200 text-blue-900 text-[10px]">v4.8 PRO</span>
          </div>
          <div className="font-bold text-body-sm text-purple-950">// 01_ULTIMATE_AI_DASHBOARD</div>
          <p className="text-label-sm text-slate-600">刺眼渐变 + 胶囊三明治 + 伪代码前缀，信息可读性极差。</p>
        </div>
      ) : (
        <div className="p-3 rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-1.5">
          <div className="font-mono text-label-sm text-light-on-surface-variant">
            工程专栏 · 2026-12 · 8 分钟阅读
          </div>
          <div className="font-headline text-title-md text-light-on-surface">
            01. 动态本体驱动的企业级语义检索架构
          </div>
          <p className="font-body text-label-sm text-light-on-surface-variant">
            克制留白、无框分隔符与清晰字号阶梯，阅读扫视效率提升 2.1 倍。
          </p>
        </div>
      )}
    </div>
  );
}

export function ContextCompressionDemo() {
  const [compressed, setCompressed] = useState(true);

  return (
    <div
      data-testid="skill-context-demo"
      className="h-48 rounded overflow-hidden border border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface p-3.5 flex flex-col justify-between"
    >
      <div className="flex items-center justify-between gap-2">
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

      <div className="flex flex-col gap-2">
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
        <pre className="p-2 rounded bg-dark-surface-container font-mono text-[11px] text-dark-on-surface-variant overflow-hidden whitespace-pre-wrap line-clamp-3">
          {compressed
            ? '{"failedTests": 1, "file": "src/auth.ts:42", "rootCause": "missing nonce check"}'
            : '[INFO] webpack compiling 1482 modules... [DEBUG] node_modules/lodash/... (126,620 tokens omitted) ... TypeError at line 42'}
        </pre>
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
      className="h-48 rounded overflow-hidden border border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface p-3.5 flex flex-col justify-between"
    >
      <div className="flex items-center justify-between">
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

      <div className="flex flex-col gap-1.5">
        {findings.map((f) => (
          <div
            key={f.line}
            className="px-2.5 py-1.5 rounded bg-dark-surface-container border border-dark-outline-variant flex items-center justify-between gap-2 font-mono text-[11px]"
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
    </div>
  );
}

export function DocxCraftDemo() {
  const [rendered, setRendered] = useState(true);

  return (
    <div
      data-testid="skill-docx-demo"
      className="h-48 rounded overflow-hidden border border-light-outline-variant bg-light-surface-container-low p-3.5 flex flex-col justify-between"
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-label-sm text-light-primary">
          {rendered ? '结构化 DOCX 排版成品预览' : '原始零散笔记 (Markdown)'}
        </span>
        <button
          type="button"
          onClick={() => setRendered((r) => !r)}
          className="px-2.5 py-0.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
        >
          {rendered ? '查看原始草稿' : '一键排版成稿'}
        </button>
      </div>

      {rendered ? (
        <div className="p-3 rounded bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-1.5">
          <div className="flex items-center justify-between border-b border-light-outline-variant pb-1">
            <span className="font-headline text-title-sm text-light-on-surface">
              2026 Q4 免费模型选型汇报
            </span>
            <span className="font-mono text-[10px] text-light-secondary">DOCX · A4</span>
          </div>
          <div className="grid grid-cols-3 gap-2 font-mono text-[11px] pt-1">
            <div className="p-1.5 rounded bg-light-surface-container-low">
              <div className="text-light-on-surface-variant">月度降本</div>
              <div className="text-light-primary font-semibold">-74.2%</div>
            </div>
            <div className="p-1.5 rounded bg-light-surface-container-low">
              <div className="text-light-on-surface-variant">平均 TTFT</div>
              <div className="text-light-secondary font-semibold">245ms</div>
            </div>
            <div className="p-1.5 rounded bg-light-surface-container-low">
              <div className="text-light-on-surface-variant">通过率</div>
              <div className="text-light-on-surface font-semibold">96.0%</div>
            </div>
          </div>
        </div>
      ) : (
        <pre className="p-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-[11px] text-light-on-surface-variant whitespace-pre-wrap">
{`# q4 选型
- deepseek 和 gemini 混用便宜了 74%
- 首字延迟大概 245ms
- 帮我做成可以直接发给老板的 word 表格`}
        </pre>
      )}
    </div>
  );
}
