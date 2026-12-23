"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Image from "next/image";
import { useRef, useSyncExternalStore } from "react";
import { clipping, profile } from "@/lib/content";
import { prefersLightEffects } from "./motion";

gsap.registerPlugin(useGSAP);

// Split-flap label: words flip over in steps, like a departures board.
const FLAP_STEP = 3;
function Flap({ words }: { words: string[] }) {
  const period = FLAP_STEP * words.length;
  return (
    <span className="flap" style={{ "--flap-period": `${period}s` } as React.CSSProperties} aria-hidden>
      {words.map((w, i) => (
        // negative delays so every word is mid-cycle on load; the first one starts out showing
        <span key={w} style={{ animationDelay: `${((FLAP_STEP * i - 0.5 + period) % period) - period}s` }}>
          {w}
        </span>
      ))}
    </span>
  );
}

// The clipping's hand-torn edge: small random bites along all four sides. Seeded, so the server and the
// browser draw the same edge.
const TORN_EDGE = (() => {
  let seed = 7;
  const bite = (max: number) => {
    seed = (seed * 16807) % 2147483647;
    return +((seed / 2147483647) * max).toFixed(2);
  };
  const pts: string[] = [];
  for (let x = 0; x <= 100; x += 2.5) pts.push(`${x}% ${bite(0.9)}%`);
  for (let y = 2; y <= 98; y += 2) pts.push(`${100 - bite(1.1)}% ${y}%`);
  for (let x = 100; x >= 0; x -= 2.5) pts.push(`${x}% ${100 - bite(1.4)}%`);
  for (let y = 98; y >= 2; y -= 2) pts.push(`${bite(1.1)}% ${y}%`);
  return `polygon(${pts.join(",")})`;
})();

// Today's date for the blue bar. The page is prerendered, so the server leaves it blank and the browser fills it in.
const noSubscribe = () => () => {};
const todayLong = () => new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
function useToday() {
  return useSyncExternalStore(noSubscribe, todayLong, () => null);
}

