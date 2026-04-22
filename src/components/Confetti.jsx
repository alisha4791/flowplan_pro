import { useEffect, useRef } from "react";

export default function Confetti({ active, onDone }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!active) return;
    const c = ref.current;
    const ctx = c.getContext("2d");
    c.width = window.innerWidth;
    c.height = window.innerHeight;

    const ps = Array.from({ length: 180 }, () => ({
      x: Math.random() * c.width, y: -20,
      r: Math.random() * 9 + 3,
      color: `hsl(${Math.random() * 360},90%,62%)`,
      vx: (Math.random() - 0.5) * 9, vy: Math.random() * 6 + 2,
      a: 1, rot: Math.random() * 360, rs: (Math.random() - 0.5) * 4,
    }));

    let af;
    const draw = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      ps.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.a -= 0.009; p.rot += p.rs;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot * Math.PI / 180);
        ctx.globalAlpha = Math.max(0, p.a);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6;
        ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r);
        ctx.restore();
      });
      if (ps.some(p => p.a > 0)) af = requestAnimationFrame(draw);
      else { ctx.clearRect(0, 0, c.width, c.height); onDone?.(); }
    };

    af = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(af);
  }, [active]);

  return (
    <canvas
      ref={ref}
      style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9999 }}
    />
  );
}
