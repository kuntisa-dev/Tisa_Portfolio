"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Image from "next/image";
import { useRef } from "react";
import { profile, socials } from "@/lib/content";
import { CambodiaFlag } from "./khmer-decor";
import { prefersLightEffects } from "./motion";

gsap.registerPlugin(useGSAP);

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// links on the back of the card, without the https://
const link = (label: string) => socials.find((s) => s.label === label)?.href.replace(/^https:\/\//, "") ?? "";

// the split ring, in the card's own coordinates (slot at x 122-178, y 12-23): an upright loop seen edge on, and the
// stretch of its right side that runs down the card's face from the top edge to the slot
const RING = { cx: 150, cy: 4, rx: 5.5, ry: 15 };
const ringFront = (() => {
  const { cx, cy, rx, ry } = RING;
  const t0 = Math.asin((0 - cy) / ry);
  const t1 = Math.asin((12 - cy) / ry);
  return Array.from({ length: 13 }, (_, k) => {
    const t = t0 + ((t1 - t0) * k) / 12;
    return `${k ? "L" : "M"}${(cx + rx * Math.cos(t)).toFixed(2)} ${(cy + ry * Math.sin(t)).toFixed(2)}`;
  }).join(" ");
})();

// the card stock between the two faces, every half pixel through its 6px
const slices = Array.from({ length: 11 }, (_, i) => -2.5 + i * 0.5);

export function IdBadge() {
  const root = useRef<HTMLDivElement>(null);
  const swing = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  // the pointer handlers live in the effect so they share its timelines; this lets the keyboard flip too
  const flipRef = useRef<() => void>(() => {});

  useGSAP(
    () => {
      const sw = swing.current;
      const ti = tilt.current;
      const cd = card.current;
      if (!sw || !ti || !cd) return;
      const reduce = reducedMotion();
      let flipped = false;
      const flip = () => {
        flipped = !flipped;
        gsap.to(cd, { rotationY: flipped ? 180 : 0, duration: reduce ? 0 : 0.8, ease: "back.out(1.3)", overwrite: "auto" });
      };
      flipRef.current = flip;
      if (reduce) return;

      const simple = prefersLightEffects();
      let inView = false;
      let entered = false;
      let active = false;
      // the hologram, the gloss and the shading follow the card's angle
      const light = () => {
        const r = Number(gsap.getProperty(sw, "rotation")) || 0;
        const ty = Number(gsap.getProperty(ti, "rotationY")) || 0;
        const tx = Number(gsap.getProperty(ti, "rotationX")) || 0;
        cd.style.setProperty("--hx", `${(50 + r * 5 + ty * 1.6 + tx).toFixed(1)}%`);
        cd.style.setProperty("--hue", `${(r * 6 + ty * 4 + tx * 3).toFixed(1)}deg`);
        // light comes from the front left: turning away darkens a face a little
        const turn = Math.min(1, Math.abs(Math.sin((ty * Math.PI) / 180)) + Math.abs(tx) / 60);
        cd.style.setProperty("--shade", (turn * 0.2).toFixed(3));
      };
      let intro: gsap.core.Timeline | null = null;
      let sway: gsap.core.Timeline | null = null;
      let turn: gsap.core.Timeline | null = null;
      let drag: { x: number; t: number; moved: boolean; rot: number; twist: number } | null = null;
      let hovering = false;
      let swingTo: ReturnType<typeof gsap.quickTo> | null = null;
      let twistTo: ReturnType<typeof gsap.quickTo> | null = null;

      // stop everything that moves the card on its own; if it is still dropping in, finish the drop at once so it is
      // never left half faded or mid-bounce
      const stopIdle = () => {
        if (intro) {
          const t = intro;
          intro = null;
          t.eventCallback("onComplete", null);
          t.progress(1).kill();
        }
        sway?.kill();
        turn?.kill();
        sway = turn = null;
      };
      // the resting sway eases in from wherever the card is, and the card turns slowly on the lanyard, a beat out of
      // step with the swing. It waits until both springs have settled; whichever finishes last starts it.
      const startIdle = () => {
        if (!active || simple || drag || hovering) return;
        if (!sway && (gsap.isTweening(sw) || gsap.isTweening(ti))) return;
        stopIdle();
        sway = gsap
          .timeline()
          .to(sw, { rotation: -2.5, duration: 0.9, ease: "sine.inOut" })
          .to(sw, { rotation: 2.5, duration: 1.8, ease: "sine.inOut", yoyo: true, repeat: -1 });
        turn = gsap
          .timeline()
          .to(ti, { rotationY: -16, rotationX: 0, duration: 1.6, ease: "sine.inOut" })
          .to(ti, { rotationY: 16, duration: 3.1, ease: "sine.inOut", yoyo: true, repeat: -1 });
      };

      // Drop in once. Keep watching the stationary wrapper so the badge's
      // own transforms never cause it to repeatedly start and stop.
      gsap.set(sw, { yPercent: -45, autoAlpha: 0 });
      const updateVisibility = () => {
        const visible = inView && !document.hidden;
        if (active === visible) return;
        active = visible;
        if (!active) {
          gsap.ticker.remove(light);
          stopIdle();
          return;
        }
        if (!simple) gsap.ticker.add(light);
        if (entered) return startIdle();
        entered = true;
        intro = gsap
          .timeline({ onComplete: () => ((intro = null), startIdle()) })
          .to(sw, { yPercent: 0, autoAlpha: 1, duration: 0.9, ease: "bounce.out" })
          .fromTo(sw, { rotation: 10 }, { rotation: 0, duration: 1.4, ease: "elastic.out(1, 0.3)" }, 0.35);
      };
      const io = new IntersectionObserver(
        ([entry]) => {
          inView = entry.isIntersecting;
          updateVisibility();
        },
      );
      io.observe(root.current!);
      document.addEventListener("visibilitychange", updateVisibility);

      // hover: the card turns toward the pointer
      const canHover = matchMedia("(hover: hover)").matches;
      const enter = () => {
        if (drag) return;
        hovering = true;
        stopIdle();
      };
      const hover = (e: PointerEvent) => {
        if (drag || !hovering) return;
        const b = (ti.parentElement ?? ti).getBoundingClientRect();
        const px = (e.clientX - b.left) / b.width;
        const py = (e.clientY - b.top) / b.height;
        gsap.to(ti, { rotationY: (px - 0.5) * 36, rotationX: (0.5 - py) * 18, duration: 0.4, ease: "power2.out", overwrite: "auto" });
      };
      const leave = () => {
        if (drag) return;
        hovering = false;
        gsap.to(ti, { rotationY: 0, rotationX: 0, duration: 0.8, ease: "elastic.out(1, 0.4)", overwrite: "auto", onComplete: startIdle });
      };

      // drag sideways to swing it round on the lanyard; a quick press without a drag flips it
      const down = (e: PointerEvent) => {
        if (e.button !== 0) return;
        e.preventDefault();
        stopIdle();
        gsap.killTweensOf([sw, ti]);
        gsap.to(ti, { rotationX: 0, duration: 0.3 });
        swingTo = gsap.quickTo(sw, "rotation", { duration: 0.25, ease: "power2.out" });
        twistTo = gsap.quickTo(ti, "rotationY", { duration: 0.3, ease: "power2.out" });
        // carry on from wherever the card is, so grabbing it mid-swing doesn't make it jump
        drag = {
          x: e.clientX,
          t: performance.now(),
          moved: false,
          rot: Number(gsap.getProperty(sw, "rotation")) || 0,
          twist: Number(gsap.getProperty(ti, "rotationY")) || 0,
        };
        cd.setPointerCapture(e.pointerId);
      };
      const move = (e: PointerEvent) => {
        if (!drag) return hover(e);
        const dx = e.clientX - drag.x;
        if (Math.abs(dx) > 6) drag.moved = true;
        swingTo?.(gsap.utils.clamp(-30, 30, drag.rot + dx * -0.18));
        // dragging also twists it round, far enough to see its edge
        twistTo?.(gsap.utils.clamp(-70, 70, drag.twist + dx * 0.35));
      };
      const release = (e: PointerEvent) => {
        if (!drag) return;
        const tap = e.type === "pointerup" && !drag.moved && performance.now() - drag.t < 350;
        drag = null;
        if (cd.hasPointerCapture(e.pointerId)) cd.releasePointerCapture(e.pointerId);
        if (tap) flip();
        gsap.to(ti, { rotationY: 0, rotationX: 0, duration: 1.8, ease: "elastic.out(1, 0.25)", overwrite: "auto", onComplete: startIdle });
        gsap.to(sw, { rotation: 0, duration: 1.6, ease: "elastic.out(1, 0.22)", overwrite: "auto", onComplete: startIdle });
      };
      const lost = (e: PointerEvent) => drag && release(e);

      if (canHover) {
        cd.addEventListener("pointerenter", enter);
        cd.addEventListener("pointerleave", leave);
      }
      cd.addEventListener("pointerdown", down);
      cd.addEventListener("pointermove", move);
      cd.addEventListener("pointerup", release);
      cd.addEventListener("pointercancel", release);
      cd.addEventListener("lostpointercapture", lost);

      return () => {
        active = false;
        io.disconnect();
        document.removeEventListener("visibilitychange", updateVisibility);
        gsap.ticker.remove(light);
        stopIdle();
        cd.removeEventListener("pointerenter", enter);
        cd.removeEventListener("pointerleave", leave);
        cd.removeEventListener("pointerdown", down);
        cd.removeEventListener("pointermove", move);
        cd.removeEventListener("pointerup", release);
        cd.removeEventListener("pointercancel", release);
        cd.removeEventListener("lostpointercapture", lost);
      };
    },
    { scope: root },
  );

  const steel = "url(#idc-steel)";
  return (
    <div ref={root} className="idc mx-auto">
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          {/* polished steel lit from the left, for the split ring */}
          <linearGradient id="idc-steel" x1="0" x2="1">
            <stop offset="0" stopColor="#6F767D" />
            <stop offset="0.28" stopColor="#E9EDF0" />
            <stop offset="0.45" stopColor="#C3C9CF" />
            <stop offset="0.75" stopColor="#8C939A" />
            <stop offset="1" stopColor="#5B6167" />
          </linearGradient>
          <linearGradient id="idc-steel-v" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#F4F6F8" />
            <stop offset="0.5" stopColor="#A9B0B7" />
            <stop offset="1" stopColor="#6A7177" />
          </linearGradient>
          <linearGradient id="idc-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F4DC94" />
            <stop offset="0.5" stopColor="#C9A24A" />
            <stop offset="1" stopColor="#E9C977" />
          </linearGradient>
        </defs>
      </svg>

      <div ref={swing} className="idc-swing">
        <div className="idc-strap" aria-hidden />
        <Image src="/lanyard-clip.webp" alt="" width={81} height={119} className="idc-clip" draggable={false} aria-hidden />

        <div className="idc-wrap">
          <svg className="idc-ring idc-ring-back" viewBox="138 -14 24 36" aria-hidden>
            <defs>
              <clipPath id="idc-ring-seen">
                <rect x="130" y="-20" width="40" height="20" />
                <rect x="122" y="12" width="56" height="11" rx="5.5" />
              </clipPath>
            </defs>
            <g clipPath="url(#idc-ring-seen)">
              <ellipse cx={RING.cx} cy={RING.cy} rx={RING.rx} ry={RING.ry} fill="none" stroke={steel} strokeWidth="2.4" />
              <ellipse cx={RING.cx - 0.9} cy={RING.cy} rx={RING.rx - 1} ry={RING.ry - 0.6} fill="none" stroke="#5B6167" strokeWidth="0.5" />
            </g>
          </svg>

          <div ref={tilt} className="idc-tilt">
            <div
              ref={card}
              role="button"
              tabIndex={0}
              aria-label={`ID card for ${profile.name}. Press to flip it over for contact details.`}
              onKeyDown={(e) => {
                if (e.key !== "Enter" && e.key !== " ") return;
                e.preventDefault();
                flipRef.current();
              }}
              className="idc-card"
            >
              {slices.map((z) => (
                <div key={z} className="idc-slice" style={{ transform: `translateZ(${z}px)` }} aria-hidden />
              ))}

              {/* front */}
              <div className="idc-face idc-front">
                <div className="idc-band">
                  <div className="idc-band-row">
                    <CambodiaFlag className="idc-flag" />
                    <span className="idc-band-title">
                      <b>Portfolio pass</b>
                      <span lang="km">ប័ណ្ណសម្គាល់</span>
                    </span>
                    <span className="idc-band-no">Nº 2026</span>
                  </div>
                </div>
                <div className="idc-photo">
                  <Image src="/tisa-cutout.png" alt={`${profile.name} in a black suit`} fill sizes="124px" draggable={false} className="object-contain object-bottom pt-1.5" />
                </div>
                <svg className="idc-chip" viewBox="0 0 42 32" aria-hidden>
                  <rect x="0.5" y="0.5" width="41" height="31" rx="5" fill="url(#idc-gold)" stroke="#9C7A2E" />
                  <path d="M0 11h13v10H0M42 11H29v10h13M13 0v32M29 0v32M13 16h16" fill="none" stroke="#9C7A2E" strokeWidth="1" />
                </svg>
                <div className="idc-fields">
                  <p className="idc-field">
                    <span className="idc-label">
                      Role · <span lang="km">តួនាទី</span>
                    </span>
                    <span className="idc-value">{profile.role}</span>
                  </p>
                  <p className="idc-field">
                    <span className="idc-label">
                      Issued · <span lang="km">ចេញនៅ</span>
                    </span>
                    <span className="idc-value">{profile.location}</span>
                  </p>
                  <p className="idc-field">
                    <span className="idc-label">Status</span>
                    <span className="idc-value">Open to work · 2026</span>
                  </p>
                </div>
                <div className="idc-name">
                  <span className="idc-label">
                    Name · <span lang="km">ឈ្មោះ</span>
                  </span>
                  <strong>{profile.name}</strong>
                  <span lang="km" className="idc-name-km">
                    {profile.nameKm}
                  </span>
                </div>
                <div className="idc-sign" aria-hidden>
                  <span className="idc-label">
                    Signature · <span lang="km">ហត្ថលេខា</span>
                  </span>
                  <p>{profile.name.split(" ").at(-1)}</p>
                </div>
                <div className="idc-ghost" aria-hidden>
                  <Image src="/tisa-cutout.png" alt="" fill sizes="46px" draggable={false} className="object-contain object-bottom" />
                </div>
                <div className="idc-seal" aria-hidden>
                  <svg viewBox="0 0 46 46" fill="none" stroke="rgb(40 40 70 / 0.55)" strokeWidth="1.3">
                    <path d="M23 8c4 5 5 11 0 18c-5-7-4-13 0-18Z" />
                    <path d="M23 26c-6-2-11-7-12-13c6 1 10 5 12 13Z" />
                    <path d="M23 26c6-2 11-7 12-13c-6 1-10 5-12 13Z" />
                    <path d="M9 31h28M13 35h20" />
                  </svg>
                </div>
                <p className="idc-mrz" aria-hidden>
                  {"IDKHM<<SAO<<KUNTISA<<<<<<<<<<\nJUNIOR<DEV<<2026<<PHNOM<PENH<<"}
                </p>
                <div className="idc-holo" aria-hidden />
                <div className="idc-gloss" aria-hidden />
                <div className="idc-shade" aria-hidden />
              </div>

              {/* back: what to do if found */}
              <div className="idc-face idc-back">
                <div className="idc-stripe" aria-hidden />
                <div className="idc-back-body">
                  <p className="idc-back-title">
                    If found, please return to · <span lang="km">សូមប្រគល់ជូន</span>
                  </p>
                  <ul className="idc-contacts">
                    <li>
                      <b>Email</b>
                      <span>{profile.email}</span>
                    </li>
                    <li>
                      <b>Phone</b>
                      <span>{profile.phone}</span>
                    </li>
                    <li>
                      <b>Telegram</b>
                      <span>{link("Telegram")}</span>
                    </li>
                    <li>
                      <b>GitHub</b>
                      <span>{link("GitHub").replace("github.com/", "")}</span>
                    </li>
                  </ul>
                  <div className="idc-qr-row">
                    <div className="idc-qr">
                      <Image src="/qr-github.png" alt={`QR code for ${link("GitHub")}`} width={184} height={184} unoptimized draggable={false} />
                    </div>
                    <p>
                      Scan for my GitHub
                      <small>{link("GitHub")}</small>
                    </p>
                  </div>
                </div>
                <p className="idc-fine">
                  This card belongs to {profile.name}. Not valid for travel, valid for hiring.
                  <span lang="km">សូមអរគុណ</span>
                </p>
                <div className="idc-holo" aria-hidden />
                <div className="idc-gloss" aria-hidden />
                <div className="idc-shade" aria-hidden />
              </div>
            </div>
          </div>

          <svg className="idc-ring idc-ring-front" viewBox="138 -14 24 36" aria-hidden>
            <path d={ringFront} fill="none" stroke="#5B6167" strokeWidth="3" />
            <path d={ringFront} fill="none" stroke="url(#idc-steel-v)" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </div>
      </div>

      <p className="idc-hint">
        <span className="idc-hint-swing">Drag to swing · </span>Tap to flip
      </p>
    </div>
  );
}
