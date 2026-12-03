# REGLES_PROJET.md

## Stack retenue
- Vite, React et TypeScript pour une interface légère.
- CSS natif structuré par variables pour suivre les règles de design sans dépendance inutile.
- Supabase pour le contenu, l'authentification, les messages et le stockage.
- Lucide React pour les icônes cohérentes.

## Organisation
- `src/main.tsx` : point d'entrée.
- `src/App.tsx` : composition des vues publiques et Admin.
- `src/styles.css` : système visuel et responsive.
- `supabase/` : migrations et fonctions serveur.
- Documentation à la racine : règles, cadrage, journal et rapports.

## Conventions
- Composants et types en PascalCase.
- Fonctions et variables en camelCase.
- TypeScript strict, aucun `any` implicite.
- Interfaces en français dans le contenu, noms techniques en anglais.
- Pas de commentaire qui décrit simplement le code.

## Sécurité
- Aucun secret dans le code ou le dépôt.
- Accès Admin protégé par Supabase Auth.
- Lecture publique limitée aux contenus publiés.
- Validation côté formulaire et côté serveur.
- Uploads limités par module : images jusqu’à 10 Mo; ressources et certificats en PDF, formats Office/ODF, TXT ou images jusqu’à 20 Mo.
- Messages d'erreur compréhensibles, sans détail technique.

## Gestion du contenu
- Chaque élément public est modifiable depuis l'Admin.
- Les projets masqués ne sont jamais affichés publiquement.
- Les suppressions demandent une confirmation explicite.
- Les messages du formulaire sont privés à l'Admin.

## Interdits
- Ne pas modifier un autre module sans nécessité.
- Ne jamais supprimer sans confirmation.
- Ne jamais ajouter une couleur, une police ou une animation hors règles.
- Ne jamais contourner les règles de sécurité pour simplifier une interface.
