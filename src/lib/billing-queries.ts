import { queryOptions } from "@tanstack/react-query";

import { getBilling } from "./billing.functions";

export const billingQuery = () =>
  queryOptions({
    queryKey: ["billing"],
    queryFn: () => getBilling(),
    staleTime: 30_000,
  });
