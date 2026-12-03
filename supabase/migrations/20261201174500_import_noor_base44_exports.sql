/*
  Import the Base44 NOOR DIGITAL exports into dedicated tables.
  The existing portfolio_* tables belong to the separate Vite portfolio.
  ContactMessage_export.csv is empty; its table follows portfolio_messages.
*/

BEGIN;

CREATE TABLE IF NOT EXISTS public.noor_site_settings (
  id text PRIMARY KEY,
  contact_email text NOT NULL,
  contact_phone text NOT NULL DEFAULT '',
  location text NOT NULL DEFAULT '',
  cv_file_url text NOT NULL DEFAULT '',
  linkedin_url text NOT NULL DEFAULT '',
  github_url text NOT NULL DEFAULT '',
  behance_url text NOT NULL DEFAULT '',
  instagram_url text NOT NULL DEFAULT '',
  created_date timestamptz NOT NULL,
  updated_date timestamptz NOT NULL,
  created_by_id text NOT NULL,
  is_sample boolean NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS public.noor_projects (
  id text PRIMARY KEY,
  title_fr text NOT NULL,
  title_en text NOT NULL DEFAULT '',
  slug text NOT NULL UNIQUE,
  category_fr text NOT NULL DEFAULT '',
  category_en text NOT NULL DEFAULT '',
  summary_fr text NOT NULL DEFAULT '',
  summary_en text NOT NULL DEFAULT '',
  year text NOT NULL DEFAULT '',
  role_fr text NOT NULL DEFAULT '',
  role_en text NOT NULL DEFAULT '',
  context_fr text NOT NULL DEFAULT '',
  context_en text NOT NULL DEFAULT '',
  objectives_fr text NOT NULL DEFAULT '',
  objectives_en text NOT NULL DEFAULT '',
  needs_fr text NOT NULL DEFAULT '',
  needs_en text NOT NULL DEFAULT '',
  contribution_fr text NOT NULL DEFAULT '',
  contribution_en text NOT NULL DEFAULT '',
  tools jsonb NOT NULL DEFAULT '[]'::jsonb,
  cover_image text NOT NULL DEFAULT '',
  gallery jsonb NOT NULL DEFAULT '[]'::jsonb,
  prototype_url text NOT NULL DEFAULT '',
  display_order integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT false,
  created_date timestamptz NOT NULL,
  updated_date timestamptz NOT NULL,
  created_by_id text NOT NULL,
  is_sample boolean NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS public.noor_resources (
  id text PRIMARY KEY,
  title_fr text NOT NULL,
  title_en text NOT NULL DEFAULT '',
  description_fr text NOT NULL DEFAULT '',
  description_en text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT '',
  project_slug text NOT NULL DEFAULT '',
  file_url text NOT NULL DEFAULT '',
  display_order integer NOT NULL DEFAULT 0,
  created_date timestamptz NOT NULL,
  updated_date timestamptz NOT NULL,
  created_by_id text NOT NULL,
  is_sample boolean NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS public.noor_contact_messages (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name text NOT NULL,
  email text NOT NULL,
  message text NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by_id text,
  is_sample boolean NOT NULL DEFAULT false
);

ALTER TABLE public.noor_site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.noor_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.noor_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.noor_contact_messages ENABLE ROW LEVEL SECURITY;

REVOKE ALL PRIVILEGES ON TABLE
  public.noor_site_settings,
  public.noor_projects,
  public.noor_resources,
  public.noor_contact_messages
FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE
  public.noor_site_settings,
  public.noor_projects,
  public.noor_resources
TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE ON TABLE
  public.noor_site_settings,
  public.noor_projects,
  public.noor_resources,
  public.noor_contact_messages
TO authenticated;

GRANT SELECT ON TABLE public.noor_contact_messages TO authenticated;
GRANT INSERT ON TABLE public.noor_contact_messages TO anon;

DROP POLICY IF EXISTS "Public can read NOOR site settings" ON public.noor_site_settings;
CREATE POLICY "Public can read NOOR site settings"
  ON public.noor_site_settings FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "NOOR admin can insert site settings" ON public.noor_site_settings;
CREATE POLICY "NOOR admin can insert site settings"
  ON public.noor_site_settings FOR INSERT TO authenticated
  WITH CHECK ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "NOOR admin can update site settings" ON public.noor_site_settings;
CREATE POLICY "NOOR admin can update site settings"
  ON public.noor_site_settings FOR UPDATE TO authenticated
  USING ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com')
  WITH CHECK ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "NOOR admin can delete site settings" ON public.noor_site_settings;
CREATE POLICY "NOOR admin can delete site settings"
  ON public.noor_site_settings FOR DELETE TO authenticated
  USING ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "Public can read published NOOR projects" ON public.noor_projects;
CREATE POLICY "Public can read published NOOR projects"
  ON public.noor_projects FOR SELECT TO anon, authenticated
  USING (published OR (auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "NOOR admin can insert projects" ON public.noor_projects;
CREATE POLICY "NOOR admin can insert projects"
  ON public.noor_projects FOR INSERT TO authenticated
  WITH CHECK ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "NOOR admin can update projects" ON public.noor_projects;
CREATE POLICY "NOOR admin can update projects"
  ON public.noor_projects FOR UPDATE TO authenticated
  USING ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com')
  WITH CHECK ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "NOOR admin can delete projects" ON public.noor_projects;
CREATE POLICY "NOOR admin can delete projects"
  ON public.noor_projects FOR DELETE TO authenticated
  USING ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "Public can read NOOR resources" ON public.noor_resources;
CREATE POLICY "Public can read NOOR resources"
  ON public.noor_resources FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "NOOR admin can insert resources" ON public.noor_resources;
CREATE POLICY "NOOR admin can insert resources"
  ON public.noor_resources FOR INSERT TO authenticated
  WITH CHECK ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "NOOR admin can update resources" ON public.noor_resources;
CREATE POLICY "NOOR admin can update resources"
  ON public.noor_resources FOR UPDATE TO authenticated
  USING ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com')
  WITH CHECK ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "NOOR admin can delete resources" ON public.noor_resources;
CREATE POLICY "NOOR admin can delete resources"
  ON public.noor_resources FOR DELETE TO authenticated
  USING ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "Visitors can submit NOOR contact messages" ON public.noor_contact_messages;
CREATE POLICY "Visitors can submit NOOR contact messages"
  ON public.noor_contact_messages FOR INSERT TO anon, authenticated
  WITH CHECK (
    char_length(btrim(name)) BETWEEN 2 AND 100
    AND char_length(btrim(email)) BETWEEN 5 AND 255
    AND char_length(btrim(message)) BETWEEN 10 AND 5000
  );

DROP POLICY IF EXISTS "NOOR admin can read contact messages" ON public.noor_contact_messages;
CREATE POLICY "NOOR admin can read contact messages"
  ON public.noor_contact_messages FOR SELECT TO authenticated
  USING ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "NOOR admin can insert contact messages" ON public.noor_contact_messages;
CREATE POLICY "NOOR admin can insert contact messages"
  ON public.noor_contact_messages FOR INSERT TO authenticated
  WITH CHECK ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "NOOR admin can update contact messages" ON public.noor_contact_messages;
CREATE POLICY "NOOR admin can update contact messages"
  ON public.noor_contact_messages FOR UPDATE TO authenticated
  USING ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com')
  WITH CHECK ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "NOOR admin can delete contact messages" ON public.noor_contact_messages;
CREATE POLICY "NOOR admin can delete contact messages"
  ON public.noor_contact_messages FOR DELETE TO authenticated
  USING ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

CREATE INDEX IF NOT EXISTS noor_projects_published_order_idx
  ON public.noor_projects (published, display_order);
CREATE INDEX IF NOT EXISTS noor_resources_project_order_idx
  ON public.noor_resources (project_slug, display_order);
CREATE INDEX IF NOT EXISTS noor_contact_messages_created_at_idx
  ON public.noor_contact_messages (created_at DESC);

INSERT INTO public.noor_site_settings (
  id, contact_email, contact_phone, location, cv_file_url, linkedin_url,
  github_url, behance_url, instagram_url, created_date, updated_date,
  created_by_id, is_sample
)
VALUES (
  '6b0d7756321dc2e67d05e84f',
  'Ibrahima.gueye.pro@gmail.com',
  '70 840 08 24',
  'Sénégal',
  'https://base44.app/api/apps/6b0d7603cc5cefe6c87a99d7/files/mp/public/6b0d7603cc5cefe6c87a99d7/bc1cc16f5b765e5a8e1fa84039c36ea4_CV_Ibrahima_Gueye.pdf',
  '',
  '',
  '',
  '',
  '2026-11-30T13:17:10.290000+00',
  '2026-11-30T13:28:16.856000+00',
  '6b0d7603cc5cefe6c87a99d8',
  false
)
ON CONFLICT (id) DO UPDATE SET
  contact_email = EXCLUDED.contact_email,
  contact_phone = EXCLUDED.contact_phone,
  location = EXCLUDED.location,
  cv_file_url = EXCLUDED.cv_file_url,
  linkedin_url = EXCLUDED.linkedin_url,
  github_url = EXCLUDED.github_url,
  behance_url = EXCLUDED.behance_url,
  instagram_url = EXCLUDED.instagram_url,
  updated_date = EXCLUDED.updated_date,
  created_by_id = EXCLUDED.created_by_id,
  is_sample = EXCLUDED.is_sample;

INSERT INTO public.noor_projects (
  id, title_fr, title_en, slug, category_fr, category_en, summary_fr,
  summary_en, year, role_fr, role_en, context_fr, context_en, objectives_fr,
  objectives_en, needs_fr, needs_en, contribution_fr, contribution_en, tools,
  cover_image, gallery, prototype_url, display_order, published, created_date,
  updated_date, created_by_id, is_sample
)
VALUES
  (
    '6b0eba7d2529346aa43cae20', 'Logo NOOR', 'NOOR logo', 'logo-noor',
    'Identité visuelle', 'Visual identity', '', '', '', '', '', '', '', '',
    '', '', '', '', '', '[]'::jsonb,
    'https://base44.app/api/apps/6b0d7603cc5cefe6c87a99d7/files/mp/public/6b0d7603cc5cefe6c87a99d7/8af6e86279d00abf8e0f4e3a841b6589_LogoNOORavecampouleenrseau.png',
    '[]'::jsonb, '', 4, true,
    '2026-12-01T12:15:57.429000+00', '2026-12-01T12:15:57.429000+00',
    '6b0d7603cc5cefe6c87a99d8', false
  ),
  (
    '6b0eba7d2529346aa43cae1f', 'Logo DAKAR 2026', 'DAKAR 2026 logo',
    'logo-dakar-2026', 'Identité visuelle', 'Visual identity', '', '', '', '',
    '', '', '', '', '', '', '', '', '', '[]'::jsonb,
    'https://base44.app/api/apps/6b0d7603cc5cefe6c87a99d7/files/mp/public/6b0d7603cc5cefe6c87a99d7/890c1f9eb9b0589a625f5a5fa17fa477_LOGODAKAR2026.png',
    '[]'::jsonb, '', 3, true,
    '2026-12-01T12:15:57.429000+00', '2026-12-01T12:15:57.429000+00',
    '6b0d7603cc5cefe6c87a99d8', false
  ),
  (
    '6b0eba7d2529346aa43cae1e', 'Logo BinettaH Company',
    'BinettaH Company logo', 'logo-binettah-company', 'Identité visuelle',
    'Visual identity', '', '', '', '', '', '', '', '', '', '', '', '', '',
    '[]'::jsonb,
    'https://base44.app/api/apps/6b0d7603cc5cefe6c87a99d7/files/mp/public/6b0d7603cc5cefe6c87a99d7/aa2a83ec8c43716e4bcb642b401df19c_LogoBinettahCompany-01.png',
    '[]'::jsonb, '', 2, true,
    '2026-12-01T12:15:57.429000+00', '2026-12-01T12:15:57.429000+00',
    '6b0d7603cc5cefe6c87a99d8', false
  ),
  (
    '6b0eba7d2529346aa43cae1d', 'Carte de visite — JOJ Dakar 2026',
    'Business card — Dakar 2026 YOG', 'carte-de-visite-joj-dakar-2026',
    'Design graphique', 'Graphic design', '', '', '', '', '', '', '', '', '',
    '', '', '', '', '[]'::jsonb,
    'https://base44.app/api/apps/6b0d7603cc5cefe6c87a99d7/files/mp/public/6b0d7603cc5cefe6c87a99d7/8011ffa95cd8e628dda767e3bacd6222_Cartevisite.jpg',
    '[]'::jsonb, '', 1, true,
    '2026-12-01T12:15:57.429000+00', '2026-12-01T12:15:57.429000+00',
    '6b0d7603cc5cefe6c87a99d8', false
  )
ON CONFLICT (id) DO UPDATE SET
  title_fr = EXCLUDED.title_fr,
  title_en = EXCLUDED.title_en,
  slug = EXCLUDED.slug,
  category_fr = EXCLUDED.category_fr,
  category_en = EXCLUDED.category_en,
  summary_fr = EXCLUDED.summary_fr,
  summary_en = EXCLUDED.summary_en,
  year = EXCLUDED.year,
  role_fr = EXCLUDED.role_fr,
  role_en = EXCLUDED.role_en,
  context_fr = EXCLUDED.context_fr,
  context_en = EXCLUDED.context_en,
  objectives_fr = EXCLUDED.objectives_fr,
  objectives_en = EXCLUDED.objectives_en,
  needs_fr = EXCLUDED.needs_fr,
  needs_en = EXCLUDED.needs_en,
  contribution_fr = EXCLUDED.contribution_fr,
  contribution_en = EXCLUDED.contribution_en,
  tools = EXCLUDED.tools,
  cover_image = EXCLUDED.cover_image,
  gallery = EXCLUDED.gallery,
  prototype_url = EXCLUDED.prototype_url,
  display_order = EXCLUDED.display_order,
  published = EXCLUDED.published,
  updated_date = EXCLUDED.updated_date,
  created_by_id = EXCLUDED.created_by_id,
  is_sample = EXCLUDED.is_sample;

INSERT INTO public.noor_resources (
  id, title_fr, title_en, description_fr, description_en, category,
  project_slug, file_url, display_order, created_date, updated_date,
  created_by_id, is_sample
)
VALUES
  (
    '6b0eba738b11e68e09d8f33b', 'Ligne éditoriale — NOOR',
    'Editorial line — NOOR', '', '', 'Stratégie', 'logo-noor',
    'https://base44.app/api/apps/6b0d7603cc5cefe6c87a99d7/files/mp/public/6b0d7603cc5cefe6c87a99d7/58feee109571b45802e2c21765b20931_LigneeditorialeNoord.pdf',
    10, '2026-12-01T12:15:47.729000+00',
    '2026-12-01T12:15:47.729000+00', '6b0d7603cc5cefe6c87a99d8', false
  ),
  (
    '6b0e879c7504d7e186356c1f',
    'Identité visuelle — SIMBA Digital Agency',
    'Brand identity — SIMBA Digital Agency',
    'Charte graphique : logo, typographie, palette de couleurs et déclinaisons (goodies, textiles).',
    'Brand guidelines: logo, typography, colour palette and applications (merchandise, apparel).',
    'Branding', 'xarit',
    'https://base44.app/api/apps/6b0d7603cc5cefe6c87a99d7/files/mp/public/6b0d7603cc5cefe6c87a99d7/b874d58144e3774c921d9d9667f6e59a_SIMBALogoBrandGuidelines20.pdf',
    4, '2026-12-01T08:38:52.024000+00',
    '2026-12-01T08:38:52.024000+00', '6b0d7603cc5cefe6c87a99d8', false
  ),
  (
    '6b0d7756321dc2e67d05e84e',
    'Ligne éditoriale — Projet XARIT',
    'Editorial line — XARIT project',
    'Ton, thématiques et formats éditoriaux pour animer les réseaux sociaux du projet.',
    'Tone, themes and editorial formats to animate the project''s social media.',
    'Éditorial', 'xarit',
    'https://base44.app/api/apps/6b0d7603cc5cefe6c87a99d7/files/mp/public/6b0d7603cc5cefe6c87a99d7/753ba6daed03666e4d98cc5a68245b9e_Ligne_Editoriale_29Avril_29Mai_2026.pdf',
    3, '2026-11-30T13:17:10.289000+00',
    '2026-12-01T08:38:51.879000+00', '6b0d7603cc5cefe6c87a99d8', false
  ),
  (
    '6b0d7756321dc2e67d05e84d',
    'Stratégie digitale — Projet XARIT',
    'Digital strategy — XARIT project',
    'Positionnement, canaux, contenus et plan d''action digitale pour le lancement du concept XARIT.',
    'Positioning, channels, content and digital action plan for the XARIT concept launch.',
    'Stratégie', 'xarit',
    'https://base44.app/api/apps/6b0d7603cc5cefe6c87a99d7/files/mp/public/6b0d7603cc5cefe6c87a99d7/ccbae566c1fabb8f6f3330e25d8d6434_STRATGIEDIGITALEXARIT.pdf',
    2, '2026-11-30T13:17:10.289000+00',
    '2026-12-01T08:38:51.729000+00', '6b0d7603cc5cefe6c87a99d8', false
  ),
  (
    '6b0d7756321dc2e67d05e84c',
    'Étude de marché — Projet XARIT',
    'Market study — XARIT project',
    'Analyse du contexte, des publics et des besoins autour de l''expérience des visiteurs des JOJ Dakar 2026.',
    'Analysis of context, audiences and needs around the visitor experience at the Dakar 2026 Youth Olympic Games.',
    'Recherche', 'xarit',
    'https://base44.app/api/apps/6b0d7603cc5cefe6c87a99d7/files/mp/public/6b0d7603cc5cefe6c87a99d7/0d232e9b4edbc85e026cb46143969885_tudedemarch.pdf',
    1, '2026-11-30T13:17:10.289000+00',
    '2026-12-01T08:38:51.595000+00', '6b0d7603cc5cefe6c87a99d8', false
  )
ON CONFLICT (id) DO UPDATE SET
  title_fr = EXCLUDED.title_fr,
  title_en = EXCLUDED.title_en,
  description_fr = EXCLUDED.description_fr,
  description_en = EXCLUDED.description_en,
  category = EXCLUDED.category,
  project_slug = EXCLUDED.project_slug,
  file_url = EXCLUDED.file_url,
  display_order = EXCLUDED.display_order,
  updated_date = EXCLUDED.updated_date,
  created_by_id = EXCLUDED.created_by_id,
  is_sample = EXCLUDED.is_sample;

COMMIT;
