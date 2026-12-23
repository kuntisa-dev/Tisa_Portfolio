import { hash, mk, rng, smooth, tile, vgrad } from "./intro-canvas";

export type Kind = "lead" | "coach";
export type Photo = { day: HTMLImageElement; night: HTMLImageElement; len: number; tall: number };
export type Car = { p: Photo; x: number; kind: Kind; sDay: HTMLCanvasElement; sNight: HTMLCanvasElement };
export const Q = 460 / 1502; // train units per photo pixel: the lead car is 460 units long
// the passengers are drawn in behind the glass: where each photo's windows are, as fractions of the cut-out
export const WINDOWS: Record<Kind, { y: [number, number]; x: [number, number][] }> = {
  lead: {
    y: [0.273, 0.519],
    x: [
      [0.2025, 0.3085],
      [0.3613, 0.4673],
      [0.5195, 0.626],
      [0.682, 0.7885],
    ],
  },
  coach: {
    y: [0.226, 0.4885],
    x: [
      [0.1688, 0.2757],
      [0.3165, 0.4233],
      [0.4632, 0.5701],
      [0.6104, 0.7173],
      [0.7567, 0.8636],
    ],
  },
};

type Motion = { distance: number; pace: number; light: number; sunset: number; night: number; zoom: number };
// Two layers on the railcar: a rigid running gear on the rails, a sprung coach above.
const running = {
  lead: { axles: [231, 411, 1078, 1259], radius: 40, seam: 284 },
  coach: { axles: [184, 358, 1061, 1235], radius: 36, seam: 260 },
};

function grass(seed: number, far: boolean) {
  const r = rng(seed),
    w = 1200,
    h = 220,
    tex = mk(w, h),
    g = tex.getContext("2d")!;
  const shade = far
    ? ["#42491b", "#73702d", "#7e8642", "#a8a259", "#414721"]
    : ["#242813", "#535325", "#222f17", "#787432", "#31391b"];
  for (let i = 0; i < 1350; i++) {
    const u = r() * w,
      x = u / w,
      top =
        h * (0.34 + 0.09 * Math.sin(x * 6.28 * 5) + 0.14 * Math.sin(x * 6.28 * 2) + 0.09 * Math.cos(x * 6.28 * 9));
    const l = top * (0.25 + r() * 0.88) + r() * 32,
      lean = (r() - 0.55) * l * 0.64;
    g.fillStyle = shade[Math.floor(r() * shade.length)];
    g.beginPath();
    g.moveTo(u, h);
    g.quadraticCurveTo(u + lean * 0.24, h - l * 0.6, u + lean, h - l);
    g.quadraticCurveTo(u + lean * 0.35 + 6, h - l * 0.6, u + 3 + r() * 7, h);
    g.fill();
    if (r() < 0.08) {
      g.fillStyle = far ? "#b89d4c" : "#918445";
      g.beginPath();
      g.ellipse(u + lean, h - l - 4, 1.8, 8, lean / l, 0, 7);
      g.fill();
    }
  }
  const blurTex = mk(w, h),
    b = blurTex.getContext("2d")!;
  b.filter = "blur(" + (far ? 2 : 5) + "px)";
  for (let j = -1; j <= 1; j++) b.drawImage(tex, j * w, 0);
  // Cache the shutter blur at cruising speed so the foreground only needs two tiles per layer.
  const blurred = mk(w, h),
    cx = blurred.getContext("2d")!;
  const spread = w * (far ? 19 / 465 : 32 / 357);
  cx.globalAlpha = 1 / 12;
  for (let j = 0; j < 12; j++) tile(cx, blurTex, (j / 12 - 0.5) * spread, 0, w, h, 0, w);
  return { still: blurTex, blurred };
}

function suspension(car: Car, { distance, pace }: Motion) {
  const gear = running[car.kind],
    ss = distance + car.x;
  // Spring travel is driven by distance, so each axle crosses a joint in sequence.
  function compression(u: number) {
    const phase = ((u % 162) + 162) % 162;
    return (
      pace *
      (0.51 * Math.sin(u * 0.013 + 0.5) +
        0.21 * Math.sin(u * 0.026) -
        0.67 * Math.exp(-phase * 0.027) * Math.sin(phase * 0.13))
    );
  }
  return { rear: compression(ss + gear.axles[0] * Q), front: compression(ss + gear.axles[3] * Q) };
}

