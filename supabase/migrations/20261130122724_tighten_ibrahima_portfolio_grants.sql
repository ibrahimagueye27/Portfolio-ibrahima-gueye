/*
# Tighten portfolio table privileges

1. Purpose
- Remove inherited broad Data API privileges from the three portfolio tables.
- Keep only the verbs required by the public site and authenticated administrator.

2. Security changes
- `portfolio_profile`: public SELECT only; authenticated administrator retains CRUD through RLS.
- `portfolio_projects`: public SELECT only; authenticated administrator retains CRUD through RLS.
- `portfolio_messages`: public INSERT only; authenticated administrator retains SELECT, UPDATE and DELETE through RLS.
- Existing RLS policies remain unchanged and continue to enforce row access.

3. Important note
- Grants determine which operations can reach a table; RLS policies determine which rows are allowed. Both layers are intentionally kept narrow.
*/

REVOKE ALL ON public.portfolio_profile FROM anon;
REVOKE ALL ON public.portfolio_projects FROM anon;
REVOKE ALL ON public.portfolio_messages FROM anon;
REVOKE ALL ON public.portfolio_profile FROM authenticated;
REVOKE ALL ON public.portfolio_projects FROM authenticated;
REVOKE ALL ON public.portfolio_messages FROM authenticated;

GRANT SELECT ON public.portfolio_profile TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.portfolio_profile TO authenticated;
GRANT SELECT ON public.portfolio_projects TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.portfolio_projects TO authenticated;
GRANT INSERT ON public.portfolio_messages TO anon;
GRANT INSERT, SELECT, UPDATE, DELETE ON public.portfolio_messages TO authenticated;
