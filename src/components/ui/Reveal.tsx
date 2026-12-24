import { useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap } from "../../lib/gsap";

type RevealProps = {
  children: ReactNode;
  y?: number;
  delay?: number;
  className?: string;
};

export default function Reveal({ children, y = 32, delay = 0, className }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(el, {
        y,
        autoAlpha: 0,
        duration: 1.1,
        delay,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 90%" },
      });
    });
    return () => mm.revert();
  }, [y, delay]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
