import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Save, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { QuotePanel } from "@/components/quote/QuotePanel";
import { myWidgetQuery, saveWidget } from "@/lib/dashboard-queries";
import {
  CARD_PAYMENTS_LIVE,
  widgetEditSchema,
  type PublicWidget,
  type QuoteItem,
} from "@/lib/quote";

const FIELD =
  "w-full rounded-sm border border-input bg-background px-3 py-2.5 text-sm placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline-hidden";
const LABEL = "mb-1.5 block text-[11px] uppercase tracking-[0.2em] text-muted-foreground";

type TextKey = "title" | "subtitle" | "cta_label" | "promo_text" | "phone";

const TEXT_FIELDS: { key: TextKey; label: string; max: number; placeholder: string }[] = [
  { key: "title", label: "Headline", max: 100, placeholder: "Price it from the panel." },
  { key: "subtitle", label: "Subtitle", max: 200, placeholder: "Flip on the jobs you need." },
  { key: "cta_label", label: "Button text", max: 50, placeholder: "Lock in this quote" },
  {
    key: "promo_text",
    label: "Promo badge (optional)",
    max: 80,
    placeholder: "No call-out fee when booked online",
  },
  { key: "phone", label: "Phone shown on receipts (optional)", max: 30, placeholder: "0161 496 0732" },
];

export function WidgetBuilder({ userId, widget }: { userId: string; widget: PublicWidget }) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState(widget);

  const save = useMutation({
    mutationFn: async (next: PublicWidget) => {
      const parsed = widgetEditSchema.safeParse(next);
      if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message ?? "Please check your panel details.");
      }
      await saveWidget(userId, parsed.data);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: myWidgetQuery(userId).queryKey });
      toast.success("Saved and live");
    },
    onError: (error) => toast.error(error.message),
  });

  const updateItem = (index: number, patch: Partial<QuoteItem>) => {
    setDraft({
      ...draft,
      items: draft.items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    });
  };

  const addItem = () => {
    if (draft.items.length >= 40) return;
    const id = `itm_${crypto.randomUUID().slice(0, 8)}`;
    setDraft({
      ...draft,
      items: [...draft.items, { id, code: "NEW", label: "New service", price: 100 }],
    });
  };

  const removeItem = (index: number) => {
    if (draft.items.length <= 1) return;
    setDraft({ ...draft, items: draft.items.filter((_, i) => i !== index) });
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    save.mutate(draft);
  };

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <form onSubmit={onSubmit} className="space-y-6 border border-border bg-card p-6 sm:p-8" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          {TEXT_FIELDS.map((field) => (
            <div key={field.key} className={field.key === "subtitle" ? "sm:col-span-2" : undefined}>
              <label htmlFor={`wb-${field.key}`} className={LABEL}>
                {field.label}
              </label>
              <input
                id={`wb-${field.key}`}
                maxLength={field.max}
                placeholder={field.placeholder}
                value={draft[field.key]}
                onChange={(e) => setDraft({ ...draft, [field.key]: e.target.value })}
                className={FIELD}
              />
            </div>
          ))}
          <div>
            <label htmlFor="wb-accent" className={LABEL}>
              Accent colour
            </label>
            <div className="flex items-center gap-3">
              <input
                id="wb-accent"
                type="color"
                value={draft.accent_color}
                onChange={(e) => setDraft({ ...draft, accent_color: e.target.value })}
                className="h-10 w-14 cursor-pointer rounded-sm border border-input bg-background"
              />
              <span className="font-mono text-xs text-muted-foreground">{draft.accent_color}</span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
              Services and guide prices (£)
            </p>
            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-1 border border-border px-3 py-1.5 text-xs hover:border-muted-foreground/60"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add service
            </button>
          </div>

          {draft.items.map((item, index) => (
            <div
              key={item.id}
              className="grid grid-cols-[5rem_minmax(0,1fr)_6rem_2rem] items-center gap-2 animate-in fade-in slide-in-from-left-3 duration-300"
            >
              <input
                aria-label={`Tag for service ${index + 1}`}
                placeholder="Tag"
                maxLength={20}
                value={item.code}
                onChange={(e) => updateItem(index, { code: e.target.value })}
                className={`${FIELD} font-mono text-xs`}
              />
              <input
                aria-label={`Name of service ${index + 1}`}
                placeholder="Service name"
                maxLength={100}
                value={item.label}
                onChange={(e) => updateItem(index, { label: e.target.value })}
                className={FIELD}
              />
              <input
                aria-label={`Price of service ${index + 1}`}
                type="number"
                min={0}
                max={100000}
                step="0.01"
                value={item.price}
                onChange={(e) => {
                  const value = Number(e.target.value);
                  updateItem(index, { price: Number.isFinite(value) ? value : 0 });
                }}
                className={`${FIELD} font-mono`}
              />
              <button
                type="button"
                aria-label={`Remove service ${index + 1}`}
                disabled={draft.items.length <= 1}
                onClick={() => removeItem(index)}
                className="grid h-9 place-items-center text-muted-foreground transition-transform hover:rotate-12 hover:scale-125 hover:text-destructive disabled:opacity-30"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={save.isPending}
          className="inline-flex items-center gap-2 bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:brightness-110 disabled:opacity-50"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          {save.isPending ? "Saving…" : "Save changes"}
        </button>
      </form>

      <div className="xl:sticky xl:top-6 xl:self-start">
        <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
          Live preview · updates as you type
        </p>
        <div className="border border-border bg-background p-5">
          <QuotePanel config={draft} cardEnabled={CARD_PAYMENTS_LIVE} />
        </div>
      </div>
    </div>
  );
}
