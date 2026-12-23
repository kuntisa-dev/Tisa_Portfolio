"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { prefersLightEffects } from "./motion";

// Keep the sections server-rendered. One observer controls their looping
// decorations, including both bands of the ticker and the tags on the photo.
export function AnimatedMain({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const main = root.current!;
    main.toggleAttribute("data-light-effects", prefersLightEffects());
    const visibility = () => main.toggleAttribute("data-paused", document.hidden);
    visibility();
    document.addEventListener("visibilitychange", visibility);
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) entry.target.toggleAttribute("data-paused", !entry.isIntersecting);
    });
    main.querySelectorAll(".ticker-cross, .bob, .status-dot").forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  return <main ref={root}>{children}</main>;
}
