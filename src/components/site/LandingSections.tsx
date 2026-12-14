import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Code2, SlidersHorizontal, TrendingUp, X } from "lucide-react";

import { cn } from "@/lib/utils";

import { SectionLabel } from "./Logo";
import { CountUp, Tilt, Words, indexStyle } from "./Motion";
import { Reveal } from "./Reveal";

const STEPS = [
  {
    icon: SlidersHorizontal,
    title: "Set your prices",
    text: "Add your services, tags and guide prices in your dashboard. Edit them any time, no coding.",
  },
  {
    icon: Code2,
    title: "Paste one line",
    text: "Works on WordPress, Wix, Squarespace or a custom site. Or share it as a direct link.",
  },
  {
    icon: TrendingUp,
    title: "Catch hot leads",
    text: "Customers lock in their price with a name, mobile and postcode, straight into your inbox.",
  },
];

function MockSwitch({ on, index, small }: { on: boolean; index: number; small?: boolean }) {
  return (
    <span
      className={cn(
        "relative block rounded-sm border border-border bg-muted",
        small ? "h-10 w-6 p-0.5" : "h-14 w-8 p-1",
      )}
    >
      <span
        style={indexStyle(index)}
        className={cn(
          "block h-1/2 w-full rounded-[2px]",
          on ? "knob-on bg-primary" : "translate-y-full bg-muted-foreground/50",
        )}
      />
    </span>
  );
}

