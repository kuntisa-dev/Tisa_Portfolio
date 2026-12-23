import { profile, socials } from "@/lib/content";
import { IdBadge } from "./id-badge";
import { CambodiaFlag, FlowerSticker, KbachFrieze, NagaSticker, PhotoBackdrop, ReliefBand, SampeahSticker } from "./khmer-decor";

export function Contact() {
  return (
    <section id="contact" className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-24">
      <PhotoBackdrop photo="bayon" />
      <ReliefBand className="top-1 sm:top-0" />
      <KbachFrieze className="bottom-4 sm:bottom-8" />
      {/* an airmail postcard: the message on the left, a dashed line, and the ID badge where the stamp would go */}
      <div className="postcard relative grid gap-12 p-6 sm:p-14 lg:grid-cols-[1fr_auto] lg:gap-10">
        <p className="label tag absolute -top-4 left-6 sm:left-8 bg-surface text-ink">05 · Contact</p>
        <FlowerSticker flower="lotus" className="-top-12 right-4 sm:-top-[72px] sm:right-auto sm:left-[38%]" />
        <div className="postcard-message min-w-0">
          <p lang="km" className="body-khmer text-[20px]">
            តោះធ្វើការជាមួយគ្នា
          </p>
          <h2 className="display-xl mt-3 text-[clamp(34px,9vw,96px)] uppercase lg:text-[clamp(56px,5.4vw,76px)]">
            Let&apos;s build
            <br />
            something.
          </h2>
          <p className="body mt-8 max-w-xl text-[19px] leading-[30px]">
            I&apos;m eager to join a development team, learn from real projects and contribute. Internships and junior
            roles are welcome. Say hi!
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <a href={`mailto:${profile.email}`} className="btn postcard-email w-full justify-center px-4 text-[15px] sm:w-auto sm:px-[22px] sm:text-[17px]">
              <span className="min-w-0 [overflow-wrap:anywhere]">{profile.email}</span> <span aria-hidden>→</span>
            </a>
            <a href={profile.phoneHref} className="btn btn-plain flex-1 justify-center whitespace-nowrap sm:flex-none">
              {profile.phone}
            </a>
            <a href={profile.cv} download className="btn btn-plain flex-1 justify-center whitespace-nowrap sm:flex-none">
              Download CV <span aria-hidden>↓</span>
            </a>
            {socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="btn btn-plain flex-1 justify-center sm:flex-none">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="shrink-0" aria-hidden>
                  <path d={s.logo.path} />
                </svg>
                {s.label} <span aria-hidden>↗</span>
              </a>
            ))}
          </div>

          <address className="label mt-8 not-italic">
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(profile.address)}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-start gap-2 underline-offset-4 hover:underline"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" className="mt-0.5 shrink-0" aria-hidden>
                <path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Z" />
                <circle cx="12" cy="9" r="2.5" />
              </svg>
              {profile.address}
            </a>
          </address>
        </div>

        {/* hangs from above the box on wide screens */}
        <div className="lg:-mt-[calc(3.5rem+7rem)]">
          <IdBadge />
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="relative mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t-[3px] border-ink px-4 py-8 sm:px-6">
      {/* a sampeah to say thank you, standing on the footer line, with a naga guarding the other end */}
      <SampeahSticker className="absolute right-6 bottom-full z-10 w-[84px] sm:w-[104px]" />
      <NagaSticker className="absolute left-20 bottom-full z-10 w-[72px] sm:left-32 sm:w-[96px]" />
      <p className="label">
        © {new Date().getFullYear()} {profile.name}
      </p>
      <p className="label flex items-center gap-2.5 text-ink-muted">
        Hand-pinned in Phnom Penh
        <CambodiaFlag className="box-content h-[23px] w-9 shrink-0 border-[2px] border-ink" />
      </p>
      <a href="#top" className="label tag">
        Back to top ↑
      </a>
    </footer>
  );
}
