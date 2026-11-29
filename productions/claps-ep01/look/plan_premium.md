# Les Claps — plan « rendu premium façon Toy Story » (demande du 2026-11-29)

Objectif : un dessin animé 3D très bien fait. On veut des jeux de lumière, des reflets, des dégradés de couleur partout (cheveux, peau, vêtements, décor), des ombres douces et des matières qui ont l'air de vrais jouets.
Tout se fait dans three.js 0.175 / postprocessing 6.37, sans IA vidéo.

## 1. Lumière (le plus gros gain)
- **Éclairage 3 points par plan**, motivé par une source visible ou logique.
  - Clé chaude (soleil, lampe de chevet).
  - Débouchage froid et faible (ciel, lune) : contraste chaud/froid typique de Pixar.
  - **Contre-jour (rim light)** fort, qui détoure cheveux et épaules. C'est la signature « Toy Story ».
  - La lumière des personnages est réglée à part du décor : une lumière qui suit l'acteur, avec un calque dédié.
- **Ombres douces** : ombres PCF soft en 4096, rayon plus large, biais réglé ; une ombre par source principale.
- **Ombres de contact** sous les pieds, les objets et au pied des murs (dégradé sombre projeté), puisque N8AO ne marche pas avec le flou de profondeur.
- **Occlusion peinte** dans les textures : coins de pièce, dessous de meubles, plis.
- **Halos et rais de lumière** : cônes additifs en dégradé sous les lampadaires, dans la fenêtre de la chambre et sur la lampe torche ; poussière qui flotte dans les faisceaux.
- **Nuit américaine** : clé lunaire bleu clair + pratiques chaudes (fenêtres, lampadaires) et taches de lumière au sol ; jamais d'aplat bleu uniforme.

## 2. Matières
- **Peau**
  - Faux SSS : teinte plus chaude et rosée sur les bords (fresnel ajouté au shader), joues rosées, nez légèrement plus rouge.
  - Rugosité 0,5 avec un léger clearcoat, pour un aspect « vinyle de jouet ».
- **Yeux** : reflets spéculaires (catchlights) dessinés et vrais reflets clearcoat, iris en dégradé radial, ombre de la paupière sur le blanc.
- **Cheveux**
  - Dégradé de couleur : racines plus sombres, pointes et dessus plus clairs, par couleurs de sommets.
  - Reflet anisotrope (`anisotropy`) : bande brillante sur le dessus.
  - Arêtes des blocs arrondies, qui accrochent la lumière.
- **Vêtements** : tissage en relief (normal map), légère brillance, dégradé d'occlusion vers le bas et dans les plis, coutures.
- **Plastique et jouets** : clearcoat 0,6–0,9 et rugosité 0,25–0,4 (réveil, lampe, robot, voiture) ; vrais reflets d'environnement.
- **Bois, carrelage, métal** : grain, joints, reflets.
  - Carrelage de cuisine et parquet en réflecteur discret (réflexion planaire floue).
  - Robinet et poignées en métal brossé.

## 3. Environnement et reflets
- Carte d'environnement par lieu, au lieu d'une seule RoomEnvironment neutre :
  - chambre la nuit : chaude dedans, bleue dehors ;
  - rue de nuit : ciel bleu nuit avec lampadaires ;
  - jour : ciel bleu et sol vert.

  Les reflets sur les objets brillants prennent ainsi la couleur du lieu.
- Fenêtres : vitres avec reflet du ciel ; pratiques émissives qui « bavent » en bloom.

## 4. Couleur et post-traitement
- Étalonnage « Pixar » :
  - ombres légèrement teal ou violettes ;
  - hautes lumières chaudes ;
  - saturation riche mais pas criarde ;
  - contraste en S doux (courbes via LUT 3D générée).
- Bloom plus doux et plus large sur les sources ; légère aberration chromatique sur les bords seulement ; grain très fin ; vignette douce.
- Flou de profondeur conservé, avec un bokeh rond plus marqué en gros plan.

## 5. Détails
- Arêtes biseautées partout (meubles, murs, marches) pour accrocher des liserés de lumière.
- Micro-détails : poussière dans les rayons, vapeur, reflets dans le verre d'eau, aiguilles du réveil qui brillent, fils des guirlandes.
- Personnages : légère respiration, clignements, cheveux qui suivent la tête avec un petit retard.

## Ordre de travail
1. Lumière 3 points + contre-jour + ombres douces et de contact (chambre, rue de nuit, cuisine) → planche de contrôle.
2. Matières peau, yeux, cheveux et vêtements (dégradés, anisotropie, faux SSS) → gros plans de contrôle.
3. Cartes d'environnement par lieu, réflecteurs, halos et rais de lumière.
4. Étalonnage LUT + post → planche complète des 20 vues envoyée à l'utilisateur avant le découpage `story.ts`.
