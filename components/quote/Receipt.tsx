import { Check } from "lucide-react";

import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { gbp, type LeadReceipt, type PublicWidget } from "@/lib/quote";

type Props = {
  receipt: LeadReceipt;
  config: PublicWidget;
  customerName: string;
  demo: boolean;
  onDone: () => void;
};

const SPARK_ANGLES = [0, 36, 72, 108, 144, 180, 216, 252, 288, 324];

export function Receipt({ receipt, config, customerName, demo, onDone }: Props) {
  return (
    <div className="space-y-5 animate-in fade-in zoom-in-95 duration-300">
      <div className="relative h-16 w-16">
        {SPARK_ANGLES.map((angle) => (
          <span
            key={angle}
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 h-0 w-0"
            style={{ transform: `rotate(${angle}deg)` }}
          >
            <span className="spark-fly absolute -left-px block h-3 w-0.5 rounded-full bg-primary" />
          </span>
        ))}
        <div className="pop-in grid h-16 w-16 place-items-center rounded-full bg-primary text-primary-foreground">
          <Check className="h-8 w-8" aria-hidden="true" />
        </div>
      </div>
      <div>
        <DialogTitle className="font-display text-4xl font-normal uppercase leading-none tracking-wide">
          {receipt.paid ? "Paid & confirmed" : "Quote locked in"}
        </DialogTitle>
        <DialogDescription className="mt-2">
          Reference <b className="font-mono text-primary">{receipt.lead_id}</b> ·{" "}
          {new Date(receipt.created_at).toLocaleString("en-GB")}
        </DialogDescription>
      </div>
      <div className="space-y-2 rounded-sm border border-dashed border-border p-5 font-mono text-sm">
        {receipt.items.map((item, index) => (
          <div
            key={item.id}
            style={{ animationDelay: `${300 + Math.min(index, 10) * 70}ms` }}
            className="flex justify-between gap-4 animate-in fade-in slide-in-from-left-3 fill-mode-both"
          >
            <span className="min-w-0">{item.label}</span>
            <span className="shrink-0 tabular-nums">{gbp(item.price)}</span>
          </div>
        ))}
        <div className="flex justify-between border-t border-border pt-2 text-base font-bold">
          <span>Total</span>
          <span className="tabular-nums text-primary">{gbp(receipt.total_price)}</span>
        </div>
        <p className="pt-1 text-xs text-muted-foreground">
          {receipt.paid ? "Paid online by Visa / Debit Card" : "Pay on the day (Cash)"}
        </p>
      </div>
      <p className="text-sm text-muted-foreground">
        {demo
          ? "This is a demo, so nothing was sent."
          : `Thanks ${customerName}. ${config.business_name} has your request.`}
        {config.phone ? (
          <>
            {" "}
            Questions? Call{" "}
            <a href={`tel:${config.phone}`} className="text-primary underline">
              {config.phone}
            </a>
          </>
        ) : null}
      </p>
      <button
        type="button"
        onClick={onDone}
        className="w-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:brightness-110"
      >
        Done
      </button>
    </div>
  );
}
