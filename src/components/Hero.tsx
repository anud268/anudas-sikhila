import { useLayoutEffect, useRef } from "react";
import { gsap } from "../lib/gsap";
import { useParallax } from "../hooks/useParallax";
import { WEDDING } from "../data/wedding";
import { useWeddingImages } from "../lib/useWeddingImages";
import { MapPin } from "lucide-react";

export default function Hero({ ready }: { ready: boolean }) {
  const wedding = useWeddingImages();
  const sectionRef = useRef<HTMLElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  useParallax(imgRef, 5, 1.15);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const content = contentRef.current;
    if (!section || !content) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const scrub = gsap.to(content, {
      yPercent: -8,
      ease: "none",
      scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: true },
    });
    return () => {
      scrub.scrollTrigger?.kill();
      scrub.kill();
    };
  }, []);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || !ready) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
      tl.from(imgRef.current, { scale: 1.3, duration: 2.6, ease: "expo.out" }, 0)
        .from(".hero-fade", { autoAlpha: 0, duration: 1.2, stagger: 0.14 }, 0.35)
        .from(".hero-word", { yPercent: 120, duration: 1.35, stagger: 0.1 }, 0.5)
        .from(".hero-line", { scaleX: 0, transformOrigin: "left center", duration: 1.2, ease: "power2.inOut" }, 1.15)
        .from(".hero-bar", { autoAlpha: 0, y: 24, duration: 1, stagger: 0.12 }, 1.3);
    }, section);
    return () => ctx.revert();
  }, [ready]);

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative h-svh min-h-[620px] w-full overflow-hidden bg-ink text-off"
    >
      <div data-parallax className="absolute inset-0">
        <picture>
          <source
            media="(min-width: 768px)"
            srcSet={wedding.herolap.src}
          />
          <img
            ref={imgRef}
            src={wedding.hero.src}
            alt={wedding.hero.alt}
            fetchPriority="high"
            className="h-full w-full object-cover"
          />
        </picture>
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/10 to-black/85" />
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_10%,transparent_55%,rgba(0,0,0,0.45)_100%)]" />
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/40 to-transparent" />

      <div
        ref={contentRef}
        className="relative z-10 mx-auto flex h-full max-w-[1500px] flex-col justify-end px-5 pb-32 md:px-10 md:pb-24"
      >
        <div className="hero-fade mb-5 flex items-center gap-4 md:mb-7">
          <span className="h-px w-10 bg-champagne/70 md:w-14" />
          <p className="font-sans text-[10px] uppercase tracking-[0.5em] text-champagne">
            The wedding celebration of
          </p>
        </div>
        {/* <p className="hero-fade mb-4 font-serif text-lg italic text-fog/80 md:mb-6 md:text-2xl">
          A love story, in black &amp; white.
        </p> */}
        <h1 className="font-display leading-[0.94]">
          <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em]">
            <span className="hero-word inline-block text-[clamp(4.2rem,14.5vw,12rem)] font-medium text-white">
              {WEDDING.names.groom}
            </span>
          </span>
          <span className="mt-1 flex items-start gap-6 md:mt-2 md:gap-10">
            <span className="overflow-hidden pb-[0.18em]">
              <span className="hero-word inline-block bg-gradient-to-b from-champagne to-champagne-deep bg-clip-text font-serif text-[clamp(2.2rem,5.5vw,4.8rem)] italic leading-none text-transparent">
                &amp;
              </span>
            </span>
            <span className="flex-1 overflow-hidden text-right">
              <span className="hero-word inline-block text-[clamp(4.2rem,14.5vw,12rem)] font-medium text-white">
                {WEDDING.names.bride}
              </span>
            </span>
          </span>
        </h1>
        <div className="hero-line mt-8 h-px w-full max-w-2xl bg-gradient-to-r from-champagne/80 via-fog/30 to-transparent md:mt-12" />
      </div>

      <div className="hero-bar absolute bottom-6 left-5 z-10 flex items-end gap-6 md:bottom-8 md:left-10">
        {WEDDING.events.map((event, ) => (
                    <div key={event.id}  className="h-full">
              <a data-cursor="hover"
                href={event.mapUrl}
                target="_blank"
                rel="noreferrer">
                        <div className="float-soft rounded-2xl border border-fog/25 bg-black/35 px-5 pb-4 pt-3 text-center shadow-[0_18px_40px_-18px_rgba(0,0,0,0.7)] backdrop-blur-md">
                          <span className="block font-sans text-[9px] uppercase tracking-[0.4em] text-fog">{event.name}</span>
                          <span className="my-2 block font-display text-3xl leading-none text-white ml-8"><MapPin /></span>
                          <span className="mx-auto mb-2 block h-px w-6 bg-champagne/60" />
                          <span className="block font-sans text-[9px] uppercase tracking-[0.4em] text-fog/70">{event.dateLabel}</span>
                        </div>
                      </a>
                    </div>))}


        
        {/* <a href="#details">
          <div className="float-soft rounded-2xl border border-fog/25 bg-black/35 px-5 pb-4 pt-3 text-center shadow-[0_18px_40px_-18px_rgba(0,0,0,0.7)] backdrop-blur-md">
            <span className="block font-sans text-[9px] uppercase tracking-[0.4em] text-fog">Reception</span>
            <span className="my-2 block font-display text-3xl leading-none text-white ml-8"><MapPin /></span>
            <span className="mx-auto mb-2 block h-px w-6 bg-champagne/60" />
            <span className="block font-sans text-[9px] uppercase tracking-[0.4em] text-fog/70">14 Feb 2027</span>
          </div>
        </a> */}
        <p className="hidden max-w-[15rem] pb-1 font-serif text-lg italic leading-relaxed text-fog/75 lg:block">
          Muhurtham on the 10th · Reception on the 14th.
        </p>
      </div>

      <div className="hero-bar absolute bottom-7 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex">
        <span className="font-sans text-[9px] uppercase tracking-[0.45em] text-fog/60">Scroll</span>
        <span className="relative h-10 w-px overflow-hidden bg-fog/20">
          <span className="scroll-dot absolute left-0 top-0 h-2.5 w-px bg-champagne" />
        </span>
      </div>

      <p className="hero-bar absolute bottom-8 right-8 z-10 hidden [writing-mode:vertical-rl] font-sans text-[9px] uppercase tracking-[0.45em] text-fog/55 lg:block">
        Guruvayoor · Elappully · Kerala
      </p>
    </section>
  );
}
