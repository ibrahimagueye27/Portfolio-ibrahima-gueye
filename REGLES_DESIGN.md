# REGLES_DESIGN.md

## 1. Identité et ambiance
- Nom du portfolio : **Ibrahima Gueye — Référent Digital**
- Public visé : recruteurs, clients et équipes digitales à la recherche d'un futur Référent Digital.
- Ambiance : moderne, minimaliste, claire avec des touches sombres.
- Inspirations : Linear pour sa sobriété, Framer pour ses présentations visuelles, Vercel pour sa clarté technique.
- À éviter : interfaces surchargées, effets néon, gradients agressifs, texte gris peu lisible.

## 2. Couleurs
- Principale : `#253686` bleu royal.
- Secondaire : `#202124` anthracite.
- Accent : `#FEED00` jaune lumineux.
- Fond clair / sombre : `#FDFEFF` / `#202124`.
- Texte principal / secondaire : `#202124` / `#6B7280`.
- États : succès `#237A57`, erreur `#B93835`, avertissement `#A66A00`.
- Contraste : chaque texte respecte au minimum WCAG AA.

## 3. Typographie
- Titres : Poppins.
- Texte : Inter.
- Tailles : H1 72/80 desktop, H2 48/56, H3 24/32, texte 17/28, petit 13/20.
- Graisses : 400, 600, 700 uniquement.
- Hauteur de ligne : 150% pour le corps, 120% pour les titres. Ligne de texte limitée à 68 caractères.

## 4. Espacements et grille
- Unité : 8 px.
- Largeur maximale : 1180 px.
- Sections : 128 px desktop, 80 px mobile.
- Grille : 1 colonne mobile, 2 tablette, 12 colonnes desktop.
- Ruptures : 640 px, 900 px, 1180 px.

## 5. Composants
- Boutons : coins légèrement arrondis, hauteur 48 px, focus visible, transition courte.
- Cartes : fond blanc, bord `#E5E7EB`, rayon 16 px, ombre discrète au survol.
- Formulaires : label toujours visible, erreurs sous le champ, bordure accent au focus.
- Navigation : barre fixe discrète, menu compact sur mobile.
- Pied de page : sombre, court, avec rappel de l'identité.

## 6. Images et icônes
- Images : photos naturelles, compositions éditoriales et captures de projets.
- Ratio projet : 4/3.
- Icônes : Lucide, trait 1.8 px.
- Tout visuel possède un texte alternatif utile.

## 7. Animations et interactions
- Apparition douce, translation légère, survol de cartes et boutons.
- Durée maximale : 350 ms.
- `prefers-reduced-motion` désactive les déplacements et transitions non essentielles.

## 8. Accessibilité et performance
- Contraste minimal : 4.5:1 pour le texte courant.
- Navigation clavier complète avec focus toujours visible.
- Poids maximal conseillé : 300 Ko par image.
- Score Lighthouse visé : 90 minimum.

## 9. Ton éditorial
- Langue : français.
- Ton : professionnel, clair, humain et direct.
- Personne : je.
- Signature visuelle : NOOR DIGITAL.

## 10. Interdits
- Ne pas ajouter de couleur hors palette.
- Ne pas utiliser de police différente.
- Ne pas masquer un lien ou une erreur par manque de contraste.
- Ne pas ajouter d'animation qui empêche la lecture.
- Ne pas modifier du contenu visible uniquement dans le code lorsque l'Admin est disponible.
