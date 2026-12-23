"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { projectId, type Achievement } from "@/lib/content";
import { FlowerSticker, SbekThomSticker } from "./khmer-decor";
import { PenArrow } from "./project-gallery";
import { Trophy } from "./work";

// A small award card; clicking it opens the full story (photos, team, press) in a viewer like the projects'.
export function AwardCard({ award }: { award: Achievement }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <article className="award-krama brutal sticker tape relative grid gap-6 p-6 [--tilt:-1deg] sm:p-8 md:grid-cols-[auto_1fr_auto] md:items-center md:gap-10">
        <FlowerSticker flower="lotus" size="sm" className="-top-10 -left-3 [--flower-tilt:-12deg] sm:-top-12 sm:-left-8" />
        {/* the shadow puppet of a Reamker hero, stuck over the corner */}
        <SbekThomSticker className="absolute -right-3 -bottom-10 z-10 w-[72px] rotate-[8deg] sm:-right-9 sm:-bottom-14 sm:w-[104px]" />
        <div className="flex items-center gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-full border-[3px] border-[currentColor] bg-krama-paper text-krama-red">
            <Trophy size={26} />
          </span>
          <p className="font-heading text-[clamp(36px,5vw,56px)] leading-[0.9] uppercase">{award.title}</p>
        </div>
        <div className="md:border-l-[3px] md:border-[currentColor] md:pl-10">
          <p className="title">{award.event}</p>
          <p className="label mt-2">
            Team of {award.team.length} · {award.project}
          </p>
          {/* the whole card opens the viewer */}
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="label mt-4 inline-flex items-center gap-2 underline decoration-2 underline-offset-4 after:absolute after:inset-0 after:content-[''] hover:decoration-wavy"
          >
            See the full story <span aria-hidden>→</span>
          </button>
        </div>
        {/* two snapshots peeking out, as a hint there are photos inside */}
        <div className="award-stack hidden sm:block" aria-hidden>
          {award.photos.slice(0, 2).map((p) => (
            <span key={p.src} className="award-snap">
              <Image src={p.src} alt="" width={p.width} height={p.height} sizes="160px" />
            </span>
          ))}
        </div>
      </article>
      {open && <AwardViewer award={award} onClose={() => setOpen(false)} />}
    </>
  );
}

// The award is pinned up on a school cork notice board: the photo on a print, the announcement typed on paper,
// the team on index cards, the advisor on a sticky note, the press story on a newspaper clipping. The cork, pins,
// tape and paper are photographs (in /public/board); only the words are code.
const PIN_COLORS = ["red", "blue", "yellow", "green", "red-2"] as const;

function Pin({ color, className = "" }: { color: (typeof PIN_COLORS)[number] | "white"; className?: string }) {
  return <i className={`nbd-pin nbd-pin-${color} ${className}`} aria-hidden />;
}

