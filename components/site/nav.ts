import { useEffect, useState } from "react";

/** The home page's sections, in page order; the top menu, phone menu and side dots all read it. */
export const NAV = [
  { id: "how", label: "How it works" },
  { id: "demo", label: "Live demo" },
  { id: "compare", label: "Why switch" },
  { id: "embed", label: "Embed" },
  { id: "pricing", label: "Pricing" },
  { id: "faq", label: "Questions" },
];

/** The id of the section crossing the middle of the screen, or "" above the first one. */
export function useCurrentSection() {
  const [current, setCurrent] = useState("");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setCurrent(entry.target.id);
          else setCurrent((id) => (id === entry.target.id ? "" : id));
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const item of NAV) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  return current;
}
