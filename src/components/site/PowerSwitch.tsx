import { useEffect, useRef, useState, type CSSProperties } from "react";

import { cn } from "@/lib/utils";

export type Power = "off" | "buzz" | "on";

const BUZZ_MS = 1300;
const CALM_MS = 300;
const SPARKS = [0, 1, 2, 3, 4, 5, 6, 7];
const BUZZ_SPARKS = [-50, 20, 70];

const LABELS: Record<Power, { title: string; hint: string; volts: string }> = {
  off: { title: "Flip the switch", hint: "and light this page up", volts: "0V" },
  buzz: { title: "Powering up", hint: "bzzt… hold tight", volts: "~~~" },
  on: { title: "Switched on", hint: "Flip it off and on, have a go", volts: "240V" },
};

/**
 * The page powers itself up once: it loads already buzzing (the buzz is in the
 * first paint, not behind a timer), then snaps on.
 * After that (or as soon as the visitor clicks) it is theirs to flip.
 */
export function usePowerUp() {
  const [power, setPower] = useState<Power>("buzz");
  const [flips, setFlips] = useState(0);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const turnOn = () => {
      setPower("on");
      setFlips((n) => n + 1);
    };
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const started = [window.setTimeout(turnOn, calm ? CALM_MS : BUZZ_MS)];
    timers.current = started;
    return () => {
      for (const id of started) window.clearTimeout(id);
    };
  }, []);

  const toggle = () => {
    for (const id of timers.current) window.clearTimeout(id);
    timers.current = [];
    setPower((p) => (p === "on" ? "off" : "on"));
    setFlips((n) => n + 1);
  };

  return { power, flips, toggle };
}

function rotate(deg: number): CSSProperties {
  return { transform: `rotate(${deg}deg)` };
}

export function PowerSwitch({
  power,
  flips,
  onToggle,
}: {
  power: Power;
  flips: number;
  onToggle: () => void;
}) {
  const on = power === "on";
  const buzz = power === "buzz";
  const label = LABELS[power];

  return (
    <button
      type="button"
      aria-pressed={on}
      data-power={power}
      onClick={onToggle}
      className="group flex items-center gap-3 text-left animate-in fade-in zoom-in-75 fill-mode-both duration-300"
    >
      <span
        className={cn(
          "relative h-14 w-9 rounded-sm border border-border bg-muted p-1 transition-shadow duration-300 group-hover:border-primary/60 group-active:scale-90",
          on && "glow-primary",
          buzz && "switch-buzz",
          power === "off" && "float-slow",
        )}
      >
        <span
          className={cn(
            "block h-1/2 w-full rounded-[2px] transition-all duration-300 ease-[cubic-bezier(0.2,0.9,0.3,1.4)]",
            on && "translate-y-0 bg-primary",
            buzz && "knob-buzz",
            power === "off" && "translate-y-full bg-muted-foreground/50",
          )}
        />
        {buzz &&
          BUZZ_SPARKS.map((deg, i) => (
            <span
              key={deg}
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2"
              style={rotate(deg)}
            >
              <span
                style={{ animationDelay: `${i * 110}ms` }}
                className="spark-buzz absolute -left-px block h-2.5 w-0.5 rounded-full bg-primary"
              />
            </span>
          ))}
        {on && flips > 0 && (
          <span key={flips} aria-hidden="true" className="pointer-events-none absolute inset-0">
            <span className="spark-ring absolute -inset-2 rounded-sm border-2 border-primary" />
            {SPARKS.map((i) => (
              <span key={i} className="absolute left-1/2 top-1/2" style={rotate(i * 45)}>
                <span className="spark-fly spark-now absolute -left-px block h-3 w-0.5 rounded-full bg-primary" />
              </span>
            ))}
          </span>
        )}
      </span>
      <span>
        <span className="flex items-baseline gap-2 font-display uppercase tracking-wide">
          <span key={label.title} className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            {label.title}
          </span>
          <span
            aria-hidden="true"
            className={cn(
              "font-mono text-[10px] tabular-nums transition-colors",
              on ? "text-primary" : "text-muted-foreground",
              buzz && "caret-blink",
            )}
          >
            {label.volts}
          </span>
        </span>
        <span className="block text-xs text-muted-foreground">{label.hint}</span>
      </span>
    </button>
  );
}
