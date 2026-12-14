import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { leadInputSchema } from "./quote";
import { createLead, fetchPublicWidget } from "./quotes.server";

export const getPublicWidget = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ widgetId: z.string().min(1).max(60) }).parse(d))
  .handler(async ({ data }) => fetchPublicWidget(data.widgetId));

export const submitLead = createServerFn({ method: "POST" })
  .inputValidator((d) => leadInputSchema.parse(d))
  .handler(async ({ data }) => createLead(data));
