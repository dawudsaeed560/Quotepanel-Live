/**
 * Normalise a Supabase project URL.
 *
 * The dashboard's "Data API" box shows `https://<ref>.supabase.co/rest/v1/`.
 * supabase-js appends its own paths (`/auth/v1/...`, `/rest/v1/...`), so a
 * trailing path makes every request fail with
 * `PGRST125: Invalid path specified in request URL` — signup silently dies.
 *
 * Accepts sloppy input so a copy-paste mistake can never break auth again.
 */
export function normalizeSupabaseUrl(raw: string | undefined | null): string | undefined {
  if (!raw) return undefined;
  const cleaned = raw
    .trim()
    .replace(/\/+$/, "")
    .replace(/\/rest\/v1$/i, "")
    .replace(/\/+$/, "");
  return cleaned || undefined;
}
