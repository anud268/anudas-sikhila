import { useWeddingImages } from "../lib/useWeddingImages";
import type { Person } from "../data/wedding";

function PortraitCard({
  person,
  imageClass,
  wrapperClass,
}: {
  person: Person;
  imageClass: string;
  wrapperClass?: string;
}) {
  return (
    <figure className={`couple-anim flex w-full flex-col items-center ${wrapperClass ?? ""}`}>
      <div className="relative w-full max-w-[300px] md:max-w-[350px] lg:max-w-[400px] xl:max-w-[450px]">
        <span
          aria-hidden
          className="absolute -inset-3 translate-x-3 translate-y-3 rounded-t-[999px] rounded-b-[2rem] border border-champagne/30"
        />
        <div className="arch relative aspect-[3/4]">
          <div className="arch-img h-full w-full">
            <img
              src={person.portrait}
              alt={person.alt}
              loading="lazy"
              className={`${imageClass} h-full w-full object-cover`}
            />
          </div>
        </div>
      </div>
      <figcaption className="couple-meta mt-9 flex max-w-[300px] flex-col items-center text-center">
        <p className="font-sans text-[10px] uppercase tracking-[0.45em] text-champagne">{person.role}</p>
        <h3 className="mt-3 font-display text-[1.7rem] leading-tight text-off md:text-3xl">{person.name}</h3>
        <span className="my-4 h-px w-10 bg-champagne/50" />
        <p className="font-serif text-sm italic leading-[1.7] text-fog/55">{person.home}</p>
      </figcaption>
    </figure>
  );
}

export default function Couple() {
  const { couple } = useWeddingImages();

  return (
    <section
      id="couple"
      className="relative flex min-h-svh flex-col justify-center overflow-hidden bg-coal text-off lg:h-svh lg:pt-20"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 flex select-none items-center justify-center font-display text-[clamp(11rem,30vw,30rem)] italic leading-none text-fog/[0.045]"
      >
        A&amp;S
      </span>
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[42rem] w-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-champagne/[0.06] blur-[160px]"
      />

      <div className="couple-head relative z-10 mx-auto mb-12 flex max-w-3xl flex-col items-center px-5 text-center lg:mb-10">
        <p className="font-sans text-[10px] uppercase tracking-[0.45em] text-champagne">II — The Couple</p>
        <h2 className="mt-5 font-serif text-[clamp(2.2rem,5vw,3.9rem)] font-light italic leading-[1.08] text-off">
          Two names, one story
        </h2>
        <span className="mt-6 h-px w-16 bg-champagne/40" />
      </div>

      <div className="relative z-10 mx-auto flex max-w-[1500px] flex-col items-center justify-center gap-12 px-5 lg:flex-row lg:items-center lg:gap-0">
        <PortraitCard person={couple.bride} imageClass="couple-bride" />
        <span
          aria-hidden
          className="couple-amp couple-anim select-none font-serif text-6xl italic leading-none text-champagne lg:mx-12 xl:mx-16"
        >
          &amp;
        </span>
        <PortraitCard person={couple.groom} imageClass="couple-groom" />
      </div>

      <p className="relative z-10 mt-14 text-center font-sans text-[9px] uppercase tracking-[0.5em] text-fog/40 lg:mt-10">
        Chapter II — Anudas &amp; Sikhila · February 2027
      </p>
    </section>
  );
}
