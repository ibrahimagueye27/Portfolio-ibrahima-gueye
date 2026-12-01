ALTER TABLE public.portfolio_projects
  ADD COLUMN IF NOT EXISTS media_type text NOT NULL DEFAULT 'image';

ALTER TABLE public.portfolio_projects
  DROP CONSTRAINT IF EXISTS portfolio_projects_media_type_check,
  ADD CONSTRAINT portfolio_projects_media_type_check
    CHECK (media_type IN ('image', 'video'));

DELETE FROM public.portfolio_projects;

INSERT INTO public.portfolio_projects (
  title,
  category,
  short_description,
  image_url,
  media_type,
  technologies,
  published,
  display_order
)
VALUES
  (
    'Badge d’accréditation',
    'Communication événementielle',
    'Conception d’un badge nominatif pour l’accréditation Dakar 2026.',
    '/assets/images/badge-accreditation.jpg',
    'image',
    ARRAY['Dakar 2026', 'Accréditation', 'Design graphique'],
    true,
    1
  ),
  (
    'Carte de visite',
    'Identité visuelle',
    'Création d’une carte de visite professionnelle pour Ibrahima Gueye.',
    '/assets/images/carte-visite.jpg',
    'image',
    ARRAY['Print', 'Identité visuelle', 'Mise en page'],
    true,
    2
  ),
  (
    'Kakémono — Dakar 2026',
    'Communication événementielle',
    'Maquette de kakémono pour les Jeux Olympiques de la Jeunesse Dakar 2026.',
    '/assets/images/kakemono-mockup.jpg',
    'image',
    ARRAY['Kakémono', 'Dakar 2026', 'Événementiel'],
    true,
    3
  ),
  (
    'Logo Binettah Company',
    'Identité visuelle',
    'Création du logo de Binettah Company.',
    '/assets/images/logo-binettah-company.png',
    'image',
    ARRAY['Logo', 'Branding', 'Identité visuelle'],
    true,
    4
  ),
  (
    'Ticket d’entrée — Dakar 2026',
    'Communication événementielle',
    'Maquette de ticket d’entrée pour les Jeux Olympiques de la Jeunesse Dakar 2026.',
    '/assets/images/ticket-entree-mockup.jpg',
    'image',
    ARRAY['Billetterie', 'Dakar 2026', 'Design graphique'],
    true,
    5
  ),
  (
    'Vidéo de réalisation',
    'Vidéo',
    'Présentation vidéo d’une réalisation.',
    '/assets/videos/video-3.mov',
    'video',
    ARRAY['Vidéo', 'Montage'],
    false,
    6
  );
