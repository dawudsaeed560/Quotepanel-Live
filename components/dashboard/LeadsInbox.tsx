import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { MessageCircle } from "lucide-react";
import { toast } from "sonner";

import { myLeadsQuery, setLeadStatus, type Lead, type LeadStatus } from "@/lib/dashboard-queries";
import { gbp, whatsappLink } from "@/lib/quote";

const STATUSES: { value: LeadStatus; label: string }[] = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "won", label: "Won" },
];

function paymentLabel(lead: Lead): string {
  if (lead.payment_method === "card") {
    return lead.payment_status === "paid" ? "Paid by card" : "Card · awaiting payment";
  }
  return "Cash on the day";
}

export function LeadsInbox({ widgetId, businessName }: { widgetId: string; businessName: string }) {
  const queryClient = useQueryClient();
  const { data: leads } = useSuspenseQuery(myLeadsQuery(widgetId));

  const changeStatus = useMutation({
    mutationFn: (args: { leadId: string; status: LeadStatus }) =>
      setLeadStatus(args.leadId, args.status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: myLeadsQuery(widgetId).queryKey }),
    onError: () => toast.error("Could not update that quote. Please try again."),
  });

  if (leads.length === 0) {
    return (
      <div className="border border-border bg-card p-10 text-center text-sm text-muted-foreground">
        No quotes yet. Share or embed your panel to start capturing leads.
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {leads.map((lead, index) => (
        <li
          key={lead.lead_id}
          style={{ animationDelay: `${Math.min(index, 10) * 60}ms` }}
          className="animate-in fade-in slide-in-from-bottom-3 fill-mode-both transition-colors hover:border-primary/50 flex flex-col justify-between gap-5 border border-border bg-card p-5 sm:p-6 lg:flex-row lg:items-center"
        >
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-display text-xl uppercase tracking-wide">
                {lead.customer_name}
              </span>
              <span className="border border-border px-2 py-0.5 font-mono text-xs">
                {lead.postcode}
              </span>
              <a href={`tel:${lead.phone}`} className="font-mono text-xs text-primary underline">
                {lead.phone}
              </a>
            </div>
            <p className="font-mono text-xs text-muted-foreground">
              {lead.selected_items.map((item) => `${item.label} (${gbp(item.price)})`).join(" · ")}
            </p>
            {lead.notes ? <p className="text-xs italic">“{lead.notes}”</p> : null}
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Ref {lead.lead_id} · {new Date(lead.created_at).toLocaleString("en-GB")} ·{" "}
              {paymentLabel(lead)}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <span className="font-display text-3xl tabular-nums text-primary">
              {gbp(lead.total_price)}
            </span>
            <a
              href={whatsappLink({
                phone: lead.phone,
                customerName: lead.customer_name,
                businessName,
                leadId: lead.lead_id,
                total: lead.total_price,
              })}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 border border-whatsapp/60 px-3 py-2 text-xs font-semibold text-whatsapp transition-all hover:-translate-y-0.5 hover:bg-whatsapp/10"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp customer
            </a>
            <select
              aria-label={`Status for ${lead.customer_name}`}
              value={lead.status}
              onChange={(e) => {
                const next = STATUSES.find((s) => s.value === e.target.value);
                if (next) changeStatus.mutate({ leadId: lead.lead_id, status: next.value });
              }}
              className="rounded-sm border border-input bg-background px-3 py-2 font-mono text-xs uppercase"
            >
              {STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>
        </li>
      ))}
    </ul>
  );
}
