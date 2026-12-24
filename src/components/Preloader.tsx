import { useEffect, useRef } from "react";
import { gsap } from "../lib/gsap";

export default function Preloader({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const timeout = window.setTimeout(() => doneRef.current(), 350);
      return () => window.clearTimeout(timeout);
    }
    const ctx = gsap.context(() => {
      const counter = { n: 0 };
      const tl = gsap.timeline({ onComplete: () => doneRef.current() });
      tl.from(".pl-tag", { autoAlpha: 0, duration: 0.8 }, 0.1)
        .from(".pl-mark", { autoAlpha: 0, y: 30, duration: 1, ease: "power3.out" }, 0.2)
        .from(".pl-rule", { scaleX: 0, duration: 1.1, ease: "power2.inOut" }, 0.5)
        .from(".pl-word", { yPercent: 118, duration: 0.9, stagger: 0.11, ease: "power4.out" }, 0.7)
        .from(".pl-date", { autoAlpha: 0, y: 14, duration: 0.9 }, 1.35)
        .to(
          counter,
          {
            n: 100,
            duration: 1.7,
            ease: "power2.inOut",
            onUpdate: () => {
              const node = el.querySelector(".pl-count");
              if (node) node.textContent = String(Math.floor(counter.n)).padStart(3, "0");
            },
          },
          0.5
        )
        .to(".pl-inner", { autoAlpha: 0, y: -18, duration: 0.55, ease: "power2.in" }, "+=0.4")
        .to(el, { yPercent: -100, duration: 1, ease: "expo.inOut" }, "-=0.2");
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={ref}
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-ink text-off"
      aria-hidden
    >
      <div className="pl-inner flex flex-col items-center px-6 text-center">
        <p className="pl-tag font-sans text-[9px] uppercase tracking-[0.55em] text-mid">
          Presented in black &amp; white
        </p>
        <span className="pl-mark mt-8 font-display text-5xl leading-none text-off md:text-7xl">
          A<span className="mx-3 bg-gradient-to-b from-champagne to-champagne-deep bg-clip-text font-serif italic text-transparent">&amp;</span>S
        </span>
        <span className="pl-rule mt-9 h-px w-28 origin-left bg-champagne/60 md:w-40" />
        <p className="mt-9 overflow-hidden font-sans text-[11px] uppercase tracking-[0.5em]">
          <span className="pl-word inline-block">Anudas</span>{" "}
          <span className="pl-word inline-block text-fog/50">×</span>{" "}
          <span className="pl-word inline-block">Sikhila</span>
        </p>
        <p className="pl-date mt-5 font-serif text-lg italic text-fog/60">
          The tenth of February, twenty twenty-seven
        </p>
      </div>
      <span className="pl-count absolute bottom-8 right-8 font-sans text-[11px] tracking-[0.3em] text-fog/40">
        000
      </span>
      <span className="absolute bottom-8 left-8 font-sans text-[10px] uppercase tracking-[0.35em] text-mid/60">
        February 2027 · Kerala
      </span>
    </div>
  );
}
