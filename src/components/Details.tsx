import { useRef } from "react";
import { Bus, Calendar, Clock, CloudSun, MapPin, Navigation, Shirt } from "lucide-react";
import Reveal from "./ui/Reveal";
import SectionHead from "./ui/SectionHead";
import { WEDDING, type GuestNote } from "../data/wedding";
import { useWeddingImages } from "../lib/useWeddingImages";
import { useParallax } from "../hooks/useParallax";

const NOTE_ICONS: Record<GuestNote["icon"], typeof Bus> = {
  bus: Bus,
  dress: Shirt,
  weather: CloudSun,
};

export default function Details() {
  const wedding = useWeddingImages();
  const venueRef = useRef<HTMLImageElement>(null);
  useParallax(venueRef, 6, 1.12);

  return (
    <section id="details" className="relative bg-coal px-5 py-24 text-off md:px-10 md:py-36 lg:px-16">
      <div
        aria-hidden
        className="pointer-events-none absolute right-0 top-0 h-[28rem] w-[28rem] rounded-full bg-champagne/[0.05] blur-[150px]"
      />
      <div className="relative mx-auto max-w-[1500px]">
        <SectionHead index="IV" label="The Celebrations" title="Where & when we wed" tone="dark" />

        <div className="mt-16 grid gap-7 md:mt-24 md:grid-cols-2 md:gap-8">
          {WEDDING.events.map((event, i) => (
            <Reveal key={event.id} delay={i * 0.1} className="h-full">
              <article className="group flex h-full flex-col rounded-[1.6rem] border border-fog/10 bg-gradient-to-b from-white/[0.05] to-white/[0.02] p-7 shadow-[0_24px_48px_-24px_rgba(0,0,0,0.5)] transition-all duration-700 hover:-translate-y-1.5 hover:border-champagne/35 hover:shadow-[0_36px_72px_-28px_rgba(0,0,0,0.6)] md:p-11">
                <p className="font-sans text-[10px] uppercase tracking-[0.45em] text-champagne">
                  {event.label}
                </p>
                <h3 className="mt-4 font-serif text-[clamp(1.9rem,3vw,2.75rem)] italic leading-none text-off">
                  {event.name}
                </h3>
                <p className="text-champagne">{event.note}</p>
                <span className="mt-6 h-px w-12 bg-champagne/40 transition-all duration-700 group-hover:w-20" />

                <div className="mt-9 space-y-6">
                  <div className="flex items-start gap-4">
                    <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-full border border-champagne/30 bg-champagne/[0.07]">
                      <Calendar className="size-4 text-champagne" strokeWidth={1.25} />
                    </span>
                    <div>
                      <p className="font-sans text-sm font-medium text-off">{event.dateLabel}</p>
                      <p className="mt-0.5 font-sans text-[11px] uppercase tracking-[0.25em] text-mid">
                        {event.dayLabel}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-full border border-champagne/30 bg-champagne/[0.07]">
                      <Clock className="size-4 text-champagne" strokeWidth={1.25} />
                    </span>
                    <div>
                      <p className="font-sans text-sm font-medium text-off">{event.time}</p>
                      <p className="mt-0.5 font-sans text-[11px] uppercase tracking-[0.25em] text-mid">
                        {event.timeNote}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-full border border-champagne/30 bg-champagne/[0.07]">
                      <MapPin className="size-4 text-champagne" strokeWidth={1.25} />
                    </span>
                    <div>
                      <p className="font-sans text-sm font-medium text-off">
                        {event.venue} · {event.venueFull}
                      </p>
                      {event.address && (
                        <p className="mt-0.5 font-sans text-[11px] leading-5 tracking-wide text-mid">
                          {event.address}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-fog/10 pt-7">
                  <span className="rounded-full border border-fog/20 px-4 py-2 font-sans text-[9px] uppercase tracking-[0.3em] text-fog/80">
                    {event.dress}
                  </span>
                  <a
                    data-cursor="hover"
                    href={event.mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="group/link inline-flex items-center gap-2 font-sans text-[10px] uppercase tracking-[0.3em] text-off transition-colors hover:text-champagne"
                  >
                    Get Directions
                    <Navigation
                      size={13}
                      strokeWidth={1.5}
                      className="transition-transform duration-500 group-hover/link:translate-x-1"
                    />
                  </a>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-16 md:mt-24">
          <div data-parallax className="mat-dark mat-lift">
            <div className="mat-img relative h-[46vh] md:h-[62vh]">
              <img
                ref={venueRef}
                src={wedding.venue.image}
                alt={wedding.venue.alt}
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/25 to-black/70" />
              <div className="absolute inset-0 flex items-center justify-center px-6 text-center">
                <div className="rounded-3xl border border-fog/20 bg-black/55 px-8 py-7 shadow-[0_32px_64px_-24px_rgba(0,0,0,0.8)] backdrop-blur-md md:px-14 md:py-10">
                  <p className="font-display text-3xl text-white md:text-5xl">
                    {WEDDING.names.groom}
                    <span className="mx-2 bg-gradient-to-b from-champagne to-champagne-deep bg-clip-text font-serif italic text-transparent md:mx-3">
                      &amp;
                    </span>
                    {WEDDING.names.bride}
                  </p>
                  <span className="mx-auto mt-5 block h-px w-16 bg-champagne/60" />
                  <p className="mt-5 font-sans text-[9px] uppercase tracking-[0.45em] text-fog/75">
                    Muhurtham · 10 — Reception · 14 · February 2027
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="mt-14 grid gap-6 md:grid-cols-3 md:gap-7">
          {WEDDING.notes.map((note, i) => {
            const Icon = NOTE_ICONS[note.icon];
            return (
              <Reveal key={note.icon} delay={i * 0.08}>
                <div className="group h-full rounded-[1.4rem] border border-fog/10 bg-white/[0.03] p-6 transition-all duration-700 hover:-translate-y-1 hover:border-champagne/30 hover:bg-white/[0.05] md:p-7">
                  <span className="grid size-11 place-items-center rounded-full border border-champagne/30 bg-champagne/[0.08]">
                    <Icon className="size-4 text-champagne" strokeWidth={1.25} />
                  </span>
                  <p className="mt-5 font-sans text-[13px] leading-6 text-fog/70">{note.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
