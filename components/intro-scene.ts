// The intro's train journey, painted on one canvas from photographs: the blue railcar leaves Phnom Penh by day, passes
// Battambang at sunset and pulls up at Siem Reap by night, where fireworks go up over Angkor. Every frame is drawn
// from a time in seconds, so GSAP can drive it like any other tween.

import { createTracking, WINDOWS, Q, type Car, type Kind, type Photo } from "./intro-tracking";
import { clamp, glow, lerp, rng, smooth, hash, mk, vgrad, tile } from "./intro-canvas";
import { createFinale, drawStamps } from "./intro-finale";
import { createFrameBudget } from "./motion";

export const TRIP_SPEED = 1.15;

type Ctx = CanvasRenderingContext2D;
const SCENE_KEYS = ["skyline", "ground", "monument", "statue", "angkor", "palm1", "palm2", "palm3", "field"] as const;
type SceneKey = (typeof SCENE_KEYS)[number];
type Palm = { c: HTMLImageElement; ax: number; ay: number; h: number };
type Mark = { c: HTMLCanvasElement; frac: number; r0: number; scene: number };
type Sprites = {
  palms: Palm[];
  marks: Mark[];
  wipes: number[];
  thicket: HTMLCanvasElement;
  bushes: HTMLCanvasElement[];
  rel0: number;
  cloudsDay: HTMLCanvasElement[];
  cloudsDusk: HTMLCanvasElement[];
  cloudsNight: HTMLCanvasElement[];
  moon: HTMLCanvasElement;
  field: HTMLCanvasElement;
  fieldBlur: HTMLCanvasElement;
  track: HTMLCanvasElement;
  trackBlur: HTMLCanvasElement;
  vignette: HTMLCanvasElement;
  grain: CanvasPattern | null;
  stars: [number, number, number, number, number][];
};

export type IntroScene = {
  /** when the fireworks are over and the train pulls out */
  end: number;
  /** False if a photograph failed to decode or the scene was destroyed. */
  ready: Promise<boolean>;
  draw: (t: number) => void;
  destroy: () => void;
};

