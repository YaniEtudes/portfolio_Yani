# Portfolio de Yani Nait Chabane

Site perso : `index.html` (contenu, CSS, petit script) et deux modules ES dans `js/`.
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
- `js/keys3d.js` : les deux scènes three.js (canvas `aria-hidden`, pixel ratio 2 au maximum, pause hors écran). `js/motion.js` : Lenis, ScrollTrigger, transition du menu, chargement de la 3D.
- Classe `trois-d` sur `<html>` = mode 3D. Repli 2D sans WebGL, sous 700 px, en `prefers-reduced-motion` ou si le CDN ne répond pas. Aucune info ne dépend de la 3D.
- Versions fixées dans l'importmap (jsdelivr uniquement) : three 0.188.0, gsap 3.15.1, lenis 1.3.32.
- Projets : une grande tuile (Salle des Armes), deux moyennes, trois petites. La fiche complète s'ouvre dans un `<dialog>`. Une info inconnue ne s'affiche pas.
- Les neuf leviers sont dans la fiche de la Salle des Armes. Combinaison inventée, jamais celle du jeu. Aucun contenu bloqué derrière.
- Côté DOM, animer seulement `transform` et `opacity`.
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
