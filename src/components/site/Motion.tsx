import type Lenis from "lenis";
import { ArrowUp } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react";

import { gbp } from "@/lib/quote";
import { cn } from "@/lib/utils";

type IndexStyle = CSSProperties & Record<"--i", number>;

export function indexStyle(i: number): IndexStyle {
  return { "--i": i };
}

/** Splits a heading into words that rise one after another inside a <Reveal>. */
export function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((word, i) => (
        <span key={`${i}-${word}`}>
          <span className="word" style={indexStyle(i)}>
            {word}
          </span>{" "}
        </span>
      ))}
    </>
  );
}

/** Leans gently towards the mouse. */
export function Tilt({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || event.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${-py * 6}deg) rotateY(${px * 6}deg)`;
  };
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = "";
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={cn("transition-transform duration-200 ease-out will-change-transform", className)}
    >
      {children}
    </div>
  );
}

/** A price that counts up from zero the first time it scrolls into view. */
export function CountUp({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let frame = 0;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / 1100);
        setShown(Math.round(value * (1 - (1 - t) ** 3)));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <span ref={ref} className={className}>
      {gbp(shown)}
    </span>
  );
}

/** A thin bar across the top of the page that fills as the visitor scrolls. */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? window.scrollY / max : 0;
      if (ref.current) ref.current.style.transform = `scaleX(${ratio})`;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="glow-primary fixed inset-x-0 top-0 z-50 h-0.5 origin-left scale-x-0 bg-primary"
    />
  );
}

/** Giant hollow lettering that lights up letter by letter inside a <Reveal>. */
export function PowerWord({ text }: { text: string }) {
  return (
    <p
      aria-hidden="true"
      className="power-word select-none text-center font-display text-[17vw] uppercase leading-none"
    >
      {text.split("").map((char, i) => (
        <span key={`${i}-${char}`} style={indexStyle(i)}>
          {char}
        </span>
      ))}
    </p>
  );
}

/**
 * Makes the whole page glide: wheel and trackpad scrolling ease to a stop, and the page's own
 * "#" links travel to their section instead of jumping. Off for reduced-motion visitors.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let lenis: Lenis | undefined;
    let cancelled = false;
    void import("lenis").then(({ default: LenisScroll }) => {
      if (cancelled) return;
      lenis = new LenisScroll({
        autoRaf: true,
        lerp: 0.085,
        // While a dialog has the page locked, leave the wheel to the dialog.
        prevent: () => document.body.hasAttribute("data-scroll-locked"),
      });
    });

    const onClick = (event: MouseEvent) => {
      if (!lenis || event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest("a[href^='#']");
      if (!(link instanceof HTMLAnchorElement)) return;
      const el = document.getElementById(link.hash.slice(1));
      if (!el) return;
      // Stop the browser's own jump so only the glide moves the page.
      event.preventDefault();
      const distance = Math.abs(el.getBoundingClientRect().top);
      lenis.scrollTo(el, {
        duration: Math.min(1.6, 0.7 + distance / 4500),
        easing: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
      });
    };
    document.addEventListener("click", onClick);

    return () => {
      cancelled = true;
      document.removeEventListener("click", onClick);
      lenis?.destroy();
    };
  }, []);

  return null;
}

/** A small button that pops up once the visitor has scrolled down, and glides back to the top. */
export function BackToTop() {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const update = () => setShown(window.scrollY > 700);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  if (!shown) return null;
  return (
    <a
      href="#top"
      aria-label="Back to top"
      className="pop-in glow-primary fixed bottom-5 right-5 z-30 grid h-11 w-11 place-items-center border border-primary bg-background text-primary transition-colors duration-300 hover:bg-primary hover:text-primary-foreground"
    >
      <ArrowUp aria-hidden="true" className="arrow-bob h-4 w-4" />
    </a>
  );
}