function AwardViewer({ award, onClose }: { award: Achievement; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const zoomRef = useRef<HTMLDialogElement>(null);
  const [slide, setSlide] = useState(0);
  const [zoom, setZoom] = useState(false);
  const count = award.photos.length;
  const go = (d: number) => setSlide((s) => (s + d + count) % count);
  const photo = award.photos[slide];
  const portrait = photo.height > photo.width;
  const outlet = award.press.label.replace(/^Read on /, "");

  useEffect(() => {
    // Same as the project viewer: no close() in cleanup, so StrictMode's re-run doesn't shut it.
    if (!ref.current?.open) ref.current?.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, []);

  // the enlarged photo is a second modal on top, so Esc and focus stay with it until it closes
  useEffect(() => {
    if (zoom && !zoomRef.current?.open) zoomRef.current?.showModal();
  }, [zoom]);

  return (
    <dialog
      ref={ref}
      onClose={(e) => e.target === e.currentTarget && onClose()}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(-1);
        if (e.key === "ArrowRight") go(1);
      }}
      aria-labelledby="award-title"
      className="viewer nbd m-auto"
    >
      <i className="nbd-wood nbd-wood-t" aria-hidden />
      <i className="nbd-wood nbd-wood-b" aria-hidden />
      <i className="nbd-wood nbd-wood-l" aria-hidden />
      <i className="nbd-wood nbd-wood-r" aria-hidden />
      <i className="nbd-light" aria-hidden />
      <button type="button" onClick={onClose} className="nbd-close" aria-label="Close">
        <Pin color="white" />
        close ✕
      </button>

      <div className="nbd-cork">
        <div className="nbd-split">
          {/* left: the pinned photo, its caption on tape, the other photos, and the two links */}
          <div className="nbd-media">
            <div className={`nbd-print nbd-paper ${slide % 2 ? "nbd-tilt" : ""}`}>
              <button type="button" onClick={() => setZoom(true)} className="nbd-hole nbd-zoomable" aria-label={`Enlarge: ${photo.caption}`}>
                <Image key={slide} src={photo.src} alt={photo.alt} fill sizes="(max-width: 860px) 100vw, 520px" className={portrait ? "object-contain" : "object-cover"} />
              </button>
              <Pin color="red" className="nbd-pin-top" />
              <span className="nbd-badge" aria-hidden>
                <svg viewBox="0 0 24 24">
                  <circle cx="10.5" cy="10.5" r="6.5" />
                  <path d="M15.5 15.5 21 21M10.5 7.5v6M7.5 10.5h6" />
                </svg>
              </span>
            </div>
            <p className="nbd-tape-cap" aria-live="polite">
              <small>
                {slide + 1} of {count}
              </small>
              {photo.caption}
            </p>
            {count > 1 && (
              <div className="nbd-thumbs">
                {award.photos.map((p, i) => (
                  <button key={p.src} type="button" onClick={() => setSlide(i)} aria-label={`Show ${p.caption}`} aria-current={i === slide}>
                    <span className="nbd-hole">
                      <Image src={p.src} alt="" fill sizes="120px" className="object-cover" />
                    </span>
                    <Pin color={PIN_COLORS[(i + 1) % PIN_COLORS.length]} className="nbd-pin-top" />
                  </button>
                ))}
              </div>
            )}
            <div className="nbd-actions">
              <a href={award.press.href} target="_blank" rel="noopener noreferrer" className="nbd-clip nbd-paper">
                <Pin color="red-2" className="nbd-clip-pin" />
                <small>
                  <svg viewBox="0 0 24 24" aria-hidden>
                    <rect x="2.5" y="6.5" width="19" height="13" rx="2" />
                    <path d="M8 2.5l4 4 4-4" />
                  </svg>
                  {outlet} · on TV
                </small>
                <b>{award.event}</b>
                <span className="nbd-marker">
                  Read the full story <span aria-hidden>↗</span>
                  <svg viewBox="0 0 200 50" preserveAspectRatio="none" aria-hidden>
                    <path d="M14 30 C 10 12, 60 5, 110 7 C 160 9, 194 16, 190 30 C 186 44, 120 47, 70 45 C 30 43, 6 38, 12 24 C 16 15, 40 10, 60 9" />
                  </svg>
                </span>
              </a>
              <a
                href={`#${projectId(award.project)}`}
                onClick={(e) => {
                  // close the viewer first (it locks page scroll), then scroll to the card and flash it
                  e.preventDefault();
                  onClose();
                  requestAnimationFrame(() => {
                    const card = document.getElementById(projectId(award.project)) ?? document.getElementById("work");
                    card?.scrollIntoView({ behavior: "smooth", block: "start" });
                    card?.classList.remove("flash");
                    void card?.offsetWidth;
                    card?.classList.add("flash");
                  });
                }}
                className="nbd-sticky nbd-paper"
              >
                <Pin color="blue" className="nbd-pin-top" />
                See the project <span aria-hidden>↓</span>
              </a>
            </div>
          </div>

          {/* right: the announcement and the people */}
          <div className="nbd-notes">
            <article className="nbd-notice nbd-paper">
              <Pin color="green" className="nbd-notice-pin" />
              <h3 id="award-title" lang="km">
                សេចក្តីជូនដំណឹង
              </h3>
              <p className="nbd-en">Announcement</p>
              <span className="nbd-stamp">{award.title}</span>
              <p className="nbd-event">{award.event}</p>
              <p className="nbd-org">
                {award.org} · {award.date}
              </p>
              <p className="nbd-detail">{award.detail}</p>
            </article>
            <ul className="nbd-cards" aria-label="Team and advisor">
              {award.team.map((name, i) => (
                <li key={name} className="nbd-card nbd-paper">
                  <Pin color={PIN_COLORS[i % PIN_COLORS.length]} className="nbd-pin-top" />
                  <small>Team · {i + 1}</small>
                  <b>{name}</b>
                </li>
              ))}
              <li className="nbd-card nbd-advisor nbd-paper">
                <Pin color="yellow" className="nbd-pin-top" />
                <small>Advisor</small>
                <b>{award.advisor}</b>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {zoom && (
        <dialog
          ref={zoomRef}
          onClose={() => setZoom(false)}
          onClick={(e) => e.target === e.currentTarget && setZoom(false)}
          aria-label={`${award.event}: ${photo.caption}`}
          className="nb-zoom"
        >
          <figure className="nb-zoom-photo" style={{ "--ratio": photo.width / photo.height } as React.CSSProperties}>
            <i className="nb-tape nb-tape-a" />
            <i className="nb-tape nb-tape-b" />
            <div className="nb-zoom-frame">
              <Image key={slide} src={photo.src} alt={photo.alt} fill sizes="100vw" className="object-contain" />
            </div>
            <figcaption>
              <small>
                {slide + 1} of {count}
              </small>
              {photo.caption}
            </figcaption>
          </figure>
          {count > 1 && (
            <>
              <button type="button" onClick={() => go(-1)} className="nb-turn nb-zoom-prev" aria-label="Previous photo">
                <PenArrow back />
              </button>
              <button type="button" onClick={() => go(1)} className="nb-turn nb-turn-next nb-zoom-next" aria-label="Next photo">
                <PenArrow />
              </button>
            </>
          )}
          <button type="button" onClick={() => setZoom(false)} className="nb-close nb-zoom-close" aria-label="Close the enlarged photo">
            close ✕
          </button>
        </dialog>
      )}
    </dialog>
  );
}
