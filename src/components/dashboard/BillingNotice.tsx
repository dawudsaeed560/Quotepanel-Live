import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  BILLING_PLANS,
  PLAN_DETAILS,
  type BillingPlan,
  type BillingRedirect,
  type BillingSnapshot,
  type BillingState,
} from "@/lib/billing";
import { startCheckout, startPortal } from "@/lib/billing.functions";
import { billingQuery } from "@/lib/billing-queries";
import { cn } from "@/lib/utils";

/** Loads the account's billing state and handles the return from Stripe Checkout. */
export function useBilling() {
  const queryClient = useQueryClient();
  const query = useQuery(billingQuery());

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const result = params.get("billing");
    if (!result) return undefined;

    const invalidate = () => {
      void queryClient.invalidateQueries({ queryKey: billingQuery().queryKey });
    };
    const timers: number[] = [];

    if (result === "success") {
      toast.success("Payment received — your plan switches on in a moment.");
      // The webhook can land a second or two after Stripe redirects back.
      timers.push(window.setTimeout(invalidate, 2000));
      timers.push(window.setTimeout(invalidate, 6000));
    } else if (result === "cancelled") {
      toast("Checkout cancelled — no charge was made.");
    }

    params.delete("billing");
    const rest = params.toString();
    window.history.replaceState(
      {},
      "",
      `${window.location.pathname}${rest ? `?${rest}` : ""}${window.location.hash}`,
    );

    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [queryClient]);

  return query;
}

function useBillingActions() {
  const [busy, setBusy] = useState<string | null>(null);

  const run = async (key: string, action: () => Promise<BillingRedirect>): Promise<void> => {
    setBusy(key);
    try {
      const result = await action();
      if (result.ok) {
        window.location.assign(result.url);
        return;
      }
      toast.error(result.error);
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  return {
    busy,
    subscribe: (plan: BillingPlan) => run(plan, () => startCheckout({ data: { plan } })),
    portal: () => run("portal", () => startPortal()),
  };
}

type Actions = ReturnType<typeof useBillingActions>;

function PlanButtons({
  plans,
  actions,
}: {
  plans: BillingSnapshot["plans"];
  actions: Actions;
}) {
  const available = BILLING_PLANS.filter((plan) => plans[plan]);
  if (available.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {available.map((plan) => {
        const details = PLAN_DETAILS[plan];
        return (
          <button
            key={plan}
            type="button"
            disabled={actions.busy !== null}
            onClick={() => {
              void actions.subscribe(plan);
            }}
            className={cn(
              "px-4 py-2.5 text-xs font-semibold uppercase tracking-wider transition-all duration-200 disabled:opacity-50",
              plan === "monthly"
                ? "bg-primary text-primary-foreground hover:brightness-110"
                : "border border-primary text-primary hover:bg-primary/10",
            )}
          >
            {actions.busy === plan
              ? "Opening checkout…"
              : `${details.price}/${details.cadence} · ${details.label}`}
          </button>
        );
      })}
    </div>
  );
}

function PortalButton({
  actions,
  label = "Manage billing",
  primary = false,
}: {
  actions: Actions;
  label?: string;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={actions.busy !== null}
      onClick={() => {
        void actions.portal();
      }}
      className={cn(
        "px-4 py-2.5 text-xs transition-colors disabled:opacity-50",
        primary
          ? "bg-primary font-semibold uppercase tracking-wider text-primary-foreground hover:brightness-110"
          : "border border-border text-muted-foreground hover:text-foreground",
      )}
    >
      {actions.busy === "portal" ? "Opening…" : label}
    </button>
  );
}

/** Thin status strip above the dashboard: trial days left, or plan/renewal state. */
export function BillingNotice({
  snapshot,
  state,
}: {
  snapshot: BillingSnapshot;
  state: BillingState;
}) {
  const actions = useBillingActions();
  if (!snapshot.configured || !state.hasAccess) return null;

  if (state.kind === "active" || state.kind === "past_due") {
    return (
      <section
        data-testid="billing-banner"
        className={cn(
          "flex flex-col justify-between gap-3 border p-4 animate-in fade-in slide-in-from-bottom-3 duration-400 sm:flex-row sm:items-center sm:p-5",
          state.kind === "past_due" ? "border-destructive/50 bg-destructive/5" : "border-border bg-card",
        )}
      >
        <div className="min-w-0">
          <p
            className={cn(
              "text-[11px] uppercase tracking-[0.2em]",
              state.kind === "past_due" ? "text-destructive" : "text-primary",
            )}
          >
            {state.headline}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{state.detail}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {state.kind === "past_due" ? (
            <PortalButton actions={actions} label="Update card" primary />
          ) : null}
          {snapshot.row?.stripe_customer_id ? <PortalButton actions={actions} /> : null}
        </div>
      </section>
    );
  }

  const hasPlan = BILLING_PLANS.some((plan) => snapshot.plans[plan]);
  return (
    <section
      data-testid="billing-banner"
      className="flex flex-col justify-between gap-3 border border-primary/40 bg-primary/5 p-4 animate-in fade-in slide-in-from-bottom-3 duration-400 sm:flex-row sm:items-center sm:p-5"
    >
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-[0.2em] text-primary">{state.headline}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {state.detail}. {PLAN_DETAILS.monthly.price}/{PLAN_DETAILS.monthly.cadence} after your
          trial — one extra job pays for the year.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {hasPlan ? (
          <>
            <PlanButtons plans={snapshot.plans} actions={actions} />
            {snapshot.row?.stripe_customer_id ? <PortalButton actions={actions} /> : null}
          </>
        ) : (
          <span className="text-xs text-muted-foreground">
            Card payments are being switched on — your trial is unaffected.
          </span>
        )}
      </div>
    </section>
  );
}

/** Shown instead of the builder and leads once the trial ends without a plan. */
export function BillingWall({
  snapshot,
  state,
}: {
  snapshot: BillingSnapshot;
  state: BillingState;
}) {
  const actions = useBillingActions();
  const hasPlan = BILLING_PLANS.some((plan) => snapshot.plans[plan]);

  return (
    <section
      data-testid="billing-wall"
      className="mx-auto w-full max-w-xl border border-border bg-card p-6 text-center animate-in fade-in zoom-in-95 duration-300 sm:p-8"
    >
      <p className="text-[11px] uppercase tracking-[0.2em] text-primary">
        {state.kind === "canceled" ? "Subscription ended" : "Trial finished"}
      </p>
      <h2 className="mt-2 font-serif text-3xl leading-tight">{state.headline}</h2>
      <p className="mt-3 text-sm text-muted-foreground">
        {state.detail} Your public quote panel stays online for your customers.
      </p>
      <div className="mt-6 flex flex-col items-center gap-3">
        {hasPlan ? (
          <PlanButtons plans={snapshot.plans} actions={actions} />
        ) : (
          <p className="text-sm text-muted-foreground">
            Subscriptions aren't switched on yet — please check back shortly.
          </p>
        )}
        {snapshot.row?.stripe_customer_id ? <PortalButton actions={actions} /> : null}
        {state.kind === "canceled" ? (
          <p className="text-xs text-muted-foreground">
            Changed your mind? Resubscribe above — your panel and leads are still here.
          </p>
        ) : null}
      </div>
    </section>
  );
}
