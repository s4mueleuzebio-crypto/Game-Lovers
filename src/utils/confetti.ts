interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rot: number;
  vrot: number;
  alpha: number;
}

const COLORS = ['#f9a8c3', '#f5e8d7', '#facc15', '#fb7185', '#a78bfa', '#34d399'];

export function fireConfetti(canvas: HTMLCanvasElement | null): void {
  if (!canvas) return;
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  let particles: Particle[] = Array.from({ length: 65 }, () => ({
    x: window.innerWidth / 2 + (Math.random() - 0.5) * 160,
    y: window.innerHeight * 0.32,
    vx: (Math.random() - 0.5) * 14,
    vy: Math.random() * -12 - 4,
    size: Math.random() * 7 + 4,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    rot: Math.random() * 360,
    vrot: (Math.random() - 0.5) * 14,
    alpha: 1,
  }));

  let rafId = 0;

  const step = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.35;
      p.rot += p.vrot;
      p.alpha -= 0.013;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rot * Math.PI) / 180);
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      ctx.restore();
    }

    particles = particles.filter((p) => p.alpha > 0 && p.y < canvas.height + 24);
    if (particles.length > 0) {
      rafId = requestAnimationFrame(step);
    } else {
      cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  rafId = requestAnimationFrame(step);
}
