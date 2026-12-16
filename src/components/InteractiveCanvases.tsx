import React, { useEffect, useRef } from 'react';

interface Pulse {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

export function HeroNetworkCanvas({
  mode,
  pulseTrigger,
}: {
  mode: 'sphere' | 'wave';
  pulseTrigger: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef(mode);
  const pulsesRef = useRef<Pulse[]>([]);
  const sizeRef = useRef({ w: 700, h: 460 });

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    if (pulseTrigger > 0) {
      const { w, h } = sizeRef.current;
      pulsesRef.current.push({ x: w * 0.72, y: h * 0.48, r: 10, maxR: 320, alpha: 1 });
    }
  }, [pulseTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    let w = 0;
    let h = 0;
    let angleY = 0;
    let angleX = 0.25;
    let targetTiltX = 0.25;
    let targetTiltY = 0;
    let tick = 0;
    let rafId = 0;

    const count = 48;
    const sphereNodes = Array.from({ length: count }, (_, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      return {
        ox: Math.sin(phi) * Math.cos(theta),
        oy: Math.cos(phi),
        oz: Math.sin(phi) * Math.sin(theta),
        accent: i % 3 === 0,
        phase: Math.random() * Math.PI * 2,
      };
    });

    const resize = () => {
      if (!canvas.parentElement) return;
      const rect = canvas.parentElement.getBoundingClientRect();
      w = rect.width || 700;
      h = rect.height || 460;
      sizeRef.current = { w, h };
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / (w || 1) - 0.5;
      const ny = (e.clientY - rect.top) / (h || 1) - 0.5;
      targetTiltX = ny * 0.8 + 0.25;
      targetTiltY = nx * 0.8;
    };

    const onClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      pulsesRef.current.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        r: 8,
        maxR: 260,
        alpha: 0.9,
      });
    };

    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('click', onClick);
    window.addEventListener('resize', resize);

    resize();
    pulsesRef.current = [{ x: w * 0.74, y: h * 0.48, r: 42, maxR: 260, alpha: 0.65 }];

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const draw = () => {
      tick += 0.018;
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.74;
      const cy = h * 0.48;
      const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 240);
      grad.addColorStop(0, 'rgba(29, 78, 216, 0.34)');
      grad.addColorStop(0.5, 'rgba(15, 118, 110, 0.16)');
      grad.addColorStop(1, 'rgba(11, 15, 16, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(183, 196, 255, 0.05)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy < h; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      if (modeRef.current === 'sphere') {
        angleY += 0.007;
        angleX += (targetTiltX - angleX) * 0.05;
        const radius = Math.min(w, h) * 0.36;
        const cosY = Math.cos(angleY + targetTiltY);
        const sinY = Math.sin(angleY + targetTiltY);
        const cosX = Math.cos(angleX);
        const sinX = Math.sin(angleX);

        const projected = sphereNodes.map((n) => {
          const x1 = n.ox * cosY - n.oz * sinY;
          const z1 = n.oz * cosY + n.ox * sinY;
          const y2 = n.oy * cosX - z1 * sinX;
          const z2 = z1 * cosX + n.oy * sinX;
          const scale = 320 / (320 - z2 * radius * 0.55);
          return {
            x: cx + x1 * radius * scale,
            y: cy + y2 * radius * scale,
            z: z2,
            scale,
            accent: n.accent,
            pulse: 0.5 + 0.5 * Math.sin(tick * 2 + n.phase),
          };
        });

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angleX * 0.5);
        ctx.strokeStyle = 'rgba(128, 213, 203, 0.25)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, radius * 1.28, radius * 0.42, 0.2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        for (let i = 0; i < projected.length; i++) {
          for (let j = i + 1; j < projected.length; j++) {
            const a = projected[i];
            const b = projected[j];
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d < 92) {
              const alpha = (1 - d / 92) * 0.42 * ((a.z + b.z + 2) * 0.25);
              ctx.strokeStyle = a.accent
                ? `rgba(128, 213, 203, ${alpha.toFixed(3)})`
                : `rgba(183, 196, 255, ${alpha.toFixed(3)})`;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }

        projected.sort((a, b) => a.z - b.z);
        for (const p of projected) {
          const r = (p.accent ? 3.8 : 2.6) * p.scale + p.pulse * 1.1;
          ctx.fillStyle = p.accent ? 'rgba(128, 213, 203, 0.92)' : 'rgba(183, 196, 255, 0.88)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        for (let row = 0; row < 10; row++) {
          ctx.beginPath();
          for (let x = 0; x <= w; x += 14) {
            const y = h * 0.25 + row * 28 + Math.sin(x * 0.015 + tick * 1.8 + row * 0.5) * 22;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = row % 2 === 0 ? 'rgba(128, 213, 203, 0.35)' : 'rgba(183, 196, 255, 0.28)';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
      }

      const pulses = pulsesRef.current;
      for (let k = pulses.length - 1; k >= 0; k--) {
        const pl = pulses[k];
        pl.r += 4.5;
        pl.alpha *= 0.96;
        ctx.strokeStyle = `rgba(128, 213, 203, ${pl.alpha.toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pl.x, pl.y, pl.r, 0, Math.PI * 2);
        ctx.stroke();
        if (pl.r > pl.maxR || pl.alpha < 0.03) pulses.splice(k, 1);
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('click', onClick);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-auto"
    />
  );
}

export function AgentDagCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    let w = 0;
    let h = 0;
    let t = 0;
    let rafId = 0;

    const dagNodes = [
      { x: 0.56, y: 0.28, label: 'Planner' },
      { x: 0.78, y: 0.24, label: 'MCP Tool' },
      { x: 0.70, y: 0.52, label: 'Sandbox' },
      { x: 0.88, y: 0.54, label: 'SHACL' },
      { x: 0.68, y: 0.76, label: 'PR Output' },
    ];
    const dagEdges = [
      [0, 1],
      [0, 2],
      [1, 2],
      [2, 3],
      [2, 4],
      [3, 4],
    ];

    const resize = () => {
      if (!canvas.parentElement) return;
      const r = canvas.parentElement.getBoundingClientRect();
      w = r.width || 700;
      h = r.height || 460;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      t += 0.03;
      ctx.clearRect(0, 0, w, h);
      const grad = ctx.createRadialGradient(w * 0.72, h * 0.48, 10, w * 0.72, h * 0.48, 240);
      grad.addColorStop(0, 'rgba(29, 78, 216, 0.30)');
      grad.addColorStop(0.55, 'rgba(0, 106, 99, 0.16)');
      grad.addColorStop(1, 'rgba(11, 15, 16, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      dagEdges.forEach((e, idx) => {
        const a = dagNodes[e[0]];
        const b = dagNodes[e[1]];
        const ax = a.x * w;
        const ay = a.y * h;
        const bx = b.x * w;
        const by = b.y * h;
        ctx.strokeStyle = 'rgba(183, 196, 255, 0.32)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();

        const prog = (t * 0.35 + idx * 0.22) % 1;
        const px = ax + (bx - ax) * prog;
        const py = ay + (by - ay) * prog;
        ctx.fillStyle = '#80D5CB';
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fill();
      });

      dagNodes.forEach((n) => {
        const nx = n.x * w;
        const ny = n.y * h;
        ctx.fillStyle = '#1D4ED8';
        ctx.beginPath();
        ctx.arc(nx, ny, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#80D5CB';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = 'rgba(224,227,229,0.9)';
        ctx.font = '500 11px "Source Code Pro", monospace';
        ctx.fillText(n.label, nx + 12, ny + 4);
      });

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-auto"
    />
  );
}

export function VpsRouteCanvas({ activeRoute }: { activeRoute: 'tokyo' | 'sg' | 'lax' }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const routeRef = useRef(activeRoute);

  useEffect(() => {
    routeRef.current = activeRoute;
  }, [activeRoute]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    let w = 0;
    let h = 0;
    let t = 0;
    let rafId = 0;

    const origin = { x: 0.6, y: 0.6, label: 'Local IDE' };
    const targets: Record<'tokyo' | 'sg' | 'lax', { x: number; y: number; label: string }> = {
      tokyo: { x: 0.8, y: 0.34, label: 'Tokyo CN2 (38ms)' },
      sg: { x: 0.78, y: 0.74, label: 'Singapore (52ms)' },
      lax: { x: 0.88, y: 0.52, label: 'US-West 9929' },
    };

    const resize = () => {
      if (!canvas.parentElement) return;
      const r = canvas.parentElement.getBoundingClientRect();
      w = r.width || 700;
      h = r.height || 440;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      t += 0.03;
      ctx.clearRect(0, 0, w, h);
      const grad = ctx.createRadialGradient(w * 0.75, h * 0.5, 10, w * 0.75, h * 0.5, 240);
      grad.addColorStop(0, 'rgba(29, 78, 216, 0.32)');
      grad.addColorStop(0.55, 'rgba(0, 106, 99, 0.16)');
      grad.addColorStop(1, 'rgba(11, 15, 16, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      const ox = origin.x * w;
      const oy = origin.y * h;

      (Object.keys(targets) as Array<'tokyo' | 'sg' | 'lax'>).forEach((k) => {
        const tg = targets[k];
        const tx = tg.x * w;
        const ty = tg.y * h;
        const isSel = k === routeRef.current;

        ctx.strokeStyle = isSel ? 'rgba(128, 213, 203, 0.85)' : 'rgba(183, 196, 255, 0.22)';
        ctx.lineWidth = isSel ? 2.2 : 1;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        if (isSel) {
          const prog = (t * 0.45) % 1;
          ctx.fillStyle = '#80D5CB';
          ctx.beginPath();
          ctx.arc(ox + (tx - ox) * prog, oy + (ty - oy) * prog, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = isSel ? '#80D5CB' : '#B7C4FF';
        ctx.beginPath();
        ctx.arc(tx, ty, isSel ? 8 : 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(224,227,229,0.9)';
        ctx.font = '500 11px "Source Code Pro", monospace';
        ctx.fillText(tg.label, tx - 45, ty - 12);
      });

      ctx.fillStyle = '#B7C4FF';
      ctx.beginPath();
      ctx.arc(ox, oy, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(224,227,229,0.9)';
      ctx.font = '500 11px "Source Code Pro", monospace';
      ctx.fillText(origin.label, ox - 24, oy + 20);

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-auto"
    />
  );
}

export function McpBusCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    let w = 0;
    let h = 0;
    let t = 0;
    let rafId = 0;

    const resize = () => {
      if (!canvas.parentElement) return;
      const r = canvas.parentElement.getBoundingClientRect();
      w = r.width || 700;
      h = r.height || 440;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      t += 0.025;
      ctx.clearRect(0, 0, w, h);
      const grad = ctx.createRadialGradient(w * 0.74, h * 0.48, 10, w * 0.74, h * 0.48, 220);
      grad.addColorStop(0, 'rgba(29, 78, 216, 0.30)');
      grad.addColorStop(0.55, 'rgba(0, 106, 99, 0.16)');
      grad.addColorStop(1, 'rgba(11, 15, 16, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.75;
      const cy = h * 0.5;
      const spokes = [
        { x: cx - 120, y: cy - 80, lbl: 'Git Graph' },
        { x: cx + 110, y: cy - 70, lbl: 'SPARQL' },
        { x: cx - 100, y: cy + 85, lbl: 'Browser' },
        { x: cx + 100, y: cy + 80, lbl: 'SKILL.md' },
      ];

      spokes.forEach((s, idx) => {
        ctx.strokeStyle = 'rgba(183, 196, 255, 0.35)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        const p = (t * 0.4 + idx * 0.25) % 1;
        ctx.fillStyle = '#80D5CB';
        ctx.beginPath();
        ctx.arc(cx + (s.x - cx) * p, cy + (s.y - cy) * p, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#B7C4FF';
        ctx.beginPath();
        ctx.arc(s.x, s.y, 7, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(224,227,229,0.9)';
        ctx.font = '500 11px "Source Code Pro", monospace';
        ctx.fillText(s.lbl, s.x - 24, s.y - 12);
      });

      ctx.fillStyle = '#006A63';
      ctx.beginPath();
      ctx.arc(cx, cy, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#80D5CB';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-auto"
    />
  );
}

export function OntologyGraphCanvas({
  graphMode,
  timeSlice,
  onSelectTriple,
}: {
  graphMode: 'rdf' | 'rdfs' | 'owl';
  timeSlice: 0 | 1 | 2;
  onSelectTriple: (triple: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef(graphMode);
  const sliceRef = useRef(timeSlice);
  const onSelectRef = useRef(onSelectTriple);

  useEffect(() => {
    modeRef.current = graphMode;
  }, [graphMode]);

  useEffect(() => {
    sliceRef.current = timeSlice;
  }, [timeSlice]);

  useEffect(() => {
    onSelectRef.current = onSelectTriple;
  }, [onSelectTriple]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    let w = 0;
    let h = 0;
    let t = 0;
    let rafId = 0;

    const nodes = [
      { id: 'Agent', x: 0.72, y: 0.34, r: 9, color: '#B7C4FF', slice: 0, triple: ':Agent a owl:Class ; :uses :MCPTool .' },
      { id: 'Memory', x: 0.56, y: 0.52, r: 8, color: '#80D5CB', slice: 0, triple: ':AgentMemory rdfs:subClassOf :DynamicGraph .' },
      { id: 'MCPTool', x: 0.86, y: 0.5, r: 8, color: '#B7C4FF', slice: 0, triple: ':MCPTool :exposes :SPARQL_Endpoint .' },
      { id: 'RDFTriple', x: 0.64, y: 0.74, r: 7, color: '#80D5CB', slice: 0, triple: ':RDFTriple :hasPredicate rdf:type .' },
      { id: 'OWLClass', x: 0.83, y: 0.72, r: 7, color: '#B7C4FF', slice: 0, triple: ':OWLClass owl:disjointWith :Literal .' },
      { id: 'SHACL', x: 0.45, y: 0.3, r: 7, color: '#80D5CB', slice: 0, triple: ':SHACLShape sh:targetClass :AgentMemory .' },
      { id: 'TimeSlice_t1', x: 0.48, y: 0.7, r: 8, color: '#FFB59C', slice: 1, triple: ':TimeSlice_t1 :alignsConcept :ToolSchema_v2 .' },
      { id: 'InferredPath', x: 0.75, y: 0.16, r: 8, color: '#80D5CB', slice: 2, triple: '[OWL Inferred] :Agent :hasTrustedAccess :RDFTriple .' },
    ];

    const edges = [
      { a: 0, b: 1, slice: 0, mode: 'all' },
      { a: 0, b: 2, slice: 0, mode: 'all' },
      { a: 1, b: 3, slice: 0, mode: 'all' },
      { a: 2, b: 4, slice: 0, mode: 'rdfs' },
      { a: 1, b: 5, slice: 0, mode: 'all' },
      { a: 3, b: 4, slice: 0, mode: 'owl' },
      { a: 1, b: 6, slice: 1, mode: 'all' },
      { a: 6, b: 3, slice: 1, mode: 'all' },
      { a: 0, b: 7, slice: 2, mode: 'all' },
      { a: 7, b: 2, slice: 2, mode: 'all' },
      { a: 7, b: 5, slice: 2, mode: 'owl' },
    ];

    const resize = () => {
      if (!canvas.parentElement) return;
      const rect = canvas.parentElement.getBoundingClientRect();
      w = rect.width || 700;
      h = rect.height || 480;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      nodes.forEach((n) => {
        if (n.slice > sliceRef.current) return;
        const nx = n.x * w;
        const ny = n.y * h;
        if (Math.hypot(mx - nx, my - ny) < 28) {
          onSelectRef.current(n.triple);
        }
      });
    };

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    resize();
    window.addEventListener('resize', resize);
    canvas.addEventListener('click', onClick);

    const renderGraph = () => {
      t += 0.025;
      ctx.clearRect(0, 0, w, h);

      const grad = ctx.createRadialGradient(w * 0.7, h * 0.48, 12, w * 0.7, h * 0.48, 260);
      grad.addColorStop(0, 'rgba(29, 78, 216, 0.30)');
      grad.addColorStop(0.55, 'rgba(0, 106, 99, 0.16)');
      grad.addColorStop(1, 'rgba(11, 15, 16, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(183, 196, 255, 0.05)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 44) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy < h; gy += 44) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      const pos = nodes.map((n, idx) => ({
        x: n.x * w + Math.sin(t + idx) * 5,
        y: n.y * h + Math.cos(t * 0.8 + idx) * 5,
        n,
      }));

      edges.forEach((e) => {
        if (e.slice > sliceRef.current) return;
        const pa = pos[e.a];
        const pb = pos[e.b];
        const isInferred = e.slice === 2 || (modeRef.current === 'owl' && e.mode === 'owl');
        ctx.save();
        ctx.strokeStyle = isInferred ? 'rgba(128, 213, 203, 0.75)' : 'rgba(183, 196, 255, 0.35)';
        ctx.lineWidth = isInferred ? 2 : 1.3;
        if (isInferred) ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
        ctx.restore();
      });

      pos.forEach((p) => {
        if (p.n.slice > sliceRef.current) return;
        ctx.fillStyle = p.n.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.n.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(224, 227, 229, 0.9)';
        ctx.font = '500 11px "Source Code Pro", monospace';
        ctx.fillText(':' + p.n.id, p.x + p.n.r + 6, p.y + 4);
      });

      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderGraph);
      }
    };

    renderGraph();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('click', onClick);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-auto cursor-pointer"
    />
  );
}
