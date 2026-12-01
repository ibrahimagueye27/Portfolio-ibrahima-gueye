ALTER TABLE public.portfolio_profile
  ADD COLUMN IF NOT EXISTS body_font text NOT NULL DEFAULT 'Inter',
  ADD COLUMN IF NOT EXISTS heading_font text NOT NULL DEFAULT 'Poppins';

ALTER TABLE public.portfolio_profile
  DROP CONSTRAINT IF EXISTS portfolio_profile_body_font_check,
  ADD CONSTRAINT portfolio_profile_body_font_check
    CHECK (body_font IN ('Inter', 'Poppins', 'Montserrat', 'Lato', 'Playfair Display')),
  DROP CONSTRAINT IF EXISTS portfolio_profile_heading_font_check,
  ADD CONSTRAINT portfolio_profile_heading_font_check
    CHECK (heading_font IN ('Inter', 'Poppins', 'Montserrat', 'Lato', 'Playfair Display'));

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'portfolio-assets',
  'portfolio-assets',
  true,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public can read portfolio images" ON storage.objects;
CREATE POLICY "Public can read portfolio images"
  ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'portfolio-assets');

DROP POLICY IF EXISTS "Portfolio admin can upload images" ON storage.objects;
CREATE POLICY "Portfolio admin can upload images"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'portfolio-assets'
    AND (auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com'
  );

DROP POLICY IF EXISTS "Portfolio admin can update images" ON storage.objects;
CREATE POLICY "Portfolio admin can update images"
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id = 'portfolio-assets'
    AND (auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com'
  )
  WITH CHECK (
    bucket_id = 'portfolio-assets'
    AND (auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com'
  );

DROP POLICY IF EXISTS "Portfolio admin can delete images" ON storage.objects;
CREATE POLICY "Portfolio admin can delete images"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'portfolio-assets'
    AND (auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com'
  );
