import { clamp, glow, lerp, rng, smooth } from "./intro-canvas";

const gold = "255,157,44",
  cream = "255,227,154",
  ruby = "255,63,87",
  blue = "84,160,255",
  mint = "65,232,204";

// Burst time in seconds from arrival, landscape and portrait positions, radius, tint and shape.
const SHELLS = [
  [0.4, 0.387, 0.164, 0.42, 0.345, 0.164, gold, "crown"],
  [0.68, 0.157, 0.25, 0.155, 0.113, 0.118, mint, "peony"],
  [0.825, 0.306, 0.246, 0.32, 0.385, 0.108, ruby, "peony"],
  [0.97, 0.69, 0.193, 0.69, 0.082, 0.131, blue, "peony"],
  [1.115, 0.77, 0.315, 0.822, 0.362, 0.138, cream, "peony"],
  [1.46, 0.705, 0.14, 0.57, 0.324, 0.183, gold, "willow"],
  [1.66, 0.28, 0.215, 0.2, 0.104, 0.147, cream, "willow"],
  [2.14, 0.158, 0.221, 0.228, 0.389, 0.223, gold, "willow"],
  [2.21, 0.766, 0.216, 0.769, 0.398, 0.227, gold, "willow"],
  [2.43, 0.272, 0.131, 0.373, 0.095, 0.094, ruby, "core"],
  [2.48, 0.667, 0.269, 0.585, 0.082, 0.105, cream, "core"],
] as const;