export function HowItWorks() {
  return (
    <section id="how" className="wire border-t border-border py-24">
      <div className="mx-auto max-w-7xl px-5">
        <SectionLabel number="01">How it works</SectionLabel>
        <Reveal>
          <h2 className="max-w-2xl font-serif text-4xl leading-tight md:text-6xl">
            <Words text="From contact form to priced job, in three moves." />
          </h2>
        </Reveal>
        <div className="mt-14 grid border-l border-t border-border md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text }, index) => (
            <Reveal
              key={title}
              delay={index * 140}
              className="group relative overflow-hidden border-b border-r border-border p-8 transition-colors hover:bg-card"
            >
              <span className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-primary transition-transform duration-500 group-hover:scale-x-100" />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-6 -right-2 font-display text-[9rem] leading-none text-foreground/[0.03] transition-all duration-500 group-hover:-translate-y-3 group-hover:text-primary/10"
              >
                {index + 1}
              </span>
              <div className="flex items-center justify-between">
                <Icon
                  className="h-5 w-5 text-primary transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-[-8deg] group-hover:scale-150"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span className="font-display text-sm text-muted-foreground transition-colors group-hover:text-primary">
                  0{index + 1}
                </span>
              </div>
              <h3 className="mt-8 font-display text-xl uppercase tracking-wide transition-transform duration-300 group-hover:translate-x-1">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const OLD_WAY = [
  "Customer types an essay, then waits",
  "No idea what it will cost",
  "You chase a cold lead days later",
];
const NEW_WAY = [
  "Customer flips switches, sees a price",
  "Guide price on screen in seconds",
  "Name, mobile and postcode land in your inbox",
];

export function Comparison() {
  return (
    <section id="compare" className="wire border-t border-border py-24">
      <div className="mx-auto max-w-7xl px-5">
        <SectionLabel number="03">Why switch</SectionLabel>
        <Reveal>
          <h2 className="max-w-2xl font-serif text-4xl leading-tight md:text-6xl">
            <Words text="A boring contact form, or a price on the spot." />
          </h2>
        </Reveal>
        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          <Reveal>
            <Tilt className="h-full border border-border bg-card/40 p-8">
              <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                The contact form
              </p>
              <div aria-hidden="true" className="mt-6 space-y-3 opacity-60">
                <div className="h-9 border border-border bg-background" />
                <div className="h-9 border border-border bg-background" />
                <div className="h-20 border border-border bg-background" />
                <div className="h-9 w-28 bg-muted" />
              </div>
              <ul className="mt-8 space-y-3 text-sm text-muted-foreground">
                {OLD_WAY.map((line, i) => (
                  <li key={line} style={indexStyle(i)} className="stagger-item flex items-start gap-2.5">
                    <X className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
                    {line}
                  </li>
                ))}
              </ul>
            </Tilt>
          </Reveal>
          <Reveal delay={160}>
            <Tilt className="scan glow-primary h-full border border-primary/60 bg-background p-8">
              <p className="text-[11px] uppercase tracking-[0.2em] text-primary">QuotePanel</p>
              <div aria-hidden="true" className="mt-6 flex items-end justify-between gap-6">
                <div className="grid grid-cols-3 gap-2">
                  <MockSwitch on index={0} />
                  <MockSwitch on={false} index={1} />
                  <MockSwitch on index={2} />
                </div>
                <CountUp value={1055} className="font-display text-5xl tabular-nums text-primary" />
              </div>
              <ul className="mt-8 space-y-3 text-sm">
                {NEW_WAY.map((line, i) => (
                  <li key={line} style={indexStyle(i)} className="stagger-item flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    {line}
                  </li>
                ))}
              </ul>
            </Tilt>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

const BAND = ["No more contact forms", "Instant prices", "Hot leads", "60-second quotes"];

/** A band of huge hollow lettering that slides the opposite way to the trades ticker. */
export function BigMarquee() {
  return (
    <div aria-hidden="true" className="overflow-hidden border-t border-border py-8">
      <div className="marquee marquee-reverse flex w-max font-display text-6xl uppercase md:text-8xl">
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex shrink-0">
            {BAND.map((phrase, i) => (
              <li key={phrase} className="flex items-center gap-10 pr-10">
                <span className={i % 2 === 0 ? "outline-text" : "text-primary"}>{phrase}</span>
                <span className="led-pulse h-2.5 w-2.5 rounded-full bg-primary" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

const EMBED_SAMPLE = `<iframe src="https://your-quotepanel-link/embed/qp_yourpanel"
  width="100%" height="760" style="border:0" loading="lazy"></iframe>`;

export function EmbedPreview() {
  return (
    <section id="embed" className="wire overflow-x-hidden border-t border-border bg-card/40 py-24">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-14">
        <div className="min-w-0">
          <SectionLabel number="04">One-line embed</SectionLabel>
          <Reveal>
            <h2 className="font-serif text-3xl leading-tight sm:text-4xl md:text-6xl">
              <Words text="Paste one line. It just sits there, selling." />
            </h2>
            <p> className="mt-5 max-w-md text-sm leading-relaxed text-muted-foreground">
              Copy your line from the dashboard and drop it into any page. Change a price later and
              every page updates by itself.
            </p>
            <pre className="mt-8 overflow-x-auto border border-border bg-background p-4 font-mono text-xs leading-relaxed text-muted-foreground transition-colors hover:border-primary/50">
              <code>{EMBED_SAMPLE}</code>
              <span aria-hidden="true" className="caret-blink ml-0.5 text-primary">
                ▍
              </span>
            </pre>
          </Reveal>
        </div>
        <Reveal delay={160} className="self-start">
          <Tilt className="rounded-md border border-border bg-secondary shadow-2xl">
            <div className="flex items-center gap-2 border-b border-border px-4 py-3">
              <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/40" />
              <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/40" />
              <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/40" />
              <span className="ml-3 flex-1 truncate border border-border bg-background px-3 py-1 font-mono text-[10px] text-muted-foreground">
                yourbusiness.co.uk/get-a-quote
              </span>
            </div>
            <div aria-hidden="true" className="space-y-4 p-6">
              <div className="h-3 w-1/3 bg-muted" />
              <div className="h-3 w-2/3 bg-muted" />
              <div className="float-slow border border-dashed border-primary/60 bg-background p-4">
                <p className="font-mono text-[10px] uppercase tracking-wider text-primary">
                  Your quote panel
                </p>
                <div className="mt-3 flex items-end justify-between gap-4">
                  <div className="grid grid-cols-4 gap-2">
                    <MockSwitch on index={0} small />
                    <MockSwitch on index={1} small />
                    <MockSwitch on={false} index={2} small />
                    <MockSwitch on={false} index={3} small />
                  </div>
                  <CountUp
                    value={1445}
                    className="font-display text-3xl tabular-nums text-primary"
                  />
                </div>
              </div>
              <div className="h-3 w-1/2 bg-muted" />
            </div>
          </Tilt>
        </Reveal>
      </div>
    </section>
  );
}

const FEATURES = [
  "Unlimited customer quote calculations",
  "Lead inbox with phone and postcode capture",
  "Your own accent colour and button text",
  "Embed on unlimited pages or share a direct link",
];

export function Pricing() {
  return (
    <section id="pricing" className="wire border-t border-border py-24">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 lg:grid-cols-2">
        <div>
          <SectionLabel number="05">Pricing</SectionLabel>
          <Reveal>
            <h2 className="font-serif text-4xl leading-tight md:text-6xl">
              <Words text="One extra job pays for the whole year." />
            </h2>
          </Reveal>
        </div>
        <Reveal delay={160}>
          <Tilt className="border border-border bg-card p-8 transition-shadow duration-500 hover:shadow-[0_0_60px_-20px_var(--primary)]">
            <p className="text-[11px] uppercase tracking-[0.2em] text-primary">Pro business plan</p>
            <p className="mt-4 flex items-baseline gap-2">
              <CountUp value={49} className="font-display text-7xl tabular-nums text-primary" />
              <span className="text-sm text-muted-foreground">/ month</span>
            </p>
            <p className="mt-2 text-sm text-muted-foreground">Start with a 14-day free trial.</p>
            <ul className="mt-6 divide-y divide-border border-y border-border text-sm">
              {FEATURES.map((feature, i) => (
                <li
                  key={feature}
                  style={indexStyle(i)}
                  className="stagger-item flex items-center gap-2.5 py-3 hover:translate-x-2"
                >
                  <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" /> {feature}
                </li>
              ))}
            </ul>
            <Link
              to="/auth"
              className="mt-8 inline-flex w-full items-center justify-center gap-2 bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:brightness-110"
            >
              Start 14-day free trial <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Tilt>
        </Reveal>
      </div>
    </section>
  );
}
