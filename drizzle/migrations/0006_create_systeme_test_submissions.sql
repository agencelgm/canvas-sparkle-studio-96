CREATE TABLE public.systeme_test_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name text NOT NULL,
  last_name text NOT NULL,
  full_name text NOT NULL,
  phone text NOT NULL,
  email text NOT NULL,
  company text NOT NULL,
  decision_maker text NOT NULL,
  others_to_consult text NOT NULL,
  team_size text NOT NULL,
  monthly_revenue text NOT NULL,
  activity text NOT NULL,
  can_pay_salary text NOT NULL,
  qualified boolean NOT NULL DEFAULT false,
  page_url text,
  utm jsonb NOT NULL DEFAULT '{}'::jsonb,
  ghl_status text,
  fb_status text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX systeme_test_submissions_created_at_idx
  ON public.systeme_test_submissions (created_at DESC);

GRANT SELECT ON public.systeme_test_submissions TO authenticated;
GRANT ALL ON public.systeme_test_submissions TO service_role;

ALTER TABLE public.systeme_test_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view systeme test submissions"
  ON public.systeme_test_submissions
  FOR SELECT
  TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));