import Lenis from "lenis";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "./gsap";

type ScrollApi = {
  scrollTo: (target: string | number) => void;
  stop: () => void;
  start: () => void;
};

const ScrollContext = createContext<ScrollApi>({
  scrollTo: () => {},
  stop: () => {},
  start: () => {},
});

export const useScroll = () => useContext(ScrollContext);

const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

export function SmoothScroll({ children }: { children: ReactNode }) {
  const [api, setApi] = useState<ScrollApi>({
    scrollTo: () => {},
    stop: () => {},
    start: () => {},
  });

  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    setApi({
      scrollTo: (target) => lenis.scrollTo(target, { duration: 1.6, easing: easeOutQuart }),
      stop: () => lenis.stop(),
      start: () => lenis.start(),
    });
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  return <ScrollContext.Provider value={api}>{children}</ScrollContext.Provider>;
}
