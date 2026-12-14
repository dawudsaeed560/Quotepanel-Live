import { ArrowRight, BadgePercent, ShieldCheck } from "lucide-react";
import { useState } from "react";

import { useAnimatedNumber } from "@/hooks/use-animated-number";
import {
  computeTotal,
  gbp,
  pickItems,
  type LeadInput,
  type PublicWidget,
  type QuoteItem,
  type SubmitResult,
} from "@/lib/quote";
import { cn } from "@/lib/utils";

import { accentStyle } from "./accent";
import { CheckoutDialog } from "./CheckoutDialog";

export type QuoteSubmit = (input: Omit<LeadInput, "widgetId">) => Promise<SubmitResult>;

type Props = {
  config: PublicWidget;
  /** Sends a real quote request. Left out, the panel runs as a demo and saves nothing. */
  onSubmit?: QuoteSubmit;
  cardEnabled: boolean;
  className?: string;
};

function BreakerSwitch({
  item,
  on,
  index,
  onToggle,
}: {
  item: QuoteItem;
  on: boolean;
  index: number;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onToggle}
      style={{ animationDelay: `${Math.min(index, 12) * 45}ms` }}
      className={cn(
        "relative flex flex-col items-center gap-3 rounded-sm border p-3 text-center transition-all duration-200 animate-in fade-in zoom-in-90 fill-mode-both hover:-translate-y-1 active:translate-y-0 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        on
          ? "glow-primary border-primary/60 bg-background"
          : "border-border bg-background/50 hover:border-muted-foreground/40",
      )}
    >
      {on ? (
        <span
          aria-hidden="true"
          className="spark-ring pointer-events-none absolute inset-0 rounded-sm border-2 border-primary"
        />
      ) : null}
      <span className="flex min-h-4 items-center gap-1.5 font-mono text-[10px] font-semibold uppercase text-muted-foreground">
        <span
          aria-hidden="true"
          className={cn(
            "h-1.5 w-1.5 rounded-full transition-colors",
            on ? "led-pulse bg-primary" : "bg-muted-foreground/40",
          )}
        />
        {item.code}
      </span>
      <span
        aria-hidden="true"
        className="relative h-14 w-8 rounded-sm border border-border bg-muted p-1"
      >
        <span
          className={cn(
            "block h-1/2 w-full rounded-[2px] transition-all duration-300 ease-[cubic-bezier(0.2,0.9,0.3,1.4)]",
            on ? "translate-y-0 bg-primary" : "translate-y-full bg-muted-foreground/50",
          )}
        />
      </span>
      <span className="text-[11px] leading-tight">{item.label}</span>
      <span className={cn("text-xs tabular-nums", on ? "text-primary" : "text-muted-foreground")}>
        {gbp(item.price)}
      </span>
    </button>
  );
}

export function QuotePanel({ config, onSubmit, cardEnabled, className }: Props) {
  const firstId = config.items[0]?.id;
  const [selected, setSelected] = useState<string[]>(firstId ? [firstId] : []);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const chosen = pickItems(config.items, selected);
  const total = computeTotal(chosen);
  const shown = useAnimatedNumber(total);
  const style = accentStyle(config.accent_color);

  const toggle = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div style={style} className={cn("@container text-foreground", className)}>
      <div className="grid gap-8 @3xl:grid-cols-[1fr_1.4fr] @3xl:gap-14">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            {config.business_name}
          </p>
          <h2 className="mt-3 font-serif text-4xl leading-tight @3xl:text-5xl">{config.title}</h2>
          {config.subtitle ? (
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
              {config.subtitle}
            </p>
          ) : null}

          <div className="mt-8 border border-border bg-background p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                Guide price · {chosen.length} {chosen.length === 1 ? "job" : "jobs"}
              </p>
              {config.promo_text ? (
                <span className="inline-flex items-center gap-1.5 border border-primary/40 bg-primary/10 px-2 py-1 font-mono animate-in fade-in slide-in-from-right-3 duration-500 text-[10px] uppercase tracking-wider text-primary">
                  <BadgePercent className="h-3 w-3" aria-hidden="true" />
                  {config.promo_text}
                </span>
              ) : null}
            </div>
            <p
              className="mt-2 font-display text-6xl tabular-nums text-primary"
              aria-live="polite"
              aria-label={`Guide price ${gbp(total)}`}
            >
              <span key={total} className="price-pop">
                {gbp(Math.round(shown * 100) / 100)}
              </span>
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              No obligation. Final price confirmed before work starts.
            </p>
            <button
              type="button"
              disabled={chosen.length === 0}
              onClick={() => setCheckoutOpen(true)}
              className="mt-6 inline-flex items-center gap-2 bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {config.cta_label || "Lock in this quote"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            {chosen.length === 0 ? (
              <p className="mt-3 text-xs text-muted-foreground">Flip on at least one job.</p>
            ) : null}
          </div>
        </div>

        <div className="self-start rounded-md border border-border bg-secondary p-4 shadow-2xl transition-shadow duration-500 hover:shadow-[0_0_60px_-20px_var(--primary)] @3xl:p-6">
          <div className="mb-4 flex items-center justify-between gap-3 border-b border-border pb-3 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            <span className="min-w-0 truncate">{config.business_name} · Quote panel</span>
            <span className="shrink-0 tabular-nums">
              {chosen.length}/{config.items.length} on
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 @md:grid-cols-3 @3xl:gap-3">
            {config.items.map((item, index) => (
              <BreakerSwitch
                key={item.id}
                item={item}
                index={index}
                on={selected.includes(item.id)}
                onToggle={() => toggle(item.id)}
              />
            ))}
          </div>
          <p className="mt-4 flex items-center justify-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Powered by QuotePanel
          </p>
        </div>
      </div>

      <CheckoutDialog
        open={checkoutOpen}
        onOpenChange={setCheckoutOpen}
        config={config}
        chosen={chosen}
        total={total}
        cardEnabled={cardEnabled}
        style={style}
        {...(onSubmit ? { onSubmit } : {})}
      />
    </div>
  );
}
