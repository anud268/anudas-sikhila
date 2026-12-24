const ITEMS = [
  "Sikhila",
  "weds",
  "Anudas",
  "Muhurtham · 10 · 02 · 2027",
  "Reception · 14 · 02 · 2027",
  "Kerala",
];

function Row({ hidden }: { hidden?: boolean }) {
  return (
    <div aria-hidden={hidden} className="flex items-center gap-10 pr-10 md:gap-16 md:pr-16">
      {ITEMS.map((item, i) => (
        <span key={i} className="flex items-center gap-10 md:gap-16">
          <span
            className={`whitespace-nowrap ${
              i % 2 === 0
                ? "font-serif text-xl italic text-ink/85 md:text-2xl"
                : "font-sans text-[10px] uppercase tracking-[0.4em] text-mid"
            }`}
          >
            {item}
          </span>
          <span className="size-1.5 rotate-45 border border-champagne-deep/60 bg-champagne/25" />
        </span>
      ))}
    </div>
  );
}

export default function Marquee() {
  return (
    <div
      className="overflow-hidden border-y border-ink/10 bg-paper py-4 md:py-5"
      aria-label="Save the date"
    >
      <div className="animate-marquee flex w-max items-center">
        <Row />
        <Row hidden />
      </div>
    </div>
  );
}
