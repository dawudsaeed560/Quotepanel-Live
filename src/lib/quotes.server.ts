import { createClient } from "@supabase/supabase-js";

import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Database } from "@/integrations/supabase/types";
import { normalizeSupabaseUrl } from "@/integrations/supabase/url";

import {
  computeTotal,
  parseItems,
  pickItems,
  type LeadInput,
  type PublicWidget,
  type SubmitResult,
} from "./quote";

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

export async function createLead(input: LeadInput): Promise<SubmitResult> {
  const widget = await fetchPublicWidget(input.widgetId);
  if (!widget) return { ok: false, error: "Quote panel not found." };

  // Prices come from the panel's saved list, never from the browser.
  const chosen = pickItems(widget.items, input.selectedIds);
  if (chosen.length === 0) return { ok: false, error: "Select at least one job first." };
  const total = computeTotal(chosen);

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
