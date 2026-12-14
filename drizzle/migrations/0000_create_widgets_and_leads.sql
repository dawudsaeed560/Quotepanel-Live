CREATE TABLE public.widgets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  widget_id text NOT NULL UNIQUE DEFAULT ('qp_' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
  owner_id uuid NOT NULL UNIQUE,
  business_name text NOT NULL CHECK (char_length(business_name) BETWEEN 2 AND 80),
  title text NOT NULL DEFAULT 'Price it from the panel.' CHECK (char_length(title) BETWEEN 2 AND 100),
  subtitle text NOT NULL DEFAULT 'Flip on the jobs you need for an instant guide price.' CHECK (char_length(subtitle) <= 200),
  phone text NOT NULL DEFAULT '' CHECK (char_length(phone) <= 30),
  accent_color text NOT NULL DEFAULT '#f2d21f' CHECK (accent_color ~ '^#[0-9a-fA-F]{6}$'),
  cta_label text NOT NULL DEFAULT 'Lock in this quote' CHECK (char_length(cta_label) BETWEEN 1 AND 50),
  promo_text text NOT NULL DEFAULT '' CHECK (char_length(promo_text) <= 80),
  items jsonb NOT NULL DEFAULT '[
    {"id":"itm_1","code":"32A","label":"EV charger 7kW","price":895},
    {"id":"itm_2","code":"100A","label":"Consumer unit","price":550},
    {"id":"itm_3","code":"6A","label":"EICR report","price":160},
    {"id":"itm_4","code":"16A","label":"Extra double socket","price":95}
  ]'::jsonb CHECK (jsonb_typeof(items) = 'array' AND jsonb_array_length(items) BETWEEN 1 AND 40),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT (id, widget_id, business_name, title, subtitle, phone, accent_color, cta_label, promo_text, items, updated_at) ON public.widgets TO anon;
GRANT SELECT ON public.widgets TO authenticated;
GRANT UPDATE (business_name, title, subtitle, phone, accent_color, cta_label, promo_text, items, updated_at) ON public.widgets TO authenticated;
GRANT ALL ON public.widgets TO service_role;

ALTER TABLE public.widgets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view a quote panel" ON public.widgets
  FOR SELECT TO anon USING (true);
CREATE POLICY "Signed-in users can view quote panels" ON public.widgets
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Owners can update their quote panel" ON public.widgets
  FOR UPDATE TO authenticated
  USING (owner_id = (select auth.uid()))
  WITH CHECK (owner_id = (select auth.uid()));

CREATE TABLE public.leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id text NOT NULL UNIQUE DEFAULT ('ld_' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  widget_id text NOT NULL REFERENCES public.widgets(widget_id) ON DELETE CASCADE,
  customer_name text NOT NULL CHECK (char_length(customer_name) BETWEEN 2 AND 80),
  phone text NOT NULL CHECK (char_length(phone) BETWEEN 6 AND 30),
  postcode text NOT NULL CHECK (char_length(postcode) BETWEEN 2 AND 20),
  notes text NOT NULL DEFAULT '' CHECK (char_length(notes) <= 400),
  selected_items jsonb NOT NULL CHECK (jsonb_typeof(selected_items) = 'array'),
  total_price numeric(10,2) NOT NULL CHECK (total_price >= 0),
  payment_method text NOT NULL DEFAULT 'cash' CHECK (payment_method IN ('cash', 'card')),
  payment_status text NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'pending', 'paid')),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'won')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX leads_widget_created_idx ON public.leads (widget_id, created_at DESC);

GRANT SELECT ON public.leads TO authenticated;
GRANT UPDATE (status) ON public.leads TO authenticated;
GRANT ALL ON public.leads TO service_role;

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners can view their leads" ON public.leads
  FOR SELECT TO authenticated
  USING (widget_id IN (SELECT w.widget_id FROM public.widgets w WHERE w.owner_id = (select auth.uid())));
CREATE POLICY "Owners can update their leads" ON public.leads
  FOR UPDATE TO authenticated
  USING (widget_id IN (SELECT w.widget_id FROM public.widgets w WHERE w.owner_id = (select auth.uid())))
  WITH CHECK (widget_id IN (SELECT w.widget_id FROM public.widgets w WHERE w.owner_id = (select auth.uid())));

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  biz text;
BEGIN
  biz := btrim(coalesce(NEW.raw_user_meta_data ->> 'business_name', ''));
  IF char_length(biz) < 2 THEN
    biz := 'My business';
  END IF;
  INSERT INTO public.widgets (owner_id, business_name)
  VALUES (NEW.id, left(biz, 80))
  ON CONFLICT (owner_id) DO NOTHING;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM public, anon, authenticated;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();