import Reveal from "./Reveal";
import TextReveal from "./TextReveal";

type SectionHeadProps = {
  index: string;
  label: string;
  title: string;
  tone?: "light" | "dark";
  align?: "left" | "center";
  className?: string;
};

export default function SectionHead({
  index,
  label,
  title,
  tone = "light",
  align = "left",
  className = "",
}: SectionHeadProps) {
  const dark = tone === "dark";
  return (
    <div className={`${align === "center" ? "flex flex-col items-center text-center" : ""} ${className}`}>
      <Reveal y={18}>
        <div className="flex items-center gap-4">
          <span className="h-px w-10 bg-champagne-deep/60" />
          <p className={`font-sans text-[10px] uppercase tracking-[0.45em] ${dark ? "text-champagne" : "text-champagne-deep"}`}>
            <span className="mr-1">{index}</span>— {label}
          </p>
          {align === "center" && <span className="h-px w-10 bg-champagne-deep/60" />}
        </div>
      </Reveal>
      <h2
        className={`mt-6 font-serif text-[clamp(2.4rem,5.5vw,4.4rem)] font-light italic leading-[1.05] ${
          dark ? "text-off" : "text-ink"
        }`}
      >
        <TextReveal text={title} />
      </h2>
    </div>
  );
}
