import { useState } from "react";
import { ArrowUp, Check, Link2,  } from "lucide-react";
import { useScroll } from "../lib/scroll";
import { WEDDING } from "../data/wedding";

export default function Footer() {
  const scroll = useScroll();
  const [copied, setCopied] = useState(false);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const shareText = encodeURIComponent(
    "Join us for the wedding of Anudas & Sikhila — Muhurtham on 10 February 2027, 9:00 AM at Guruvayoor Temple; Reception on 14 February 2027, 11:00 AM at Krishnasree Auditorium, Para, Elappully, Palakkad."
  );
  const pageUrl = typeof window !== "undefined" ? encodeURIComponent(window.location.href) : "";

  const iconBtn =
    "flex size-11 items-center justify-center rounded-full border border-fog/20 text-fog/70 transition-all duration-500 hover:-translate-y-1 hover:border-fog hover:bg-fog hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fog/50";

  return (
    <footer className="relative overflow-hidden border-t border-fog/10 bg-coal px-5 pb-8 pt-20 text-off md:pt-28">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-[22rem] w-[40rem] -translate-x-1/2 rounded-full bg-champagne/[0.05] blur-[130px]"
      />
      <div className="relative mx-auto flex max-w-3xl flex-col items-center text-center">
        <p className="font-display text-4xl leading-none md:text-6xl">
          A
          <span className="mx-3 inline bg-gradient-to-b from-champagne to-champagne-deep bg-clip-text font-serif italic text-transparent">
            &amp;
          </span>
          S
        </p>
        <p className="mt-7 font-sans text-[10px] uppercase tracking-[0.4em] text-fog/60">
          Muhurtham · The 10th of February 2027 · Kerala
        </p>
        <div className="mt-7 flex items-center gap-3">
          <span className="h-px w-16 bg-champagne/40" />
          <span className="size-1.5 rotate-45 bg-champagne/70" />
          <span className="h-px w-16 bg-champagne/40" />
        </div>
        <p className="mt-9 font-display text-xl italic text-off">{WEDDING.hashtag}</p>

        <div className="mt-11 flex items-center gap-3">
          <a
            href={`https://wa.me/?text=${shareText}%20${pageUrl}`}
            target="_blank"
            rel="noreferrer"
            aria-label="Share on WhatsApp"
            data-cursor="hover"
            className={iconBtn}
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
            </svg>
          </a>
          {/* <a
            href="https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fanudassikhila.wedding"
            target="_blank"
            rel="noreferrer"
            aria-label="Share on Facebook"
            data-cursor="hover"
            className={iconBtn}
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M14 3h-2.5A3.5 3.5 0 0 0 8 6.5V10H6v3h2v8h3v-8h2.5l.5-3H11V6.8a.8.8 0 0 1 .8-.8H14V3z" />
            </svg>
          </a>
          <a
            href={`mailto:?subject=Anudas%20weds%20Sikhila%20%C2%B7%2010%20%26%2014%20February%202027&body=${shareText}%20${pageUrl}`}
            aria-label="Share by email"
            data-cursor="hover"
            className={iconBtn}
          >
            <Mail size={16} strokeWidth={1.5} />
          </a> */}
          <button
            onClick={copyLink}
            aria-label="Copy page link"
            data-cursor="hover"
            className={iconBtn}
          >
            {copied ? <Check size={16} strokeWidth={1.5} className="text-off" /> : <Link2 size={16} strokeWidth={1.5} />}
          </button>
        </div>

        <p
          aria-hidden
          className="pointer-events-none mt-16 select-none whitespace-nowrap font-serif text-[clamp(2.2rem,9vw,8rem)] italic leading-none text-fog/[0.07]"
        >
          Anudas &amp; Sikhila
        </p>
      </div>

      <div className="relative mx-auto mt-8 max-w-5xl">
        <div className="h-px w-full bg-fog/10" />
        <div className="flex w-full flex-wrap items-center justify-between gap-4 py-6 font-sans text-[9px] uppercase tracking-[0.3em] text-fog/35">
          <span>With love · Two families, one celebration</span>
          <button
            onClick={() => {
              scroll.start();
              scroll.scrollTo(0);
            }}
            aria-label="Back to top"
            data-cursor="hover"
            className="flex size-9 items-center justify-center rounded-full border border-fog/15 text-fog/50 transition-all duration-500 hover:-translate-y-1 hover:border-fog hover:text-fog"
          >
            <ArrowUp size={14} strokeWidth={1.5} />
          </button>
          <span>Crafted at home · MMXXVI</span>
        </div>
      </div>
    </footer>
  );
}