// Rebuild only on resize. Each shell keeps the same sparks as its trails grow and fade.
export function createFinale(ctx: CanvasRenderingContext2D, HZ: number, railY: number, S: number) {
  const { width: W, height: H } = ctx.canvas;
  const portrait = W < H,
    base = Math.min(W, H);
  const px = base / 900;
  const shells = SHELLS.map(([time, x, y, u, v, scale, color, kind], i) => {
    const willow = kind === "willow",
      core = kind === "core";
    const radius = base * scale,
      count = core ? 58 : willow ? 148 : 105;
    const random = rng(341 * i + 29);
    const particles = Array.from({ length: count }, (_, j) => {
      const angle = (2 * Math.PI * (j + random() * 0.84)) / count,
        depth = random() * 2 - 1;
      const speed = radius * Math.sqrt(1 - depth * depth) * (0.79 + 0.27 * random());
      const life = (willow ? 1.58 : core ? 0.68 : 0.85) * (0.69 + 0.57 * random());
      const intensity = 0.68 + 0.46 * random(),
        phase = random() * 2 * Math.PI,
        tint = random(),
        bold = random();
      const col = tint < 0.19 ? cream : color,
        head = tint < 0.43 ? "255,241,191" : col;
      return { vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life, intensity, phase, bold, col, head };
    });
    return { time, x: (portrait ? u : x) * W, y: (portrait ? v : y) * H, R: radius, color, kind, i, particles };
  });
  function fireworks(sec: number, light: boolean) {
    if (sec < -0.2) return;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    const line = (x: number, y: number, xx: number, yy: number, col: string, a: number, w: number) => {
      if (a < 0.008) return;
      ctx.globalAlpha = Math.min(a, 1);
      ctx.strokeStyle = "rgb(" + col + ")";
      ctx.lineWidth = w * px;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(xx, yy);
      ctx.stroke();
    };
    for (const { time, x, y, R, color, kind, i, particles } of shells) {
      const b = sec - time,
        willow = kind === "willow",
        core = kind === "core";
      const rise = core ? 0.32 : willow ? 0.58 : 0.43;
      if (b < -rise || b > (willow ? 2.1 : 1.4)) continue;
      const r = rng(341 * i + 29);
      const rocket = (a: number) => {
        const u = clamp(1 + a / rise, 0, 1);
        return [
          x + (W * 0.5 - x) * 0.35 * (1 - u) + (i % 2 ? -1 : 1) * Math.sin(u * Math.PI) * 13 * px,
          lerp(HZ + 8 * px, y, 1 - (1 - u) ** 1.55),
        ];
      };
      if (b < 0.24) {
        const [hx, hy] = rocket(b);
        for (let j = 0; j < 48; j++) {
          const age = j * 0.0052,
            u = b - age;
          if (u > 0 || u < -rise) continue;
          const [xx, yy] = rocket(u),
            [tx, ty] = rocket(u - 0.0052),
            a = (1 - j / 48) ** 2;
          line(xx, yy, tx, ty, cream, a * 0.94, 1.85);
          const dx = age * (r() - 0.5) * 100 * px,
            dy = age * age * 205 * px;
          line(xx + dx, yy + dy, xx + dx + px * 0.5, yy + dy + 2 * px, gold, a * r(), 2.2);
        }
        ctx.globalAlpha = 1;
        if (b < 0) {
          glow(ctx, hx, hy, 17 * px, cream, 0.65);
          glow(ctx, hx, hy, 5 * px, "255,250,226", 1);
        }
      }
      if (b < 0) continue;
      ctx.globalAlpha = 1;
      glow(ctx, x, y, R * 1.85, color, 0.36 * Math.exp(-5 * b) + 0.052 * Math.exp(-1.6 * b));
      glow(ctx, x, y, R * 0.42, cream, 0.84 * Math.exp(-12 * b));
      glow(ctx, x, y, R * 0.17, "255,252,224", Math.exp(-13 * b));
      // Each segment samples an earlier point on the same ballistic path.
      // The seeded sparks are ordered by angle. Sampling alternate sparks
      // keeps each burst circular, with the same path, timing and colour.
      for (let j = 0; j < particles.length; j += light ? 2 : 1) {
        const { vx, vy, life, intensity, phase, bold, col, head } = particles[j];
        if (b >= life) continue;
        const drag = willow ? 3.25 : 4.95,
          grav = willow ? R * 0.43 : R * 0.39;
        const pt = (a: number) => {
          const f = 1 - Math.exp(-drag * a);
          return [x + vx * f + px * (4 * Math.sin(a * 6 + phase) + 3) * a * a, y + vy * f + grav * a * a];
        };

        const tw = 0.65 + 0.35 * Math.sin(b * 31 + phase),
          alpha = 1 - smooth(0.33, 1, b / life);
        if (alpha <= 0) continue;
        const [ex, ey] = pt(b);
        let ax = ex, ay = ey;
        const w = (1.2 + bold * 1.45) * (light ? 1.25 : 1),
          length = willow ? 0.49 : 0.18;
        const size = light ? (willow ? 4 : 3) : (willow ? 9 : 5);
        const glowFactor = intensity * alpha;
        for (let k = 1; k <= size; k++) {
          const u = Math.max(0, b - (length * k) / size),
            [bx, by] = pt(u);
          const tail = 1 - (k - 1) / size;
          line(ax, ay, bx, by, col, glowFactor * tail ** 1.5 * (willow ? 0.94 : 0.86), w * (0.39 + 0.58 * tail));
          if (willow && k % 2 === 1) {
            const z = 1 + Math.sin(u * 47 + phase + k);
            line(bx, by, bx + px * 0.27, by + px * 0.84, cream, glowFactor * 0.49 * tail * z, w * 0.95);
          }
          ax = bx;
          ay = by;
          if (u === 0) break;
        }
        const [sx, sy] = pt(Math.max(0, b - 0.022));
        line(ex, ey, sx, sy, head, glowFactor * (0.7 + tw), w);
        ctx.globalAlpha = 1;
        if (bold > 0.58) glow(ctx, ex, ey, px * (3.5 + bold * 4), col, tw * 0.73 * glowFactor);
        if (!light && (willow || core) && bold > 0.68 && b > life * 0.35) {
          for (let f = 0; f < 3; f++) {
            const age = b - life * 0.35,
              dx = px * Math.cos(phase + f * 2.1) * age * 19,
              dy = px * (Math.sin(phase + f * 2.1) * age * 20 + age * age * 48);
            line(
              ex + dx,
              ey + dy,
              ex + dx + 0.2,
              ey + dy + px * 1.25,
              cream,
              alpha * (0.45 + 0.45 * Math.sin(65 * b + phase + f * 9)),
              1.45,
            );
          }
        }
      }
    }
    ctx.restore();
  }
  function reflections(sec: number) {
    if (sec < 0.4 || sec > 3.6) return;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (const { time, x, R, color, kind } of shells) {
      const a = sec - time;
      if (a < 0 || a > 1.1) continue;
      const strength = (kind === "willow" ? 1 : 0.64) * (0.72 * Math.exp(-8 * a) + 0.28 * Math.exp(-3 * a));
      ctx.save();
      ctx.translate(x, HZ - 51 * S);
      ctx.scale(1, 0.69);
      glow(ctx, 0, 0, 2.4 * R, color, strength * 0.32);
      ctx.restore();
      ctx.save();
      ctx.translate(x, railY - 103 * S);
      ctx.scale(1, 0.075);
      glow(ctx, 0, 0, 2 * R, color, strength * 0.66);
      ctx.restore();
      ctx.save();
      ctx.translate(x, railY + S);
      ctx.scale(1, 0.023);
      glow(ctx, 0, 0, R * 1.7, color, strength * 0.3);
      ctx.restore();
    }
    ctx.restore();
  }
  return { fireworks, reflections };
}

