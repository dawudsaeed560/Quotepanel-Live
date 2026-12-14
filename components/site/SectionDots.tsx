import { cn } from "@/lib/utils";

import { NAV, useCurrentSection } from "./nav";

/** A column of dots down the right edge: one per section, the current one lit. */
export function SectionDots() {
  const current = useCurrentSection();
  return (
    <nav
      aria-label="Page sections"
      className="fixed right-1.5 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-1 animate-in fade-in slide-in-from-right-4 duration-700 lg:flex"
    >
      {NAV.map((item) => {
        const active = current === item.id;
        return (
          <a
            key={item.id}
            href={`#${item.id}`}
            aria-label={item.label}
            aria-current={active ? "true" : undefined}
            className="group flex items-center justify-end gap-2 py-1.5"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none translate-x-2 border border-border bg-background px-2 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-foreground opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
            >
              {item.label}
            </span>
            <span
              aria-hidden="true"
              className={cn(
                "h-2 w-2 rounded-full border border-primary transition-all duration-300 group-hover:scale-150",
                active ? "led-pulse scale-150 bg-primary" : "bg-background",
              )}
            />
          </a>
        );
      })}
    </nav>
  );
}
