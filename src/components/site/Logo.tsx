import { Reveal } from "./Reveal";

export function Logo({ tagline = "Instant quotes" }: { tagline?: string }) {
  return (
    <span className="group/logo flex items-center gap-2.5">
      <span className="grid h-8 w-8 place-items-center border border-border font-display text-sm text-primary transition-all duration-300 group-hover/logo:rotate-[-8deg] group-hover/logo:bg-primary group-hover/logo:text-primary-foreground">
        Q
      </span>
      <span className="leading-none">
        <span className="block font-display text-base tracking-wide">QUOTEPANEL</span>
        <span className="mt-0.5 block text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
          {tagline}
        </span>
      </span>
    </span>
  );
}

export function SectionLabel({ number, children }: { number: string; children: string }) {
  return (
    <Reveal>
      <p className="mb-4 flex items-center gap-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
        <span className="label-number text-primary">{number}</span>
        <span className="label-line h-px w-8 bg-primary/60" />
        {children}
      </p>
    </Reveal>
  );
}
