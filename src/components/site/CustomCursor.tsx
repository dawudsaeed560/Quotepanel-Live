import { useRouterState } from "@tanstack/react-router";
import { useEffect, useRef } from "react";

const TEXT_TARGETS =
  'textarea, input:not([type="color"]):not([type="checkbox"]):not([type="radio"]):not([type="range"])';
const HOVER_TARGETS =
  'a, button:not(:disabled), select, label, summary, [role="button"], input[type="color"]';

/** A dot that tracks the pointer with a ring trailing behind it. Mouse users only. */
export function CustomCursor() {
  const wrap = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  // The embeddable panel sits inside other people's websites, so it keeps their cursor.
  const embedded = useRouterState({ select: (s) => s.location.pathname.startsWith("/embed") });

  useEffect(() => {
    const wrapEl = wrap.current;
    const dotEl = dot.current;
    const ringEl = ring.current;
    if (embedded || !wrapEl || !dotEl || !ringEl) return undefined;
    if (!window.matchMedia("(pointer: fine)").matches) return undefined;

    const ease = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0.18;
    const root = document.documentElement;
    root.classList.add("has-cursor");

    let x = -100;
    let y = -100;
    let ringX = -100;
    let ringY = -100;
    let frame = 0;

    const onMove = (event: MouseEvent) => {
      x = event.clientX;
      y = event.clientY;
      dotEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      wrapEl.dataset["visible"] = "1";
      const target = event.target instanceof Element ? event.target : null;
      let state = "default";
      if (target?.closest(TEXT_TARGETS)) state = "text";
      else if (target?.closest(HOVER_TARGETS)) state = "hover";
      wrapEl.dataset["state"] = state;
    };
    const onDown = (event: MouseEvent) => {
      wrapEl.dataset["down"] = "1";
      if (ease === 1) return;
      const ripple = document.createElement("div");
      ripple.className = "cursor-ripple";
      ripple.style.left = `${event.clientX}px`;
      ripple.style.top = `${event.clientY}px`;
      ripple.addEventListener("animationend", () => ripple.remove());
      wrapEl.append(ripple);
    };
    const onUp = () => {
      wrapEl.dataset["down"] = "0";
    };
    const onLeave = () => {
      wrapEl.dataset["visible"] = "0";
    };
    const tick = () => {
      ringX += (x - ringX) * ease;
      ringY += (y - ringY) * ease;
      ringEl.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      frame = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    root.addEventListener("mouseleave", onLeave);
    frame = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      root.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(frame);
      root.classList.remove("has-cursor");
    };
  }, [embedded]);

  if (embedded) return null;

  return (
    <div ref={wrap} className="cursor" aria-hidden="true" data-testid="custom-cursor">
      <div ref={ring} className="cursor-ring" />
      <div ref={dot} className="cursor-dot" />
    </div>
  );
}
