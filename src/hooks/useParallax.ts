import { useLayoutEffect, type RefObject } from "react";
import { gsap } from "../lib/gsap";

export function useParallax(
  ref: RefObject<HTMLElement | null>,
  strength = 8,
  scale = 1.18
) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const frame = (el.closest("[data-parallax]") as HTMLElement | null) ?? el;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        el,
        { yPercent: -strength, scale },
        {
          yPercent: strength,
          scale,
          ease: "none",
          scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true },
        }
      );
    });
    return () => mm.revert();
  }, [ref, strength, scale]);
}
