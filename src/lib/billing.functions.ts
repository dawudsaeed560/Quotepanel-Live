import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

import { appOrigin, createCheckoutSession, createPortalSession, getBillingForUser } from "./billing.server";

export const getBilling = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => getBillingForUser(context.userId));

export const startCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ plan: z.enum(["monthly", "annual"]) }).parse(data))
  .handler(async ({ context, data }) => {
    const { data: userData } = await context.supabase.auth.getUser();
    return createCheckoutSession(context.userId, data.plan, userData.user?.email ?? "", appOrigin());
  });

export const startPortal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => createPortalSession(context.userId, appOrigin()));
