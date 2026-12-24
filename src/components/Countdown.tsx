import { Fragment } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import SectionHead from "./ui/SectionHead";
import { useCountdown } from "../hooks/useCountdown";
import { WEDDING } from "../data/wedding";
import { EASE_EXPO } from "../lib/motion";

function Cell({ value, label }: { value: number; label: string }) {
  const reduced = !!useReducedMotion();
  const shown = String(value).padStart(2, "0");
  return (
    <div className="group flex flex-1 flex-col items-center gap-4 rounded-[1.5rem] border border-ink/10 bg-white/80 px-2 py-8 shadow-[var(--shadow-frame)] backdrop-blur-sm transition-colors duration-700 hover:border-champagne/50 sm:gap-5 md:px-4 md:py-10">
      <span className="relative flex h-[1em] w-full items-end justify-center overflow-hidden font-display text-[clamp(2.4rem,9vw,6.5rem)] leading-[0.9] text-ink">
        {reduced ? (
          <span className="inline-block">{shown}</span>
        ) : (
          <AnimatePresence initial={false}>
            <motion.span
              key={shown}
              initial={{ y: "42%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              exit={{ y: "-42%", opacity: 0 }}
              transition={{ duration: 0.5, ease: EASE_EXPO }}
              className="absolute inset-0 flex items-center justify-center"
            >
              {shown}
            </motion.span>
          </AnimatePresence>
        )}
      </span>
      <span className="font-sans text-[9px] uppercase tracking-[0.45em] text-mid">{label}</span>
      <span className="h-px w-8 bg-champagne-deep/50 transition-all duration-500 group-hover:w-12" />
    </div>
  );
}

function Divider() {
  return (
    <span aria-hidden className="hidden w-8 shrink-0 items-center justify-center sm:flex">
      <span className="size-1.5 rotate-45 bg-champagne/70" />
    </span>
  );
}

export default function Countdown() {
  const { days, hours, minutes, seconds, done } = useCountdown(WEDDING.dateIso);
  const cells = [
    { value: days, label: "Days" },
    { value: hours, label: "Hours" },
    { value: minutes, label: "Minutes" },
    { value: seconds, label: "Seconds" },
  ];

  return (
    <section id="countdown" className="relative overflow-hidden bg-off py-28 text-ink md:py-40">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-champagne/15 blur-[150px]"
      />
      <div className="relative mx-auto max-w-6xl px-5 text-center">
        <SectionHead
          index="V"
          label="The Countdown"
          title={done ? "Forever has begun" : "And then, forever"}
          align="center"
        />
        <div className="mt-16 flex items-stretch md:mt-24">
          {cells.map((cell, i) => (
            <Fragment key={cell.label}>
              {i > 0 && <Divider />}
              <Cell value={cell.value} label={cell.label} />
            </Fragment>
          ))}
        </div>
        <p className="mt-16 font-serif text-lg italic text-mid md:mt-20">
          Muhurtham · Guruvayoor —{" "}
          <span className="text-champagne-deep">{WEDDING.hashtag}</span>
        </p>
      </div>
    </section>
  );
}
