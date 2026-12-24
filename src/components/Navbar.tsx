import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useScroll } from "../lib/scroll";
import { EASE_EXPO } from "../lib/motion";
import { WEDDING } from "../data/wedding";

const LINKS = [
  { label: "Our Story", href: "#story" },
  { label: "The Couple", href: "#couple" },
  { label: "Frames", href: "#gallery" },
  { label: "Details", href: "#details" },
  { label: "Countdown", href: "#countdown" },
];

export default function Navbar({ ready }: { ready: boolean }) {
  const scroll = useScroll();
  const [open, setOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    const hide = () => setLightboxOpen(true);
    const show = () => setLightboxOpen(false);
    window.addEventListener("lb-open", hide);
    window.addEventListener("lb-close", show);
    return () => {
      window.removeEventListener("lb-open", hide);
      window.removeEventListener("lb-close", show);
    };
  }, []);

  useEffect(() => {
    if (ready) scroll.start();
    else scroll.stop();
  }, [ready, scroll]);

  useEffect(() => {
    if (open) scroll.stop();
    else scroll.start();
  }, [open, scroll]);

  const go = (href: string) => {
    scroll.start();
    scroll.scrollTo(href);
    setOpen(false);
  };

  return (
    <>
      <motion.header
        initial={{ y: -70, opacity: 0 }}
        animate={ready ? { y: 0, opacity: lightboxOpen ? 0 : 1 } : {}}
        transition={{ delay: 0.9, duration: 1, ease: EASE_EXPO }}
        className="fixed inset-x-0 top-0 z-[80] mix-blend-difference text-white"
      >
        <div className="mx-auto flex h-16 max-w-[1500px] items-center justify-between px-5 md:h-20 md:px-10">
          <button
            data-cursor="hover"
            onClick={() => {
              scroll.start();
              scroll.scrollTo(0);
            }}
            className="font-display text-xl tracking-[0.08em]"
            aria-label="Back to top"
          >
            S<span className="mx-1 text-white/50">&</span>A
          </button>

          <nav className="hidden items-center gap-9 lg:flex" aria-label="Primary">
            {LINKS.map((link) => (
              <button
                key={link.href}
                data-cursor="hover"
                onClick={() => go(link.href)}
                className="group relative font-sans text-[10px] uppercase tracking-[0.35em] opacity-80 transition-opacity hover:opacity-100"
              >
                {link.label}
                <span className="absolute -bottom-1.5 left-0 h-px w-full origin-left scale-x-0 bg-white transition-transform duration-500 group-hover:scale-x-100" />
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              className="inline-flex p-2 lg:hidden"
              onClick={() => setOpen((o) => !o)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              data-cursor="hover"
            >
              {open ? <X className="size-5" strokeWidth={1.5} /> : <Menu className="size-5" strokeWidth={1.5} />}
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="fixed inset-0 z-[70] flex flex-col justify-center bg-coal px-8 lg:hidden"
            aria-label="Mobile menu"
          >
            <nav className="flex flex-col">
              {LINKS.map((link, i) => (
                <motion.button
                  key={link.href}
                  initial={{ y: 36, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 18, opacity: 0 }}
                  transition={{ delay: 0.1 + i * 0.07, duration: 0.6, ease: EASE_EXPO }}
                  onClick={() => go(link.href)}
                  className="flex items-baseline justify-between border-b border-fog/10 py-6 text-left font-serif text-4xl italic text-off"
                >
                  {link.label}
                  <span className="font-sans text-[9px] uppercase not-italic tracking-[0.35em] text-champagne">
                    0{i + 1}
                  </span>
                </motion.button>
              ))}
            </nav>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.55 }}
              className="mt-12 font-sans text-[10px] uppercase tracking-[0.4em] text-fog/50"
            >
              {WEDDING.hashtag} · 10 &amp; 14 · 02 · 2027
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
