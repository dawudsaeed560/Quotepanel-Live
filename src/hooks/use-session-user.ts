import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { supabase } from "@/integrations/supabase/client";

export const SESSION_USER_KEY = ["session-user"] as const;

/** The signed-in user's id, or null. Kept fresh by the auth listener in the root route. */
export function useSessionUser(): string | null {
  // The server never knows the session, so the first browser render must match it: signed out.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const { data } = useQuery({
    queryKey: SESSION_USER_KEY,
    queryFn: async () => {
      const { data: result } = await supabase.auth.getSession();
      return result.session?.user.id ?? null;
    },
    staleTime: Infinity,
  });
  return mounted ? (data ?? null) : null;
}
