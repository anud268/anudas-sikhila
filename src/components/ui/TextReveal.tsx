import { useLayoutEffect, useRef } from "react";
import { gsap } from "../../lib/gsap";

type TextRevealProps = {
  text: string;
  className?: string;
  delay?: number;
};

export default function TextReveal({ text, className, delay = 0 }: TextRevealProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(el.querySelectorAll("[data-w]"), {
        yPercent: 115,
        duration: 1.15,
        delay,
        stagger: 0.045,
        ease: "power4.out",
        scrollTrigger: { trigger: el, start: "top 92%" },
      });
    });
    return () => mm.revert();
  }, [text, delay]);

  const words = text.split(" ");

  return (
    <span ref={ref} className={className}>
      {words.map((word, i) => (
        <span key={i}>
          <span className="-mx-[0.06em] inline-block overflow-hidden pb-[0.18em] -mb-[0.18em] pr-[0.08em]">
            <span data-w className="inline-block will-change-transform">
              {word}
            </span>
          </span>
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </span>
  );
}
