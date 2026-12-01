UPDATE public.portfolio_projects
SET published = false
WHERE title = 'Vidéo de réalisation'
  AND image_url = '/assets/videos/video-3.mov'
  AND media_type = 'video';
