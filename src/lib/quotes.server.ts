import { createClient } from "@supabase/supabase-js";

import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Database } from "@/integrations/supabase/types";
import { normalizeSupabaseUrl } from "@/integrations/supabase/url";

import { getRequest } from "@tanstack/react-start/server";

import { computeTotal, parseItems, pickItems, type LeadInput, type PublicWidget, type SubmitResult } from "./quote";
import { clientIpFromHeaders, SlidingWindowLimiter } from "./rate-limit";

function publicClient() {
  const url = normalizeSupabaseUrl(process.env["SUPABASE_URL"]);
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Backend is not configured");
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

export async function fetchPublicWidget(widgetId: string): Promise<PublicWidget | null> {
  // Looked up one panel at a time by its ID; visitors cannot list panels.
  const { data, error } = await publicClient().rpc("get_public_widget", {
    p_widget_id: widgetId,
  });
  if (error) {
    console.error("fetchPublicWidget failed", error.message);
    throw new Error("Could not load the quote panel");
  }
  const row = data[0];
  if (!row) return null;
  return { ...row, items: parseItems(row.items) };
}

// Per-instance limits (best effort across serverless instances) plus a
// database duplicate check below: together they stop a visitor flooding a
// business's inbox.
const TEN_MINUTES_MS = 10 * 60 * 1000;
const perVisitorPerPanel = new SlidingWindowLimiter(5, TEN_MINUTES_MS);
const perVisitorAllPanels = new SlidingWindowLimiter(20, TEN_MINUTES_MS);
const DUPLICATE_WINDOW_MS = 60 * 1000;

function visitorIp(): string {
  try {
    return clientIpFromHeaders(getRequest().headers);
  } catch {
    return "unknown";
  }
}

function fakeReceipt(leadId: string, total: number, items: PublicWidget["items"]) {
  return {
    lead_id: leadId,
    total_price: total,
    created_at: new Date().toISOString(),
    items,
    payment_method: "cash" as const,
    paid: false,
  };
}

export async function createLead(input: LeadInput): Promise<SubmitResult> {
  const ip = visitorIp();
  if (ip !== "unknown") {
    const panelLimit = perVisitorPerPanel.check(`${ip}:${input.widgetId}`);
    const allLimit = panelLimit.allowed
      ? perVisitorAllPanels.check(ip)
      : { allowed: true, retryAfterSeconds: 0 };
    if (!panelLimit.allowed || !allLimit.allowed) {
      return {
        ok: false,
        error: "Too many quote requests from this connection. Please wait a few minutes and try again.",
      };
    }
  }

  const widget = await fetchPublicWidget(input.widgetId);
  if (!widget) return { ok: false, error: "Quote panel not found." };

  // Prices come from the panel's saved list, never from the browser.
  const chosen = pickItems(widget.items, input.selectedIds);
  if (chosen.length === 0) return { ok: false, error: "Select at least one job first." };
  const total = computeTotal(chosen);

  // Honeypot tripped: a bot filled the hidden field. Pretend it worked and save nothing.
  if (input.website?.trim()) {
    const fakeId = `ld_${crypto.randomUUID().replace(/-/g, "").slice(0, 8)}`;
    return { ok: true, receipt: fakeReceipt(fakeId, total, chosen) };
  }

  // Same visitor hammering the same panel with the same number in under a minute.
  const since = new Date(Date.now() - DUPLICATE_WINDOW_MS).toISOString();
  const { data: recent } = await supabaseAdmin
    .from("leads")
    .select("id")
    .eq("widget_id", widget.widget_id)
    .eq("phone", input.phone)
    .gte("created_at", since)
    .limit(1);
  if (recent && recent.length > 0) {
    return {
      ok: false,
      error: "You've just sent this quote — please wait a minute before trying again.",
    };
  }

  const { data, error } = await supabaseAdmin
    .from("leads")
    .insert({
      widget_id: widget.widget_id,
      customer_name: input.customer_name,
      phone: input.phone,
      postcode: input.postcode.toUpperCase(),
      notes: input.notes,
      selected_items: chosen,
      total_price: total,
      payment_method: input.payment_method,
      payment_status: "unpaid",
    })
    .select("lead_id, created_at")
    .single();

  if (error || !data) {
    console.error("createLead failed", error?.message);
    return { ok: false, error: "Could not send your quote. Please try again." };
  }

  return {
    ok: true,
    receipt: {
      lead_id: data.lead_id,
      total_price: total,
      created_at: data.created_at,
      items: chosen,
      payment_method: "cash",
      paid: false,
    },
  };
}
