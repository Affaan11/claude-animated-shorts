# Grammaire des plans — décision utilisateur du 2026-11-28 (épisode « Le Facteur »)

L'utilisateur a découpé lui-même *Le Facteur* plan par plan (`productions/facteur-ep01/script.md`) pour fixer le niveau attendu.
Diagnostic des épisodes qui ont moins marché : **manque de richesse de plan**. Il ne faut **pas plus de plans** : il faut des **plans plus travaillés**,
avec plus de mouvement, des travellings, plus de détails et des expressions fortes. À appliquer seul à chaque nouvel épisode, sans redemander.

## Découpage
- **Un plan par phrase ou par membre de phrase** (« Même nez, » / « mêmes cheveux, » / « même rire bizarre. » = 3 plans). Longueur : 1 à 3 s, calée sur la voix.
- Chaque plan **illustre littéralement** ce que dit la voix (« il lève les mains » → on voit les mains vides levées ; « des chaussettes » → on voit les chaussettes).
- **Rappels visuels** : un personnage déjà présenté revient tel quel quand le texte y fait écho (les blonds du plan 2 reviennent sur « mêmes cheveux »).
- **Gags par l'image** : pancarte « DIMANCHE », vélo avec un gros nœud cadeau, bébé moustachu… Le décalage vient de l'image, la voix reste neutre.

## Caméra (presque toujours en mouvement)
- Dans quasiment tous les plans, la caméra bouge : **travelling latéral**, **du haut vers le bas** (plongée qui descend), **du bas vers le haut** (contre-plongée qui remonte) ou **léger zoom avant**.
- **Ouverture** : grand travelling aérien depuis le bord de la ville jusqu'à la rue centrale, qui part de haut et descend en continu, avec des passants un peu partout.
- **Décrire un personnage** : contre-plongée qui remonte le long du corps (« grand »), plongée qui descend vers un détail (« énorme barbe »), zoom progressif ni trop rapide ni trop près (portrait du héros).
- **Arrivée d'un véhicule** : le personnage au bord de la route, le véhicule entre par le côté et arrive vite.
- **Champ / contrechamp de 3/4** (3/4 gauche puis 3/4 droit) pour deux réactions qui se suivent.
- **Profil en mouvement** pour une course (la caméra suit latéralement).
- **Vue subjective jumelles** : masque noir en forme de jumelles (environ le tiers haut et le tiers bas cachés).
- **Onomatopées** : l'image tremble légèrement sur chaque syllabe (maison, boîte aux lettres…) ; une action peut être rythmée par l'onomatopée (rebond de balle à chaque « HUSS »).
- **Plan final** : le **seul plan fixe** de la vidéo. La caméra est à la place de l'objet (la vitre) et c'est le personnage qui bouge vers elle. Les yeux s'écarquillent sur le dernier mot, puis coupe nette.

