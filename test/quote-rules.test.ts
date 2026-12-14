import { describe, expect, it } from "vitest";

import {
  computeTotal,
  isValidPhone,
  leadInputSchema,
  pickItems,
  whatsappLink,
  type QuoteItem,
} from "@/lib/quote";

const ITEMS: QuoteItem[] = [
  { id: "a", code: "32A", label: "EV charger 7kW", price: 895 },
  { id: "b", code: "100A", label: "Consumer unit", price: 550 },
  { id: "c", code: "6A", label: "EICR report", price: 160.1 },
  { id: "d", code: "16A", label: "Extra double socket", price: 95.2 },
];

describe("guide price", () => {
  it("adds up only the services the customer switched on", () => {
    expect(computeTotal(pickItems(ITEMS, ["a", "b"]))).toBe(1445);
  });

  it("prices from the panel's own list and ignores unknown services", () => {
    expect(computeTotal(pickItems(ITEMS, ["a", "not-on-the-panel"]))).toBe(895);
  });

  it("stays exact to the penny", () => {
    expect(computeTotal(pickItems(ITEMS, ["c", "d"]))).toBe(255.3);
  });
});

describe("quote request", () => {
  const valid = {
    widgetId: "qp_abc",
    customer_name: "Sam Carter",
    phone: "07700 900123",
    postcode: "M1 1AA",
    notes: "",
    selectedIds: ["a"],
    payment_method: "cash",
  };

  it("accepts a complete request", () => {
    expect(leadInputSchema.safeParse(valid).success).toBe(true);
  });

  it("needs a phone number of at least 10 digits", () => {
    expect(isValidPhone("07700 900123")).toBe(true);
    expect(isValidPhone("0770 900")).toBe(false);
    expect(leadInputSchema.safeParse({ ...valid, phone: "12345" }).success).toBe(false);
  });

  it("needs at least one service", () => {
    expect(leadInputSchema.safeParse({ ...valid, selectedIds: [] }).success).toBe(false);
  });
});

describe("WhatsApp customer link", () => {
  it("uses the UK country code and carries the reference and total", () => {
    const link = whatsappLink({
      phone: "07700 900123",
      customerName: "Sam",
      businessName: "Apex Electrical",
      leadId: "ld_12345678",
      total: 895,
    });
    expect(link.startsWith("https://wa.me/447700900123?text=")).toBe(true);
    const text = decodeURIComponent(link.split("?text=")[1] ?? "");
    expect(text).toContain("ld_12345678");
    expect(text).toContain("£895");
  });
});
