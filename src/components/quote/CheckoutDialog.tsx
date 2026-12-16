import { ArrowRight, Banknote, Check, CreditCard, Loader2, Lock } from "lucide-react";
import { useState, type CSSProperties, type FormEvent } from "react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  gbp,
  isValidPhone,
  isValidPostcode,
  type LeadReceipt,
  type PublicWidget,
  type QuoteItem,
} from "@/lib/quote";

import { PayOption } from "./PayOption";
import type { QuoteSubmit } from "./QuotePanel";
import { Receipt } from "./Receipt";

type Step = "details" | "pay" | "receipt";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  config: PublicWidget;
  chosen: QuoteItem[];
  total: number;
  cardEnabled: boolean;
  style: CSSProperties;
  onSubmit?: QuoteSubmit;
};

const EMPTY_FORM = { customer_name: "", phone: "", postcode: "", notes: "", website: "" };

const FIELD =
  "w-full rounded-sm border border-input bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline-hidden";
const LABEL = "mb-1.5 block text-[11px] uppercase tracking-[0.2em] text-muted-foreground";

export function CheckoutDialog({
  open,
  onOpenChange,
  config,
  chosen,
  total,
  cardEnabled,
  style,
  onSubmit,
}: Props) {
  const [step, setStep] = useState<Step>("details");
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<LeadReceipt | null>(null);

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next);
    if (!next) {
      setError("");
      if (step === "receipt") {
        setStep("details");
        setReceipt(null);
        setForm(EMPTY_FORM);
      }
    }
  };

  const continueToPay = (event: FormEvent) => {
    event.preventDefault();
    if (form.customer_name.trim().length < 2) return setError("Please enter your name.");
    if (!isValidPhone(form.phone)) return setError("Please enter a valid phone number.");
    if (!isValidPostcode(form.postcode)) {
      return setError("Please enter a full UK postcode, e.g. M1 1AA.");
    }
    setError("");
    return setStep("pay");
  };

  const payWithCash = async () => {
    setError("");
    if (!onSubmit) {
      setReceipt({
        lead_id: "DEMO-0001",
        total_price: total,
        created_at: new Date().toISOString(),
        items: chosen,
        payment_method: "cash",
        paid: false,
      });
      setStep("receipt");
      return;
    }
    setBusy(true);
    try {
      const result = await onSubmit({
        ...form,
        selectedIds: chosen.map((item) => item.id),
        payment_method: "cash",
      });
      if (result.ok) {
        setReceipt(result.receipt);
        setStep("receipt");
      } else {
        setError(result.error);
      }
    } catch {
      setError("Could not send your quote. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        style={style}
        className="max-h-[90vh] gap-0 overflow-y-auto border-border bg-card p-6 text-foreground sm:rounded-md sm:p-8"
      >
        {step === "receipt" && receipt ? (
          <Receipt
            receipt={receipt}
            config={config}
            customerName={form.customer_name.trim()}
            demo={!onSubmit}
            onDone={() => handleOpenChange(false)}
          />
        ) : null}

        {step === "details" ? (
          <form
            onSubmit={continueToPay}
            className="space-y-5 animate-in fade-in slide-in-from-left-4 duration-300"
            noValidate
          >
            <div>
              <DialogTitle className="font-display text-4xl font-normal uppercase leading-none tracking-wide">
                Your details
              </DialogTitle>
              <DialogDescription className="mt-2">
                {chosen.length} {chosen.length === 1 ? "job" : "jobs"} ·{" "}
                <span className="font-mono text-primary">{gbp(total)}</span> guide price
              </DialogDescription>
            </div>
            <div>
              <label htmlFor="qp-name" className={LABEL}>
                Name
              </label>
              <input
                id="qp-name"
                autoComplete="name"
                maxLength={80}
                value={form.customer_name}
                onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                className={FIELD}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="qp-phone" className={LABEL}>
                  Phone
                </label>
                <input
                  id="qp-phone"
                  type="tel"
                  autoComplete="tel"
                  maxLength={30}
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className={FIELD}
                />
              </div>
              <div>
                <label htmlFor="qp-postcode" className={LABEL}>
                  Postcode
                </label>
                <input
                  id="qp-postcode"
                  autoComplete="postal-code"
                  maxLength={20}
                  value={form.postcode}
                  onChange={(e) => setForm({ ...form, postcode: e.target.value })}
                  className={FIELD}
                />
              </div>
            </div>
            <div>
              <label htmlFor="qp-notes" className={LABEL}>
                Notes (optional)
              </label>
              <input
                id="qp-notes"
                maxLength={400}
                placeholder="Property type, preferred day…"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className={FIELD}
              />
            </div>
            {/* Spam trap: hidden from people and assistive tech, so only bots fill it. */}
            <div aria-hidden="true" className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
              <label htmlFor="qp-website">Website</label>
              <input
                id="qp-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
              />
            </div>
            {error ? (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:brightness-110"
            >
              Continue to checkout <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        ) : null}

        {step === "pay" ? (
          <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
            <div>
              <DialogTitle className="font-display text-4xl font-normal uppercase leading-none tracking-wide">
                Checkout
              </DialogTitle>
              <DialogDescription className="mt-2">
                {chosen.length} {chosen.length === 1 ? "job" : "jobs"} ·{" "}
                <span className="font-mono text-primary">{gbp(total)}</span>
              </DialogDescription>
            </div>
            <PayOption
              icon={CreditCard}
              title="Pay by Visa / Debit Card"
              badge={cardEnabled ? "Instant · Apple & Google Pay" : "Not switched on yet"}
              sub="Securely pay online now with Visa, Mastercard, Apple Pay or Google Pay."
              disabled={busy || !cardEnabled}
              onClick={() => undefined}
            />
            <PayOption
              icon={Banknote}
              title="Pay with cash"
              sub="Pay cash in person on the day of the job."
              disabled={busy}
              onClick={payWithCash}
            />
            {error ? (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            ) : null}
            {busy ? (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Sending your quote…
              </p>
            ) : null}
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                disabled={busy}
                onClick={() => setStep("details")}
                className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
              >
                Back to details
              </button>
              {cardEnabled ? (
                <p className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
                  <Lock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  Encrypted card checkout powered by Stripe.
                </p>
              ) : (
                <p className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
                  <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  Nothing to pay today.
                </p>
              )}
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
