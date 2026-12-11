import { useEffect, useRef } from "react";

const CONFETTI_COLORS = [
  "#f0440a",
  "#ff7650",
  "#f59e0b",
  "#10b981",
  "#38bdf8",
  "#ec4899",
  "#8b5cf6",
];

/**
 * Full-screen canvas confetti burst ("paper boom blast") rendered behind celebration content.
 */
export default function QuizConfettiBlast({ burstKey = 0 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const prefersReducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    )?.matches;
    if (prefersReducedMotion) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let animFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const particles = [];

    const spawnBurst = (originX, originY, count, power) => {
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
        const speed = power * (0.45 + Math.random() * 0.85);
        particles.push({
          x: originX + (Math.random() - 0.5) * 30,
          y: originY + (Math.random() - 0.5) * 20,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2,
          w: 7 + Math.random() * 7,
          h: 4 + Math.random() * 6,
          color:
            CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          rotation: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.24,
          tiltPhase: Math.random() * Math.PI * 2,
          shape: Math.random() > 0.28 ? "ribbon" : "circle",
          alpha: 1,
        });
      }
    };

    // Initial center "boom" behind the student illustration + two side cannons
    const centerX = width / 2;
    const mascotY = Math.max(150, height * 0.34);
    spawnBurst(centerX, mascotY, 95, 13);

    const sideTimer = window.setTimeout(() => {
      spawnBurst(width * 0.22, height * 0.45, 50, 12);
      spawnBurst(width * 0.78, height * 0.45, 50, 12);
    }, 240);

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.vx *= 0.985;
        p.vy = p.vy * 0.99 + 0.26;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vr;
        p.tiltPhase += 0.14;

        if (p.y > height + 40) {
          particles.splice(i, 1);
          continue;
        }

        if (p.y > height * 0.78) {
          p.alpha = Math.max(0, 1 - (p.y - height * 0.78) / (height * 0.24));
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.w * 0.42, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const scaleY = Math.cos(p.tiltPhase);
          ctx.scale(1, Math.abs(scaleY) < 0.2 ? 0.2 : scaleY);
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }

      if (particles.length > 0) {
        animFrameId = window.requestAnimationFrame(renderFrame);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    animFrameId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.clearTimeout(sideTimer);
      window.cancelAnimationFrame(animFrameId);
      window.removeEventListener("resize", resize);
    };
  }, [burstKey]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
    />
  );
}
