# Ibrahima Gueye — Portfolio Référent Digital

Portfolio professionnel d'Ibrahima Gueye, étudiant en Licence 3 Communication digitale et futur Référent Digital en fin de formation à la Sonatel Academy. Il présente ses compétences, ses créations visuelles, son parcours et sa signature NOOR DIGITAL.

## État actuel
Le portfolio présente cinq nouvelles réalisations illustrées : un badge, une carte de visite, un kakémono, un logo et un ticket. La vidéo reste en attente d’un hébergement compatible et n’est pas publiée ni incluse dans GitHub pour l’instant. L’espace Admin sécurisé permet de modifier le profil, les images, les polices et les projets.

## Mise en service de l’espace Admin
- Configurer `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` dans `.env`.
- Appliquer les migrations du dossier `supabase/migrations` sur le projet Supabase.
- La migration `20261201112000_replace_portfolio_projects.sql` remplace les anciennes réalisations ; la vidéo y reste non publiée.
- La migration `20261201113000_hide_unhosted_video.sql` masque aussi la vidéo si la migration précédente a déjà été appliquée.
- La migration `20261201120000_complete_portfolio_content.sql` ajoute et initialise les compétences, le parcours et les coordonnées ; elle crée aussi les tables administrables `portfolio_skills` et `portfolio_experiences`.
- Créer le compte administrateur Supabase Auth `ibrahima.gueye.prof@gmail.com`.
- Se connecter depuis le bouton **Admin**. Les images importées sont stockées dans le bucket public `portfolio-assets` ; seuls les visiteurs peuvent les lire, et seul le compte administrateur peut en envoyer ou en modifier.

## Documentation
- `REGLES_DESIGN.md` : identité visuelle.
- `REGLES_PROJET.md` : règles techniques et sécurité.
- `CADRAGE.md` : public et contenus prioritaires.
- `JOURNAL_PROMPTS.md` : décisions et vérifications.
