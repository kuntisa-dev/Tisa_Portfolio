"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { siGithub } from "simple-icons";
import { projectId, toolLogos, type Accent, type Project } from "@/lib/content";
import { FlowerSticker, ReliefStrip } from "./khmer-decor";

const accentBg: Record<Accent, string> = {
  yellow: "bg-yellow",
  pink: "bg-pink",
  blue: "bg-blue",
  mint: "bg-mint",
};

const MAX_TAGS = 4;

function CodeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.75" strokeLinecap="square" aria-hidden>
      <path d="m8 7-5 5 5 5M16 7l5 5-5 5" />
    </svg>
  );
}

function ExternalIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.75" strokeLinecap="square" aria-hidden>
      <path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" />
    </svg>
  );
}

// Card/viewer image area. Projects without screenshots get a dotted accent panel instead.
function Shot({ project, index = 0, sizes }: { project: Project; index?: number; sizes: string }) {
  const shot = project.shots?.[index];
  if (!shot) {
    return (
      <div className={`${accentBg[project.accent]} board-grid grid h-full w-full place-items-center p-6 text-on-accent`}>
        <div className="text-center">
          <p className="heading uppercase">{project.title}</p>
          <p className="label mt-3">Screens coming soon</p>
        </div>
      </div>
    );
  }
  return <Image src={shot.src} alt={shot.caption} fill sizes={sizes} className="object-cover" />;
}