export function createTracking(
  ctx: CanvasRenderingContext2D,
  S: number,
  railY: number,
  palms: HTMLImageElement[],
  markerOrigin: number,
) {
  const { width: W, height: H } = ctx.canvas;
  const greenery = [grass(9, true), grass(29, false)];
  const carriage = mk(460 * S, 371 * Q * S);
  const g = carriage.getContext("2d")!;

  function foreground(t: number, cam: number, speed: number, night: number) {
    const near = smooth(0.15, 2, t) * (1 - smooth(6.2, 9.5, t));
    ctx.save();
    greenery.forEach(({ still, blurred }, i) => {
      const w = S * (465 - i * 108),
        h = (H - railY) * (1.03 + i * 0.1 + near * 0.69);
      const x = cam * S * (1.31 + i * 0.61),
        y = H - h + 2,
        opacity = 1 - night * 0.8;
      if (speed < 1) {
        ctx.globalAlpha = opacity * (1 - speed);
        tile(ctx, still, x, y, w, h, 0, W);
      }
      if (speed > 0) {
        ctx.globalAlpha = opacity * speed;
        tile(ctx, blurred, x, y, w, h, 0, W);
      }
    });
    ctx.fillStyle = vgrad(ctx, railY, H, [
      [0, "rgba(5,8,14,0)"],
      [1, "rgba(5,8,9,.66)"],
    ]);
    ctx.globalAlpha = 0.75;
    ctx.fillRect(0, railY, W, H - railY);
    ctx.restore();
    nearMarkers(t, cam, speed, night);
  }

  function drawCar(car: Car, x: number, motion: Motion) {
    const { distance, pace, light, sunset, night, zoom } = motion;
    const p = car.p,
      ww = car.sDay.width,
      hh = car.sDay.height;
    if (x + ww * zoom < 0 || x > W) return;
    const gear = running[car.kind],
      scale = ww / p.day.naturalWidth;
    g.clearRect(0, 0, carriage.width, carriage.height);
    if (light < 1) g.drawImage(car.sDay, 0, 0);
    if (light > 0) {
      g.globalAlpha = light;
      g.drawImage(car.sNight, 0, 0);
      g.globalAlpha = 1;
    }
    const front = car.kind === "lead";
    const width = p.day.naturalWidth,
      height = p.day.naturalHeight;
    const ss = distance + car.x;
    const w = WINDOWS[car.kind],
      y0 = height * (w.y[0] + 0.013),
      y1 = height * (w.y[1] - 0.013);

    g.save();
    g.scale(ww / width, hh / height);
    g.globalCompositeOperation = "source-atop";
    // Paint reflections and shadows only onto the body silhouette.
    const amber = sunset * (1 - night);
    g.fillStyle = vgrad(g, 0, height, [
      [0, "rgba(255,167,63," + 0.45 * amber + ")"],
      [0.31, "rgba(142,64,43," + 0.23 * amber + ")"],
      [0.72, "rgba(41,21,64," + (0.27 * amber + 0.17 * night) + ")"],
      [1, "rgba(10,9,25,.47)"],
    ]);
    g.fillRect(0, 0, width, height);
    g.save();
    g.beginPath();
    for (const [u, v] of w.x) g.roundRect(u * width + 5, y0, (v - u) * width - 10, y1 - y0, 7);
    if (front) {
      g.roundRect(1342, 101, 46, 76, 4);
      g.roundRect(1428, 86, 26, 85, 3);
    }
    g.clip();
    // Reflect the very same sky and middle-distance palms moving along the glass.
    g.globalAlpha = 0.27 * (1 - light) + 0.04;
    g.fillStyle = vgrad(g, y0, y1, [
      [0, amber > 0.4 ? "#f7b98e" : "#b0dcf6"],
      [0.53, amber > 0.4 ? "#dca178" : "#aacde4"],
      [1, "#385441"],
    ]);
    g.fillRect(0, y0 - 30, width, y1 - y0 + 50);
    if (light < 1) {
      const travel = ss * 1.9;
      for (let j = Math.floor(travel / 400) - 1; j <= (travel + width + 300) / 400; j++) {
        const palm = palms[Math.floor(hash(j) * palms.length)];
        const size = 136 + hash(50 + j) * 104,
          xx = j * 400 - travel;
        g.globalAlpha = 0.23 * (1 - light);
        g.drawImage(palm, xx, y1 - size * 0.57, (size * palm.width) / palm.height, size);
      }
      for (let j = Math.floor(ss / 230) - 1; j < (ss + width * Q + 150) / 230; j++) {
        const p0 = (j * 230 - ss) / Q;
        g.save();
        g.translate(p0, 0);
        g.transform(1, 0, -0.31, 1, 0, 0);
        const grad = g.createLinearGradient(-100, 0, 100, 0);
        grad.addColorStop(0, "rgba(255,255,255,0)");
        grad.addColorStop(0.48, "rgba(255,239,205,.4)");
        grad.addColorStop(0.59, "rgba(255,255,255,.27)");
        grad.addColorStop(1, "rgba(255,255,255,0)");
        g.globalAlpha = 0.4 * (1 - light);
        g.fillStyle = grad;
        g.fillRect(-100, 0, 200, height);
        g.restore();
      }
    }
    g.restore();
    // Soft bands of shade from roadside trees and line poles.
    if (light < 1)
      for (let j = Math.floor(ss / 310) - 1; j < (ss + width * Q + 100) / 310; j++) {
        const p0 = (j * 310 - ss) / Q;
        g.save();
        g.translate(p0, 0);
        g.transform(1, 0, -0.41, 1, 0, 0);
        const sw = 175 + hash(j + 40) * 150;
        const grad = g.createLinearGradient(-sw, 0, sw, 0);
        [
          [0, 0],
          [0.25, 0.35],
          [0.39, 0.78],
          [0.46, 0.63],
          [0.59, 0.91],
          [0.77, 0.23],
          [1, 0],
        ].forEach(([s, v]) => grad.addColorStop(s, "rgba(4,12,36," + v * 0.48 * (1 - light) + ")"));
        g.fillStyle = grad;
        g.fillRect(-sw, 0, 2 * sw, height);
        const bar = g.createLinearGradient(285, 0, 363, 0);
        bar.addColorStop(0, "rgba(10,8,28,0)");
        bar.addColorStop(0.5, "rgba(10,8,28," + 0.33 * (1 - light) + ")");
        bar.addColorStop(1, "rgba(10,8,28,0)");
        g.fillStyle = bar;
        g.fillRect(285, 0, 78, height);
        g.restore();
      }
    g.restore();
    const seam = (gear.seam * hh) / height;
    ctx.save();
    ctx.translate(x, railY + 0.45 * S);
    ctx.scale(zoom, zoom);
    // Axles follow the rail; every wheel's travel is radius times rotation.
    const overlap = Math.ceil(1.6 * S);
    ctx.drawImage(
      carriage,
      0,
      seam - overlap,
      ww,
      hh - seam + overlap,
      0,
      -hh + seam - overlap,
      ww,
      hh - seam + overlap,
    );
    for (const axle of gear.axles) {
      const radius = gear.radius * scale,
        theta = distance / (gear.radius * Q) + axle;
      ctx.save();
      ctx.translate(axle * scale, -radius);
      ctx.scale(radius, radius);
      ctx.fillStyle = "rgba(9,9,12,.72)";
      ctx.beginPath();
      ctx.ellipse(0, 1.05, 1.57, 0.093, 0, 0, 7);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, 0.905, 0.14, 3);
      ctx.arc(0, 0, 0.49, 3, 0.14, true);
      ctx.clip();
      ctx.rotate(theta);
      for (let j = 0; j < 3; j++) {
        ctx.rotate((2 * Math.PI) / 3);
        ctx.strokeStyle = "rgba(241,222,181," + (0.4 - 0.18 * pace - 0.12 * night) + ")";
        ctx.lineWidth = 0.09;
        ctx.beginPath();
        ctx.arc(0, 0, 0.854, -0.15 - pace * 0.17, 0.15 + pace * 0.17);
        ctx.stroke();
        ctx.strokeStyle = "rgba(0,0,8,.36)";
        ctx.lineWidth = 0.17;
        ctx.beginPath();
        ctx.arc(0, 0, 0.664, 0.05, 0.42);
        ctx.stroke();
      }
      ctx.restore();
    }
    const { rear: a, front: b } = suspension(car, motion);
    ctx.translate(ww / 2, -hh + seam + S * (a + b) * 0.5);
    ctx.rotate(((b - a) * S) / (ww * 0.72));
    ctx.drawImage(carriage, 0, 0, ww, seam + 1, -ww / 2, -seam, ww, seam + 1);
    ctx.restore();
  }
  function nearMarkers(t: number, cam: number, speed: number, night: number) {
    if (t > 8.9) return;
    const off = (cam - markerOrigin) * 1.54;
    ctx.save();
    ctx.globalAlpha = (1 - night * 0.6) * (1 - smooth(7.3, 8.85, t));
    for (const [gap, h] of [
      [-530, 18],
      [210, 33],
      [513, 21],
      [1910, 28],
      [2450, 42],
      [3180, 22],
      [3510, 22],
      [4860, 34],
      [5120, 30],
    ]) {
      const x = (gap - off) * S;
      if (x < -70 * S || x > W + 70 * S) continue;
      const blur = 4 + 13 * speed;
      ctx.save();
      ctx.translate(x, railY - h * S);
      ctx.scale(S, S);
      // Blur in the direction of travel. Broad grass tips pass through the bottom of the shot.
      const shade = ctx.createLinearGradient(-blur, 0, blur, 0);
      shade.addColorStop(0, "rgba(31,30,19,0)");
      shade.addColorStop(0.36, "rgba(39,40,27,.52)");
      shade.addColorStop(0.52, "rgba(72,67,50,.79)");
      shade.addColorStop(0.71, "rgba(19,15,6,.36)");
      shade.addColorStop(1, "rgba(21,20,20,0)");
      ctx.fillStyle = shade;
      ctx.fillRect(-blur, 0, 2 * blur, h + (H - railY) / S);
      const tip = ctx.createLinearGradient(-blur, 0, blur, 0);
      tip.addColorStop(0, "rgba(239,206,161,0)");
      tip.addColorStop(0.5, "rgba(229,207,162,.67)");
      tip.addColorStop(1, "rgba(237,214,177,0)");
      ctx.fillStyle = tip;
      ctx.fillRect(-blur, 0, 2 * blur, 6);
      ctx.fillRect(-blur, 11, 2 * blur, 4);
      ctx.restore();
    }
    ctx.restore();
  }
  return { drawCar, foreground, suspension };
}
