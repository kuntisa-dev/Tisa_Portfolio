"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Accent, Project } from "@/lib/content";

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
    <article className="brutal relative flex flex-col bg-surface">
      <div className="relative aspect-[16/10] overflow-hidden border-b-[3px] border-ink">
        <Shot project={project} sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 380px" />
        <span className="label absolute top-3 left-3 border-[2px] border-ink bg-blue px-2 py-1 text-on-accent">
          {project.category[0]}
        </span>
        <span className="label absolute top-3 right-3 border-[2px] border-ink bg-surface px-2 py-1">{project.year}</span>
      </div>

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

function Viewer({ project, onClose }: { project: Project; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [slide, setSlide] = useState(0);
  const count = project.shots?.length ?? 0;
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

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(-1);
        if (e.key === "ArrowRight") go(1);
      }}
      aria-labelledby="viewer-title"
      className="viewer m-auto flex max-h-[92dvh] w-[min(1080px,calc(100vw-24px))] max-w-none flex-col border-[3px] border-ink bg-surface p-0 text-ink shadow-[10px_10px_0_var(--ink)]"
    >
      {/* window title bar */}
      <div className="flex items-center gap-3 border-b-[3px] border-ink px-4 py-3">
        <span className="flex shrink-0 gap-1.5" aria-hidden>
          <i className="size-3 rounded-full border-[2px] border-ink bg-pink" />
          <i className="size-3 rounded-full border-[2px] border-ink bg-yellow" />
          <i className="size-3 rounded-full border-[2px] border-ink bg-blue" />
        </span>
        <p className="label min-w-0 flex-1 truncate">Portfolio_viewer // {project.title}</p>
        <span className="label hidden bg-ink px-2 py-1 text-paper sm:inline">{project.category[0]}</span>
        <button type="button" onClick={onClose} aria-label="Close" className="grid size-8 shrink-0 place-items-center border-[2px] border-ink hover:bg-yellow hover:text-on-accent">
          ✕
        </button>
      </div>

      <div className="grid min-h-0 flex-1 overflow-y-auto md:grid-cols-[1.1fr_1fr] md:grid-rows-[minmax(0,1fr)] md:overflow-hidden">
        {/* screenshot carousel */}
        <div className="flex flex-col justify-center gap-4 bg-[#141414] p-4 text-[#FFF6E5] sm:p-6 md:border-r-[3px] md:border-ink">
          <div className="flex items-center justify-between gap-4">
            <span className="label border-[2px] border-[#FFF6E5]/40 px-2 py-1">
              {count ? `${slide + 1} / ${count}` : "—"}
            </span>
            <span className="label truncate text-[#FFF6E5]/80" aria-live="polite">
              {project.shots?.[slide]?.caption ?? "No screenshots yet"}
            </span>
          </div>
          <div className="relative aspect-[16/10] overflow-hidden border-[2px] border-[#FFF6E5]/30 bg-black">
            {count ? (
              <Image
                key={slide}
                src={project.shots![slide].src}
                alt={project.shots![slide].caption}
                fill
                sizes="(max-width: 768px) 100vw, 560px"
                className="object-contain"
              />
            ) : (
              <Shot project={project} sizes="560px" />
            )}
          </div>
          {count > 1 && (
            <div className="flex items-center justify-center gap-4">
              <button type="button" onClick={() => go(-1)} className="label border-[2px] border-[#FFF6E5] px-3 py-1.5 hover:bg-[#FFF6E5] hover:text-[#111]">
                ← Prev
              </button>
              <div className="flex gap-1.5">
                {project.shots!.map((s, i) => (
                  <button
                    key={s.src}
                    type="button"
                    onClick={() => setSlide(i)}
                    aria-label={`Show ${s.caption}`}
                    aria-current={i === slide}
                    className={`h-2.5 rounded-full transition-all ${i === slide ? "w-6 bg-yellow" : "w-2.5 bg-[#FFF6E5]/40 hover:bg-[#FFF6E5]/70"}`}
                  />
                ))}
              </div>
              <button type="button" onClick={() => go(1)} className="label border-[2px] border-ink bg-yellow px-3 py-1.5 text-on-accent hover:brightness-95">
                Next →
              </button>
            </div>
          )}
        </div>

        {/* write-up */}
        <div className="p-5 sm:p-7 md:overflow-y-auto">
          <span className="label inline-block border-[2px] border-ink bg-yellow px-2 py-1 text-on-accent shadow-[3px_3px_0_var(--ink)]">
            {project.year}
          </span>
          <h3 id="viewer-title" className="mt-4 font-heading text-[26px] leading-[30px] uppercase sm:text-[30px] sm:leading-[34px]">
            {project.title}
          </h3>
          <p className="label mt-1 text-ink-muted">{project.category.join(" · ")}</p>

          {project.award && (
            <p className="label mt-5 border-[2px] border-ink bg-yellow px-3 py-2 text-on-accent">★ {project.award}</p>
          )}

          <p className="body mt-5 border-l-[4px] border-pink bg-paper px-4 py-3 text-[16px] leading-[25px]">{project.summary}</p>

          {project.problem && (
            <>
              <h4 className="label text-pink-deep mt-6">
                The problem
              </h4>
              <p className="body mt-2 text-[16px] leading-[25px]">{project.problem}</p>
            </>
          )}
          {project.solution && (
            <>
              <h4 className="label text-blue-deep mt-6">
                What I built
              </h4>
              <p className="body mt-2 text-[16px] leading-[25px]">{project.solution}</p>
            </>
          )}

          <h4 className="label mt-6">Key features</h4>
          <ul className="mt-3 space-y-2">
            {project.points.map((p) => (
              <li key={p} className="body flex gap-3 text-[16px] leading-6">
                <span className="font-heading text-pink" aria-hidden>
                  →
                </span>
                {p}
              </li>
            ))}
          </ul>

          <h4 className="label mt-6">Tech stack</h4>
          <ul className="mt-3 flex flex-wrap gap-2">
            {project.stack.map((t) => (
              <li key={t} className="label border-[2px] border-ink px-2 py-1 text-[12px]">
                {t}
              </li>
            ))}
          </ul>

          {(project.code || project.live) && (
            <div className="mt-6 flex flex-wrap gap-3 border-t-[3px] border-ink pt-5">
              {project.code && (
                <a href={project.code} target="_blank" rel="noreferrer" className="btn bg-ink text-paper">
                  GitHub repo <ExternalIcon />
                </a>
              )}
              {project.live && (
                <a href={project.live} target="_blank" rel="noreferrer" className="btn">
                  Live demo <ExternalIcon />
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 border-t-[3px] border-ink px-4 py-3">
        <p className="label truncate text-ink-muted">Portfolio showcase // Sao Kuntisa</p>
        <button type="button" onClick={onClose} className="btn bg-pink px-4 py-2 text-[14px]">
          Close
        </button>
      </div>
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

      {open && <Viewer project={open} onClose={() => setOpen(null)} />}
    </>
  );
}
