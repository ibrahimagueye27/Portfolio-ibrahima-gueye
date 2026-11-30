/*
# Create Ibrahima portfolio content tables

1. New tables
- `portfolio_profile`: the public hero, biography, contact details and CV URL.
- `portfolio_projects`: published portfolio projects with descriptions, images and ordering.
- `portfolio_messages`: contact form submissions, private to the administrator.

2. Security
- Row Level Security is enabled on every table.
- Public visitors can read the profile and published projects only.
- Public visitors can submit contact messages but cannot read, edit or delete them.
- Authenticated access is restricted to the administrator email configured for this portfolio.
- Four separate CRUD policies are created for each table where applicable.

3. Important notes
- The administrator account must exist in Supabase Auth with the email used by the portfolio owner.
- The portfolio currently uses local project assets; Supabase Storage can be added when a CV upload is needed.
- Policies intentionally use the immutable JWT email claim for this single-owner portfolio and do not trust user-editable metadata.
*/

CREATE TABLE IF NOT EXISTS public.portfolio_profile (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name text NOT NULL,
  professional_title text NOT NULL,
  tagline text NOT NULL,
  about text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  address text NOT NULL,
  cv_url text,
  photo_url text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.portfolio_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL,
  short_description text NOT NULL,
  image_url text NOT NULL,
  technologies text[] NOT NULL DEFAULT '{}',
  published boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.portfolio_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  message text NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.portfolio_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_messages ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.portfolio_profile TO anon, authenticated;
GRANT SELECT ON public.portfolio_projects TO anon, authenticated;
GRANT INSERT ON public.portfolio_messages TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.portfolio_profile TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.portfolio_projects TO authenticated;
GRANT SELECT, UPDATE, DELETE ON public.portfolio_messages TO authenticated;

DROP POLICY IF EXISTS "Public can read profile" ON public.portfolio_profile;
CREATE POLICY "Public can read profile" ON public.portfolio_profile FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Admin can insert profile" ON public.portfolio_profile;
CREATE POLICY "Admin can insert profile" ON public.portfolio_profile FOR INSERT TO authenticated WITH CHECK ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');
DROP POLICY IF EXISTS "Admin can update profile" ON public.portfolio_profile;
CREATE POLICY "Admin can update profile" ON public.portfolio_profile FOR UPDATE TO authenticated USING ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com') WITH CHECK ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');
DROP POLICY IF EXISTS "Admin can delete profile" ON public.portfolio_profile;
CREATE POLICY "Admin can delete profile" ON public.portfolio_profile FOR DELETE TO authenticated USING ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "Public can read published projects" ON public.portfolio_projects;
CREATE POLICY "Public can read published projects" ON public.portfolio_projects FOR SELECT TO anon, authenticated USING (published = true OR (auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');
DROP POLICY IF EXISTS "Admin can insert projects" ON public.portfolio_projects;
CREATE POLICY "Admin can insert projects" ON public.portfolio_projects FOR INSERT TO authenticated WITH CHECK ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');
DROP POLICY IF EXISTS "Admin can update projects" ON public.portfolio_projects;
CREATE POLICY "Admin can update projects" ON public.portfolio_projects FOR UPDATE TO authenticated USING ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com') WITH CHECK ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');
DROP POLICY IF EXISTS "Admin can delete projects" ON public.portfolio_projects;
CREATE POLICY "Admin can delete projects" ON public.portfolio_projects FOR DELETE TO authenticated USING ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

DROP POLICY IF EXISTS "Visitors can send messages" ON public.portfolio_messages;
CREATE POLICY "Visitors can send messages" ON public.portfolio_messages FOR INSERT TO anon, authenticated WITH CHECK (char_length(name) BETWEEN 2 AND 100 AND char_length(email) BETWEEN 5 AND 255 AND char_length(message) BETWEEN 10 AND 5000);
DROP POLICY IF EXISTS "Admin can read messages" ON public.portfolio_messages;
CREATE POLICY "Admin can read messages" ON public.portfolio_messages FOR SELECT TO authenticated USING ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');
DROP POLICY IF EXISTS "Admin can update messages" ON public.portfolio_messages;
CREATE POLICY "Admin can update messages" ON public.portfolio_messages FOR UPDATE TO authenticated USING ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com') WITH CHECK ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');
DROP POLICY IF EXISTS "Admin can delete messages" ON public.portfolio_messages;
CREATE POLICY "Admin can delete messages" ON public.portfolio_messages FOR DELETE TO authenticated USING ((auth.jwt() ->> 'email') = 'ibrahima.gueye.prof@gmail.com');

CREATE INDEX IF NOT EXISTS portfolio_projects_published_order_idx ON public.portfolio_projects (published, display_order);
CREATE INDEX IF NOT EXISTS portfolio_messages_created_at_idx ON public.portfolio_messages (created_at DESC);
