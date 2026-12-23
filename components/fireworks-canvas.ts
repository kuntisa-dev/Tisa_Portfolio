// Fireworks on a canvas: rockets climb from the bottom edge on a fizzing trail and burst into sparks that slow in
// the air, fall, flicker and fade. Each frame the old picture is only partly erased, so every spark leaves a
// glowing streak; sparks are drawn with additive blending, so where they cross they burn brighter.
// The canvas stays transparent, so the sky behind it shows through.

export type BurstKind = "peony" | "chrysanthemum" | "willow" | "crackle";

type Spark = {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  life: number; // 1 → 0
  decay: number; // life lost per second
  drag: number; // velocity kept per 1/60 s
  gravity: number;
  color: string;
  size: number;
  flicker: boolean;
  crackle: boolean;
};

type Rocket = { x: number; y: number; x0: number; y0: number; x1: number; y1: number; t: number; dur: number; kind: BurstKind; color: string };

const GOLD = "#FFD976";
const WHITE = "#FFF6E0";

export class FireworksCanvas {
  private ctx: CanvasRenderingContext2D;
  private sparks: Spark[] = [];
  private rockets: Rocket[] = [];
  private raf = 0;
  private last = 0;
  private w = 0;
  private h = 0;
  private scale: number; // spark counts: fewer on small screens
  private dead = false;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d")!;
    this.resize();
    this.scale = this.w < 640 ? 0.55 : 1;
  }

  private resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = this.canvas.getBoundingClientRect();
    this.w = r.width;
    this.h = r.height;
    this.canvas.width = Math.round(r.width * dpr);
    this.canvas.height = Math.round(r.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /** Fire a rocket from the bottom edge to (x, y), given as fractions of the canvas; it bursts when it gets there. */
  launch(x: number, y: number, kind: BurstKind, color: string) {
    if (this.dead) return;
    const x1 = x * this.w;
    const y1 = y * this.h;
    const x0 = x1 + (Math.random() - 0.5) * this.w * 0.06;
    this.rockets.push({ x: x0, y: this.h, x0, y0: this.h, x1, y1, t: 0, dur: 0.55 + Math.random() * 0.15, kind, color });
    this.run();
  }

  destroy() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.sparks = [];
    this.rockets = [];
  }

  private run() {
    if (this.raf) return;
    this.last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min((now - this.last) / 1000, 1 / 20);
      this.last = now;
      this.step(dt);
      this.draw(dt);
      // stop once the sky is empty and the last trails have faded
      if (this.sparks.length || this.rockets.length) this.raf = requestAnimationFrame(frame);
      else {
        this.raf = 0;
        this.ctx.clearRect(0, 0, this.w, this.h);
      }
    };
    this.raf = requestAnimationFrame(frame);
  }

  private spark(x: number, y: number, vx: number, vy: number, o: Partial<Spark>): Spark {
    return { x, y, px: x, py: y, vx, vy, life: 1, decay: 0.8, drag: 0.975, gravity: 160, color: WHITE, size: 1.6, flicker: false, crackle: false, ...o };
  }

  private burst(r: Rocket) {
    const unit = Math.min(this.w, this.h * 1.6); // bursts sized to the sky, not the pixel count
    const add = (n: number, speed: number, o: Partial<Spark>, jitter = 0.18) => {
      const count = Math.round(n * this.scale);
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + Math.random() * 0.2;
        const s = speed * unit * (1 - jitter + Math.random() * jitter * 2);
        this.sparks.push(this.spark(r.x, r.y, Math.cos(a) * s, Math.sin(a) * s, o));
      }
    };
    // a white flash at the heart of every burst
    this.sparks.push(this.spark(r.x, r.y, 0, 0, { size: 7, decay: 9, gravity: 0, color: WHITE }));

    switch (r.kind) {
      case "peony":
        add(90, 0.55, { color: r.color, decay: 0.75, size: 2 });
        add(30, 0.3, { color: WHITE, decay: 1.1, size: 1.4, flicker: true });
        break;
      case "chrysanthemum":
        // long-lived streaks that burn gold towards their tips
        add(110, 0.62, { color: r.color, decay: 0.6, drag: 0.982, size: 1.8 });
        add(40, 0.45, { color: GOLD, decay: 0.55, drag: 0.982, size: 1.3, flicker: true });
        break;
      case "willow":
        // slow gold sparks that hang, then droop like branches
        add(120, 0.42, { color: GOLD, decay: 0.38, drag: 0.955, gravity: 120, size: 1.5, flicker: true }, 0.35);
        break;
      case "crackle":
        add(70, 0.5, { color: r.color, decay: 0.85, size: 1.8, crackle: true });
        break;
    }
  }

  private step(dt: number) {
    const k = dt * 60;
    for (const r of this.rockets) {
      r.t += dt / r.dur;
      const e = 1 - (1 - Math.min(r.t, 1)) ** 2; // slows as it nears the top
      r.x = r.x0 + (r.x1 - r.x0) * e + Math.sin(r.t * 30) * 0.8;
      r.y = r.y0 + (r.y1 - r.y0) * e;
      // fizz: a few short-lived gold sparks fall off behind it
      for (let i = 0; i < (Math.random() < 0.5 ? 1 : 2); i++) {
        this.sparks.push(
          this.spark(r.x, r.y, (Math.random() - 0.5) * 40, 30 + Math.random() * 50, { color: GOLD, decay: 3.2, size: 1, gravity: 60 }),
        );
      }
      if (r.t >= 1) this.burst(r);
    }
    this.rockets = this.rockets.filter((r) => r.t < 1);

    const born: Spark[] = [];
    for (const s of this.sparks) {
      s.px = s.x;
      s.py = s.y;
      const d = s.drag ** k;
      s.vx *= d;
      s.vy = s.vy * d + s.gravity * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= s.decay * dt;
      // crackle: near the end each spark pops into tiny white flashes
      if (s.crackle && s.life < 0.35) {
        s.crackle = false;
        for (let i = 0; i < 3; i++) {
          const a = Math.random() * Math.PI * 2;
          born.push(this.spark(s.x, s.y, Math.cos(a) * 60, Math.sin(a) * 60, { color: WHITE, decay: 4, size: 1.2, gravity: 40, flicker: true }));
        }
      }
    }
    this.sparks = this.sparks.filter((s) => s.life > 0).concat(born);
  }

  private draw(dt: number) {
    const c = this.ctx;
    // fade what's already there instead of clearing it, so sparks leave trails (time-based, so any frame rate matches)
    c.globalCompositeOperation = "destination-out";
    c.fillStyle = `rgba(0,0,0,${1 - 0.8 ** (dt * 60)})`;
    c.fillRect(0, 0, this.w, this.h);

    c.globalCompositeOperation = "lighter";
    c.lineCap = "round";
    for (const s of this.sparks) {
      const alpha = s.flicker && Math.random() < 0.3 ? 0.15 : Math.min(1, s.life * 1.4);
      c.globalAlpha = alpha;
      c.strokeStyle = s.color;
      c.lineWidth = s.size;
      c.beginPath();
      c.moveTo(s.px, s.py);
      c.lineTo(s.x, s.y);
      c.stroke();
      // a soft halo around the brightest, youngest sparks
      if (s.life > 0.6) {
        c.globalAlpha = alpha * 0.25;
        c.fillStyle = s.color;
        c.beginPath();
        c.arc(s.x, s.y, s.size * 2.6, 0, Math.PI * 2);
        c.fill();
      }
    }
    for (const r of this.rockets) {
      c.globalAlpha = 1;
      c.fillStyle = WHITE;
      c.beginPath();
      c.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
  }
}
