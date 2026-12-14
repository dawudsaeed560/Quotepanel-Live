import { useEffect, useRef, useState } from "react";

import { accentStyle } from "@/components/quote/accent";
import { QuotePanel } from "@/components/quote/QuotePanel";
import { DEMO_CATEGORIES, DEMO_INDUSTRIES, type DemoIndustry } from "@/lib/demo-industries";
import { CARD_PAYMENTS_LIVE } from "@/lib/quote";
import { cn } from "@/lib/utils";

import { SectionLabel } from "./Logo";
import { indexStyle, Words } from "./Motion";
import { Reveal } from "./Reveal";
import { useSiteAccent } from "./use-site-accent";

/** How long the jolt of current runs before the colour changes. */
const SHOCK_MS = 340;

function TradeButton({
  industry,
  selected,
  shocked,
  onPick,
}: {
  industry: DemoIndustry;
  selected: boolean;
  shocked: boolean;
  onPick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onPick}
      style={accentStyle(industry.config.accent_color)}
      className={cn(
        "group relative w-full border-b border-border px-4 py-3 text-left font-display text-sm uppercase tracking-wide transition-all duration-300 hover:pl-6 active:scale-[0.98]",
        selected ? "bg-background pl-6 text-primary" : "text-muted-foreground hover:bg-card hover:text-foreground",
        shocked && "trade-shock bg-background pl-6 text-primary",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-y-0 left-0 w-0.5 origin-top bg-primary transition-transform duration-500",
          selected ? "scale-y-100" : "scale-y-0 group-hover:scale-y-100",
        )}
      />
      <span className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className={cn(
            "h-2 w-2 shrink-0 rounded-full bg-primary transition-transform duration-300 group-hover:scale-150",
            selected ? "led-pulse" : "opacity-70",
          )}
        />
        {industry.name}
      </span>
    </button>
  );
}

export function DemoSection() {
  const [activeId, setActiveId] = useState(DEMO_INDUSTRIES[0]?.id ?? "");
  const [switches, setSwitches] = useState(0);
  const [shockId, setShockId] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const active = DEMO_INDUSTRIES.find((industry) => industry.id === activeId) ?? DEMO_INDUSTRIES[0];
  useSiteAccent(active?.config.accent_color ?? "");
  if (!active) return null;

  const pick = (id: string) => {
    window.clearTimeout(timer.current);
    if (id === active.id) {
      setShockId(null);
      return;
    }
    const apply = () => {
      setActiveId(id);
      setSwitches((n) => n + 1);
      setShockId(null);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply();
      return;
    }
    // First the shock in the old colour, then the switch to the new one.
    setShockId(id);
    timer.current = window.setTimeout(apply, SHOCK_MS);
  };

  return (
    <section id="demo" className="wire border-t border-border bg-card/40 py-24">
      {switches > 0 ? (
        <div
          key={switches}
          aria-hidden="true"
          className="accent-wave pointer-events-none fixed inset-0 z-40 bg-primary"
        />
      ) : null}
      {shockId ? (
        <div
          key={shockId}
          aria-hidden="true"
          data-testid="trade-shock"
          className="shock-overlay pointer-events-none fixed inset-0 z-40"
        >
          <span className="shock-dip absolute inset-0 bg-background" />
          <span className="shock-flash absolute inset-0 bg-primary" />
        </div>
      ) : null}
      <div className={cn("mx-auto max-w-7xl px-5", shockId && "shock-jolt")}>
        <SectionLabel number="02">Live demo</SectionLabel>
        <Reveal>
          <h2 className="max-w-2xl font-serif text-4xl leading-tight md:text-6xl">
            <Words text="Pick your trade. Flip some switches." />
          </h2>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-muted-foreground">
            One click swaps the services, prices, headline and colour of this whole page, so you
            can see exactly how it would look for your business.
          </p>
        </Reveal>

        <Reveal className="mt-10 grid border-l border-t border-border sm:grid-cols-2 lg:grid-cols-4">
          {DEMO_CATEGORIES.map((category, i) => (
            <div
              key={category.id}
              role="group"
              aria-label={category.name}
              style={indexStyle(i)}
              className="stagger-item border-r border-border"
            >
              <p className="flex min-h-14 items-center gap-2 border-b border-border px-4 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                <span className="text-primary">0{i + 1}</span>
                {category.name}
              </p>
              {DEMO_INDUSTRIES.filter((industry) => industry.category === category.id).map(
                (industry) => (
                  <TradeButton
                    key={industry.id}
                    industry={industry}
                    selected={industry.id === active.id}
                    shocked={industry.id === shockId}
                    onPick={() => pick(industry.id)}
                  />
                ),
              )}
            </div>
          ))}
        </Reveal>

        <p
          key={`now-${active.id}`}
          className="mt-6 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground animate-in fade-in slide-in-from-left-4 duration-500"
        >
          <span aria-hidden="true" className="led-pulse h-1.5 w-1.5 rounded-full bg-primary" />
          Now showing
          <span className="text-primary">{active.config.business_name}</span>
        </p>

        <div
          key={active.id}
          className="mt-8 animate-in fade-in slide-in-from-bottom-4 zoom-in-[0.98] duration-500"
        >
          <QuotePanel config={active.config} cardEnabled={CARD_PAYMENTS_LIVE} />
        </div>
      </div>
    </section>
  );
}
