import { useEffect, useRef } from 'react';

// Loaded with React.lazy and mounted only while open, so none of this costs anything until `about` runs.

const LOGO_PATHS = [
  'M12 6.528V3a1 1 0 0 1 1-1h0',
  'M18.237 21A15 15 0 0 0 22 11a6 6 0 0 0-10-4.472A6 6 0 0 0 2 11a15.1 15.1 0 0 0 3.763 10 3 3 0 0 0 3.648.648 5.5 5.5 0 0 1 5.178 0A3 3 0 0 0 18.237 21',
];

// Six-stripe palette, top to bottom
const STRIPES = ['#61bb46', '#fdb827', '#f5821f', '#e03a3e', '#963d97', '#009ddc'];

const SPECS = [
  ['Chip', 'SmoothBrain Silicon M∞ @ 6.9GHz'],
  ['Memory', '5 KB / 16 TiB'],
  ['Display', 'Retina 5K Okularis'],
];

interface P {
  x: number;
  y: number;
  tx: number;
  ty: number;
  sx: number;
  sy: number;
  c: string;
  d: number;
}

const AboutShmack = ({ onClose }: { onClose: () => void }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    // Sample the logo shape from an offscreen canvas
    const size = Math.min(W, H) * 0.34;
    const off = document.createElement('canvas');
    off.width = off.height = Math.ceil(size);
    const o = off.getContext('2d');
    if (!o) return;
    o.scale(size / 24, size / 24);
    o.lineWidth = 2.4;
    o.lineCap = 'round';
    o.lineJoin = 'round';
    for (const d of LOGO_PATHS) {
      const p = new Path2D(d);
      o.fill(p);
      o.stroke(p);
    }
    const data = o.getImageData(0, 0, off.width, off.height).data;
    const step = Math.max(3, Math.round(size / 70));
    const ox = W / 2 - size / 2;
    const oy = H * 0.36 - size / 2;
    const pts: P[] = [];
    for (let y = 0; y < off.height; y += step) {
      for (let x = 0; x < off.width; x += step) {
        if (data[(y * off.width + x) * 4 + 3] < 128) continue;
        const a = Math.random() * Math.PI * 2;
        const r = Math.max(W, H) * (0.6 + Math.random() * 0.5);
        const sx = W / 2 + Math.cos(a) * r;
        const sy = H / 2 + Math.sin(a) * r;
        pts.push({
          x: sx,
          y: sy,
          sx,
          sy,
          tx: ox + x,
          ty: oy + y,
          c: STRIPES[Math.min(STRIPES.length - 1, Math.floor((y / off.height) * STRIPES.length))],
          d: Math.random() * 0.35,
        });
      }
    }

    const mouse = { x: -9999, y: -9999 };
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };
    canvas.addEventListener('pointermove', onMove);

    const ease = (t: number) => 1 - Math.pow(1 - t, 4);
    const start = performance.now();
    const dot = Math.max(1.4, step * 0.42);
    let raf = 0;

    const frame = (now: number) => {
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, W, H);
      const settled = t > 2.2;
      const breathe = settled ? Math.sin((t - 2.2) * 1.6) * 0.6 : 0;
      for (const p of pts) {
        const k = reduce ? 1 : ease(Math.min(1, Math.max(0, (t - p.d) / 1.6)));
        let x = p.sx + (p.tx - p.sx) * k;
        let y = p.sy + (p.ty - p.sy) * k;
        if (settled) {
          const dx = x - mouse.x;
          const dy = y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 70) {
            const f = (70 - dist) / 70;
            x += (dx / (dist || 1)) * f * 18;
            y += (dy / (dist || 1)) * f * 18;
          }
          y += breathe * Math.sin(p.tx * 0.05 + t);
        }
        p.x += (x - p.x) * (settled ? 0.18 : 1);
        p.y += (y - p.y) * (settled ? 0.18 : 1);
        ctx.fillStyle = p.c;
        ctx.globalAlpha = 0.35 + 0.65 * k;
        ctx.fillRect(p.x - dot / 2, p.y - dot / 2, dot, dot);
      }
      ctx.globalAlpha = 1;
      if (!document.hidden) raf = requestAnimationFrame(frame);
    };
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(frame);
    };
    document.addEventListener('visibilitychange', onVis);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <div
      className="about-shmack absolute inset-0 z-[75] cursor-pointer overflow-hidden bg-black"
      onPointerDown={(e) => {
        e.stopPropagation();
        onClose();
      }}
      role="dialog"
      aria-label="About This Shmack"
    >
      <div className="about-shmack-glow pointer-events-none absolute inset-0" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <div className="pointer-events-none absolute inset-x-0 top-[58%] flex flex-col items-center px-6 text-center">
        <h2 className="about-shmack-title text-4xl font-semibold tracking-tight sm:text-6xl">Shmack OS 67</h2>
        <p className="about-shmack-in mt-2 text-sm text-white/60 sm:text-base" style={{ animationDelay: '2.6s' }}>
          Sun Tzu
        </p>
        <dl className="mt-6 grid gap-1.5 text-[12px] sm:text-[13px]">
          {SPECS.map(([k, v], i) => (
            <div
              key={k}
              className="about-shmack-in flex justify-center gap-3"
              style={{ animationDelay: `${2.9 + i * 0.18}s` }}
            >
              <dt className="w-16 text-right text-white/40">{k}</dt>
              <dd className="text-left text-white/85">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="about-shmack-in mt-8 text-[11px] text-white/30" style={{ animationDelay: '3.8s' }}>
          click anywhere to close
        </p>
      </div>
    </div>
  );
};

export default AboutShmack;
