
-- leads: audit tracking columns
ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS audit_status text NOT NULL DEFAULT 'none',
  ADD COLUMN IF NOT EXISTS latest_audit_id uuid,
  ADD COLUMN IF NOT EXISTS last_audit_started_at timestamptz,
  ADD COLUMN IF NOT EXISTS last_audit_completed_at timestamptz;

DO $$ BEGIN
  ALTER TABLE public.leads
    ADD CONSTRAINT leads_latest_audit_fk FOREIGN KEY (latest_audit_id) REFERENCES public.audits(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- audits: structured findings + lifecycle
ALTER TABLE public.audits
  ADD COLUMN IF NOT EXISTS started_at timestamptz,
  ADD COLUMN IF NOT EXISTS completed_at timestamptz,
  ADD COLUMN IF NOT EXISTS source_trigger text DEFAULT 'manual',
  ADD COLUMN IF NOT EXISTS technical_findings jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS seo_findings jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS design_findings jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS conversion_findings jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS content_findings jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS business_opportunities jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS top_priority_issues jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS recommended_services jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS html_excerpt text;

CREATE INDEX IF NOT EXISTS idx_audits_status ON public.audits (status);
CREATE INDEX IF NOT EXISTS idx_audits_lead_created ON public.audits (lead_id, created_at DESC);

-- proposals: subject options + quality scoring + followup tracking
ALTER TABLE public.proposals
  ADD COLUMN IF NOT EXISTS selected_subject text,
  ADD COLUMN IF NOT EXISTS subject_options jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS subject_score_reason text,
  ADD COLUMN IF NOT EXISTS quality_score integer,
  ADD COLUMN IF NOT EXISTS quality_breakdown jsonb DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS followup_stage integer NOT NULL DEFAULT 0;
