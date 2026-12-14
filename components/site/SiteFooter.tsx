import { DEMO_INDUSTRIES } from "@/lib/demo-industries";

import { Logo } from "./Logo";
import { indexStyle, PowerWord } from "./Motion";
import { Reveal } from "./Reveal";

const BREAKERS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

/** Runs by itself: a wave of light through the big word, a row of switches flipping, a ticker. */
export function SiteFooter() {
  return (
    <footer className="wire overflow-hidden border-t border-border pt-14">
      <Reveal className="px-5">
        <PowerWord text="QuotePanel" />
        <div aria-hidden="true" className="mt-8 flex justify-center gap-2 sm:gap-3">
          {BREAKERS.map((i) => (
            <span
              key={i}
              className="h-9 w-5 rounded-sm border border-border bg-muted p-0.5 sm:h-10 sm:w-6"
            >
              <span style={indexStyle(i)} className="knob-loop block h-1/2 w-full rounded-[2px]" />
            </span>
          ))}
        </div>
      </Reveal>

      <div className="mt-12 overflow-hidden border-y border-border bg-card/40 py-3">
        <div className="marquee flex w-max font-display text-xs uppercase tracking-wide text-muted-foreground">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0">
              {DEMO_INDUSTRIES.map((industry) => (
                <li key={industry.id} className="flex items-center gap-8 pr-8">
                  {industry.name}
                  <span aria-hidden="true" className="h-1 w-1 rounded-full bg-primary" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-8">
        <Logo />
        <p className="text-xs text-muted-foreground">
          Instant quote panels for UK trades and service businesses.
        </p>
      </div>
    </footer>
  );
}
