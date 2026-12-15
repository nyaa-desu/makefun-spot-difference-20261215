// effects.js — sparkle bursts, floating score text and the little
// celebrations that make a find feel found. Pure canvas, no assets.

import { GOLD, ROSE, TEAL, PAPER } from './palette.js';

const SPARK_COLOURS = [GOLD, '#ffe9b8', ROSE, TEAL, PAPER];

export class Effects {
  constructor() {
    this.particles = [];
    this.floaters = [];
  }

  // A ring of sparks plus a few slow stars, centred on a found difference.
  burst(x, y, power = 1) {
    const n = Math.round(26 * power);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.35;
      const speed = (46 + Math.random() * 110) * power;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed - 34,
        life: 0,
        ttl: 0.55 + Math.random() * 0.55,
        size: 2 + Math.random() * 3.4,
        colour: SPARK_COLOURS[i % SPARK_COLOURS.length],
        star: i % 5 === 0,
      });
    }
  }

  // Confetti rain for a finished scene.
  confetti(width, count = 130) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * width,
        y: -16 - Math.random() * 190,
        vx: (Math.random() - 0.5) * 56,
        vy: 66 + Math.random() * 110,
        life: 0,
        ttl: 2.6 + Math.random() * 1.6,
        size: 3 + Math.random() * 4.6,
        colour: SPARK_COLOURS[i % SPARK_COLOURS.length],
        star: i % 4 === 0,
        sway: Math.random() * Math.PI * 2,
      });
    }
  }

  floatText(x, y, text, colour = GOLD, size = 25) {
    this.floaters.push({ x, y, text, colour, size, life: 0, ttl: 1.25 });
  }

  update(dt) {
    for (const p of this.particles) {
      p.life += dt;
      p.x += p.vx * dt + (p.sway ? Math.sin(p.life * 5 + p.sway) * 34 * dt : 0);
      p.y += p.vy * dt;
      p.vy += (p.sway ? 26 : 150) * dt; // confetti floats, sparks fall
      p.vx *= 1 - 1.6 * dt;
    }
    this.particles = this.particles.filter((p) => p.life < p.ttl);
    for (const f of this.floaters) {
      f.life += dt;
      f.y -= 42 * dt;
    }
    this.floaters = this.floaters.filter((f) => f.life < f.ttl);
  }

  draw(ctx) {
    for (const p of this.particles) {
      const t = 1 - p.life / p.ttl;
      ctx.globalAlpha = Math.min(1, t * 1.6);
      ctx.fillStyle = p.colour;
      if (p.star) {
        const s = p.size * 1.7;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - s);
        ctx.quadraticCurveTo(p.x, p.y, p.x + s, p.y);
        ctx.quadraticCurveTo(p.x, p.y, p.x, p.y + s);
        ctx.quadraticCurveTo(p.x, p.y, p.x - s, p.y);
        ctx.quadraticCurveTo(p.x, p.y, p.x, p.y - s);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.5 + t * 0.6), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    for (const f of this.floaters) {
      const t = 1 - f.life / f.ttl;
      ctx.globalAlpha = Math.min(1, t * 2);
      ctx.font = `bold ${f.size}px Georgia, 'Times New Roman', serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = 'rgba(43,29,58,0.85)';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.colour;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }

  clear() {
    this.particles = [];
    this.floaters = [];
  }
}
