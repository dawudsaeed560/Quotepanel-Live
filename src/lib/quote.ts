import { z } from "zod";

/** Card payments stay off until the payment provider is switched on for this project. */
export const CARD_PAYMENTS_LIVE = false;

export const DEFAULT_ACCENT = "#f2d21f";

export const quoteItemSchema = z.object({
  id: z.string().min(1).max(40),
  code: z.string().max(20),
  label: z.string().min(1).max(100),
  price: z.number().min(0).max(100_000),
});
export type QuoteItem = z.infer<typeof quoteItemSchema>;

export const widgetEditSchema = z.object({
  title: z.string().trim().min(2, "Headline needs at least 2 characters").max(100),
  subtitle: z.string().trim().max(200),
  phone: z.string().trim().max(30),
  accent_color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Pick a valid colour"),
  cta_label: z.string().trim().min(1, "Button text can't be empty").max(50),
  promo_text: z.string().trim().max(80),
  items: z
    .array(quoteItemSchema)
    .min(1, "Add at least one service")
    .max(40, "40 services is the limit"),
});
export type WidgetEdit = z.infer<typeof widgetEditSchema>;

export type PublicWidget = WidgetEdit & {
  widget_id: string;
  business_name: string;
};

export const leadInputSchema = z.object({
  widgetId: z.string().min(1).max(60),
  customer_name: z.string().trim().min(2, "Please enter your name.").max(80),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine(isValidPhone, "Please enter a valid phone number."),
  postcode: z
    .string()
    .trim()
    .min(3, "Please enter your postcode.")
    .max(20)
    .refine(isValidPostcode, "Please enter a full UK postcode, e.g. M1 1AA."),
  notes: z.string().trim().max(400),
  selectedIds: z.array(z.string().min(1).max(40)).min(1, "Select at least one job first.").max(40),
  payment_method: z.literal("cash"),
  // Honeypot: hidden from people, so anything in here was filled by a bot.
  website: z.string().max(200).optional(),
});
export type LeadInput = z.infer<typeof leadInputSchema>;

export type LeadReceipt = {
  lead_id: string;
  total_price: number;
  created_at: string;
  items: QuoteItem[];
  payment_method: "cash" | "card";
  paid: boolean;
};

export type SubmitResult = { ok: true; receipt: LeadReceipt } | { ok: false; error: string };

/** A phone number needs at least 10 digits. */
export function isValidPhone(phone: string): boolean {
  return phone.replace(/\D/g, "").length >= 10;
}

/** A full UK postcode, e.g. "M1 1AA", "SW1A 1AA" or "ec1a1bb". */
export function isValidPostcode(postcode: string): boolean {
  return /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test(postcode.trim());
}

/** Keeps only well-formed services from stored panel data. */
export function parseItems(raw: unknown): QuoteItem[] {
  if (!Array.isArray(raw)) return [];
  const items: QuoteItem[] = [];
  for (const entry of raw) {
    const parsed = quoteItemSchema.safeParse(entry);
    if (parsed.success) items.push(parsed.data);
  }
  return items;
}

/** The services a customer switched on, priced from the panel's own list. */
export function pickItems(items: QuoteItem[], selectedIds: string[]): QuoteItem[] {
  const wanted = new Set(selectedIds);
  return items.filter((item) => wanted.has(item.id));
}

/** The guide price: the sum of the chosen services, to the penny. */
export function computeTotal(items: QuoteItem[]): number {
  const pence = items.reduce((sum, item) => sum + Math.round(item.price * 100), 0);
  return pence / 100;
}

export function gbp(value: number): string {
  const whole = Number.isInteger(value);
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/** Black or white, whichever reads better on the given colour. */
export function readableOn(hex: string): string {
  const match = /^#([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$/.exec(hex);
  if (!match) return "#111111";
  const [r, g, b] = [match[1], match[2], match[3]].map((part) => parseInt(part ?? "0", 16));
  const luminance = (0.299 * (r ?? 0) + 0.587 * (g ?? 0) + 0.114 * (b ?? 0)) / 255;
  return luminance > 0.55 ? "#111111" : "#ffffff";
}

/** UK numbers starting 0 become 44…, as WhatsApp links need the country code. */
export function whatsappNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) return digits.slice(2);
  if (digits.startsWith("0")) return `44${digits.slice(1)}`;
  return digits;
}

export function whatsappLink(args: {
  phone: string;
  customerName: string;
  businessName: string;
  leadId: string;
  total: number;
}): string {
  const text = `Hi ${args.customerName}, it's ${args.businessName}. Thanks for your quote request (ref ${args.leadId}). Your guide price is ${gbp(args.total)}.`;
  return `https://wa.me/${whatsappNumber(args.phone)}?text=${encodeURIComponent(text)}`;
}
