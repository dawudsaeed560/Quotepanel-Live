export const TRIAL_DAYS = 14;

export const BILLING_PLANS = ["monthly", "annual"] as const;
export type BillingPlan = (typeof BILLING_PLANS)[number];

export type PlanDetails = {
  label: string;
  price: string;
  cadence: string;
  note: string;
};

export const PLAN_DETAILS: Record<BillingPlan, PlanDetails> = {
  monthly: {
    label: "Monthly",
    price: "£49",
    cadence: "month",
    note: "Cancel any time",
  },
  annual: {
    label: "Annual",
    price: "£490",
    cadence: "year",
    note: "Two months free",
  },
};

export type BillingRedirect = { ok: true; url: string } | { ok: false; error: string };

export type BillingSnapshot = {
  configured: boolean;
  plans: Record<BillingPlan, boolean>;
  row: BillingRow | null;
};

/** The subset of a Supabase `billing` row the app needs to decide access. */
export type BillingRow = {
  user_id: string;
  status: string;
  trial_ends_at: string;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
};

export type BillingKind = "trial" | "active" | "past_due" | "expired" | "canceled";

export type BillingState = {
  kind: BillingKind;
  hasAccess: boolean;
  daysLeft: number;
  renewsAt: string | null;
  headline: string;
  detail: string;
};

const DAY_MS = 24 * 60 * 60 * 1000;

/** Whole days from `from` to `to`, rounded up, never negative. */
export function daysBetween(from: Date, to: Date): number {
  return Math.max(0, Math.ceil((to.getTime() - from.getTime()) / DAY_MS));
}

export function formatBillingDate(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

/**
 * Turns a billing row into what the dashboard should show and whether the
 * account can use the dashboard. A subscription keeps access while `active`
 * or `past_due` (card retry grace); everything else falls back to the trial.
 */
export function billingState(row: BillingRow | null, now: Date = new Date()): BillingState {
  if (!row) {
    return {
      kind: "trial",
      hasAccess: true,
      daysLeft: TRIAL_DAYS,
      renewsAt: null,
      headline: "Free trial",
      detail: `${TRIAL_DAYS} days left`,
    };
  }

  const hasSubscription = Boolean(row.stripe_subscription_id);
  const status = row.status.toLowerCase();
  const periodEnd = formatBillingDate(row.current_period_end);

  if (hasSubscription && (status === "active" || status === "past_due")) {
    if (status === "past_due") {
      return {
        kind: "past_due",
        hasAccess: true,
        daysLeft: 0,
        renewsAt: row.current_period_end,
        headline: "Payment failed",
        detail: "Update your card to keep your panel active.",
      };
    }
    if (row.cancel_at_period_end) {
      return {
        kind: "active",
        hasAccess: true,
        daysLeft: 0,
        renewsAt: row.current_period_end,
        headline: "Plan active",
        detail: periodEnd ? `Cancels on ${periodEnd}` : "Cancels at the end of this period",
      };
    }
    return {
      kind: "active",
      hasAccess: true,
      daysLeft: 0,
      renewsAt: row.current_period_end,
      headline: "Plan active",
      detail: periodEnd ? `Renews ${periodEnd}` : "Renews automatically",
    };
  }

  const trialEnd = new Date(row.trial_ends_at);
  if (!Number.isNaN(trialEnd.getTime()) && trialEnd.getTime() > now.getTime()) {
    const left = daysBetween(now, trialEnd);
    return {
      kind: "trial",
      hasAccess: true,
      daysLeft: left,
      renewsAt: null,
      headline: "Free trial",
      detail: left === 1 ? "1 day left" : `${left} days left`,
    };
  }

  const wasSubscribed = hasSubscription || status === "canceled" || status === "unpaid";
  return {
    kind: wasSubscribed ? "canceled" : "expired",
    hasAccess: false,
    daysLeft: 0,
    renewsAt: row.current_period_end,
    headline: wasSubscribed ? "Subscription ended" : "Free trial ended",
    detail: "Subscribe to keep editing your panel and seeing new leads.",
  };
}

/** The fields a Stripe subscription contributes to a billing row. */
export type StripeSubscriptionLike = {
  id: string;
  status: string;
  customer: string | { id: string };
  cancel_at_period_end: boolean;
  metadata?: Record<string, string | undefined> | null;
  items?: {
    data?: Array<{
      current_period_end?: number | null;
      price?: { id?: string | null } | null;
    }>;
  } | null;
};

export type BillingSyncFields = {
  stripe_customer_id: string;
  stripe_subscription_id: string;
  stripe_price_id: string | null;
  status: string;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
};

/**
 * Normalises a Stripe subscription (whose period end lives on the first
 * subscription item in current API versions) into billing row fields.
 */
export function billingFieldsFromSubscription(sub: StripeSubscriptionLike): BillingSyncFields {
  const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
  const item = sub.items?.data?.[0] ?? null;
  const periodEndSeconds = item?.current_period_end ?? null;
  return {
    stripe_customer_id: customerId,
    stripe_subscription_id: sub.id,
    stripe_price_id: item?.price?.id ?? null,
    status: sub.status,
    current_period_end:
      typeof periodEndSeconds === "number" && periodEndSeconds > 0
        ? new Date(periodEndSeconds * 1000).toISOString()
        : null,
    cancel_at_period_end: sub.cancel_at_period_end,
  };
}
