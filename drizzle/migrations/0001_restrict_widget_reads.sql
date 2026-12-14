CREATE OR REPLACE FUNCTION public.get_public_widget(p_widget_id text)
RETURNS TABLE (
  widget_id text,
  business_name text,
  title text,
  subtitle text,
  phone text,
  accent_color text,
  cta_label text,
  promo_text text,
  items jsonb
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT w.widget_id, w.business_name, w.title, w.subtitle, w.phone,
         w.accent_color, w.cta_label, w.promo_text, w.items
  FROM public.widgets w
  WHERE w.widget_id = p_widget_id
  LIMIT 1;
$$;

REVOKE EXECUTE ON FUNCTION public.get_public_widget(text) FROM public;
GRANT EXECUTE ON FUNCTION public.get_public_widget(text) TO anon, authenticated, service_role;

DROP POLICY "Anyone can view a quote panel" ON public.widgets;
DROP POLICY "Signed-in users can view quote panels" ON public.widgets;

CREATE POLICY "Owners can view their quote panel" ON public.widgets
  FOR SELECT TO authenticated
  USING (owner_id = (select auth.uid()));

REVOKE SELECT ON public.widgets FROM anon;