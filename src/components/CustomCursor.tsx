import { useEffect, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

type Mode = "idle" | "link" | "view";

export default function CustomCursor() {
  const reduced = !!useReducedMotion();
  const [fine] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches
  );
  const [mode, setMode] = useState<Mode>("idle");
  const [visible, setVisible] = useState(false);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 520, damping: 42, mass: 0.7 });
  const sy = useSpring(y, { stiffness: 520, damping: 42, mass: 0.7 });

  useEffect(() => {
    if (!fine || reduced) return;
    const move = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
    };
    const over = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest?.("[data-cursor]") as
        | HTMLElement
        | null;
      setMode(target ? ((target.dataset.cursor as Mode) ?? "idle") : "idle");
    };
    const leave = () => setVisible(false);
    window.addEventListener("mousemove", move, { passive: true });
    window.addEventListener("mouseover", over, { passive: true });
    document.documentElement.addEventListener("mouseleave", leave);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseover", over);
      document.documentElement.removeEventListener("mouseleave", leave);
    };
  }, [fine, reduced, x, y]);

  if (!fine || reduced) return null;

  const size = mode === "view" ? 74 : mode === "link" ? 44 : 9;
  const fill =
    mode === "view"
      ? "rgba(255,255,255,1)"
      : mode === "link"
        ? "rgba(255,255,255,0)"
        : "rgba(255,255,255,0.9)";

  return (
    <motion.div
      className="pointer-events-none fixed left-0 top-0 z-[160] mix-blend-difference"
      style={{ x: sx, y: sy }}
    >
      <motion.div
        className="flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white"
        animate={{
          width: size,
          height: size,
          opacity: visible ? 1 : 0,
          backgroundColor: fill,
          borderColor: "rgba(255,255,255,0.65)",
        }}
        transition={{ type: "spring", stiffness: 300, damping: 26 }}
      >
        {mode === "view" && (
          <span className="font-sans text-[9px] font-medium uppercase tracking-[0.3em] text-black">
            View
          </span>
        )}
      </motion.div>
    </motion.div>
  );
}
