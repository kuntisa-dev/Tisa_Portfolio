import { projects } from "@/lib/content";
import { ProjectGallery } from "./project-gallery";
import { SectionTitle } from "./section-title";

export function Trophy({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.75" strokeLinecap="square" className="shrink-0" aria-hidden>
      <path d="M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v4M8 20h8" />
    </svg>
  );
}

export function Work() {
  return (
    <section id="work" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-24">
      <SectionTitle index="04" en="Selected Work" km="ស្នាដៃ" accent="yellow" />
      <ProjectGallery projects={projects} />
    </section>
  );
}
