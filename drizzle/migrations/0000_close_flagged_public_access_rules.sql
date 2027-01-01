-- Close the database rules that Lovable's security scan flags.
-- Safe to run more than once, and safe whichever earlier migrations were applied.

-- 1. Remove every access rule on these six tables, whatever it is named.
DO $$
DECLARE p record;
BEGIN
  FOR p IN
    SELECT policyname, tablename FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN ('work_report_users', 'work_reports', 'wr_masters',
                        'cotton_plus_customers', 'cotton_plus_settings', 'demo_requests')
  LOOP
    EXECUTE format('DROP POLICY %I ON public.%I', p.policyname, p.tablename);
  END LOOP;
END $$;

ALTER TABLE public.work_report_users     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_reports          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wr_masters            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cotton_plus_customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cotton_plus_settings  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.demo_requests         ENABLE ROW LEVEL SECURITY;

-- 2. Work Report and the old Cotton Plus test tables: nothing for the website's public key or
--    for signed-in accounts. The Work Report screens reach their tables only through the
--    work-report-auth edge function (service role), which checks its own signed session.
REVOKE ALL ON public.work_report_users, public.work_reports, public.wr_masters,
              public.cotton_plus_customers, public.cotton_plus_settings
  FROM anon, authenticated;

-- 3. Demo bookings and enquiries: the website's forms may add a lead, and nobody can read one
--    with the public key. A lead needs a phone number and sensible lengths.
CREATE POLICY "Website forms add a lead" ON public.demo_requests
    FOR INSERT TO anon
    WITH CHECK (
        phone IS NOT NULL AND char_length(phone) BETWEEN 8 AND 20
        AND coalesce(char_length(name), 0) <= 120
        AND coalesce(char_length(shop), 0) <= 160
        AND coalesce(char_length(city), 0) <= 80
        AND coalesce(char_length(trade), 0) <= 80
        AND coalesce(char_length(note), 0) <= 3000
        AND coalesce(char_length(utm_source), 0) <= 120
        AND coalesce(char_length(utm_medium), 0) <= 120
        AND coalesce(char_length(utm_campaign), 0) <= 120
        AND coalesce(char_length(referrer), 0) <= 300
        AND coalesce(char_length(landing_page), 0) <= 300
    );

-- 4. The old Cotton Plus file bucket: no public or signed-in access. The files are kept.
--    If this part is refused for lack of permission, parts 1 to 3 still apply.
DO $$
DECLARE p record;
BEGIN
  FOR p IN
    SELECT policyname FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects'
      AND (coalesce(qual, '') || ' ' || coalesce(with_check, '')) LIKE '%cotton-plus-assets%'
  LOOP
    EXECUTE format('DROP POLICY %I ON storage.objects', p.policyname);
  END LOOP;
EXCEPTION WHEN insufficient_privilege THEN
  RAISE NOTICE 'Cotton Plus storage rules were not changed: %', SQLERRM;
END $$;