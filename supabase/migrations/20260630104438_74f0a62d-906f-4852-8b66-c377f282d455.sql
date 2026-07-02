
ALTER TABLE public.audits
  ADD COLUMN IF NOT EXISTS strategy text DEFAULT 'mobile',
  ADD COLUMN IF NOT EXISTS mobile_score integer,
  ADD COLUMN IF NOT EXISTS desktop_score integer,
  ADD COLUMN IF NOT EXISTS performance_score integer,
  ADD COLUMN IF NOT EXISTS accessibility_score integer,
  ADD COLUMN IF NOT EXISTS best_practices_score integer,
  ADD COLUMN IF NOT EXISTS seo_score integer,
  ADD COLUMN IF NOT EXISTS fcp_ms integer,
  ADD COLUMN IF NOT EXISTS lcp_ms integer,
  ADD COLUMN IF NOT EXISTS tbt_ms integer,
  ADD COLUMN IF NOT EXISTS cls numeric,
  ADD COLUMN IF NOT EXISTS speed_index_ms integer,
  ADD COLUMN IF NOT EXISTS tti_ms integer,
  ADD COLUMN IF NOT EXISTS server_response_ms integer,
  ADD COLUMN IF NOT EXISTS final_screenshot text,
  ADD COLUMN IF NOT EXISTS page_title text,
  ADD COLUMN IF NOT EXISTS meta_description text,
  ADD COLUMN IF NOT EXISTS lighthouse_version text,
  ADD COLUMN IF NOT EXISTS fetch_time timestamptz,
  ADD COLUMN IF NOT EXISTS environment jsonb,
  ADD COLUMN IF NOT EXISTS audits_raw jsonb,
  ADD COLUMN IF NOT EXISTS categories_raw jsonb,
  ADD COLUMN IF NOT EXISTS opportunities jsonb,
  ADD COLUMN IF NOT EXISTS diagnostics jsonb,
  ADD COLUMN IF NOT EXISTS passed_audits jsonb,
  ADD COLUMN IF NOT EXISTS failed_audits jsonb,
  ADD COLUMN IF NOT EXISTS top_issues jsonb,
  ADD COLUMN IF NOT EXISTS recommendations jsonb,
  ADD COLUMN IF NOT EXISTS pagespeed_verify_url text,
  ADD COLUMN IF NOT EXISTS public_report_slug text,
  ADD COLUMN IF NOT EXISTS is_public boolean DEFAULT true,
  ADD COLUMN IF NOT EXISTS mobile_raw jsonb,
  ADD COLUMN IF NOT EXISTS desktop_raw jsonb,
  ADD COLUMN IF NOT EXISTS website_url text,
  ADD COLUMN IF NOT EXISTS normalized_url text,
  ADD COLUMN IF NOT EXISTS status text DEFAULT 'complete',
  ADD COLUMN IF NOT EXISTS error_message text;

CREATE UNIQUE INDEX IF NOT EXISTS audits_public_report_slug_idx ON public.audits (public_report_slug);

-- Public read of shared audits
GRANT SELECT ON public.audits TO anon;

DROP POLICY IF EXISTS "public shared audits readable" ON public.audits;
CREATE POLICY "public shared audits readable"
ON public.audits
FOR SELECT
TO anon
USING (is_public = true AND public_report_slug IS NOT NULL);