## Personnages
- **Expressions extrêmement importantes** : chaque plan a une expression lisible et franche (soupçon, choc, sourire, maladie…). Elles sont changées au mot près.
- Un personnage peut avoir une **expression signature constante** (le facteur sourit toujours, il a toujours l'air gentil).
- Des **petits graphismes** soulignent l'émotion : traits de soupçon autour du héros quand il comprend, éclats, etc.

## Monde
- Un vrai univers, pas une simple rue : **village de maisons au creux d'une vallée**, collines boisées, montagnes enneigées au loin, ruelles qui serpentent dans les collines, fermes isolées.
- **Contour irrégulier** : pas de grille ni de carré, les maisons sont espacées et décalées, avec des orientations variées.
- Beaucoup de détails : jardins, clôtures, haies fleuries, boîtes aux lettres, lampadaires, voitures garées, clocher, fontaine, trampoline, panier de basket.

## Couleurs
- **Grand soleil, ciel bleu franc, herbe verte** : lumineux et coloré sans être criard (validé sur les plans d'ensemble du 2026-11-28).
- Moins saturé que *Les Dessins*, avec des tons intermédiaires, mais **jamais gris ni triste**. Sur les plans rapprochés de maisons, les façades doivent rester saturées (jaune soleil, bleu ciel, menthe, pêche, rose…).
- Toits **fermés** de partout (pignons avant et arrière).

## Sous-titres (nouvelle règle, toutes les séries à partir de *Le Facteur*)
- **Un seul mot à l'écran à la fois** (plus de groupes de mots).
- **Contour plus fin et plus arrondi** qu'avant.
- Les **onomatopées** (« HUSS ») ne sont pas traduites et s'affichent **en MAJUSCULES**.

## Précisions du 2026-11-28 (validation des planches)
- Couleurs validées, avec encore un cran de saturation : saturation de post-traitement 0,46 (`facteur/Look.tsx`).
- **Expressions vivantes** : les changer selon la situation et le plan, et **aussi pendant un même plan** (ex. neutre → soupçon → choc ; sourire → gêne). Jamais un visage figé pendant toute une scène.
- **Actions rythmées** (basketteurs) : une balle chacun, dans la **main gauche** ; rebonds **exactement synchrones**, la balle touche le sol sur chaque « HUSS » et revient dans la main.

## Précisions du 2026-11-28 (soir)
- **Fin de l'ouverture** : la caméra finit **dans l'axe de la rue centrale**, face à la rue, sans tourner vers un monument.
- **On ne voit jamais le bout d'une route** : les routes se prolongent dans les collines ou sortent du cadre.
- **Détails de décor** jusque dans le ciel (montgolfière au loin, oiseaux, nuages qui bougent).
- **Traits de mouvement** (speed lines) autour de l'image sur les actions vives : rebond de balle, arrivée du camion, saut dans les buissons, course.
- **Les personnages bougent toujours** : léger balancement, respiration, gestes de bras, têtes qui tournent, expressions qui changent. Jamais de personnage figé.
- Maison du héros : **gris clair**, toit et volets **brun-rouge**.

## Cadrage (retour du 2026-11-28 sur les images de contrôle)
- **Jamais trop serré** : on voit **au moins le buste** des personnages dans tous les plans (seule exception : le plan final collé à la vitre).
  Deux personnages côte à côte (père et fils…) : les **deux bustes** entiers dans le cadre. Repère : en 9:16, fov 40°, ~2,5 m pour un buste, ~4,5 m pour deux personnes.
- **Contrôle 3D de chaque plan** avant rendu : rien ne bloque la caméra (poteau, lampadaire, mur, clôture, buisson, véhicule), aucun personnage ne rentre dans un objet, pas de superposition.
- **Vue jumelles** : contour noir en forme de jumelles, **sans cercles ni assombrissement à l'intérieur** (l'image doit rester bien lisible).
- Plans père + fils : assez de recul pour voir **les bras en entier** des deux (mains comprises). Les personnages qui marchent sont **tournés vers la caméra** (jamais de dos sans raison).

## Petits détails animés (retour du 2026-11-28)
- « Du mouvement tout le temps » = aussi des **petits détails graphiques ponctuels**, jamais en boucle : légers traits blancs de brillance au-dessus du crâne chauve sur « chauve », **confettis qui tombent ~2 s** (comme un pétard) quand on parle d'anniversaire, étincelles sur un cadeau, feuilles qui volent quand on saute dans un buisson, poussière derrière un véhicule, vapeur de soupe, traits de surprise ou de soupçon autour d'une tête… Un détail de ce genre dans presque chaque plan.
- Accessoires **crédibles et complets** (une vraie poussette : nacelle, capote, châssis, poignée) ; un personnage assis dedans ne doit rien laisser dépasser de bizarre (bébé sans bras dans la poussette).
- Plan collé à une vitre : **aucun montant de fenêtre** devant le personnage.

## Mouvements (retour du 2026-11-28)
- Caméra : **uniquement des mouvements fluides et intentionnels** (glissé latéral, courbe, zoom/travelling droit, grue). **Jamais** de flottement aléatoire, de tangage ni de roulis « caméra à l'épaule ».
- Tremblement de caméra seulement **très léger et motivé** (chaque rebond de balle, impact, freinage).
- Personnages : micro-actions qui racontent le texte (petit saut à chaque dribble, éclat de rire bras levés après un temps neutre, soupir, frissons de fièvre, saut de joie, épaules qui retombent, poings serrés…), avec **aucune interpénétration** (bras qui traversent un autre bras ou un objet).
- Effets graphiques blancs qui soulignent : traits autour de la balle à l'impact, traits autour des cheveux sur « cheveux », traits ondulés du rire, de la fièvre…

## Dialogues et onomatopées dans les sous-titres (décision du 2026-11-28, *Les Claps*)
- Narration : un mot à la fois (règle ci-dessus).
- **Dialogues** (répliques entre guillemets) : en MAJUSCULES, placés **au-dessus** de la narration, **légèrement penchés**, plusieurs mots à la fois (phrase entière si elle tient, sinon par morceaux) ; **contour coloré par personnage** (garçon = bleu, maman = rose…).
- **Onomatopées** (CLAP, HUSS…) : un par un, en MAJUSCULES, **plus gros**, contour coloré (rouge pour CLAP).
- **Toujours la voix du narrateur**, même pour les répliques des autres personnages (pas de seconde voix).
- Nuit en extérieur : **nuit américaine** (bleutée mais très lisible).

## Rendu premium « Toy Story » (décision du 2026-11-29, à appliquer à chaque nouvel épisode)
- Viser un **dessin animé 3D extrêmement bien fait** : jeux de lumière, reflets, **dégradés de couleur** partout (cheveux, peau, vêtements, décor), ombres douces.
- Lumière 3 points motivée avec **contre-jour** qui détoure les personnages, contraste chaud/froid, ombres de contact, halos et rais de lumière.
- Matières de jouet : clearcoat et reflets d'environnement, peau avec faux SSS (bords rosés), catchlights dans les yeux, cheveux à reflet anisotrope et dégradé racine → pointe.
- Plan détaillé : `productions/claps-ep01/look/plan_premium.md`.