function ProjectCard({ project, onOpen }: { project: Project; onOpen: () => void }) {
  const extra = project.stack.length - MAX_TAGS;
  return (
    <article id={projectId(project.title)} className="brutal relative flex scroll-mt-32 flex-col bg-surface">
      {/* a lotus for the award winner */}
      {project.award && <FlowerSticker flower="lotus" size="sm" className="-top-11 -right-6 z-10 [--flower-tilt:14deg] sm:-top-14 sm:-right-9" />}
      <div className="relative aspect-[16/10] overflow-hidden border-b-[3px] border-ink">
        <Shot project={project} sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 380px" />
        <span className="label absolute top-3 left-3 border-[2px] border-ink bg-blue px-2 py-1 text-on-accent">
          {project.category[0]}
        </span>
        <span className="label absolute top-3 right-3 border-[2px] border-ink bg-surface px-2 py-1">{project.year}</span>
      </div>
      <ReliefStrip />

      {project.award && (
        <p className="label flex items-center gap-2 border-b-[3px] border-ink bg-yellow px-5 py-2.5 text-[12px] text-on-accent">
          <span aria-hidden>★</span>
          {project.award.split(",")[0]}
        </p>
      )}

      <div className="flex flex-1 flex-col p-5">
        <h3 className="title uppercase">{project.title}</h3>
        <p className="body mt-3 line-clamp-3 text-[15px] leading-6 text-ink-muted">{project.summary}</p>

        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Tech stack">
          {project.stack.slice(0, MAX_TAGS).map((t) => (
            <li key={t} className="label border-[2px] border-ink px-2 py-1 text-[11px]">
              {t}
            </li>
          ))}
          {extra > 0 && <li className="label border-[2px] border-ink bg-paper px-2 py-1 text-[11px]">+{extra}</li>}
        </ul>

        <div className="mt-auto flex items-center justify-between gap-3 pt-6">
          <button
            type="button"
            onClick={onOpen}
            className="label text-pink-deep underline-offset-4 after:absolute after:inset-0 after:cursor-pointer hover:underline"
          >
            Read case study →
          </button>
          {/* sits above the button's full-card click area so these keep their own links */}
          <div className="relative z-10 flex items-center gap-3">
            {project.code && (
              <a href={project.code} target="_blank" rel="noreferrer" aria-label={`${project.title} source code`} className="hover:text-blue">
                <CodeIcon />
              </a>
            )}
            {project.live && (
              <a href={project.live} target="_blank" rel="noreferrer" aria-label={`${project.title} live demo`} className="hover:text-blue">
                <ExternalIcon />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

const khmerDigits = "០១២៣៤៥៦៧៨៩";
const khmerNumber = (n: number) => String(n).replace(/\d/g, (d) => khmerDigits[+d]);

// The numbers in the notes get a highlighter swipe, the way a student marks up what matters.
function Marked({ text }: { text: string }) {
  return text.split(/(\d[\d,.]*(?:-[a-z]+)?)/).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

function ToolLogo({ name }: { name: string }) {
  const logo = toolLogos[name];
  return (
    <span className="nb-logo" aria-hidden>
      {logo ? (
        <svg viewBox="0 0 24 24" fill={`#${logo.hex}`}>
          <path d={logo.path} />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="#3E7F78" strokeWidth="2" strokeLinecap="round">
          <ellipse cx="12" cy="5.5" rx="7.5" ry="3" />
          <path d="M4.5 5.5v13c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-13M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3" />
        </svg>
      )}
    </span>
  );
}

export function PenArrow({ back }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path
        d={
          back
            ? "M19 12.5 C 14 12, 9 11.6, 5.5 12.2 M10.5 6.5 C 8.5 8.6, 6.8 10.4, 5 12.2 C 6.9 14, 8.6 15.6, 10.6 17.6"
            : "M5 11.6 C 10 12, 15 12.4, 18.5 11.8 M13.5 6.4 C 15.5 8.5, 17.2 10.2, 19 11.8 C 17.1 13.6, 15.4 15.4, 13.4 17.5"
        }
      />
    </svg>
  );
}

// The case study as an open Cambodian school exercise book: screenshots taped on the grid page,
// the write-up handwritten on the lined page. `lesson` is the project's place in the list.
function Viewer({ project, lesson, onClose }: { project: Project; lesson: number; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const zoomRef = useRef<HTMLDialogElement>(null);
  const [slide, setSlide] = useState(0);
  const [zoom, setZoom] = useState(false);
  const shots = project.shots ?? [];
  const count = shots.length;
  const go = (d: number) => {
    if (count) setSlide((s) => (s + d + count) % count);
  };

  useEffect(() => {
    // No close() in cleanup: it fires a "close" event, which would call onClose and shut the viewer
    // during StrictMode's effect re-run. Unmounting removes the dialog anyway.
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
      aria-labelledby="viewer-title"
      className="viewer nb m-auto w-[min(1120px,calc(100vw-20px))] max-w-none"
    >
      <div className="nb-topbar">
        <p className="nb-lesson">
          <span lang="km">មេរៀនទី{khmerNumber(lesson)}</span>
          Lesson {String(lesson).padStart(2, "0")} · {project.category.join(" · ")}
        </p>
        <button type="button" onClick={onClose} className="nb-close" aria-label="Close">
          close ✕
        </button>
      </div>

      <div className="nb-spread">
        {/* left: grid paper with the screenshot taped in */}
        <section className="nb-sheet nb-left" aria-label="Screenshots">
          <p className="nb-pencil">
            Screens <span lang="km">· រូបថតអេក្រង់</span>
          </p>
          {count ? (
            <>
              <div className={`nb-photo ${slide % 2 ? "nb-photo-tilt" : ""}`}>
                <i className="nb-tape nb-tape-a" />
                <i className="nb-tape nb-tape-b" />
                <button type="button" onClick={() => setZoom(true)} className="nb-frame nb-zoomable" aria-label={`Enlarge: ${shots[slide].caption}`}>
                  <Image key={slide} src={shots[slide].src} alt={shots[slide].caption} fill sizes="(max-width: 768px) 100vw, 520px" className="object-contain" />
                  <span className="nb-zoom-badge" aria-hidden>
                    <svg viewBox="0 0 24 24">
                      <circle cx="10.5" cy="10.5" r="6.5" />
                      <path d="M15.5 15.5 21 21M10.5 7.5v6M7.5 10.5h6" />
                    </svg>
                  </span>
                </button>
              </div>
              <div className="nb-caption">
                <svg viewBox="0 0 46 40" aria-hidden>
                  <path d="M8 36 C 6 22, 14 12, 30 8 M30 8 l-7 -4 M30 8 l-5 6" />
                </svg>
                <p aria-live="polite">
                  <small>
                    fig. {slide + 1} of {count}
                  </small>
                  {shots[slide].caption}
                </p>
              </div>
              {count > 1 && (
                <div className="nb-ctrl">
                  <button type="button" onClick={() => go(-1)} className="nb-turn" aria-label="Previous screenshot">
                    <PenArrow back />
                  </button>
                  <div className="nb-nums">
                    {shots.map((s, i) => (
                      <button key={s.src} type="button" onClick={() => setSlide(i)} aria-label={`Show ${s.caption}`} aria-current={i === slide}>
                        {i + 1}
                      </button>
                    ))}
                  </div>
                  <button type="button" onClick={() => go(1)} className="nb-turn nb-turn-next" aria-label="Next screenshot">
                    <PenArrow />
                  </button>
                </div>
              )}
            </>
          ) : (
            <p className="nb-soon">Screens coming soon</p>
          )}
          <div className="nb-doodles" aria-hidden>
            <svg width="64" height="64" viewBox="0 0 64 64">
              <path d="M32 6 C 20 6, 13 15, 14 25 C 15 33, 22 36, 24 44 L 40 44 C 42 36, 49 33, 50 25 C 51 15, 44 6, 32 6 Z" />
              <path d="M25 50 L 39 50 M27 56 L 37 56 M28 30 Q 32 36 36 30 M32 34 L 32 44" />
            </svg>
            <svg width="56" height="56" viewBox="0 0 56 56">
              <path d="M28 5 L 34 20 L 51 21 L 38 32 L 42 49 L 28 40 L 14 49 L 18 32 L 5 21 L 22 20 Z" />
            </svg>
          </div>
          <span className="nb-pageno">– {lesson * 2} –</span>
        </section>

        {/* right: lined paper with the notes */}
        <section className="nb-sheet nb-right">
          <p className="nb-date">
            <span lang="km">ថ្ងៃ.......ខែ.......</span>
            <span>
              ឆ្នាំ {khmerNumber(+project.year)} · {project.year}
            </span>
          </p>
          <div className="nb-score" aria-label="Teacher's mark: 10 out of 10">
            10<small lang="km">/10 ល្អណាស់</small>
          </div>
          <h3 id="viewer-title" className="nb-title">
            <span>{project.title}</span>
          </h3>
          {project.titleKm && (
            <p lang="km" className="nb-title-km">
              {project.titleKm}
            </p>
          )}
          {project.award && <p className="nb-award">★ {project.award}</p>}

          <p>
            <Marked text={project.summary} />
          </p>

          {project.problem && (
            <>
              <h4>
                <span>The problem</span>
                <span lang="km">បញ្ហា</span>
              </h4>
              <p>
                <Marked text={project.problem} />
              </p>
            </>
          )}
          {project.solution && (
            <>
              <h4>
                <span>What I built</span>
                <span lang="km">អ្វីដែលខ្ញុំបានបង្កើត</span>
              </h4>
              <p>{project.solution}</p>
            </>
          )}

          <h4>
            <span>Key features</span>
            <span lang="km">មុខងារសំខាន់ៗ</span>
          </h4>
          <ul className="nb-feats">
            {project.points.map((p) => (
              <li key={p}>
                <Marked text={p} />
              </li>
            ))}
          </ul>

          {/* paper-clipped sticky note with the tools */}
          <div className="nb-sticky">
            <svg className="nb-clip" viewBox="0 0 22 52" aria-hidden>
              <path d="M15 14 V40 a5 5 0 0 1 -10 0 V8 a3.5 3.5 0 0 1 7 0 V36" />
            </svg>
            <h4>
              Tools I used <span lang="km">បច្ចេកវិទ្យា</span>
            </h4>
            <ul>
              {project.stack.map((t) => (
                <li key={t}>
                  <ToolLogo name={t} />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          {(project.code || project.live) && (
            <div className="nb-links">
              {project.code && (
                <a href={project.code} target="_blank" rel="noreferrer">
                  <svg viewBox="0 0 24 24" aria-hidden>
                    <path d={siGithub.path} />
                  </svg>
                  GitHub repo
                </a>
              )}
              {project.live && (
                <a href={project.live} target="_blank" rel="noreferrer" className="nb-link-live">
                  Live demo <ExternalIcon />
                </a>
              )}
            </div>
          )}

          <p className="nb-comment">
            <span>
              Very good! <span lang="km">ល្អណាស់</span>
            </span>
            <svg viewBox="0 0 74 30" aria-hidden>
              <path d="M3 20 C 10 4, 16 4, 14 18 S 26 26, 30 12 S 40 4, 42 16 S 54 24, 60 10 L 70 8" />
            </svg>
          </p>
          <span className="nb-pageno">– {lesson * 2 + 1} –</span>
        </section>
      </div>

      {zoom && count > 0 && (
        <dialog
          ref={zoomRef}
          onClose={() => setZoom(false)}
          onClick={(e) => e.target === e.currentTarget && setZoom(false)}
          aria-label={`${project.title}: ${shots[slide].caption}`}
          className="nb-zoom"
        >
          <figure className="nb-zoom-photo">
            <i className="nb-tape nb-tape-a" />
            <i className="nb-tape nb-tape-b" />
            <div className="nb-zoom-frame">
              <Image key={slide} src={shots[slide].src} alt={shots[slide].caption} fill sizes="100vw" className="object-contain" />
            </div>
            <figcaption>
              <small>
                fig. {slide + 1} of {count}
              </small>
              {shots[slide].caption}
            </figcaption>
          </figure>
          {count > 1 && (
            <>
              <button type="button" onClick={() => go(-1)} className="nb-turn nb-zoom-prev" aria-label="Previous screenshot">
                <PenArrow back />
              </button>
              <button type="button" onClick={() => go(1)} className="nb-turn nb-turn-next nb-zoom-next" aria-label="Next screenshot">
                <PenArrow />
              </button>
            </>
          )}
          <button type="button" onClick={() => setZoom(false)} className="nb-close nb-zoom-close" aria-label="Close the enlarged screenshot">
            close ✕
          </button>
        </dialog>
      )}
    </dialog>
  );
}

export function ProjectGallery({ projects }: { projects: Project[] }) {
  const filters = ["All", ...new Set(projects.flatMap((p) => p.category))];
  const [filter, setFilter] = useState("All");
  const [open, setOpen] = useState<Project | null>(null);
  const shown = filter === "All" ? projects : projects.filter((p) => p.category.includes(filter));

  return (
    <>
      <div className="mb-10 flex flex-wrap gap-2.5 border-b-[3px] border-ink pb-6" role="group" aria-label="Filter projects">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className={`label border-[3px] border-ink px-4 py-2 transition-[transform,box-shadow] ${
              filter === f
                ? "bg-yellow text-on-accent shadow-[3px_3px_0_var(--ink)]"
                : "bg-surface hover:-translate-y-0.5 hover:shadow-[3px_3px_0_var(--ink)]"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p) => (
          <ProjectCard key={p.title} project={p} onOpen={() => setOpen(p)} />
        ))}
      </div>

      {open && <Viewer project={open} lesson={projects.indexOf(open) + 1} onClose={() => setOpen(null)} />}
    </>
  );
}
