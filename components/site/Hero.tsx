import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";

import { cn } from "@/lib/utils";

import { PowerSwitch, usePowerUp } from "./PowerSwitch";

const POINTS = ["14-day free trial", "1-line embed", "Zero commission fees"];
const TRADES = [
  "Electricians",
  "Plumbers",
  "Roofers",
  "Locksmiths",
  "Car detailers",
  "Mobile mechanics",
  "Cleaners",
  "Landscapers",
  "Mobile barbers",
  "Event DJs",
  "Photographers",
  "Web designers",
];

type GlowStyle = CSSProperties & Record<"--mx" | "--my", string>;
const GLOW_START: GlowStyle = { "--mx": "60%", "--my": "35%" };

type LetterStyle = CSSProperties & Record<"--d", string>;
type EmberStyle = CSSProperties & Record<"--dur", string>;

const EMBERS = Array.from({ length: 14 }, (_, i): EmberStyle => ({
  left: `${(i * 83 + 7) % 100}%`,
  "--dur": `${6 + (i % 5) * 1.4}s`,
  animationDelay: `${-i * 1.3}s`,
}));

function letterStyle(order: number, phase: "rise" | "buzz" | "idle"): LetterStyle {
  const style: LetterStyle = { "--d": `${order * 35}ms` };
  if (phase === "rise") style.animationDelay = `${order * 55}ms`;
  if (phase === "buzz") style.animationDelay = `${-((order * 137) % 450)}ms`;
  return style;
}

function Letters({
  text,
  lit,
  phase,
  startAt,
}: {
  text: string;
  lit: boolean;
  phase: "rise" | "buzz" | "idle";
  startAt: number;
}) {
  return (
    <>
      {text.split("").map((char, i) => (
        <span
          key={`${i}-${char}`}
          style={letterStyle(startAt + i, phase)}
          className={cn(
            "hero-letter",
            phase === "rise" && "letter-rise",
            phase === "buzz" && "letter-buzz",
            lit ? "lit-text" : "outline-text",
          )}
        >
          {char === " " ? "\u00a0" : char}
        </span>
      ))}
    </>
  );
}

export function Hero() {
  const { power, flips, toggle } = usePowerUp();
  const on = power === "on";
  const buzz = power === "buzz";
  const phase = buzz ? "buzz" : flips === 0 ? "rise" : "idle";
  const [moving, setMoving] = useState(true);
  const section = useRef<HTMLElement>(null);
  const headline = useRef<HTMLHeadingElement>(null);

  // The headline drifts up a little slower than the page scrolls.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const update = () => {
      if (headline.current) {
        headline.current.style.transform = `translate3d(0, ${window.scrollY * 0.18}px, 0)`;
      }
    };
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const el = section.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    el.style.setProperty("--my", `${event.clientY - rect.top}px`);
  };

  const toggleMotion = () => {
    const next = !moving;
    setMoving(next);
    document.documentElement.dataset["motion"] = next ? "on" : "off";
  };

  return (
    <section
      id="top"
      ref={section}
      onPointerMove={onPointerMove}
      style={GLOW_START}
      className="blueprint grid-drift relative overflow-hidden pt-16"
    >
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 transition-opacity duration-700",
          on ? "opacity-100" : "opacity-40",
        )}
        style={{
          background:
            "radial-gradient(520px circle at var(--mx) var(--my), color-mix(in oklab, var(--primary) 16%, transparent), transparent 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-1000",
          on ? "opacity-100" : "opacity-0",
        )}
      >
        {EMBERS.map((style) => (
          <span
            key={style.left}
            style={style}
            className="ember absolute bottom-0 h-1 w-1 rounded-full bg-primary"
          />
        ))}
      </div>
      {on && flips > 0 && (
        <div
          key={flips}
          aria-hidden="true"
          className="power-flash pointer-events-none absolute inset-0 bg-primary"
        />
      )}
      <div className="relative mx-auto max-w-7xl px-5 pb-20 pt-10 md:pt-14">
        <h1 ref={headline} className="font-display uppercase leading-[0.82] will-change-transform">
          <span className="sr-only">Price it live</span>
          <span key={flips} aria-hidden="true" className={cn("block", flips > 0 && "flicker", buzz && "power-jitter")}>
            <span className="block text-[22vw] md:text-[15vw]">
              <Letters text="Price it" lit={on} phase={phase} startAt={0} />
            </span>
            <span className="block pl-[30%] text-[22vw] md:pl-[38%] md:text-[15vw]">
              <Letters text="Live" lit={on} phase={phase} startAt={8} />
            </span>
          </span>
        </h1>

        <div className="mt-10 grid gap-10 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div>
            <p className="max-w-md leading-relaxed text-muted-foreground animate-in fade-in slide-in-from-bottom-4 fill-mode-both delay-500 duration-700">
              Swap your boring contact form for an instant-price panel. Customers flip on the jobs
              they need, see a guide price straight away, and lock in a quote in 60 seconds.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4 animate-in fade-in slide-in-from-bottom-4 fill-mode-both delay-700 duration-700">
              <Link
                to="/auth"
                className="breathe inline-flex items-center gap-2 bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:brightness-110"
              >
                Build your panel free <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="#demo"
                className="border border-border px-5 py-3 text-sm font-semibold transition-all hover:-translate-y-0.5 hover:border-primary/60 hover:text-primary"
              >
                Try the live demo
              </a>
            </div>
            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted-foreground">
              {POINTS.map((point, i) => (
                <li
                  key={point}
                  style={{ animationDelay: `${900 + i * 120}ms` }}
                  className="flex items-center gap-1.5 animate-in fade-in slide-in-from-left-3 fill-mode-both duration-500"
                >
                  <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" /> {point}
                </li>
              ))}
            </ul>
          </div>

          <PowerSwitch power={power} flips={flips} onToggle={toggle} />
        </div>
      </div>

      <div className="relative flex items-center border-y border-border bg-card/40">
        <div className="min-w-0 flex-1 overflow-hidden py-4">
          <div className="marquee flex w-max font-display text-sm uppercase tracking-wide text-muted-foreground">
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0">
                {TRADES.map((trade) => (
                  <li key={trade} className="flex items-center gap-8 pr-8">
                    {trade}
                    <span aria-hidden="true" className="h-1 w-1 rounded-full bg-primary" />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={toggleMotion}
          aria-label={moving ? "Pause animations" : "Play animations"}
          className="grid h-12 w-12 shrink-0 place-items-center border-l border-border text-muted-foreground transition-colors hover:text-primary"
        >
          {moving ? (
            <Pause className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Play className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
    </section>
  );
}