export function PhotoFrame() {
  const root = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const today = useToday();

  useGSAP(
    () => {
      const html = document.documentElement;
      const cleanups: (() => void)[] = [];
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

      // The clipping tilts toward the pointer and light moves across the paper.
      const el = frame.current;
      if (el && !reduced && !prefersLightEffects() && matchMedia("(hover: hover)").matches) {
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          el.style.setProperty("--ry", `${((px - 0.5) * 9).toFixed(2)}deg`);
          el.style.setProperty("--rx", `${((0.5 - py) * 7).toFixed(2)}deg`);
          el.style.setProperty("--sx", `${(px * 100).toFixed(1)}%`);
          el.style.setProperty("--sy", `${(py * 100).toFixed(1)}%`);
          el.classList.add("is-tilting");
        };
        const leave = () => {
          el.style.setProperty("--rx", "0deg");
          el.style.setProperty("--ry", "0deg");
          el.classList.remove("is-tilting");
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        });
      }

      // The frame builds itself once the intro curtain is gone. Reduced-motion visitors skip the intro,
      // so they never get here and see the finished frame.
      if (html.dataset.intro === "play") {
        const tl = gsap
          .timeline({ paused: true })
          // the clipping is slapped down onto the page, a little crooked, and settles
          .from(".pf-clipping", { y: -40, scale: 1.15, rotation: -6, autoAlpha: 0, duration: 0.5, ease: "back.out(1.6)" })
          // photo prints top to bottom
          .fromTo(
            ".pf-photo",
            { clipPath: "inset(0% 0% 100% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "steps(10)", clearProps: "clipPath" },
            "-=0.1",
          )
          // the little stamp gets stuck on, then the frame shakes
          .from(".pf-mini", { scale: 1.6, rotation: -12, autoAlpha: 0, duration: 0.24, ease: "power4.in" })
          .to(root.current, { x: 5, duration: 0.05, ease: "none", yoyo: true, repeat: 3 })
          // the postmark comes down hard on the stamp, and the frame jolts under it
          .from(".pf-postmark", { scale: 1.35, rotation: -4, autoAlpha: 0, duration: 0.18, ease: "power4.in" }, "+=0.05")
          .to(root.current, { y: 3, duration: 0.05, ease: "none", yoyo: true, repeat: 1 })
          // tags slap on like stickers
          .from(".pf-tag", { scale: 1.8, rotation: (i) => (i ? -14 : 14), autoAlpha: 0, duration: 0.2, ease: "power4.in", stagger: 0.2 });

        // Wait for the intro to finish, then build when the frame is actually on screen.
        let io: IntersectionObserver | undefined;
        const mo = new MutationObserver(() => {
          if (html.dataset.intro === "play") return;
          mo.disconnect();
          io = new IntersectionObserver(
            ([entry]) => {
              if (!entry.isIntersecting) return;
              io?.disconnect();
              tl.play();
            },
            { threshold: 0.35 },
          );
          if (root.current) io.observe(root.current);
        });
        mo.observe(html, { attributes: true, attributeFilter: ["data-intro"] });
        cleanups.push(() => {
          mo.disconnect();
          io?.disconnect();
        });
      }

      return () => cleanups.forEach((fn) => fn());
    },
    { scope: root },
  );

  return (
    <div ref={root} className="relative mx-auto w-full max-w-[460px] px-5 pt-5 pb-8 lg:max-w-[600px]">
      <div ref={frame} className="pf-frame relative aspect-[4/5]">
        {/* the clipping: newsprint torn out round the masthead, the photo with its caption, and the start of the story */}
        <div className="pf-clipping absolute inset-0">
          <span className="pf-paper" style={{ clipPath: TORN_EDGE }} aria-hidden />
          <div className="pf-mast" aria-hidden>
            <div className="pf-plate">
              <Image src="/khmer/naga.webp" alt="" width={423} height={586} sizes="64px" />
              <div>
                <span lang="km">{clipping.mastheadKm}</span>
                <b>{clipping.masthead}</b>
              </div>
              <Image src="/khmer/naga.webp" alt="" width={423} height={586} sizes="64px" />
            </div>
            <div className="pf-bar">
              <span>{today ?? " "}</span>
              <span>{clipping.edition}</span>
              <span>{profile.city}</span>
            </div>
            <p className="pf-headline">{clipping.headline}</p>
          </div>
          <div className="pf-picture pf-board">
            <span className="pf-sun" aria-hidden />
            <span className="pf-angkor" aria-hidden />
            <Image
              src="/tisa-cutout.png"
              alt="Sao Kuntisa in a black suit, arms crossed"
              fill
              priority
              sizes="(min-width: 1024px) 440px, 90vw"
              className="pf-photo pf-photo-edge object-contain object-bottom pt-6"
            />
            {/* hover: the suit swaps for the same Tisa in Khmer dress, in the same arms-crossed pose */}
            <Image
              src="/khmer/crossarms-cut.webp"
              alt=""
              aria-hidden
              fill
              sizes="(min-width: 1024px) 440px, 90vw"
              className="pf-photo-alt pf-photo-edge object-contain object-bottom pt-10"
            />
          </div>
          <p className="pf-caption" aria-hidden>
            <b>{profile.name}</b>, {clipping.caption}
          </p>
          <div className="pf-columns" aria-hidden>
            {clipping.columns.map((text, i) => (
              <p key={i}>
                {i === 0 && <b>{profile.city.toUpperCase()} — </b>}
                {text}
              </p>
            ))}
          </div>
          <span className="pf-sheen" style={{ clipPath: TORN_EDGE }} aria-hidden />
        </div>

        {/* a little stamp stuck on, cancelled by a Phnom Penh postmark, and tape across the top corners */}
        <span className="pf-mini pf-mini-bayon" aria-hidden>
          <span className="pf-mini-paper">
            <span className="pf-mini-pic">
              <Image src="/khmer/stamp-bayon.webp" alt="" fill sizes="140px" className="object-cover" />
            </span>
          </span>
        </span>
        <svg className="pf-postmark" viewBox="0 0 400 140" aria-hidden>
          <defs>
            {/* uneven ink: fine speckle and broad patches of light pressure eat into the strokes */}
            <filter id="pf-ink" x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={7} result="speck" />
              <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={3} result="press" />
              <feComponentTransfer in="speck" result="speckA">
                <feFuncA type="discrete" tableValues="0 1 1 1 1" />
              </feComponentTransfer>
              <feComponentTransfer in="press" result="pressA">
                <feFuncA type="linear" slope={2.6} intercept={-0.55} />
              </feComponentTransfer>
              <feComposite in="SourceGraphic" in2="speckA" operator="in" result="a" />
              <feComposite in="a" in2="pressA" operator="in" result="b" />
              <feDisplacementMap in="b" in2="speck" scale={1.6} />
            </filter>
            <path id="pf-arc-top" d="M 22 70 A 48 48 0 0 1 118 70" />
            <path id="pf-arc-bot" d="M 16 70 A 54 54 0 0 0 124 70" />
          </defs>
          <g filter="url(#pf-ink)" fill="none" stroke="#231B3A" style={{ fontFamily: "var(--font-mono)" }}>
            <circle cx="70" cy="70" r="64" strokeWidth="3.2" />
            <circle cx="70" cy="70" r="40" strokeWidth="2" />
            <text fontWeight="700" fontSize="13" letterSpacing="2.4" fill="#231B3A" stroke="none">
              <textPath href="#pf-arc-top" startOffset="50%" textAnchor="middle">
                PHNOM PENH
              </textPath>
            </text>
            <text fontWeight="700" fontSize="11" letterSpacing="3" fill="#231B3A" stroke="none" dy="9">
              <textPath href="#pf-arc-bot" startOffset="50%" textAnchor="middle">
                ★ CAMBODIA ★
              </textPath>
            </text>
            <line x1="34" y1="60" x2="106" y2="60" strokeWidth="1.8" />
            <line x1="34" y1="82" x2="106" y2="82" strokeWidth="1.8" />
            <text x="70" y="76" textAnchor="middle" fontWeight="700" fontSize="14" fill="#231B3A" stroke="none">
              16·XI·26
            </text>
            <g strokeWidth="3.4" strokeLinecap="round">
              <path d="M146 40 q 16 -10 32 0 t 32 0 t 32 0 t 32 0 t 32 0 t 32 0 t 32 0" />
              <path d="M140 58 q 16 -10 32 0 t 32 0 t 32 0 t 32 0 t 32 0 t 32 0 t 32 0 t 32 0" />
              <path d="M138 76 q 16 -10 32 0 t 32 0 t 32 0 t 32 0 t 32 0 t 32 0 t 32 0 t 32 0" />
              <path d="M140 94 q 16 -10 32 0 t 32 0 t 32 0 t 32 0 t 32 0 t 32 0 t 32 0 t 32 0" />
              <path d="M146 112 q 16 -10 32 0 t 32 0 t 32 0 t 32 0 t 32 0 t 32 0 t 32 0" />
            </g>
          </g>
        </svg>
        <span className="pf-tape pf-tape-tr" aria-hidden />
        <span className="pf-tape pf-tape-tl" aria-hidden />

        {/* floating tags */}
        {/* one each side: React low on the left, UI & Animation on the photo by the sun, clear of the headline */}
        <div className="bob absolute top-[47%] -left-3 z-20 sm:top-[60%] sm:-left-10">
          <span className="pf-tag label relative flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" aria-hidden>
              <path d="M4 20l4-1L19 8l-3-3L5 16l-1 4ZM14 7l3 3" />
            </svg>
            <span className="sr-only">Junior software developer, frontend first</span>
            <Flap words={["Junior Dev", "Frontend-first", "React · Next.js"]} />
          </span>
        </div>
        <div className="bob absolute top-[41%] -right-3 z-20 [animation-delay:-1.6s] sm:-right-10">
          <span className="pf-tag label relative flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" aria-hidden>
              <path d="M5 3l14 7-6 2-2 6-6-15ZM13 12l6 6" />
            </svg>
            UI &amp; Animation
          </span>
        </div>
      </div>
    </div>
  );
}
