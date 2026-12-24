import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { EASE_EXPO } from "../lib/motion";
import { useScroll } from "../lib/scroll";
import type { GalleryItem } from "../data/wedding";

type LightboxProps = {
  items: GalleryItem[];
  index: number;
  onClose: () => void;
  onSelect: (i: number) => void;
};

export default function Lightbox({ items, index, onClose, onSelect }: LightboxProps) {
  const [dir, setDir] = useState(1);
  const item = items[index];
  const scroll = useScroll();

  useEffect(() => {
    scroll.stop();
    window.dispatchEvent(new Event("lb-open"));
    return () => {
      scroll.start();
      window.dispatchEvent(new Event("lb-close"));
    };
  }, [scroll]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") {
        setDir(1);
        onSelect((index + 1) % items.length);
      }
      if (e.key === "ArrowLeft") {
        setDir(-1);
        onSelect((index - 1 + items.length) % items.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, items.length, onClose, onSelect]);

  const go = (d: number) => {
    setDir(d);
    onSelect(((index + d) % items.length + items.length) % items.length);
  };

  const navBtn =
    "absolute top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-fog/25 text-fog transition-colors duration-300 hover:bg-fog hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fog/50";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      role="dialog"
      aria-modal="true"
      aria-label="Wedding gallery viewer"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[150] flex flex-col bg-black/95 backdrop-blur-sm"
    >
      <div className="flex items-center justify-between px-5 py-5 md:px-8">
        <span className="rounded-full border border-fog/15 px-4 py-2 font-sans text-[10px] uppercase tracking-[0.35em] text-fog/60">
          {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
        </span>
        <button
          onClick={onClose}
          data-cursor="hover"
          aria-label="Close gallery"
          className="flex size-10 items-center justify-center rounded-full border border-fog/25 text-fog transition-colors hover:bg-fog hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fog/50"
        >
          <X size={16} strokeWidth={1.5} />
        </button>
      </div>

      <div className="relative flex flex-1 items-center justify-center px-4 md:px-24">
        <button
          data-cursor="hover"
          onClick={() => go(-1)}
          aria-label="Previous photograph"
          className={`${navBtn} left-2 md:left-6`}
        >
          <ChevronLeft size={18} strokeWidth={1.5} />
        </button>

        <AnimatePresence mode="wait" custom={dir}>
          <motion.figure
            key={item.src}
            initial={{ opacity: 0, x: 56 * dir, scale: 0.985 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -56 * dir, scale: 0.985 }}
            transition={{ duration: 0.55, ease: EASE_EXPO }}
            className="flex max-h-full items-center justify-center"
          >
            <div className="rounded-2xl p-2.5 shadow-[0_48px_120px_-30px_rgba(0,0,0,0.9)] ring-1 ring-fog/15 backdrop-blur-sm sm:p-3">
              <img
                src={item.src}
                alt={item.alt}
                className="max-h-[68vh] w-auto max-w-full rounded-xl object-contain"
              />
            </div>
          </motion.figure>
        </AnimatePresence>

        <button
          data-cursor="hover"
          onClick={() => go(1)}
          aria-label="Next photograph"
          className={`${navBtn} right-2 md:right-6`}
        >
          <ChevronRight size={18} strokeWidth={1.5} />
        </button>
      </div>

      <p className="pb-8 pt-5 text-center font-serif text-lg italic text-fog/75">{item.caption}</p>
    </motion.div>
  );
}
