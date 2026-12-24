import { lazy, Suspense, useEffect, useState } from "react";
import { ScrollTrigger } from "./lib/gsap";
import { SmoothScroll } from "./lib/scroll";
import CustomCursor from "./components/CustomCursor";
import GrainOverlay from "./components/GrainOverlay";
import ScrollProgress from "./components/ScrollProgress";
import Preloader from "./components/Preloader";
// import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Marquee from "./components/Marquee";
import Story from "./components/Story";
import Couple from "./components/Couple";
import Gallery from "./components/Gallery";
import Details from "./components/Details";
import Countdown from "./components/Countdown";
import Footer from "./components/Footer";

// ImageKit admin panel, loaded only when the admin route is opened so the
// public site bundle stays unchanged. Reachable at /#/admin (any static
// host) or /admin (hosts with SPA rewrites, see vercel.json).
const AdminPanel = lazy(() => import("./admin/AdminPanel"));

function isAdminRoute(): boolean {
  return window.location.pathname === "/admin" || window.location.hash.startsWith("#/admin");
}

export default function App() {
  const [ready, setReady] = useState(false);
  const [admin, setAdmin] = useState(isAdminRoute);

  useEffect(() => {
    const onRouteChange = () => setAdmin(isAdminRoute());
    window.addEventListener("hashchange", onRouteChange);
    window.addEventListener("popstate", onRouteChange);
    return () => {
      window.removeEventListener("hashchange", onRouteChange);
      window.removeEventListener("popstate", onRouteChange);
    };
  }, []);

  useEffect(() => {
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => window.removeEventListener("load", onLoad);
  }, []);

  if (admin) {
    return (
      <Suspense
        fallback={
          <div className="grid min-h-svh place-items-center bg-off font-sans text-sm text-mid">
            Loading image manager…
          </div>
        }
      >
        <AdminPanel />
      </Suspense>
    );
  }

  return (
    <SmoothScroll>
      <GrainOverlay />
      <ScrollProgress />
      <CustomCursor />
      {!ready && <Preloader onDone={() => setReady(true)} />}
      {/* <Navbar ready={ready} /> */}
      <main>
        <Hero ready={ready} />
        <Marquee />
        <Story />
        <Couple />
        <Gallery />
        <Details />
        <Countdown />
      </main>
      <Footer />
    </SmoothScroll>
  );
}