const letters = ["T", "I", "S", "A"];
const angles = [-0.066, 0.041, -0.042, 0.058];
const inks = ["#5FA8A0", "#C2453F", "#3E5F99", "#C9963F"];
export const NAME_TAG = "Sao Kuntisa · Junior Software Developer";

// Print above the lens effects to keep the type crisp. All times are seconds from arrival.
export function drawStamps(c: CanvasRenderingContext2D, t: number, fonts: { display: string; mono: string }) {
  if (t < 2.51) return;
  const { width: W, height: H } = c.canvas;
  const portrait = W < H;
  const em = portrait ? Math.min(W * 0.178, H * 0.136) : H * 0.136,
    center = portrait ? 0.161 * H : 0.112 * H;
  const paper = "#FFF5DE",
    black = "#120f22";
  c.save();
  c.font = em + "px " + fonts.display;
  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  c.lineJoin = "round";
  const widths = letters.map((s) => c.measureText(s).width + em * 0.066);
  let x = (W - widths.reduce((a, b) => a + b)) / 2;
  const marks = letters.map((s, i) => {
    const cx = x + widths[i] / 2;
    x += widths[i];
    return { s, i, cx, age: t - 2.66 - i * 0.135, angle: angles[i] };
  });
  // Ink flecks radiate from each impact behind the letters.
  for (const { i, cx, age } of marks) {
    if (age < 0 || age > 0.44) continue;
    c.save();
    c.translate(cx, center);
    c.scale(em, em);
    const u = age / 0.44;
    c.globalAlpha = 0.99 * (1 - u) ** 1.5;
    c.lineCap = "round";
    for (let j = 0; j < 18; j++) {
      const a = j * 2.39996 + i * 0.4,
        d = 0.43 + 0.44 * (1 - (1 - u) ** 3) * (0.65 + 0.34 * Math.cos(j * 11));
      const dx = Math.cos(a),
        dy = Math.sin(a);
      const l = (j % 3 === 0 ? 0.166 : 0.027) * (1 - u);
      c.beginPath();
      c.strokeStyle = j % 3 ? inks[i] : paper;
      c.lineWidth = 0.025 * (1 - u * 0.52);
      c.moveTo(dx * d, dy * d + u * u * 0.16);
      c.lineTo(dx * (d + l), dy * (d + l) + u * u * 0.16);
      c.stroke();
    }
    c.restore();
  }
  for (const { s, i, cx, age, angle } of marks) {
    if (age < -0.15) continue;
    const lift = clamp(-age / 0.15, 0, 1),
      bounce = age < 0 ? 0 : Math.cos(age * 35) * Math.exp(-age * 13);
    c.save();
    c.translate(cx, center + em * (-0.114 * lift ** 1.6 + 0.034 * bounce));
    c.rotate(angle + (i % 2 ? 1 : -1) * (0.27 * lift + 0.018 * bounce));
    c.scale(1 + 0.67 * lift ** 1.35 + 0.068 * bounce, 1 + 0.67 * lift ** 1.35 - 0.16 * bounce);
    c.globalAlpha = clamp((1 - lift) * 2.3, 0, 1);
    const y = em * 0.347;
    c.strokeStyle = black;
    c.fillStyle = black;
    c.lineWidth = em * 0.072;
    c.strokeText(s, em * (0.042 + lift * 0.11), y + em * (0.062 + lift * 0.19));
    c.fillText(s, em * (0.042 + lift * 0.11), y + em * (0.062 + lift * 0.19));
    c.lineWidth = em * 0.06;
    c.strokeStyle = c.fillStyle = paper;
    c.fillText(s, em * 0.03, y + em * 0.038);
    c.strokeText(s, em * 0.03, y + em * 0.038);
    c.strokeText(s, 0, y);
    c.fillStyle = inks[i];
    c.fillText(s, 0, y);
    if (age >= 0 && age < 0.13) {
      c.globalAlpha = 0.32 * (1 - age / 0.13) ** 2;
      c.fillStyle = paper;
      c.fillText(s, 0, y);
    }
    c.restore();
  }
  c.restore();
  drawNameTag(c, t, center + em * 0.78, em, fonts.mono);
}

