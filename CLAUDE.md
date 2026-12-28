# Portfolio de Yani Nait Chabane

Site perso : `index.html` (contenu, CSS, petit script) et trois modules ES dans `js/`.
Pas de build, pas de npm. Déployé par GitHub Pages depuis `main` (racine).
Repo : github.com/YaniEtudes/portfolio_Yani

## Règles
- Tout le texte est en français, ton direct d'étudiant, pas de tirets cadratins.
- Formulations neutres en genre (pas de "étudiant / étudiante" ni d'accords sur le sujet).
- Confidentialité du stage FCN : aucun nom de collaborateur, aucun nom de logiciel interne, aucun chiffre d'audit, aucune capture. Seuls les outils génériques (Microsoft 365, Entra ID, PIM, MFA) sont cités.
- Les infos perso (email, LinkedIn) se règlent dans l'objet `CONFIG` au début du `<script>`. Ne rien coder en dur ailleurs.
- Ne jamais inventer une compétence ou un projet : si une info manque, poser la question.

## Design (thème "Clavier")
- Idée : tout ce qu'on peut presser est une touche de clavier (boutons, projets, mail, compétences). La forme commune est la classe `.touche`.
- Tokens dans `:root` : fond #0B0B0F, fond alterné #131318, pièce #1D1D25, texte #F5F5F7, texte secondaire #A9A9B4.
- Couleur = catégorie : sécurité #FF4D3D, réseau #3D7BFF, développement #FFC53D, outils #2FD08A, théorie #FF8A3D. Texte presque noir dessus, et la catégorie est toujours écrite aussi. Les mêmes valeurs sont dans `COULEURS` de `js/keys3d.js` : changer les deux.
- Polices Fontshare : Cabinet Grotesk 800 (titres), Switzer 400 et 500 (texte). Un `<link>` par police, sinon Fontshare ne renvoie que la première.
- Texte : 14 px minimum, schémas compris. Seuls les libellés dessinés sur les touches 3D peuvent être plus petits, car leur nom complet est dans la liste en dessous.
- Accueil : le nom, puis la phrase de stage, en HTML, lisibles avant la 3D.
- Compétences : les `<button data-k>` de `index.html` sont la seule source (nom, touche, libellé court, texte). La 3D et le clavier 2D les lisent. 36 touches = 26 lettres + 10 chiffres, une touche par compétence ou par groupe. Le texte ne dit que ce qui est déjà écrit dans les projets.
- `js/keys3d.js` : couleurs, matière et reflets partagés (`COULEURS`, `matiere`, `decor`), et les scènes de l'accueil et du clavier (canvas `aria-hidden`, pixel ratio 2 au maximum, pause hors écran). `js/motion.js` : Lenis, ScrollTrigger, transition du menu, chargement de la 3D.
- `js/tiles3d.js` : une petite scène par tuile de projet, dans `SCENES` (clé = `data-scene` du `.vue`). Un seul renderer WebGL, viewport et scissor par tuile, puis copie dans le canvas 2D de la tuile. Rendu seulement si la tuile est à l'écran, mise en place une seule fois, clic toujours géré par le bouton HTML.
- Objets des tuiles : volumes arrondis de la couleur de la tuile, pièces noires pour les liens et les leviers. Sur les tuiles sombres : gris, plus la couleur de la catégorie (rouge sécurité, jaune développement).
- Libellés des scènes : en HTML, lus dans les `<text>` du schéma SVG. Pour changer un libellé, changer le SVG. Les schémas SVG restent dans la page, ils servent de repli. Les trois petites tuiles n'ont pas de schéma, donc rien en repli.
- Classe `trois-d` sur `<html>` = mode 3D. Repli 2D (clavier et tuiles) sans WebGL, sous 700 px, en `prefers-reduced-motion` ou si le CDN ne répond pas. Aucune info ne dépend de la 3D.
- Versions fixées dans l'importmap (jsdelivr uniquement) : three 0.188.0, gsap 3.15.1, lenis 1.3.32.
- Projets : une grande tuile (Salle des Armes), deux moyennes, trois petites. La fiche complète s'ouvre dans un `<dialog>`. Une info inconnue ne s'affiche pas.
- Les neuf leviers sont dans la fiche de la Salle des Armes. Combinaison inventée, jamais celle du jeu. Aucun contenu bloqué derrière.
- Côté DOM, animer seulement `transform` et `opacity`.
- Photos : originaux dans `assets/photos-source/` (ignoré par git), versions publiées dans `assets/photos/<nom>-800.webp` et `<nom>-1600.webp`, moins de 250 Ko, sans EXIF (Pillow). Aucune image du web, seulement les fichiers de ce dossier.
- Chaque `<img>` a `width`, `height`, `loading="lazy"`, `srcset`, un `alt` en français qui dit ce qu'on voit, et `onerror="this.parentNode.remove()"`. Dans Sport, le dessin SVG reste après `.photo` et revient si la photo manque. Pas de fichier = pas de balise.
- Photos sans filtre, sauf le fond de Compétences (`.fond`, flou et très sombre, limité au titre). Décalage au scroll des `.photo img` dans `js/motion.js`.
- Photos de stock : jamais présentées comme personnelles, crédit "Photos : ... sur Unsplash" dans `.pied`, à mettre à jour avec chaque photo.
- Emplacements prévus, fichiers pas encore fournis : `moi.jpg` (À propos), guitare et synthé (Hors écran), `capture-<projet>.png` (en haut de la fiche, et en petit dans la tuile pour Salle des Armes, Emoji Slither, my_consumption). Fiche Audit sécurité SI : aucune image, jamais.
- Icônes Lucide en SVG inline, visuels en SVG. Pas d'emoji, pas de lib en plus sans vraie raison.
- Mobile d'abord : tester de 320 à 1920 px, avec et sans 3D. Refaire `assets/og.jpg` (1200x630) si l'accueil change.

## Avant chaque commit
1. `python -m http.server 8000` puis ouvrir http://localhost:8000
2. Console du navigateur sans erreur, test mobile 375 px, menu burger OK.
3. Commit court en français, push sur `main`.

## Idées d'amélioration (backlog)
1. Vraies captures ou GIF des projets dans `assets/` (webp, moins de 200 Ko chacun).
2. Vidéo démo de la Salle des Armes (intégration en lazy loading).
3. Page ou modale de détail par projet.
4. CV en PDF téléchargeable.
5. Image Open Graph pour les aperçus de lien, score Lighthouse supérieur à 90.
6. Photo de profil (portrait, fond neutre) dans la section À propos.
