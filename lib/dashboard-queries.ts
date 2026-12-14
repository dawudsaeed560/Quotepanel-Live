import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

import { parseItems, type PublicWidget, type QuoteItem, type WidgetEdit } from "./quote";

export type LeadStatus = "new" | "contacted" | "won";

export type Lead = {
  lead_id: string;
  customer_name: string;
  phone: string;
  postcode: string;
  notes: string;
  selected_items: QuoteItem[];
  total_price: number;
  payment_method: string;
  payment_status: string;
  status: string;
  created_at: string;
};

const WIDGET_COLUMNS =
  "widget_id, business_name, title, subtitle, phone, accent_color, cta_label, promo_text, items";

export const myWidgetQuery = (userId: string) =>
  queryOptions({
    queryKey: ["my-widget", userId],
    queryFn: async (): Promise<PublicWidget | null> => {
      const { data, error } = await supabase
        .from("widgets")
        .select(WIDGET_COLUMNS)
        .eq("owner_id", userId)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data ? { ...data, items: parseItems(data.items) } : null;
    },
  });

export const myLeadsQuery = (widgetId: string) =>
  queryOptions({
    queryKey: ["my-leads", widgetId],
    queryFn: async (): Promise<Lead[]> => {
      const { data, error } = await supabase
        .from("leads")
        .select(
          "lead_id, customer_name, phone, postcode, notes, selected_items, total_price, payment_method, payment_status, status, created_at",
        )
        .eq("widget_id", widgetId)
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw new Error(error.message);
      return data.map((row) => ({ ...row, selected_items: parseItems(row.selected_items) }));
    },
  });

export async function saveWidget(userId: string, edit: WidgetEdit): Promise<void> {
  const { error } = await supabase
    .from("widgets")
    .update({ ...edit, updated_at: new Date().toISOString() })
    .eq("owner_id", userId);
  if (error) throw new Error(error.message);
}

export async function setLeadStatus(leadId: string, status: LeadStatus): Promise<void> {
  const { error } = await supabase.from("leads").update({ status }).eq("lead_id", leadId);
  if (error) throw new Error(error.message);
}
