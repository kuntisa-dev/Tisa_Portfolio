"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef, useState, useSyncExternalStore } from "react";
import { NAME_TAG } from "./intro-finale";
import { createIntroScene, TRIP_SPEED, type IntroScene } from "./intro-scene";
import { FlagSticker, FlowerSticker, OldPhoto, RielNote, SampeahSticker, SbekThomSticker } from "./khmer-decor";
import { Logo } from "./logo";
import { createFrameBudget } from "./motion";

gsap.registerPlugin(useGSAP);

// The inline script in app/layout.tsx sets html[data-intro] to "play", or "skip" for reduced motion.
const subscribe = () => () => {};
const getMode = () => document.documentElement.dataset.intro ?? "skip";

function markDone() {
  document.documentElement.dataset.intro = "done";
}

// the ticket's security print: two families of fine interlaced waves across a w × h box, like on a banknote
function guilloche(w: number, h: number, n = 16) {
  let d = "";
  for (let k = 0; k < n; k++) {
    const y0 = (h / n) * (k + 0.5);
    const a = (h / n) * 1.6;
    for (const fam of [0, 1]) {
      d += `M0 ${y0.toFixed(1)}`;
      for (let x = 0; x <= w; x += 8) {
        const y = y0 + a * Math.sin(x / (fam ? 37 : 53) + k * 0.55 * (fam ? -1 : 1)) * Math.cos(x / 211 + k * 0.2);
        d += `L${x} ${y.toFixed(1)}`;
      }
    }
  }
  return d;
}
const printMain = guilloche(1000, 300);
const printStub = guilloche(200, 300);

// the VALID stamp's date, today in the conductor's style (16·XI·26); the server leaves it to the browser
const months = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
function stampDate() {
  const d = new Date();
  return `${d.getDate()}·${months[d.getMonth()]}·${String(d.getFullYear()).slice(2)}`;
}

