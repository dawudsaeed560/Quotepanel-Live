import { useEffect } from "react";

import { accentStyle } from "@/components/quote/accent";

/** Re-colours the whole page (cursor included) in a trade's accent while mounted. */
export function useSiteAccent(accent: string) {
  useEffect(() => {
    const root = document.documentElement;
    const entries = Object.entries(accentStyle(accent));
    for (const [name, value] of entries) root.style.setProperty(name, String(value));
    return () => {
      for (const [name] of entries) root.style.removeProperty(name);
    };
  }, [accent]);
}
