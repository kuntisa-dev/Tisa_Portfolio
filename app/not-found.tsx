import Link from "next/link";
import type { CSSProperties } from "react";
import { OldPhoto, SampeahSticker } from "@/components/khmer-decor";

// A broken link: an airmail postcard stamped "return to sender", with Tisa apologising with a sampeah,
// and two old temple snapshots tucked behind it on wide screens.
export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-16" style={{ "--page-ink": "var(--ink)" } as CSSProperties}>
      <div className="relative w-full max-w-2xl">
        <OldPhoto photo="bengMealea" className="-top-24 -left-48 hidden rotate-[-9deg] xl:block" />
        <OldPhoto photo="bayon" className="-right-40 -bottom-16 hidden rotate-[7deg] xl:block" />
        <div className="postcard relative p-8 pb-0 sm:p-12 sm:pb-0">
          <p className="label tag absolute -top-4 left-6 bg-surface">404 · Not found</p>
          <svg className="lost-stamp" viewBox="0 0 160 70" aria-hidden>
            <rect x="3" y="3" width="154" height="64" rx="6" fill="none" stroke="currentColor" strokeWidth="4" />
            <text x="80" y="31" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="15" fontWeight="700" fill="currentColor" letterSpacing="1.5">
              RETURN TO
            </text>
            <text x="80" y="52" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="15" fontWeight="700" fill="currentColor" letterSpacing="1.5">
              SENDER
            </text>
          </svg>
          <div className="grid items-end gap-6 sm:grid-cols-[1fr_auto]">
            <div className="pb-8 sm:pb-12">
              <p lang="km" className="body-khmer text-[20px]">
                សុំទោស
              </p>
              <h1 className="mt-2 font-heading text-[clamp(32px,7vw,56px)] leading-[0.95] uppercase">This page got lost in the mail.</h1>
              <p className="body mt-5">The link may be old or mistyped. Everything else is right where it should be.</p>
              <Link href="/" className="btn postcard-email mt-7">
                Back to home <span aria-hidden>→</span>
              </Link>
            </div>
            {/* stands on the postcard's bottom edge */}
            <SampeahSticker className="mx-auto w-[130px] sm:w-[150px]" />
          </div>
        </div>
      </div>
    </main>
  );
}
