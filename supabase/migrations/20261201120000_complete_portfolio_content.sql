ALTER TABLE public.portfolio_profile
  ADD COLUMN IF NOT EXISTS body_font text NOT NULL DEFAULT 'Inter',
  ADD COLUMN IF NOT EXISTS heading_font text NOT NULL DEFAULT 'Poppins',
  ADD COLUMN IF NOT EXISTS linkedin_url text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS github_url text NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS public.portfolio_skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  detail text NOT NULL,
  icon_key text NOT NULL DEFAULT 'sparkles'
    CHECK (icon_key IN ('sparkles', 'code', 'briefcase')),
  published boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.portfolio_experiences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  period text NOT NULL,
  title text NOT NULL,
  details text NOT NULL,
  published boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.portfolio_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_experiences ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.portfolio_skills FROM anon, authenticated;
REVOKE ALL ON public.portfolio_experiences FROM anon, authenticated;
GRANT SELECT ON public.portfolio_skills TO anon, authenticated;
GRANT SELECT ON public.portfolio_experiences TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.portfolio_skills TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.portfolio_experiences TO authenticated;

DROP POLICY IF EXISTS "Public can read published skills" ON public.portfolio_skills;
CREATE POLICY "Public can read published skills"
  ON public.portfolio_skills FOR SELECT TO anon, authenticated
  USING (published OR (auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "Portfolio admin can insert skills" ON public.portfolio_skills;
CREATE POLICY "Portfolio admin can insert skills"
  ON public.portfolio_skills FOR INSERT TO authenticated
  WITH CHECK ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "Portfolio admin can update skills" ON public.portfolio_skills;
CREATE POLICY "Portfolio admin can update skills"
  ON public.portfolio_skills FOR UPDATE TO authenticated
  USING ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com')
  WITH CHECK ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "Portfolio admin can delete skills" ON public.portfolio_skills;
CREATE POLICY "Portfolio admin can delete skills"
  ON public.portfolio_skills FOR DELETE TO authenticated
  USING ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "Public can read published experiences" ON public.portfolio_experiences;
CREATE POLICY "Public can read published experiences"
  ON public.portfolio_experiences FOR SELECT TO anon, authenticated
  USING (published OR (auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "Portfolio admin can insert experiences" ON public.portfolio_experiences;
CREATE POLICY "Portfolio admin can insert experiences"
  ON public.portfolio_experiences FOR INSERT TO authenticated
  WITH CHECK ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "Portfolio admin can update experiences" ON public.portfolio_experiences;
CREATE POLICY "Portfolio admin can update experiences"
  ON public.portfolio_experiences FOR UPDATE TO authenticated
  USING ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com')
  WITH CHECK ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "Portfolio admin can delete experiences" ON public.portfolio_experiences;
CREATE POLICY "Portfolio admin can delete experiences"
  ON public.portfolio_experiences FOR DELETE TO authenticated
  USING ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

CREATE INDEX IF NOT EXISTS portfolio_skills_published_order_idx
  ON public.portfolio_skills (published, display_order);
CREATE INDEX IF NOT EXISTS portfolio_experiences_published_order_idx
  ON public.portfolio_experiences (published, display_order);

INSERT INTO public.portfolio_profile (
  display_name,
  professional_title,
  tagline,
  about,
  email,
  phone,
  address,
  photo_url,
  body_font,
  heading_font
)
SELECT
  'Ibrahima Gueye',
  'Futur Référent Digital',
  'Je transforme les idées en contenus, expériences et projets digitaux utiles.',
  'Je suis Ibrahima Gueye, étudiant en Licence 3 Communication digitale et futur Référent Digital, actuellement en fin de formation à la Sonatel Academy. Passionné par le numérique, la communication et la création digitale, je m''intéresse au community management, au marketing digital, au design graphique, à l''UX/UI et à la gestion de projets digitaux.',
  'ibrahima.gueye.prof@gmail.com',
  '+221 70 840 08 24',
  'Parcelles Assainies Unité 13',
  '/assets/images/accreditation.jpg',
  'Inter',
  'Poppins'
WHERE NOT EXISTS (SELECT 1 FROM public.portfolio_profile);

INSERT INTO public.portfolio_skills (title, detail, icon_key, display_order, published)
SELECT seed.title, seed.detail, seed.icon_key, seed.display_order, true
FROM (VALUES
  ('Community management', 'Contenus · animation · relation avec les communautés', 'sparkles', 1),
  ('Marketing digital', 'Stratégie · visibilité · campagnes numériques', 'code', 2),
  ('Design & UX/UI', 'Création graphique · parcours · expériences utiles', 'briefcase', 3)
) AS seed(title, detail, icon_key, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.portfolio_skills);

INSERT INTO public.portfolio_experiences (period, title, details, display_order, published)
SELECT seed.period, seed.title, seed.details, seed.display_order, true
FROM (VALUES
  ('2024 — aujourd’hui', 'Sonatel Academy', 'Formation Référent Digital · Communication digitale et création numérique', 1),
  ('2023 — 2024', 'Licence 3 Communication digitale', 'Communication, médias numériques et stratégie de contenu', 2),
  ('En parallèle', 'Projets personnels', 'Affiches, contenus sociaux, campagnes et expériences digitales', 3)
) AS seed(period, title, details, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.portfolio_experiences);
