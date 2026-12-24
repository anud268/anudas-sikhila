import { useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { gsap } from "../lib/gsap";
import SectionHead from "./ui/SectionHead";
import Lightbox from "./Lightbox";
import { useWeddingImages } from "../lib/useWeddingImages";
import type { GalleryItem } from "../data/wedding";

const FRAME_HEIGHTS = ["h-[54vh] lg:h-[50vh]", "h-[44vh] lg:h-[38vh]", "h-[62vh] lg:h-[58vh]"];

function Frame({ item, index, onOpen }: { item: GalleryItem; index: number; onOpen: () => void }) {
  return (
    <button
      data-cursor="view"
      onClick={onOpen}
      aria-label={`Open photograph: ${item.caption}`}
      className="g-frame group flex w-[80vw] shrink-0 snap-center flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne-deep sm:w-[58vw] lg:w-[30vw] xl:w-[26vw]"
    >
      <div className={`mat mat-lift w-full ${FRAME_HEIGHTS[index % 3]}`}>
        <div className="mat-img h-full w-full">
          <img
            src={item.src}
            alt={item.alt}
            loading="lazy"
            className="h-full w-full object-cover"
          />
          <span className="absolute left-3 top-3 rounded-full border border-white/25 bg-black/35 px-3 py-1.5 font-sans text-[9px] tracking-[0.35em] text-white/90 backdrop-blur-sm">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="absolute inset-x-4 bottom-4 h-px origin-left scale-x-0 bg-gradient-to-r from-champagne to-transparent transition-transform duration-700 ease-out group-hover:scale-x-100" />
        </div>
      </div>
      <span className="mt-4 flex items-center justify-between gap-4">
        <span className="font-serif text-lg italic text-ink">{item.caption}</span>
        <span className="h-px w-8 shrink-0 bg-ink/20 transition-all duration-500 group-hover:w-12 group-hover:bg-champagne-deep" />
      </span>
    </button>
  );
}

export default function Gallery() {
  const wedding = useWeddingImages();
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState<number | null>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const tween = gsap.to(track, {
        x: () => -(track.scrollWidth - window.innerWidth + 40),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${track.scrollWidth - window.innerWidth + 40}`,
          scrub: 0.65,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
        onUpdate: function () {
          if (progressRef.current) {
            progressRef.current.style.transform = `scaleX(${this.progress})`;
          }
        },
      });
      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });
    mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
      const frames = gsap.utils.toArray<HTMLElement>(".g-frame");
      frames.forEach((frame) => {
        gsap.from(frame.querySelector("img"), {
          autoAlpha: 0,
          duration: 1.15,
          ease: "power3.out",
          scrollTrigger: { trigger: frame, start: "top 95%" },
        });
      });
    });
    return () => mm.revert();
    // Re-run when the fetched gallery replaces the defaults, so the pinned
    // horizontal scroll distance (and mobile reveal) covers every image
    // returned by /api/images — not just the ones present on first render.
  }, [wedding.gallery]);

  return (
    <section
      ref={sectionRef}
      id="gallery"
      className="relative overflow-hidden bg-off lg:min-h-svh"
    >
      <div className="flex flex-col justify-center py-20 md:py-28 lg:h-svh lg:py-0">
        <div className="mx-auto flex w-full max-w-[1500px] flex-wrap items-end justify-between gap-6 px-5 lg:px-16">
          <SectionHead index="III" label="Frames" title="Our favourite frames" />
          <p className="hidden pb-2 font-serif text-lg italic text-mid lg:block">
            Drag through the reel.
          </p>
        </div>

        <div
          ref={trackRef}
          className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto px-5 will-change-transform md:gap-9 md:px-10 lg:mt-10 lg:overflow-visible lg:px-16 grayscale"
        >
          {wedding.gallery.map((item, i) => (
            <Frame key={item.src} item={item} index={i} onOpen={() => setActive(i)} />
          ))}
        </div>

        <div aria-hidden className="mx-auto mt-10 hidden w-full max-w-[1500px] px-16 lg:block">
          <div className="relative h-px w-full bg-ink/10">
            <span
              ref={progressRef}
              className="absolute left-0 top-0 block h-px w-full origin-left scale-x-0 bg-champagne-deep"
            />
          </div>
        </div>
      </div>

      <AnimatePresence>
        {active !== null && (
          <Lightbox
            items={wedding.gallery}
            index={active}
            onClose={() => setActive(null)}
            onSelect={setActive}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
