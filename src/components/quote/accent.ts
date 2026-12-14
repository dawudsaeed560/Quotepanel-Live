import type { CSSProperties } from "react";

import { DEFAULT_ACCENT, readableOn } from "@/lib/quote";

type AccentStyle = CSSProperties & Record<`--${string}`, string>;

/** Re-points the theme's highlight colour at a business's own accent colour. */
export function accentStyle(accent: string): AccentStyle {
  const color = /^#[0-9a-fA-F]{6}$/.test(accent) ? accent : DEFAULT_ACCENT;
  return {
    "--primary": color,
    "--ring": color,
    "--primary-foreground": readableOn(color),
  };
}