// Unroll the pink label from left to right, with a folded leading edge.
function drawNameTag(c: CanvasRenderingContext2D, t: number, baseline: number, em: number, mono: string) {
  const q = clamp((t - 3.085) / 0.39, 0, 1);
  if (!q) return;
  const { width: W, height: H } = c.canvas;
  c.save();
  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  const text = NAME_TAG.toUpperCase(),
    fs = W < H ? Math.min(W * 0.031, H * 0.023) : H * 0.017;
  c.font = "700 " + fs + "px " + mono;
  if ("letterSpacing" in c) c.letterSpacing = fs * 0.071 + "px";
  const tw = c.measureText(text).width + fs * 2.16,
    th = fs * 2.48,
    p = 1 - (1 - q) ** 2.15;
  c.translate(W / 2, baseline - em * 0.15 * (1 - p));
  c.rotate(-0.035 - 0.075 * (1 - p));
  const edge = Math.min(tw / 2, tw * (p - 0.5) + q * fs);
  c.beginPath();
  c.rect(-tw / 2 - fs, -th, tw * p + fs + fs * q, th * 2);
  c.clip();
  c.fillStyle = "#17171c";
  c.fillRect(-tw / 2 + fs * 0.29, -th / 2 + fs * 0.3, tw, th);
  c.lineWidth = fs * 0.17;
  c.fillStyle = "#FF6B9D";
  c.fillRect(-tw / 2, -th / 2, tw, th);
  c.strokeStyle = "#fcf6e9";
  c.strokeRect(-tw / 2, -th / 2, tw, th);
  c.fillStyle = "#15151c";
  c.fillText(text, 0, 0.36 * fs);
  if (q < 1) {
    const roll = (1 - q) * 1.6 * fs;
    c.fillStyle = "#af315d";
    c.beginPath();
    c.moveTo(edge, -th / 2);
    c.lineTo(edge, th / 2);
    c.lineTo(edge - roll, th / 2);
    c.fill();
    c.fillStyle = "#FFF5DE";
    c.beginPath();
    c.moveTo(edge, -th / 2);
    c.lineTo(edge - roll, th / 2);
    c.lineTo(edge - 1.18 * roll, -th / 2);
    c.fill();
  }
  c.restore();
}