export function Intro() {
  const mode = useSyncExternalStore(subscribe, getMode, () => "play");
  const [done, setDone] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const key = useRef<HTMLButtonElement>(null);
  const ticket = useRef<HTMLDivElement>(null);
  const tear = useRef<gsap.core.Timeline | null>(null);
  const today = useSyncExternalStore(subscribe, stampDate, () => "");
  const idle = useRef<gsap.core.Tween | null>(null);
  const show = useRef<gsap.core.Timeline | null>(null);
  // the journey itself, painted on a canvas from photographs
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<IntroScene | null>(null);

  function finish() {
    scene.current?.destroy();
    scene.current = null;
    markDone();
    setDone(true);
  }

  useGSAP(
    () => {
      if (mode !== "play") return;
      const frames = createFrameBudget();
      key.current?.focus({ preventScroll: true });
      // the photographs load while the ticket is on screen
      if (canvas.current) {
        const css = getComputedStyle(canvas.current);
        scene.current = createIntroScene(canvas.current, {
          khmer: css.getPropertyValue("--font-khmer"),
          display: css.getPropertyValue("--font-display"),
          mono: css.getPropertyValue("--font-mono"),
        }, frames);
      }
      // Keep the ticket visible and usable even if the first animation
      // frame is delayed by a busy or backgrounded browser.
      gsap.from(".intro-start", { y: 40, duration: 0.5, ease: "back.out(2)" });
      // Tisa rises up from the bottom edge and greets with the sampeah
      gsap.from(".intro-sampeah", { yPercent: 40, autoAlpha: 0, duration: 0.6, delay: 0.25, ease: "back.out(1.6)" });
      idle.current = gsap.to(".intro-key", { y: -8, duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: frames.light ? 3 : -1 });
      const visibility = () => {
        const active = show.current ?? tear.current ?? idle.current;
        active?.paused(document.hidden);
      };
      document.addEventListener("visibilitychange", visibility);
      visibility();

      // the ticket tilts toward the pointer, and light moves across the card
      const wrap = ticket.current;
      const move = (e: PointerEvent) => {
        if (!wrap) return;
        const r = wrap.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        wrap.style.setProperty("--ry", `${((px - 0.5) * 10).toFixed(2)}deg`);
        wrap.style.setProperty("--rx", `${((0.5 - py) * 9).toFixed(2)}deg`);
        wrap.style.setProperty("--sx", `${(px * 100).toFixed(1)}%`);
        wrap.style.setProperty("--sy", `${(py * 100).toFixed(1)}%`);
        wrap.classList.add("is-tilting");
      };
      const leave = () => {
        wrap?.style.setProperty("--rx", "0deg");
        wrap?.style.setProperty("--ry", "0deg");
        wrap?.classList.remove("is-tilting");
      };
      const tilt = !!wrap && !frames.light && matchMedia("(hover: hover)").matches;
      if (tilt) {
        wrap.addEventListener("pointermove", move);
        wrap.addEventListener("pointerleave", leave);
      }

      return () => {
        document.removeEventListener("visibilitychange", visibility);
        if (tilt) {
          wrap.removeEventListener("pointermove", move);
          wrap.removeEventListener("pointerleave", leave);
        }
        tear.current?.kill();
        show.current?.kill();
        scene.current?.destroy();
        scene.current = null;
      };
    },
    { scope: root, dependencies: [mode], revertOnUpdate: true },
  );

  function start() {
    if (tear.current || show.current || !root.current) return;
    idle.current?.kill();
    const q = gsap.utils.selector(root);
    const main = q(".tk-main")[0];
    const stub = q(".tk-stub");
    // the conductor punches the ticket and tears off the stub, then the train sets off
    tear.current = gsap
      .timeline({ onComplete: depart })
      // the punch: the ticket jolts, a hole opens, and the disc of card drops out
      .to(key.current, { scale: 0.985, duration: 0.07, ease: "power2.in", yoyo: true, repeat: 1 })
      .to(main, { "--pr": `${main.offsetWidth * 0.011}px`, duration: 0.06, ease: "none" }, "<0.05")
      .fromTo(q(".tk-chad"), { opacity: 1 }, { y: 140, x: 18, rotation: 220, opacity: 0, duration: 0.8, ease: "power2.in" }, "<")
      // Start tearing the stub while the punched disc is still falling.
      .to(stub, { x: 4, rotation: 2, transformOrigin: "0% 0%", duration: 0.14, ease: "power1.out" }, "<0.4")
      .to(stub, { x: -1, rotation: -1, duration: 0.06, ease: "none" }, ">")
      .to(stub, { x: 3, rotation: 1.5, duration: 0.06, ease: "none" }, ">")
      .to(stub, { x: 60, y: 220, rotation: 28, autoAlpha: 0, duration: 0.75, ease: "power2.in" }, ">")
      .to(main, { rotation: -1.2, transformOrigin: "100% 50%", duration: 0.12, ease: "power2.out", yoyo: true, repeat: 1 }, "<");
  }

  async function depart() {
    const trip = scene.current;
    if (!trip) return;
    const ready = await trip.ready;
    if (scene.current !== trip || show.current || !root.current) return;
    if (!ready) return skip();
    const q = gsap.utils.selector(root);
    const tl = gsap.timeline({ onComplete: finish, paused: document.hidden }).timeScale(TRIP_SPEED);
    show.current = tl;
    const build = q(".intro-build")[0];
    // the scene's own clock, in seconds: GSAP runs it and the canvas paints each moment
    const clock = { t: 0 };
    const paint = () => trip.draw(clock.t);

    tl
      // the start screen drops away
      .to(q(".intro-start"), { y: 90, autoAlpha: 0, duration: 0.35, ease: "power2.in" })
      .set(build, { autoAlpha: 1 })
      .addLabel("trip")
      .addLabel("leave", `trip+=${trip.end}`)
      // the train leaves Phnom Penh by day, passes Battambang at sunset and pulls up at Siem Reap by night
      .to(clock, { t: trip.end, duration: trip.end, ease: "none", onUpdate: paint }, "trip")
      // all aboard: the train pulls out to the right, then its steam rolls up over the screen and lifts away to
      // show the site
      .to(clock, { t: trip.end + 1.2, duration: 1.2, ease: "none", onUpdate: paint }, "leave")
      .fromTo(q(".intro-steam"), { yPercent: 115, autoAlpha: 1 }, { yPercent: 0, duration: 0.7, ease: "power2.in" }, "leave+=0.4")
      .set([build, q(".intro-dots"), q(".intro-start")], { autoAlpha: 0 })
      .set(root.current, { backgroundColor: "transparent" })
      .to(q(".intro-steam"), { yPercent: -120, duration: 0.75, ease: "power3.inOut" });
  }

  function skip() {
    idle.current?.kill();
    tear.current?.kill();
    show.current?.kill();
    scene.current?.destroy();
    scene.current = null;
    gsap.to(root.current, { yPercent: -100, duration: 0.45, ease: "power3.in", onComplete: finish });
  }

  if (mode !== "play" || done) return null;

  return (
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label="Intro"
      className="intro fixed inset-0 z-[100] overflow-hidden bg-paper"
      onKeyDown={(e) => e.key === "Escape" && skip()}
    >
      <div className="intro-dots absolute inset-0" aria-hidden />

      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between p-4 sm:p-6">
        <Logo />
        <button type="button" onClick={skip} className="btn btn-plain px-4 py-2.5 text-[15px]">
          Skip <span aria-hidden>→</span>
        </button>
      </div>

      {/* stage 1: start the journey */}
      <div className="intro-start absolute inset-0 grid place-items-center px-4">
        {/* standing on the bottom edge: beside the start key on wide screens, small at the bottom on phones */}
        {/* the wrapper places it, the sticker inside animates (so GSAP's transform never fights the centring) */}
        <div className="absolute bottom-0 left-1/2 w-[clamp(110px,30vw,150px)] -translate-x-1/2 lg:left-[5vw] lg:w-[clamp(200px,18vw,300px)] lg:translate-x-0">
          <SampeahSticker className="intro-sampeah" />
        </div>
        {/* souvenirs taped around the ticket, like a travel scrapbook (wide screens, where there's room) */}
        <div className="pointer-events-none absolute inset-0 hidden lg:block" aria-hidden>
          <OldPhoto photo="bayon" caption="Bayon · Siem Reap" className="top-[8%] left-[4%] w-[170px] rotate-[-7deg] xl:top-[14%] xl:left-[8%] xl:w-[220px]" />
          <OldPhoto photo="bengMealea" caption="Beng Mealea · Siem Reap" className="top-[66%] right-[3%] w-[170px] rotate-[6deg] xl:top-[60%] xl:right-[7%] xl:w-[210px]" />
          <FlowerSticker flower="lotus" className="top-[17%] left-[27%] w-[100px] [--flower-tilt:-14deg] xl:w-[120px]" />
          <FlowerSticker flower="frangipani" className="top-[69%] right-[29%] w-[92px] [--flower-tilt:12deg] xl:w-[108px]" />
          <FlagSticker className="absolute top-[12%] right-[27%] w-[84px] xl:w-[96px]" />
          <SbekThomSticker className="absolute top-[8%] right-[4%] w-[120px] rotate-[8deg] xl:top-[13%] xl:right-[9%] xl:w-[150px]" />
          <RielNote className="absolute top-[73%] left-[27%] w-[240px] xl:w-[280px]" />
        </div>
        <div className="pointer-events-none absolute inset-0 lg:hidden" aria-hidden>
          <FlowerSticker flower="lotus" size="sm" className="top-[64%] left-[7%] [--flower-tilt:-12deg]" />
          <FlagSticker className="absolute top-[66%] right-[8%] w-[60px]" />
        </div>
        <div className="flex flex-col items-center gap-8 text-center max-lg:-mt-[24vh]">
          <p className="label tag">Portfolio · Sao Kuntisa</p>
          {/* an old railway ticket: press it and the conductor punches it and tears off the stub, and the journey starts */}
          <div ref={ticket} className="intro-ticket-wrap">
            <button ref={key} type="button" onClick={start} className="intro-key intro-ticket relative" aria-label="Start the journey">
              <span className="tk-main">
                <svg className="tk-guilloche" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden>
                  <path d={printMain} suppressHydrationWarning />
                </svg>
                <span className="tk-row">
                  <span>Admit one</span>
                  <b className="tk-hide-sm">
                    Tisa Express · <span lang="km">ភ្នំពេញ → សៀមរាប</span>
                  </b>
                  <span>
                    2nd class · <span lang="km">ថ្នាក់ទី២</span>
                  </span>
                </span>
                <hr className="tk-rule" />
                <span className="tk-title">
                  <strong>Start the journey</strong>
                  <span lang="km">ចាប់ផ្ដើមដំណើរ</span>
                </span>
                <span className="tk-row">
                  <span>Phnom Penh → Siem Reap</span>
                  <span className="tk-hide-sm">
                    Fare <span lang="km">៛</span>0 · Free
                  </span>
                  <span className="tk-serial">Nº 0002026</span>
                </span>
                {/* the VALID date stamp, in uneven red rubber-stamp ink */}
                <svg className="tk-postmark" viewBox="0 0 140 140" aria-hidden>
                  <defs>
                    <filter id="tk-ink" x="-5%" y="-5%" width="110%" height="110%">
                      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={11} result="speck" />
                      <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves={2} seed={5} result="press" />
                      <feComponentTransfer in="speck" result="speckA">
                        <feFuncA type="discrete" tableValues="0 1 1 1 1" />
                      </feComponentTransfer>
                      <feComponentTransfer in="press" result="pressA">
                        <feFuncA type="linear" slope={2.6} intercept={-0.5} />
                      </feComponentTransfer>
                      <feComposite in="SourceGraphic" in2="speckA" operator="in" result="a" />
                      <feComposite in="a" in2="pressA" operator="in" result="b" />
                      <feDisplacementMap in="b" in2="speck" scale={1.6} />
                    </filter>
                    <path id="tk-arc" d="M 22 70 A 48 48 0 0 1 118 70" />
                  </defs>
                  <g filter="url(#tk-ink)" fill="none" stroke="#A3283A" style={{ fontFamily: "var(--font-mono)" }}>
                    <circle cx="70" cy="70" r="64" strokeWidth="3.4" />
                    <circle cx="70" cy="70" r="40" strokeWidth="2" />
                    <text fontWeight="700" fontSize="12" letterSpacing="2.2" fill="#A3283A" stroke="none">
                      <textPath href="#tk-arc" startOffset="50%" textAnchor="middle">
                        TISA EXPRESS
                      </textPath>
                    </text>
                    <text x="70" y="70" textAnchor="middle" fontWeight="700" fontSize="16" fill="#A3283A" stroke="none">
                      VALID
                    </text>
                    <text x="70" y="88" textAnchor="middle" fontWeight="700" fontSize="11" fill="#A3283A" stroke="none">
                      {today}
                    </text>
                    <text x="70" y="122" textAnchor="middle" fontWeight="700" fontSize="10" letterSpacing="2" fill="#A3283A" stroke="none">
                      ★ 2026 ★
                    </text>
                  </g>
                </svg>
                <span className="tk-sheen" aria-hidden />
              </span>
              <span className="tk-stub">
                <svg className="tk-guilloche" viewBox="0 0 200 300" preserveAspectRatio="none" aria-hidden>
                  <path d={printStub} suppressHydrationWarning />
                </svg>
                <span className="tk-stub-inner">
                  <span>Stub</span>
                  <span className="tk-serial">Nº 0002026</span>
                  <span lang="km">សំបុត្រ</span>
                </span>
                <span className="tk-sheen" aria-hidden />
              </span>
              {/* the disc the conductor's punch knocks out, over the hole in the main part */}
              <span className="tk-chad" aria-hidden />
            </button>
          </div>
          <p className="label text-ink-muted">
            Click or press <kbd className="tag py-1">Enter ↵</kbd>
          </p>
        </div>
      </div>

      {/* stage 2: the trip, from Phnom Penh by day, past Battambang at sunset, to Angkor at night */}
      <div className="intro-build invisible absolute inset-0 overflow-hidden">
        <canvas ref={canvas} className="absolute inset-0 block size-full" aria-hidden />

        <p className="sr-only">Tisa — {NAME_TAG}</p>
      </div>

      {/* the train's steam, rolling up over the intro and lifting away (puffed edges above and below) */}
      <div className="intro-steam" aria-hidden />

    </div>
  );
}
