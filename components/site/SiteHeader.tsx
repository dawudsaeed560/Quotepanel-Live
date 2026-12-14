import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { useSessionUser } from "@/hooks/use-session-user";
import { cn } from "@/lib/utils";

import { Logo } from "./Logo";
import { indexStyle } from "./Motion";
import { NAV, useCurrentSection } from "./nav";

export function SiteHeader() {
  const userId = useSessionUser();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const current = useCurrentSection();

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 border-b backdrop-blur transition-all duration-300 animate-in fade-in slide-in-from-top-4",
        scrolled ? "border-border bg-background/95 shadow-2xl" : "border-border/60 bg-background/70",
      )}
    >
      <div
        className={cn(
          "mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 transition-all duration-300",
          scrolled ? "h-12" : "h-16",
        )}
      >
        <Link to="/" aria-label="QuotePanel home">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-8 text-xs text-muted-foreground md:flex">
          {NAV.map((item, i) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              data-active={current === item.id}
              style={indexStyle(i)}
              className="nav-link nav-drop hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="phone-menu"
            onClick={() => setOpen((value) => !value)}
            className="order-last grid h-9 w-9 place-items-center border border-border transition-colors hover:border-primary md:hidden"
          >
            <span aria-hidden="true" className="relative block h-3 w-4">
              <span
                className={cn(
                  "absolute inset-x-0 top-0 h-0.5 bg-foreground transition-all duration-300",
                  open && "top-1/2 -translate-y-1/2 rotate-45 bg-primary",
                )}
              />
              <span
                className={cn(
                  "absolute inset-x-0 bottom-0 h-0.5 bg-foreground transition-all duration-300",
                  open && "bottom-1/2 translate-y-1/2 -rotate-45 bg-primary",
                )}
              />
            </span>
          </button>
          {userId ? (
            <Link
              to="/dashboard"
              className="bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:brightness-110"
            >
              Open dashboard
            </Link>
          ) : (
            <>
              <Link to="/auth" className="hidden text-xs hover:text-primary sm:block">
                Log in
              </Link>
              <Link
                to="/auth"
                className="bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:brightness-110"
              >
                Start free trial
              </Link>
            </>
          )}
        </div>
      </div>
      {open ? (
        <nav
          id="phone-menu"
          aria-label="Menu"
          className="border-t border-border bg-background animate-in fade-in slide-in-from-top-2 duration-300 md:hidden"
        >
          {NAV.map((item, i) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={() => setOpen(false)}
              data-active={current === item.id}
              style={indexStyle(i)}
              className="menu-row flex items-center gap-3 border-b border-border px-5 py-4 font-display text-lg uppercase tracking-wide text-muted-foreground data-[active=true]:text-primary"
            >
              <span className="font-mono text-[10px] text-primary">0{i + 1}</span>
              {item.label}
            </a>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
