import { profile } from "@/lib/content";
import { Logo } from "./logo";
import { NavLinks } from "./nav-links";
import { ThemeToggle } from "./theme-toggle";

// The menu is an old train ticket: the logo on the left stub, the links in the middle, the buttons on the right
// stub, with tear lines and notches between them (on phones, one tear line between the two rows).
export function Nav() {
  return (
    <header className="ticket-wrap sticky top-0 z-50 px-3 pt-2 sm:px-6 sm:pt-4">
      <nav aria-label="Main" className="ticket mx-auto max-w-6xl">
        <a href="#top" aria-label="Tisa, back to top" className="ticket-stub">
          <Logo />
          <span className="ticket-admit" aria-hidden>
            Admit one
          </span>
        </a>
        <ul className="ticket-links hidden md:flex">
          <NavLinks variant="desktop" />
        </ul>
        <div className="ticket-stub-end">
          <ThemeToggle />
          <a href={profile.cv} download className="ticket-btn">
            Download CV
          </a>
        </div>
        <ul className="ticket-links-mobile flex md:hidden">
          <NavLinks variant="mobile" />
        </ul>
      </nav>
    </header>
  );
}
