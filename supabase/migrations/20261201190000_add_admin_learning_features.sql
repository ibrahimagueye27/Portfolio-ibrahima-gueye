/*
  Add learning resources, certifications, profile availability and maintenance
  controls to the Ibrahima portfolio without changing the separate NOOR tables.
*/

BEGIN;

ALTER TABLE public.portfolio_profile
  ADD COLUMN IF NOT EXISTS employment_status text,
  ADD COLUMN IF NOT EXISTS maintenance_mode boolean NOT NULL DEFAULT false;

ALTER TABLE public.portfolio_profile
  DROP CONSTRAINT IF EXISTS portfolio_profile_employment_status_check,
  ADD CONSTRAINT portfolio_profile_employment_status_check
    CHECK (
      employment_status IS NULL
      OR employment_status IN ('employed', 'internship', 'available', 'freelance')
    );

CREATE TABLE IF NOT EXISTS public.portfolio_learning_resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  module text NOT NULL,
  theme text NOT NULL,
  competence text NOT NULL,
  resource_type text NOT NULL CHECK (resource_type IN ('file', 'link')),
  resource_url text NOT NULL,
  published boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.portfolio_certifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  issuer text NOT NULL,
  obtained_at date NOT NULL,
  verification_url text NOT NULL DEFAULT '',
  attachment_url text NOT NULL DEFAULT '',
  published boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.portfolio_learning_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_certifications ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.portfolio_learning_resources FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.portfolio_certifications FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE public.portfolio_learning_resources TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.portfolio_learning_resources TO authenticated;
GRANT SELECT ON TABLE public.portfolio_certifications TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.portfolio_certifications TO authenticated;

DROP POLICY IF EXISTS "Public can read published learning resources" ON public.portfolio_learning_resources;
CREATE POLICY "Public can read published learning resources"
  ON public.portfolio_learning_resources FOR SELECT TO anon, authenticated
  USING (published OR (auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "Portfolio admin can insert learning resources" ON public.portfolio_learning_resources;
CREATE POLICY "Portfolio admin can insert learning resources"
  ON public.portfolio_learning_resources FOR INSERT TO authenticated
  WITH CHECK ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "Portfolio admin can update learning resources" ON public.portfolio_learning_resources;
CREATE POLICY "Portfolio admin can update learning resources"
  ON public.portfolio_learning_resources FOR UPDATE TO authenticated
  USING ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com')
  WITH CHECK ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "Portfolio admin can delete learning resources" ON public.portfolio_learning_resources;
CREATE POLICY "Portfolio admin can delete learning resources"
  ON public.portfolio_learning_resources FOR DELETE TO authenticated
  USING ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "Public can read published certifications" ON public.portfolio_certifications;
CREATE POLICY "Public can read published certifications"
  ON public.portfolio_certifications FOR SELECT TO anon, authenticated
  USING (published OR (auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "Portfolio admin can insert certifications" ON public.portfolio_certifications;
CREATE POLICY "Portfolio admin can insert certifications"
  ON public.portfolio_certifications FOR INSERT TO authenticated
  WITH CHECK ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "Portfolio admin can update certifications" ON public.portfolio_certifications;
CREATE POLICY "Portfolio admin can update certifications"
  ON public.portfolio_certifications FOR UPDATE TO authenticated
  USING ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com')
  WITH CHECK ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "Portfolio admin can delete certifications" ON public.portfolio_certifications;
CREATE POLICY "Portfolio admin can delete certifications"
  ON public.portfolio_certifications FOR DELETE TO authenticated
  USING ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

CREATE INDEX IF NOT EXISTS portfolio_learning_resources_published_order_idx
  ON public.portfolio_learning_resources (published, display_order);
CREATE INDEX IF NOT EXISTS portfolio_certifications_published_order_idx
  ON public.portfolio_certifications (published, display_order);

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'portfolio-assets',
  'portfolio-assets',
  true,
  20971520,
  ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain',
    'application/vnd.oasis.opendocument.text',
    'application/vnd.oasis.opendocument.presentation',
    'application/vnd.oasis.opendocument.spreadsheet'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

COMMIT;