export function createIntroScene(
  cv: HTMLCanvasElement,
  fonts: { khmer: string; display: string; mono: string },
  frames = createFrameBudget(),
): IntroScene {
  // ---------- helpers ----------
  const rr = (c: Ctx, x: number, y: number, w: number, h: number, r: number) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  // ---------- the train: photographs of each car, by day and by night, cut out and coupled together ----------
  const photo = (kind: Kind, w: number, h: number): Photo => {
    const day = new Image(), night = new Image();
    day.src = `/intro/train-${kind}-day.webp`; night.src = `/intro/train-${kind}-night.webp`;
    return { day, night, len: w * Q, tall: h * Q };
  };
  const PHOTOS: Record<Kind, Photo> = { lead: photo("lead", 1502, 371), coach: photo("coach", 1419, 347) };
  const CARS: Car[] = [];
  { let x = 0; for (const kind of ["coach", "coach", "lead"] as const) { CARS.push({ p: PHOTOS[kind], x, kind, sDay: mk(1, 1), sNight: mk(1, 1) }); x += PHOTOS[kind].len - 7; } }
  const SHIRTS = ["#3E5F99", "#C2453F", "#5FA8A0", "#6E2A4F", "#D9A441", "#e6dfcc", "#2f6b4f"];
  function seatPassengers(cv: HTMLCanvasElement, kind: Kind, seed: number, night: boolean) {
    const tmp = mk(cv.width, cv.height), c = tmp.getContext("2d")!, r = rng(seed), wn = WINDOWS[kind], y0 = (wn.y[0] + .02) * cv.height, y1 = (wn.y[1] - .012) * cv.height, h = y1 - y0;
    for (const [a, b] of wn.x) {
      const x0 = (a + (b - a) * .05) * cv.width, w = (b - a) * .9 * cv.width;
      c.save(); rr(c, x0, y0, w, h, h * .08); c.clip();
      for (const fx of [.3, .72]) {
        if (r() < .28) { r(); r(); r(); r(); r(); continue; }
        const px = x0 + w * (fx + (r() - .5) * .08), shirt = SHIRTS[Math.floor(r() * SHIRTS.length)], krama = r(), long = r() < .45, hr = h * .105, hy = y0 + h * (.5 + (r() - .5) * .05);
        if (long) { c.fillStyle = "#15110e"; rr(c, px - hr * 1.25, hy - hr * .3, hr * 1.3, hr * 2.6, hr * .5); c.fill(); }
        c.fillStyle = shirt; c.beginPath(); c.moveTo(px - h * .2, y1 + 2); c.quadraticCurveTo(px - h * .2, hy + hr * 1.5, px - h * .04, hy + hr * 1.3); c.lineTo(px + h * .05, hy + hr * 1.3); c.quadraticCurveTo(px + h * .17, hy + hr * 1.7, px + h * .17, y1 + 2); c.fill();
        c.fillStyle = "#c99f78"; c.fillRect(px - hr * .32, hy + hr * .6, hr * .7, hr * .9);
        if (krama > .35 && krama < .75) {
          c.fillStyle = "#b3262e"; c.beginPath(); c.ellipse(px, hy + hr * 1.42, hr * 1.05, hr * .42, -.08, 0, 7); c.fill();
          c.fillStyle = "rgba(255,255,255,.75)"; for (let i = -3; i <= 3; i++) c.fillRect(px + i * hr * .28 - hr * .05, hy + hr * 1.08, hr * .1, hr * .7);
        }
        c.fillStyle = "#e3bd96"; c.beginPath(); c.ellipse(px + hr * .05, hy, hr * .9, hr, 0, 0, 7); c.fill();
        c.beginPath(); c.moveTo(px + hr * .85, hy - hr * .05); c.lineTo(px + hr * 1.12, hy + hr * .28); c.lineTo(px + hr * .8, hy + hr * .34); c.fill();
        c.fillStyle = "#15110e"; c.beginPath(); c.arc(px - hr * .08, hy - hr * .1, hr * 1.02, Math.PI * .72, Math.PI * 1.82); c.closePath(); c.fill();
        if (krama <= .35) {
          c.fillStyle = "#b3262e"; c.beginPath(); c.arc(px - hr * .05, hy - hr * .12, hr * 1.08, Math.PI * .95, Math.PI * 1.9); c.arc(px - hr * .05, hy + hr * .25, hr * 1.05, Math.PI * 1.75, Math.PI * 1.1, true); c.closePath(); c.fill();
          c.fillStyle = "rgba(255,255,255,.7)"; for (let i = 0; i < 5; i++) { const an = Math.PI * (1.1 + i * .17); c.fillRect(px - hr * .05 + Math.cos(an) * hr * .95, hy - hr * .05 + Math.sin(an) * hr * .95, hr * .12, hr * .22); }
        }
      }
      c.restore();
    }
    // the carriage lights fall on them from above; by day they are only shapes behind dark glass
    c.globalCompositeOperation = "source-atop";
    c.fillStyle = vgrad(c, y0, y1, [[0, "rgba(255,214,140,.22)"], [.45, "rgba(120,70,20,.12)"], [1, "rgba(30,14,0,.55)"]]); c.fillRect(0, y0, cv.width, h + 4);
    if (!night) { c.fillStyle = "rgba(16,24,38,.68)"; c.fillRect(0, y0, cv.width, h + 4); }
    const x = cv.getContext("2d")!;
    if ("filter" in x) x.filter = `blur(${Math.max(.3, h * .008)}px)`;
    x.globalAlpha = night ? .96 : .8; x.drawImage(tmp, 0, 0); x.globalAlpha = 1; if ("filter" in x) x.filter = "none";
  }
  const TL = CARS[2].x + PHOTOS.lead.len;       // the nose
  const LAMP = [CARS[2].x + PHOTOS.lead.len * .935, PHOTOS.lead.tall * .9655];        // the twin headlamps on the lead car's roof

  // ---------- scenery sprites ----------
  // photographs of the three landmarks, the sugar palms and a rice paddy
  const SCENE = {} as Record<SceneKey, HTMLImageElement>;
  for (const k of SCENE_KEYS) { SCENE[k] = new Image(); SCENE[k].src = `/intro/scene-${k}.webp`; }
  // a cut-out scaled to a height, with a little haze laid over it so it sits back in the distance
  function shot(img: HTMLImageElement, h: number, haze: number) {
    const w = img.naturalWidth ? h * img.naturalWidth / img.naturalHeight : 1, c = mk(w, h), x = c.getContext("2d")!;
    if (!img.naturalWidth) return c;
    x.imageSmoothingQuality = "high"; x.drawImage(img, 0, 0, c.width, c.height);
    x.globalCompositeOperation = "source-atop"; x.fillStyle = `rgba(196,208,224,${haze})`; x.fillRect(0, 0, c.width, c.height);
    return c;
  }
  // a cloud built from a few dozen soft puffs: a dark body, then light on the side the light comes from
  function buildCloud(seed: number, w: number, body: string, light: string, fromBelow: boolean) {
    const h = w * .42, c = mk(w, h), x = c.getContext("2d")!, r = rng(seed), puffs: [number, number, number][] = [];
    for (let i = 0; i < 64; i++) {
      const dx = (r() + r() + r() - 1.5) / 1.5, px = w / 2 + dx * w * .38, rad = w * (.04 + r() * .06) * (1 - Math.abs(dx) * .4);
      puffs.push([px, h * .7 - r() * r() * h * .5 * (1 - dx * dx), rad]);
    }
    const blob = (px: number, py: number, rad: number, col: string, a: number) => { const g = x.createRadialGradient(px, py, 0, px, py, rad); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(.6, `rgba(${col},${a * .6})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(px - rad, py - rad, rad * 2, rad * 2); };
    for (const [px, py, rad] of puffs) blob(px, py, rad * 1.7, body, .34);
    for (const [px, py, rad] of puffs) blob(px, py, rad * 1.1, body, .5);
    for (const [px, py, rad] of puffs) blob(px - rad * .1, py + (fromBelow ? rad * .5 : -rad * .45), rad * 1.25, light, fromBelow ? .13 : .06);
    x.globalCompositeOperation = "destination-out";
    x.fillStyle = vgrad(x, h * .74, h * .86, [[0, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,1)"]]); x.fillRect(0, h * .74, w, h * .3);
    return c;
  }
  function buildMoon(R: number) {
    const c = mk(R * 2, R * 2), x = c.getContext("2d")!, r = rng(77);
    x.beginPath(); x.arc(R, R, R - .5, 0, 7); x.clip();
    const g = x.createRadialGradient(R * .8, R * .75, R * .1, R, R, R); g.addColorStop(0, "#fffbe9"); g.addColorStop(.7, "#f6e9bd"); g.addColorStop(1, "#d9c78f");
    x.fillStyle = g; x.fillRect(0, 0, R * 2, R * 2);
    for (let i = 0; i < 9; i++) {
      const px = R + (r() - .5) * R * 1.3, py = R + (r() - .5) * R * 1.3, rad = R * (.14 + r() * .3);
      const m = x.createRadialGradient(px, py, 0, px, py, rad); m.addColorStop(0, "rgba(120,104,70,.2)"); m.addColorStop(1, "rgba(120,104,70,0)");
      x.fillStyle = m; x.fillRect(px - rad, py - rad, rad * 2, rad * 2);
    }
    return c;
  }
  // a dense stand of trees right beside the line, already smeared by speed: drawn small and stretched over the screen
  function buildThicket() {
    const w = 720, h = 280, c = mk(w, h), x = c.getContext("2d")!, r = rng(55);
    x.fillStyle = "#16261a"; x.beginPath(); x.ellipse(w / 2, h * .78, w * .36, h * .8, 0, 0, 7); x.fill();
    for (let i = 0; i < 620; i++) {
      const u = r(), px = u * w, edge = Math.min(1, Math.min(u, 1 - u) / .15), top = h * ((1 - edge) * .55 + r() * .12 - .04), py = top + r() * r() * (h - top), rad = h * (.05 + r() * .1) * (.55 + .45 * edge), L = 9 + r() * 22;
      const g = x.createRadialGradient(px, py, 0, px, py, rad); g.addColorStop(0, `hsla(${98 + r() * 34},40%,${L}%,.95)`); g.addColorStop(.65, `hsla(112,40%,${L}%,.7)`); g.addColorStop(1, "hsla(112,40%,10%,0)");
      x.fillStyle = g; x.fillRect(px - rad, py - rad, rad * 2, rad * 2);
    }
    // smear it sideways without wrapping round, so both ends stay ragged and the middle stays solid
    const o = mk(w, h), ox = o.getContext("2d")!;
    ox.globalAlpha = .3; for (let dx = -30; dx <= 30; dx += 4) ox.drawImage(c, dx, 0);
    // both ends thin out into nothing
    const m = ox.createLinearGradient(0, 0, w, 0); m.addColorStop(0, "rgba(0,0,0,0)"); m.addColorStop(.06, "rgba(0,0,0,0)"); m.addColorStop(.22, "#000"); m.addColorStop(.78, "#000"); m.addColorStop(.94, "rgba(0,0,0,0)"); m.addColorStop(1, "rgba(0,0,0,0)");
    ox.globalAlpha = 1; ox.globalCompositeOperation = "destination-in"; ox.fillStyle = m; ox.fillRect(0, 0, w, h);
    return o;
  }
  function scatter(c: Ctx, list: HTMLCanvasElement[], off: number, cell: number, density: number, wMin: number, wMax: number, seed: number, y: number) {
    for (let k = Math.floor((off - 160) / cell), to = Math.ceil((off + W / S + 160) / cell); k <= to; k++) {
      if (hash(k * 3 + seed) > density) continue;
      const b = list[Math.floor(hash(k * 5 + seed) * list.length)], w = lerp(wMin, wMax, hash(k * 7 + seed)) * S, h = w * b.height / b.width;
      c.drawImage(b, (k * cell + hash(k * 11 + seed) * cell * .6 - off) * S - w / 2, y - h * .8, w, h);
    }
  }
  // what a tile looks like smeared sideways by the shutter, for when the ground is going past fast
  function smear(src: HTMLCanvasElement, spread: number) {
    const c = mk(src.width, src.height), x = c.getContext("2d")!, n = 14;
    x.globalAlpha = 2.4 / n;
    for (let i = 0; i < n; i++) { const o = (i / (n - 1) - .5) * spread; for (const w of [-src.width, 0, src.width]) x.drawImage(src, o + w, 0); }
    return c;
  }
  // ---------- stage ----------
  const ctx = cv.getContext("2d")!;
  const land = mk(2, 2), lx = land.getContext("2d")!;
  const small = mk(2, 2), smx = small.getContext("2d")!;
  let W = 0, H = 0, S = 1, railY = 0, HZ = 0, fieldBottom = 0, A = {} as Sprites, camEnd = 0, T = 0, dead = false;
  let stationCached = false;
  const V = 700, TA = 1.8, T1 = 6.2, T2 = 10.2;
  // The finale runs in real seconds even though the train clock runs faster.
  const END = T2 + 3.755 * TRIP_SPEED;
  let tracking: ReturnType<typeof createTracking>;
  let finale: ReturnType<typeof createFinale>;
  // the journey: each landmark, its height in train units, and where on screen it stands at which moment
  // and which of the three scenes it belongs to. A landmark hardly moves, the way far things do; the city changes while a
  // stand of trees close to the line rushes past and hides the view (WIPES are the moments the trees fill the screen)
  const LANDMARKS: [SceneKey, number, number, number, number][] = [["monument", 165, .72, 0, 0], ["statue", 140, .5, 5, 1], ["angkor", 125, .47, END, 2]];
  const WIPES = [3.4, 6.6], FAR = .1;

  function kin(t: number) {
    let s, v;
    const SA = V * TA / 2, SC = SA + V * (T1 - TA);
    if (t < TA) { s = .5 * (V / TA) * t * t; v = V * t / TA; }
    else if (t < T1) { s = SA + V * (t - TA); v = V; }
    else if (t < T2) { const u = t - T1, D = T2 - T1; s = SC + V * u - .5 * (V / D) * u * u; v = V - (V / D) * u; }
    else { s = SC + V * (T2 - T1) / 2; v = 0; }
    const nose = .6 + .282 * smooth(.1, 2.36, t) - .114 * smooth(2.33, 4.9, t) + .187 * smooth(5.1, T2, t);
    // after the fireworks the train pulls out to the right while the camera stays at the station
    const out = t > END ? 700 * (t - END) ** 2 : 0;
    return { s: s + out, v, cam: s + TL - nose * W / S };
  }

  function resize() {
    const cw = cv.clientWidth, ch = cv.clientHeight;
    if (!cw || !ch) return;
    const d = Math.min(devicePixelRatio || 1, frames.density, Math.sqrt(frames.pixels / (cw * ch)));
    const width = Math.round(cw * d), height = Math.round(ch * d);
    if (width === W && height === H) return;
    W = width;
    H = height;
    stationCached = false;
    for (const c of [cv, land]) { c.width = W; c.height = H; }
    small.width = Math.max(1, W >> 3); small.height = Math.max(1, H >> 3);
    S = Math.min(H * .00225, W / 470);
    railY = Math.round(H * .875); HZ = Math.round(railY - 162 * S); fieldBottom = railY + 6 * S;
    camEnd = kin(END).cam;
    tracking = createTracking(ctx, S, railY, [SCENE.palm1, SCENE.palm2, SCENE.palm3], kin(2.22).cam);
    finale = createFinale(ctx, HZ, railY, S);
    const scaled = (img: HTMLImageElement, q: Photo) => { const c = mk(q.len * S, q.tall * S), x = c.getContext("2d")!; x.imageSmoothingQuality = "high"; if (img.naturalWidth) x.drawImage(img, 0, 0, c.width, c.height); return c; };
    CARS.forEach((c, i) => { c.sDay = scaled(c.p.day, c.p); c.sNight = scaled(c.p.night, c.p); seatPassengers(c.sDay, c.kind, 40 + i * 7, false); seatPassengers(c.sNight, c.kind, 40 + i * 7, true); });
    A = {
      ...A,
      palms: (["palm1", "palm2", "palm3"] as const).map((k) => ({ c: SCENE[k], ax: SCENE[k].naturalWidth / 2, ay: SCENE[k].naturalHeight, h: SCENE[k].naturalHeight || 1 })),
      marks: LANDMARKS.map(([k, tall, frac, at, scene]) => ({ c: shot(SCENE[k], tall * S, .2), frac, r0: kin(at).cam - camEnd, scene })),
      wipes: [kin(WIPES[0]).cam - camEnd], thicket: A.thicket ?? buildThicket(),
      bushes: [1, 2, 3, 4].map((i) => buildCloud(i * 17 + 3, 90 * S, "30,58,32", "118,150,66", false)),
      rel0: kin(0).cam - camEnd,
      cloudsDay: [1, 2, 3, 4].map((i) => buildCloud(i * 5, 300 * S, "214,224,238", "255,255,255", false)),
      cloudsDusk: [1, 2, 3, 4].map((i) => buildCloud(i * 5, 300 * S, "74,58,98", "255,160,126", true)),
      cloudsNight: [1, 2, 3, 4].map((i) => buildCloud(i * 5, 300 * S, "34,38,64", "150,158,196", false)),
      moon: buildMoon(Math.round(H * .042)),
    };
    // Phnom Penh's skyline, with its mirror image on the left so the city runs off the screen that way and ends on the right
    { const sk = shot(SCENE.skyline, 92 * S, .3), two = mk(sk.width * 2, sk.height), x = two.getContext("2d")!;
      x.save(); x.translate(sk.width, 0); x.scale(-1, 1); x.drawImage(sk, 0, 0); x.restore(); x.drawImage(sk, sk.width, 0);
      A.marks.unshift({ c: two, frac: .97 - two.width / 2 / W, r0: A.rel0, scene: 0 }); }
    // the paddy photograph, laid beside its own mirror image so it repeats without a seam
    { const fh = Math.ceil(fieldBottom - HZ - 1.5 * S), fw = Math.round(fh * 4), c = mk(fw * 2, fh), x = c.getContext("2d")!;
      if (SCENE.field.naturalWidth) { x.drawImage(SCENE.field, 0, 0, fw, fh); x.translate(fw * 2, 0); x.scale(-1, 1); x.drawImage(SCENE.field, 0, 0, fw, fh); }
      A.field = c; A.fieldBlur = smear(c, 12*S); }
    // the railway photograph, laid beside its mirror image: rail, sleepers and ballast
    { const g = SCENE.ground, kk = .092 * S, w = Math.round(2172 * kk), h = Math.round(724 * kk), c = mk(w * 2, h), x = c.getContext("2d")!;
      if (g.naturalWidth) { x.drawImage(g, 0, 0, w, h); x.translate(w * 2, 0); x.scale(-1, 1); x.drawImage(g, 0, 0, w, h); }
      A.track = c; A.trackBlur = smear(c, 10*S); }
    A.vignette = mk(W, H);
    { const v = A.vignette.getContext("2d")!, g = v.createRadialGradient(W / 2, H * .55, Math.min(W, H) * .35, W / 2, H * .55, Math.hypot(W, H) * .62); g.addColorStop(0, "rgba(0,0,8,0)"); g.addColorStop(1, "rgba(0,0,8,.62)"); v.fillStyle = g; v.fillRect(0, 0, W, H); }
    if (!frames.light && !A.grain) { const t = mk(256, 256), tx = t.getContext("2d")!, id = tx.createImageData(256, 256), r = rng(3);
      for (let i = 0; i < id.data.length; i += 4) { const n = 128 + (r() + r() - 1) * 90; id.data[i] = id.data[i + 1] = id.data[i + 2] = n; id.data[i + 3] = 255; }
      tx.putImageData(id, 0, 0); A.grain = ctx.createPattern(t, "repeat"); }
    A.stars = Array.from({ length: 150 }, (_, i) => { const r = rng(i * 7 + 1); return [r(), r() * r(), .5 + r() * 1.1, .35 + r() * .65, r() * 6]; });
    if (T > 0 && !document.hidden) draw();
  }

  const CLOUDS: [number, number, number, number, number][] = [[.41, .1, 1, 0, .02], [.07, .28, .9, 1, .028], [.8, .31, 1.25, 2, .024], [.965, .245, .8, 3, .018], [-.02, .2, .8, 0, .03], [.6, .2, .7, 1, .016]];

  function treeline(c: Ctx, off: number, color: string, amp: number, seed: number, baseY: number) {
    c.fillStyle = color; c.beginPath(); c.moveTo(-4, baseY + 4);
    const step = frames.light ? Math.max(3, S * 2.5) : Math.max(2, S * 1.2);
    for (let x = -4; x <= W + step; x += step) {
      const u = (x + off) / S;
      const h = amp * (.5 + .2 * Math.sin(u * .045 + seed) + .15 * Math.sin(u * .12 + seed * 2) + .1 * Math.sin(u * .31 + seed * 3) + .06 * Math.sin(u * .9 + seed * 5)) + (hash(Math.floor(u / 26) + seed * 13) > .72 ? amp * .35 * Math.abs(Math.sin(u / 26 * Math.PI)) : 0);
      c.lineTo(x, baseY - h * S);
    }
    c.lineTo(W + 4, baseY + 4); c.closePath(); c.fill();
  }
  function palms(c: Ctx, rel: number, p: number, cell: number, density: number, hMin: number, hMax: number, seed: number, y: number) {
    const off = rel * p, from = Math.floor((off - 60) / cell), to = Math.ceil((off + W / S + 60) / cell);
    for (let k = from; k <= to; k++) {
      if (hash(k * 3 + seed) > density) continue;
      const pl = A.palms[Math.floor(hash(k * 5 + seed) * A.palms.length)], h = lerp(hMin, hMax, hash(k * 7 + seed)) * S, q = h / pl.h;
      const x = (k * cell + hash(k * 11 + seed) * cell * .6 - off) * S;
      c.drawImage(pl.c, x - pl.ax * q, y - pl.ay * q, pl.c.width * q, pl.c.height * q);
    }
  }

  const DAY = [[64, 128, 206], [120, 176, 228], [196, 220, 236], [232, 236, 226]];
  const DUSK = [[38, 36, 84], [118, 70, 120], [226, 128, 104], [250, 178, 120]], NIGHT = [[8, 11, 34], [20, 22, 62], [48, 40, 92], [86, 62, 110]];

  function draw() {
    if (!W) return;
    const t = T, k = kin(t), rel = k.cam - camEnd, relPx = rel * S;
    const d = smooth(2.4, 4.8, t), n = smooth(5.8, 8.8, t), lights = smooth(5.6, 7.8, t);
    const toSiem = smooth(WIPES[1] + .06, WIPES[1] + .48, t);
    const shown = t < WIPES[0] ? [1, 0, 0] : [0, 1 - smooth(WIPES[1] - .29, WIPES[1] + .15, t), toSiem];
    const tod = (day: number[], dusk: number[], night: number[]) => day.map((v, j) => Math.round(lerp(lerp(v, dusk[j], d), night[j], n)));   // a colour at this time of day
    const blur = clamp(k.v / 810, 0, 1), sp = clamp(k.v / V, 0, 1);
    // Pull in alongside the cab, then cut wide while the trees cover the frame.
    const cut = smooth(WIPES[0] - .035, WIPES[0] + .035, t);
    const zoom = 1 + (W < H ? .34 : .58) * smooth(.22, 3.22, t) * (1 - cut) - .095 * cut * (1 - smooth(4.1, 8.5, t));
    const X = (u: number) => (k.s + TL - k.cam + (u - TL) * zoom) * S;
    const settle = t > T2 ? Math.exp(-(t - T2) * 3.4) * Math.sin((t - T2) * 8.5) : 0;

    // sky
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    const sky = ctx.createLinearGradient(0, 0, 0, HZ);
    [0, .55, .86, 1].forEach((o, i) => sky.addColorStop(o, `rgb(${tod(DAY[i], DUSK[i], NIGHT[i])})`));
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, HZ + 2);
    if (d > 0 && n < 1) { ctx.globalCompositeOperation = "lighter"; glow(ctx, W * .62 - relPx * .004, HZ, H * .55, "255,170,96", .5 * d * (1 - n)); ctx.globalCompositeOperation = "source-over"; }
    if (n > 0) for (const [sx, sy, sz, a, ph] of A.stars) {
      ctx.fillStyle = `rgba(236,240,255,${a * n * (.75 + .25 * Math.sin(t * 2.2 + ph))})`;
      ctx.beginPath(); ctx.arc(sx * W, sy * HZ * .92, sz * Math.max(1, S / 2), 0, 7); ctx.fill();
    }
    const mx = W * .88 - relPx * .004, my = H * .19, mR = A.moon.width / 2;
    if (n > 0) { ctx.globalCompositeOperation = "lighter"; glow(ctx, mx, my, mR * 11, "190,200,255", (.12 + .2 * n) * n); glow(ctx, mx, my, mR * 3, "255,244,200", (.3 + .3 * n) * n); ctx.globalCompositeOperation = "source-over"; }
    ctx.globalAlpha = .024 + .976*n; ctx.drawImage(A.moon, mx - mR, my - mR); ctx.globalAlpha = 1;
    for (const [fx, fy, sc, idx, p] of CLOUDS) {
      const w = 300 * S * sc, h = w * .42, x = fx * W - relPx * p - w / 2 - t * S * 1.5, y = fy * H - h / 2;
      if (d < 1) { ctx.globalAlpha = (1 - d) * .95; ctx.drawImage(A.cloudsDay[idx], x, y, w, h); }
      if (d > 0 && n < 1) { ctx.globalAlpha = d * (1 - n) * .95; ctx.drawImage(A.cloudsDusk[idx], x, y, w, h); }
      if (n > 0) { ctx.globalAlpha = n * .92; ctx.drawImage(A.cloudsNight[idx], x, y, w, h); }
    }
    ctx.globalAlpha = 1;
    // The setting sun follows the distant landscape. Its reflection moves across the roof below.
    const dusk = smooth(2.7, 4.12, t) * (1 - smooth(5.46, 6.73, t));
    const sunlightX = W * .827 - (rel - A.marks[2].r0) * .052 * S;
    const sunlightY = HZ - (107 - 38 * (t - 4)) * S;
    if (dusk > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = dusk;
      glow(ctx, sunlightX, sunlightY, 170 * S, "255,123,44", .57);
      glow(ctx, sunlightX, sunlightY, 50 * S, "255,195,102", .8);
      ctx.beginPath();
      ctx.arc(sunlightX, sunlightY, 12 * S, 0, 2 * Math.PI);
      ctx.fillStyle = "rgb(255,233,170)";
      ctx.fill();
      ctx.restore();
    }
    const sinceArrival = (t - T2) / TRIP_SPEED;
    finale.fireworks(sinceArrival, frames.light);
    // the far bank: a ridge of forest in the haze
    treeline(ctx, relPx * .04, `rgb(${tod([120, 150, 150], [104, 70, 112], [34, 30, 74])})`, 9, 2, HZ + 2);
    const hz = tod(DAY[3], DUSK[3], NIGHT[3]);
    ctx.fillStyle = vgrad(ctx, HZ - 46 * S, HZ + 2, [[0, `rgba(${hz},0)`], [1, `rgba(${hz},.42)`]]); ctx.fillRect(0, HZ - 46 * S, W, 46 * S + 2);

    const signs: [number, string, string, number?][] = [[Math.min(W * .88, W - 64 * S) - relPx, "មកដល់ · ARRIVED", "PORTFOLIO"], [W * .3 - (rel - A.rel0) * S, "ភ្នំពេញ", "PHNOM PENH"], [shown[1] > 0 ? (W<H?W*.19:W*.24) - (rel - A.marks[2].r0) * FAR * S : -1e6, "បាត់ដំបង", "BATTAMBANG", shown[1]]];
    // each nameboard's post stands just behind the line
    const boardB = railY - 215 * S;
    const by = railY + 7.4 * S, bh = 20 * S;
    // The camera and the shadow are stationary during the finale. Reuse
    // the land buffer behind the train while the sky and sparks keep moving.
    const stopped = t >= T2 && t <= END;
    if (!stopped || !stationCached) {
      // everything on the ground is drawn in daylight on its own layer, then the sunset and the night are laid over it
      lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalAlpha = 1; lx.globalCompositeOperation = "source-over"; lx.clearRect(0, 0, W, H);
      // this city's landmark stands far off and barely moves; a line of trees along the horizon hides where it meets the ground
      for (const m of A.marks) {
        if (shown[m.scene] <= 0) continue;
        lx.globalAlpha = shown[m.scene];
        const x = W * m.frac - (rel - m.r0) * FAR * S - m.c.width / 2;
        if (x < W && x + m.c.width > 0) lx.drawImage(m.c, x, HZ + 5 * S - m.c.height);
      }
      lx.globalAlpha = 1;
      treeline(lx, relPx * FAR, "#2f4a36", 14, 5, HZ + 4 * S);
      scatter(lx, A.bushes, rel * .11, 60, .6, 26, 44, 21, HZ + 4 * S);
      palms(lx, rel, .12, 70, .5, 34, 58, 3, HZ + 2 * S);
      // the paddy, cut into strips that slide past faster the nearer they are
      const fy = HZ + 1.5 * S, FH = A.field.height, NB = frames.light ? 12 : 22, fh = FH / NB;
      for (let b = 0; b < NB; b++) {
        const f = (b + .5) / NB, p = .1 + .9 * f * f, bl = blur * smooth(.3, .75, f), sh = Math.min(fh + 1, FH - b * fh);
        lx.globalAlpha = 1; tile(lx, A.field, relPx * p, fy + b * fh, A.field.width, sh, 0, W, b * fh, sh);
        if (bl > .02) { lx.globalAlpha = bl; tile(lx, A.fieldBlur, relPx * p, fy + b * fh, A.field.width, sh, 0, W, b * fh, sh); }
      }
      lx.globalAlpha = 1; lx.fillStyle = "rgba(40,58,30,.2)"; lx.fillRect(0, fy, W, FH);
      // festival bunting strung along the far edge of the paddy, as in the first design
      { const gap = 9 * S, span = gap * 4, off = (((relPx * .1) % span) + span) % span, cols = ["#b8303a", "#e2b53a", "#2f4f9e", "#f1ede2"];
        lx.fillStyle = "#34342f"; lx.fillRect(0, fy - .5 * S, W, Math.max(1, .6 * S));
        for (let x = -off, i = 0; x < W + gap; x += gap, i++) {
          lx.fillStyle = cols[i % 4]; lx.beginPath(); lx.moveTo(x + .7 * S, fy); lx.lineTo(x + gap - .7 * S, fy); lx.lineTo(x + gap / 2, fy + 7.5 * S); lx.closePath(); lx.fill();
          lx.fillStyle = "rgba(0,0,0,.16)"; lx.beginPath(); lx.moveTo(x + gap / 2, fy); lx.lineTo(x + gap - .7 * S, fy); lx.lineTo(x + gap / 2, fy + 7.5 * S); lx.closePath(); lx.fill();
        } }
      lx.fillStyle = vgrad(lx, HZ, HZ + 36 * S, [[0, `rgba(${hz},.34)`], [1, `rgba(${hz},0)`]]); lx.fillRect(0, HZ, W, 36 * S);
      lx.fillStyle = vgrad(lx, HZ + 10 * S, HZ + 70 * S, [[0, `rgba(170,180,230,${.16 * n})`], [1, "rgba(170,180,230,0)"]]); lx.fillRect(0, HZ + 10 * S, W, 60 * S);
      // the middle distance: sugar palms out in the paddy at four depths, and telegraph poles along the line
      {
      palms(lx, rel, .22, 190, .5, 42, 62, 31, fy + FH * .37);
      palms(lx, rel, .36, 300, .5, 62, 92, 41, fy + FH * .54);
      palms(lx, rel, .5, 380, .45, 84, 128, 8, fy + FH * .667);
      palms(lx, rel, .72, 640, .5, 120, 150, 51, fy + FH * .83);
      { const pp = .94, gap = 250, base = railY - 2 * S, top = base - 128 * S, xs = [];
        for (let j = Math.floor((k.cam * pp - 40) / gap); j * gap < k.cam * pp + W / S + gap; j++) xs.push((j * gap - k.cam * pp) * S);
        lx.strokeStyle = "rgba(30,28,26,.8)"; lx.lineWidth = Math.max(1, .5 * S); lx.beginPath();
        for (let i = 0; i < xs.length - 1; i++) for (const [ix, dy] of [[-9, 6], [9, 6], [-6, 15], [6, 15]]) { const a = xs[i] + ix * S, b = xs[i + 1] + ix * S, y = top + dy * S; lx.moveTo(a, y); lx.quadraticCurveTo((a + b) / 2, y + 16 * S, b, y); }
        lx.stroke();
        for (const x of xs) {
          const g = lx.createLinearGradient(x - 1.6 * S, 0, x + 1.6 * S, 0); g.addColorStop(0, "#4a3d32"); g.addColorStop(.4, "#8a7868"); g.addColorStop(1, "#32281f");
          lx.fillStyle = g; lx.fillRect(x - 1.6 * S, top, 3.2 * S, base - top);
          lx.fillStyle = "#3b3028"; lx.fillRect(x - 11 * S, top + 5 * S, 22 * S, 2 * S); lx.fillRect(x - 8 * S, top + 14 * S, 16 * S, 1.8 * S);
          lx.fillStyle = "#c9cfc8"; for (const ix of [-9, 9]) lx.fillRect(x + ix * S - .9 * S, top + 2.6 * S, 1.8 * S, 2.6 * S); for (const ix of [-6, 6]) lx.fillRect(x + ix * S - .8 * S, top + 11.8 * S, 1.6 * S, 2.4 * S);
        } } }
      for (const [signX, , , al = 1] of signs) {
        if (signX < -60 * S || signX > W + 60 * S) continue;
        lx.globalAlpha = al;
        const g = lx.createLinearGradient(signX - 2.4 * S, 0, signX + 2.4 * S, 0); g.addColorStop(0, "#2c3036"); g.addColorStop(.35, "#7c838b"); g.addColorStop(1, "#1c1f24");
        lx.fillStyle = g; lx.fillRect(signX - 2.4 * S, boardB - 2, 4.8 * S, railY - boardB + 8 * S);
      }
      lx.globalAlpha = 1;
      // the line itself is a photograph: rail, sleepers and ballast, with the paddy again on the near side
      const trackOffset = (k.s + TL) * S * zoom - X(TL);
      const tk = A.track, vy = railY + tk.height * zoom * (299 / 724);
      tile(lx, tk, trackOffset, railY - tk.height * zoom * (98 / 724), tk.width*zoom, tk.height*zoom, 0, W);
      if (blur > .02) { lx.globalAlpha = blur; tile(lx, A.trackBlur, trackOffset, railY - tk.height * zoom * (98 / 724), tk.width*zoom, tk.height*zoom, 0, W); lx.globalAlpha = 1; }
      {
        lx.save();
        tile(lx, A.field, k.cam * S * 1.12, vy, A.field.width * 1.6, H - vy + 1, 0, W, FH * .62, FH * .38);
        lx.globalAlpha = blur; tile(lx, A.fieldBlur, k.cam * S * 1.12, vy, A.field.width * 1.6, H - vy + 1, 0, W, FH * .62, FH * .38);
        lx.globalAlpha = 1; lx.fillStyle = "rgba(10,26,8,.4)"; lx.fillRect(0, vy, W, H - vy);
        lx.restore();
      }
      lx.fillStyle = vgrad(lx, railY - 12 * S, railY + 9 * S, [[0, "rgba(0,0,6,0)"], [.55, "rgba(0,0,6,.5)"], [1, "rgba(0,0,6,0)"]]); lx.fillRect(X(3), railY - 12 * S, (TL - 8) * S * zoom, 21 * S);
      lx.globalAlpha = 1; lx.globalCompositeOperation = "source-atop";
      if (d > 0 && n < 1) { lx.fillStyle = `rgba(150,66,56,${.28 * d * (1 - n)})`; lx.fillRect(0, 0, W, H); }
      if (n > 0) { lx.fillStyle = `rgba(6,9,32,${.62 * n})`; lx.fillRect(0, 0, W, H); }
      stationCached = stopped;
    }
    ctx.drawImage(land, 0, 0);
    ctx.fillStyle = "rgba(5,5,15,.15)";
    ctx.fillRect(0, railY + 2 * S, W, 2 * S);
    // the train: the daylight photograph, with the night one (lights on) fading in over it as it gets dark
    const pace = t > END ? clamp(1400 * (t - END) / V, 0, 1) : sp;
    const motion = { distance: k.s, pace, light: lights, sunset: d, night: n, zoom };
    for (const car of CARS) tracking.drawCar(car, X(car.x) + settle * .9 * S, motion);

    // light: moonlight on the roofs and the rail, the saloon lights, the headlamps, the lamp over the nameboard
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = `rgba(170,190,255,${.22 * n})`; ctx.fillRect(0, railY, W, Math.max(1, .45 * S));
    ctx.globalCompositeOperation = "source-over";
    if (lights > 0) {
      ctx.globalCompositeOperation = "lighter";
      // the windows throw their light down onto the ballast
      for (const c of CARS) for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(X(c.x + c.p.len * (.24 + i * .14)), by + bh * .45); ctx.scale(1, .34); glow(ctx, 0, 0, 44 * S, "255,196,120", .15 * lights * (.3 + .7 * n)); ctx.restore(); }
      const hx = X(LAMP[0] + 8) + settle * .9 * S, hy = railY - LAMP[1] * S * zoom + tracking.suspension(CARS[2], motion).front * S * zoom, L = 330 * S, hl = lights * (.35 + .65 * n);
      const beam = ctx.createLinearGradient(hx, 0, hx + L, 0); beam.addColorStop(0, `rgba(255,238,178,${.5 * hl})`); beam.addColorStop(.35, `rgba(255,238,178,${.2 * hl})`); beam.addColorStop(1, "rgba(255,238,178,0)");
      ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(hx, hy - 2 * S); ctx.lineTo(hx + L, hy - 34 * S); ctx.lineTo(hx + L, hy + 66 * S); ctx.lineTo(hx, hy + 2 * S); ctx.fill();
      glow(ctx, hx - 8 * S, hy, 30 * S, "255,240,190", .9 * hl); glow(ctx, hx - 8 * S, hy, 9 * S, "255,252,236", hl);
      ctx.save(); ctx.translate(hx + 130 * S, railY + 8 * S); ctx.scale(1, .1); glow(ctx, 0, 0, 170 * S, "255,226,160", .3 * hl); ctx.restore();
      ctx.fillStyle = (() => { const g = ctx.createLinearGradient(hx, 0, hx + 240 * S, 0); g.addColorStop(0, `rgba(255,236,190,${.7 * hl})`); g.addColorStop(1, "rgba(255,236,190,0)"); return g; })();
      ctx.fillRect(hx + 12 * S, railY, 240 * S, Math.max(1, .5 * S));
      ctx.globalCompositeOperation = "source-over";
    }
    for (const [signX, km, en, al = 1] of signs) { ctx.globalAlpha = al; drawSign(signX, boardB, n, lights, km, en); ctx.globalAlpha = 1; }

    if (dusk > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      glow(ctx, sunlightX, sunlightY, 222 * S, "255,145,46", .29 * dusk);
      ctx.translate(sunlightX, railY - 106 * S * zoom);
      ctx.scale(1, .075);
      glow(ctx, 0, 0, 151 * S, "255,140,39", .66 * dusk);
      ctx.restore();
    }
    tracking.foreground(t, k.cam, sp, n);
    // the stand of trees by the line sweeps across in front of everything; behind it the city changes
    A.wipes.forEach((r0) => {
      const ww = W * 2.46, x = W / 2 - (rel - r0) * 3.9 * S - ww / 2;
      if (x > W || x + ww < 0) return;
      stationCached = false;
      lx.globalCompositeOperation = "source-over"; lx.globalAlpha = 1; lx.clearRect(0, 0, W, H);
      lx.drawImage(A.thicket, x, -H * .03, ww, H * 1.06);
      lx.globalCompositeOperation = "source-atop";
      lx.fillStyle = `rgba(150,66,56,${.28 * d * (1 - n)})`; lx.fillRect(0, 0, W, H);
      lx.fillStyle = `rgba(6,9,32,${.62 * n})`; lx.fillRect(0, 0, W, H);
      ctx.drawImage(land, 0, 0);
    });

    finale.reflections(sinceArrival);

    // Skip the full-screen readback and blend passes in light mode.
    if (!frames.light) {
      // the lens: bloom round the lights, a little grain, darker corners
      smx.globalCompositeOperation = "source-over"; smx.drawImage(cv, 0, 0, small.width, small.height);
      smx.globalCompositeOperation = "multiply"; smx.drawImage(small, 0, 0); smx.drawImage(small, 0, 0);
      ctx.globalCompositeOperation = "screen"; ctx.globalAlpha = .55 * (.3 + .7 * n); ctx.drawImage(small, 0, 0, W, H);
      ctx.globalCompositeOperation = "overlay"; ctx.globalAlpha = .13;
      ctx.save(); ctx.translate(-Math.random() * 256, -Math.random() * 256); if (A.grain) ctx.fillStyle = A.grain; ctx.fillRect(0, 0, W + 256, H + 256); ctx.restore();
      ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    }
    ctx.drawImage(A.vignette, 0, 0);
    drawStamps(ctx, sinceArrival, fonts);
    const fade = 1 - smooth(0, .6, t);
    if (fade > 0) { ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = "source-over"; }
  }

  // the station nameboard: enamel on steel, a red band along the top, a gooseneck lamp over it
  function drawSign(x: number, bottom: number, n: number, lights: number, km: string, en: string) {
    if (x < -80 * S || x > W + 80 * S) return;
    const w = 98 * S, h = 44 * S, l = x - w / 2, top = bottom - h, on = lights;
    ctx.save();
    ctx.lineWidth = 1.6 * S; ctx.strokeStyle = "#2a2e34"; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, top - 10 * S); ctx.quadraticCurveTo(x, top - 17 * S, x - 9 * S, top - 17 * S); ctx.stroke();
    ctx.fillStyle = "#3a3f47"; ctx.beginPath(); ctx.moveTo(x - 9 * S, top - 19.5 * S); ctx.lineTo(x - 21 * S, top - 14.5 * S); ctx.lineTo(x - 7 * S, top - 14.5 * S); ctx.closePath(); ctx.fill();
    ctx.shadowColor = "rgba(0,0,10,.5)"; ctx.shadowBlur = 5 * S; ctx.shadowOffsetY = 2 * S;
    rr(ctx, l, top, w, h, 1.6 * S); ctx.fillStyle = "#23262c"; ctx.fill();
    ctx.shadowColor = "transparent";
    rr(ctx, l + 1.3 * S, top + 1.3 * S, w - 2.6 * S, h - 2.6 * S, 1 * S); ctx.clip();
    ctx.fillStyle = vgrad(ctx, top, bottom, [[0, "#f7f3e8"], [1, "#e2dccb"]]); ctx.fillRect(l, top, w, h);
    ctx.fillStyle = vgrad(ctx, top, top + 6.5 * S, [[0, "#c2333b"], [1, "#9c222b"]]); ctx.fillRect(l, top, w, 6.5 * S);
    ctx.fillStyle = "#17181c"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = `700 ${11 * S}px ${fonts.khmer}`;
    { const tw = ctx.measureText(km).width, max = w - 14 * S; if (tw > max) ctx.font = `700 ${11 * S * max / tw}px ${fonts.khmer}`; }
    ctx.fillText(km, x, top + 16.5 * S);
    ctx.font = `${12.6 * S}px ${fonts.display}`; if ("letterSpacing" in ctx) ctx.letterSpacing = `${.9 * S}px`;
    { const tw = ctx.measureText(en).width, max = w - 12 * S; if (tw > max) ctx.font = `${12.6 * S * max / tw}px ${fonts.display}`; }
    ctx.fillText(en, x, top + 32 * S); if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
    // rust creeping from the fixing bolts, and years of rain down the face
    const r = rng(8);
    for (const [bx, byy] of [[l + 5 * S, top + 10 * S], [l + w - 5 * S, top + 10 * S], [l + 5 * S, bottom - 5 * S], [l + w - 5 * S, bottom - 5 * S]]) {
      ctx.fillStyle = vgrad(ctx, byy, byy + 12 * S, [[0, "rgba(132,70,28,.5)"], [1, "rgba(132,70,28,0)"]]); ctx.fillRect(bx - .7 * S, byy, 1.4 * S, 12 * S);
      ctx.fillStyle = "#5a5d63"; ctx.beginPath(); ctx.arc(bx, byy, 1 * S, 0, 7); ctx.fill();
    }
    for (let i = 0; i < 26; i++) { ctx.fillStyle = `rgba(70,60,40,${.03 + r() * .06})`; ctx.fillRect(l + r() * w, top + 6.5 * S, (.4 + r()) * S, (8 + r() * 30) * S); }
    for (let i = 0; i < 9; i++) { ctx.fillStyle = "rgba(40,36,30,.5)"; ctx.beginPath(); ctx.ellipse(l + (r() < .5 ? r() * 4 : 94 + r() * 4) * S, top + r() * h, (.5 + r() * 1.4) * S, (.4 + r()) * S, r() * 3, 0, 7); ctx.fill(); }
    // night falls on the board except where the lamp reaches it
    const lit = ctx.createRadialGradient(x - 12 * S, top - 6 * S, 4 * S, x - 12 * S, top - 6 * S, 95 * S);
    lit.addColorStop(0, `rgba(8,10,34,${.62 * n * (1 - on)})`); lit.addColorStop(.5, `rgba(8,10,34,${n * (.62 - .34 * on)})`); lit.addColorStop(1, `rgba(8,10,34,${n * (.62 - .1 * on)})`);
    ctx.fillStyle = lit; ctx.fillRect(l, top, w, h);
    ctx.fillStyle = `rgba(255,214,150,${.1 * on * n})`; ctx.fillRect(l, top, w, h);
    ctx.restore();
    if (on > 0) { ctx.globalCompositeOperation = "lighter"; glow(ctx, x - 13 * S, top - 13.5 * S, 30 * S, "255,226,170", .55 * on); glow(ctx, x - 13 * S, top - 13.5 * S, 5 * S, "255,250,230", on); ctx.globalCompositeOperation = "source-over"; }
  }

  let timer = 0;
  const onResize = () => { clearTimeout(timer); timer = window.setTimeout(resize, 120); };
  // Signs are redrawn each frame, but resize() bakes the photos into cached canvases.
  // Preload the fonts independently so slow fonts never block the train.
  void Promise.allSettled([
    document.fonts.load(`700 20px ${fonts.khmer}`, "មកដល់ ARRIVED"),
    document.fonts.load(`20px ${fonts.display}`, "TISA PORTFOLIO"),
    document.fonts.load(`700 20px ${fonts.mono}`, "SAO KUNTISA"),
  ]);
  const images = [...Object.values(PHOTOS).flatMap((q) => [q.day, q.night]), ...Object.values(SCENE)];
  const ready = Promise.all(images.map((image) => image.decode())).then(() => {
    if (dead) return false;
    resize();
    window.addEventListener("resize", onResize);
    return true;
  }, () => false);

  return {
    end: END,
    ready,
    draw(t) {
      if (dead || document.hidden || !frames.shouldPaint(t / TRIP_SPEED)) return;
      T = t;
      if (!W) resize();
      else draw();
    },
    destroy() { dead = true; clearTimeout(timer); window.removeEventListener("resize", onResize); },
  };
}
