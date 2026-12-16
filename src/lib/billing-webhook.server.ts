import type Stripe from "stripe";

import { getStripe, syncSubscription } from "./billing.server";

function json(body: unknown, status: number): Response {
  return Response.json(body, { status });
}

/**
 * Stripe webhook endpoint (`/api/stripe/webhook`).
 * Verifies the signature against the raw body, then syncs subscription state.
 * Safe to receive the same event more than once: every write is an upsert.
 */
export async function handleStripeWebhook(request: Request): Promise<Response> {
  const stripe = getStripe();
  const webhookSecret = (process.env["STRIPE_WEBHOOK_SECRET"] ?? "").trim();
  if (!stripe || !webhookSecret) return json({ error: "Webhook not configured" }, 503);

  const signature = request.headers.get("stripe-signature");
  if (!signature) return json({ error: "Missing stripe-signature header" }, 400);

  const payload = await request.text();
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(payload, signature, webhookSecret);
  } catch (error) {
    console.warn("Rejected Stripe webhook", error instanceof Error ? error.message : error);
    return json({ error: "Invalid signature" }, 400);
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const session = event.data.object;
        const subscriptionId =
          typeof session.subscription === "string" ? session.subscription : (session.subscription?.id ?? null);
        if (subscriptionId) {
          const subscription = await stripe.subscriptions.retrieve(subscriptionId);
          const userId = session.client_reference_id ?? session.metadata?.["user_id"] ?? null;
          await syncSubscription(subscription, userId);
        }
        break;
      }
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        await syncSubscription(event.data.object, null);
        break;
      }
      default:
        break;
    }
  } catch (error) {
    // Returning 500 lets Stripe retry; the upserts make a retry harmless.
    console.error("Stripe webhook handling failed", event.type, error);
    return json({ error: "Webhook handling failed" }, 500);
  }

  return json({ received: true }, 200);
}
