<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Linting

The `lint` script runs Oxlint with the rules in `oxlint.config.ts`.
Run it after changing code and fix each finding in the code: do not disable a
rule, add an ignore or add a cast. Fix type errors first.

Common findings:

- Unhandled promise: `await` it, return it or give it a `.catch()`. Use `void`
  only when a failure needs no handling.
- `as` cast: check the value instead.
- `sort()` or `reverse()`: use `toSorted()` or `toReversed()`.
- Impure render: read the clock, random values and refs in an effect or a
  handler.
- Component defined inside a component: move it to module level.
- File over 600 lines: move a component, hook or helper into its own file.

## Architecture

- The quote panel UI is one component, `src/components/quote/QuotePanel.tsx`, used by the public embed page, the landing demo and the dashboard preview. Why: all three must look and behave identically; without `onSubmit` it runs as a demo and saves nothing.
- A business's accent colour is applied by overriding the `--primary` tokens on the panel wrapper (`components/quote/accent.ts`), never with per-element colour styles. Why: every token-based class follows the accent for free.
- Quote requests are created only in `src/lib/quotes.server.ts`, which re-prices from the saved panel and ignores any price sent by the browser. Why: totals must not be forgeable.
- Dashboard reads and writes go through the browser client under row-level access rules (`src/lib/dashboard-queries.ts`); visitors have no direct write access to `leads`. Why: owners only ever touch their own rows.
- `CARD_PAYMENTS_LIVE` in `src/lib/quote.ts` gates the card option in checkout. Why: the card button must stay disabled until a payment provider is enabled.
- Pricing and validation rules live in `src/lib/quote.ts` with tests in `src/test/quote-rules.test.ts`.
- Public panel reads go through the `get_public_widget(p_widget_id)` database function, never a direct table read; `widgets` is readable only by its owner. Why: visitors must not be able to list every business.
- Motion is CSS-first: keyframes and helper classes live in the "Motion" block of `src/styles.css`, with small React helpers in `src/components/site/Motion.tsx`. Every looping animation class must be added to both the `html[data-motion="off"]` pause rule and the reduced-motion block. Why: the "Pause animations" button and reduced-motion visitors must stop all loops.
- The hero power-up sequence (off, buzz, on) lives in `usePowerUp` in `src/components/site/PowerSwitch.tsx`; the page renders already in "buzz" (no start delay) and turns on once; any click cancels it and hands the switch to the visitor. Why: the automatic start must never fight a visitor's own flip.
- `CustomCursor` is mounted once in `__root.tsx` and skips `/embed/*` and touch devices. Why: embedded panels sit inside other sites and must keep the host's cursor.
- On the home page the selected demo trade re-colours the whole site: `useSiteAccent` (`components/site/use-site-accent.ts`) sets the same `--primary` tokens on `<html>` and removes them on unmount; `--primary` is a registered colour property so the change fades. Why: the cursor and every section must follow the trade, and other pages must keep the default colour.
- Demo trades and their categories live in `src/lib/demo-industries.ts`; the picker and footer ticker read from it. Why: one list to edit when trades change.
- Picking a demo trade plays the shock first and only then changes `activeId` (`SHOCK_MS` in `DemoSection.tsx`); reduced-motion visitors switch at once. Why: the jolt must show in the old colour before the new one fades in.
- Home-page scrolling is driven by `SmoothScroll` (`Motion.tsx`, the `lenis` library), which also handles in-page "#" links; do not add CSS `scroll-behavior: smooth` or a second scroll animator. Why: two scrollers fight and the glide stutters.
- The home page's section list lives in `src/components/site/nav.ts`; the top menu, phone menu and side dots read it. Why: a new section must show up in all three.
