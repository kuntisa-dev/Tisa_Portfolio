"use client";

import { useEffect, useState } from "react";

export const links = [
  { href: "#top", label: "Home" },
  { href: "#about", label: "About me" },
  { href: "#work", label: "Project" },
  { href: "#contact", label: "Contact" },
];

// Page sections in order, and which menu link each one belongs to.
const sections: [id: string, link: string][] = [
  ["top", "#top"],
  ["about", "#about"],
  ["awards", "#about"],
  ["skills", "#about"],
  ["work", "#work"],
  ["contact", "#contact"],
];

function currentLink() {
  // At the very bottom the contact block may never reach the trigger line.
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) return "#contact";
  const line = window.scrollY + window.innerHeight * 0.35;
  let active = "#top";
  for (const [id, link] of sections) {
    const el = document.getElementById(id);
    if (el && el.offsetTop <= line) active = link;
  }
  return active;
}

export function NavLinks({ variant }: { variant: "desktop" | "mobile" }) {
  const [active, setActive] = useState("#top");

  useEffect(() => {
    // Both menus are mounted, but only the visible one needs section offsets.
    const desktop = matchMedia("(min-width: 48rem)");
    let frame = 0;
    const update = () => {
      if (frame || desktop.matches !== (variant === "desktop")) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        setActive(currentLink());
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [variant]);

  const base =
    variant === "desktop"
      ? "ticket-link label block px-3 py-2"
      : "ticket-link label block px-1.5 py-1 text-[11px] min-[375px]:px-2 min-[375px]:text-[12px]";

  return links.map((l) => (
    <li key={l.href}>
      <a href={l.href} aria-current={active === l.href ? "location" : undefined} className={base}>
        {l.label}
      </a>
    </li>
  ));
}
