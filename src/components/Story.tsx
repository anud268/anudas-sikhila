import { useLayoutEffect, useRef } from "react";
import { gsap } from "../lib/gsap";
import { useParallax } from "../hooks/useParallax";
import Reveal from "./ui/Reveal";
import SectionHead from "./ui/SectionHead";
import { useWeddingImages } from "../lib/useWeddingImages";

type figureProps = {
  src: string;
  alt: string;
  caption: string;
  index: string;
  className?: string;
  aspect?: string;
  strength?: number;
};

function StoryImage({
  src,
  alt,
  caption,
  index,
  className,
  aspect = "aspect-[3/4]",
  strength = 9,
}: figureProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  useParallax(imgRef, strength);

  return (
    <figure className={className}>
      <Reveal y={44}>
        <div data-parallax className={`mat mat-lift ${aspect}`}>
          <div className="mat-img h-full w-full">
            <img ref={imgRef} src={src} alt={alt} loading="lazy" className="h-full w-full object-cover" />
          </div>
        </div>
      </Reveal>
      <Reveal delay={0.15}>
        <figcaption className="mt-5 flex items-center gap-3 font-sans text-[10px] uppercase tracking-[0.35em] text-mid">
          <span className="font-sans text-[10px] tracking-[0.2em] text-champagne-deep">{index}</span>
          <span className="h-px w-6 bg-champagne-deep/50" />
          {caption}
        </figcaption>
      </Reveal>
    </figure>
  );
}

export default function Story() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const timeline = timelineRef.current;
    const line = lineRef.current;
    if (!timeline || !line) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        line,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: timeline, start: "top 72%", end: "bottom 60%", scrub: 0.5 },
        }
      );
    });
    return () => mm.revert();
  }, []);

  const { images, quote, quote2 } = useWeddingImages().story;

  return (
    <section id="story" className="bg-off px-5 py-24 md:px-10 md:py-36 lg:px-16">
      <div className="mx-auto max-w-[1500px]">
        <SectionHead index="I" label="Our Story" title="The road to forever" className="max-w-4xl" />

        <div className="mt-16 grid gap-x-10 gap-y-16 md:mt-24 md:grid-cols-12 md:items-center">
          <StoryImage
            index="01"
            src={images.first.src}
            alt={images.first.alt}
            caption={images.first.caption}
            className="md:col-span-6 lg:col-span-5"
            aspect="aspect-[4/3] md:aspect-[3/4]"
          />

          <div className="md:col-span-6 lg:col-span-6 lg:col-start-7">
            <Reveal>
              <blockquote className="font-serif text-[clamp(1.7rem,3.4vw,2.7rem)] italic leading-[1.3] text-ink">
                <span className="text-champagne-deep">“</span>
                {quote}
                <span className="text-champagne-deep">”</span>
              </blockquote>
              
            </Reveal>
          </div>

          <StoryImage
            index="02"
            src={images.second.src}
            alt={images.second.alt}
            caption={images.second.caption}
            className="md:col-span-12"
            aspect="aspect-[16/10] md:aspect-[21/9]"
            strength={7}
          />
              <blockquote className="font-serif text-[clamp(1.7rem,3.4vw,2.7rem)] italic leading-[1.3] text-ink sm:w-100 md:w-100 lg:w-100 xl:w-150 ">
                <span className="text-champagne-deep">“</span>
                {quote2}
                <span className="text-champagne-deep">”</span>
              </blockquote>

          <StoryImage
            index="03"
            src={images.third.src}
            alt={images.third.alt}
            caption={images.third.caption}
            className="md:col-span-5 md:col-start-8 md:mt-10"
            aspect="aspect-[4/3] md:aspect-[3/4]"
          />
        </div>

        
      </div>
    </section>
  );
}
