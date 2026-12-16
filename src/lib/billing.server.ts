import { getRequest } from "@tanstack/react-start/server";
import Stripe from "stripe";

import { supabaseAdmin } from "@/integrations/supabase/client.server";

import {
  billingFieldsFromSubscription,
  type BillingPlan,
  type BillingRedirect,
  type BillingRow,
  type BillingSnapshot,
} from "./billing";

const BILLING_COLUMNS =
  "user_id, status, trial_ends_at, current_period_end, cancel_at_period_end, stripe_customer_id, stripe_subscription_id";

let stripeClient: { key: string; stripe: Stripe } | undefined;

function envValue(name: string): string {
  return (process.env[name] ?? "").trim();
}

/** Stripe secret key configured on the server, or null while billing is off. */
export function getStripe(): Stripe | null {
  const key = envValue("STRIPE_SECRET_KEY");
  if (!key) return null;
  if (!stripeClient || stripeClient.key !== key) {
    stripeClient = { key, stripe: new Stripe(key) };
  }
  return stripeClient.stripe;
}

export function billingConfigured(): boolean {
  return getStripe() !== null;
}

export function planPriceId(plan: BillingPlan): string | null {
  const priceId = plan === "annual" ? envValue("STRIPE_PRICE_ANNUAL") : envValue("STRIPE_PRICE_MONTHLY");
  return priceId || null;
}

function billingPlans(): Record<BillingPlan, boolean> {
  return {
    monthly: planPriceId("monthly") !== null,
    annual: planPriceId("annual") !== null,
  };
}

/** Public origin used for Stripe redirects back to the dashboard. */
export function appOrigin(): string {
  const configured = envValue("APP_URL").replace(/\/+$/, "");
  if (configured) return configured;
  try {
    const request = getRequest();
    const origin = new URL(request.url).origin;
    if (origin && origin !== "null") return origin;
  } catch {
    // No request in scope (background task); use the production URL.
  }
  return "https://quotepanel-live.vercel.app";
}

function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export async function getBillingRow(userId: string): Promise<BillingRow | null> {
  const { data, error } = await supabaseAdmin
    .from("billing")
    .select(BILLING_COLUMNS)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ?? null;
}

/**
 * Never throws: if the billing table is missing or Stripe is not configured the
 * dashboard is told billing is off and stays fully usable.
 */
export async function getBillingForUser(userId: string): Promise<BillingSnapshot> {
  try {
    const row = await getBillingRow(userId);
    const configured = billingConfigured();
    return { configured, plans: billingPlans(), row };
  } catch (error) {
    console.error("Billing state unavailable", error);
    return { configured: false, plans: { monthly: false, annual: false }, row: null };
  }
}

async function ensureStripeCustomer(userId: string, email: string): Promise<string> {
  const existing = await getBillingRow(userId);
  if (existing?.stripe_customer_id) return existing.stripe_customer_id;

  const stripe = getStripe();
  if (!stripe) throw new Error("Billing is not switched on yet.");

  const params: Stripe.CustomerCreateParams = { metadata: { user_id: userId } };
  if (email) params.email = email;
  const customer = await stripe.customers.create(params);

  const { error } = await supabaseAdmin.from("billing").upsert(
    {
      user_id: userId,
      stripe_customer_id: customer.id,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
  if (error) throw new Error("Could not save billing details. Please try again.");

  return customer.id;
}

/** Creates a Stripe Checkout session for a new £49/mo or £490/yr subscription. */
export async function createCheckoutSession(
  userId: string,
  plan: BillingPlan,
  email: string,
  origin: string,
): Promise<BillingRedirect> {
  try {
    const stripe = getStripe();
    if (!stripe) return { ok: false, error: "Billing is not switched on yet." };
    const priceId = planPriceId(plan);
    if (!priceId) return { ok: false, error: "That plan is not available yet." };

    const customerId = await ensureStripeCustomer(userId, email);
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      client_reference_id: userId,
      line_items: [{ price: priceId, quantity: 1 }],
      allow_promotion_codes: true,
      metadata: { user_id: userId },
      subscription_data: { metadata: { user_id: userId } },
      success_url: `${origin}/dashboard?billing=success`,
      cancel_url: `${origin}/dashboard?billing=cancelled`,
    });
    if (!session.url) return { ok: false, error: "Stripe did not return a checkout link." };
    return { ok: true, url: session.url };
  } catch (error) {
    console.error("createCheckoutSession failed", error);
    return { ok: false, error: errorMessage(error, "Could not start checkout. Please try again.") };
  }
}

/** Opens Stripe's customer portal to update a card, view invoices or cancel. */
export async function createPortalSession(userId: string, origin: string): Promise<BillingRedirect> {
  try {
    const stripe = getStripe();
    if (!stripe) return { ok: false, error: "Billing is not switched on yet." };
    const row = await getBillingRow(userId);
    if (!row?.stripe_customer_id) {
      return { ok: false, error: "No billing account yet — subscribe first." };
    }
    const session = await stripe.billingPortal.sessions.create({
      customer: row.stripe_customer_id,
      return_url: `${origin}/dashboard`,
    });
    return { ok: true, url: session.url };
  } catch (error) {
    console.error("createPortalSession failed", error);
    return { ok: false, error: errorMessage(error, "Could not open the billing portal. Please try again.") };
  }
}

/**
 * Writes a Stripe subscription's current state to the user's billing row.
 * Called from the webhook for checkout completion and subscription updates.
 */
export async function syncSubscription(
  subscription: Stripe.Subscription,
  fallbackUserId: string | null,
): Promise<void> {
  const fields = billingFieldsFromSubscription(subscription);
  let userId = subscription.metadata["user_id"] ?? fallbackUserId;

  if (!userId) {
    const { data } = await supabaseAdmin
      .from("billing")
      .select("user_id")
      .eq("stripe_customer_id", fields.stripe_customer_id)
      .maybeSingle();
    userId = data?.user_id ?? null;
  }

  if (!userId) {
    console.warn("Stripe subscription has no matching QuotePanel account", subscription.id);
    return;
  }

  const { error } = await supabaseAdmin.from("billing").upsert(
    {
      user_id: userId,
      ...fields,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
  if (error) console.error("Could not save subscription state", error.message);
}
