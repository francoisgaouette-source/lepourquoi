# Le Pourquoi

« C'est quoi, et comment ça marche ? » Emma explique une notion en une minute : le concept en une phrase, un dessin qui se construit étape par étape, un curseur « Et si… ? » et une question pour vérifier. Une surprise du jour apparaît toute seule à l'ouverture.

App **gratuite** de L'Établi, avec le compte commun. « Résultat d'abord » : sans compte, l'app ouvre un essai avec les fiches toutes prêtes (`demo.js`) — on fait sa prédiction, puis le dessin d'Emma se dévoile; aucune nouvelle fiche n'est préparée sans compte. Le compte se demande pour poser sa propre question (sur téléphone, d'abord l'écran d'accueil avec `Installer.demander`). Une fois connecté, sur téléphone, l'app s'utilise depuis son icône (`Installer.verifier`).

- **lepourquoi.ai** : le site. La page d'accueil suit le gabarit commun des sites de L'Établi (11 sections : menu, accueil, problème, comment ça marche, l'app à l'écran, Emma, confiance, prix, questions, dernier appel, pied de page), plus les pages confidentialité, conditions, comment ça marche, Emma et questions. www redirige vers lepourquoi.ai.
- **app.lepourquoi.ai** : l'app installable, rangée selon l'appareil (gabarit commun de L'Établi) : onglets Découvrir (la fiche), Carnet (les fiches gardées sur l'appareil) et Recherche (poser une question). Barre du haut commune, toujours visible : le logo et la promesse à gauche; l'ampoule et le point d'interrogation (petite fenêtre commune `aide.js`, identique dans toutes les apps) et le rond des initiales (le compte) à droite. Ordinateur : menu latéral bleu encre, fiche au centre, carnet à droite; iPad paysage : carnet à gauche, fiche à droite; iPad portrait : une colonne, menu dans l'en-tête; téléphone : une colonne, gros bouton « Poser une question » et barre d'onglets en bas. Première visite : la promesse, Emma et l'essai.

Un seul projet Cloudflare Pages sert les deux : `functions/_middleware.js` envoie lepourquoi.ai vers `web/site/`. Les pages du site se génèrent avec `python3 tools/site.py`.

## Ce qu'il y a dedans

| Dossier | Rôle |
|---|---|
| `web/` | L'app installable : `index.html`, `app.js`, `app.css`, `config.js`, `demo.js` (3 fiches d'exemple), `sw.js` (cache et mises à jour), `manifest.webmanifest`, `icons/` |
| `worker/`, `wrangler.jsonc` | Le Worker Cloudflare qui sert `web/` à app.lepourquoi.ai |
| `supabase/migrations/` | Tables : `cache_fiches` (une question n'est générée qu'une fois), `surprises` (une par jour), `demandes` (compteur anonyme pour les limites) |
| `supabase/functions/fiche` | Appelle Claude pour préparer une fiche, avec les limites de coût. Le dessin (`scene`) : formes libres (`path`), flèches courbes (`curve`), étiquettes reliées à leur pièce (`label`), plus les formes simples; options `fill`, `sw`, `dash`. Le rendu (dégradés, ombre douce) est dans `web/app.js` (drawScene) |
| `tests/` | Test Playwright de l'app (`python3 tests/demo.test.py`) |

## En place

- Projet Supabase **Le Pourquoi** (`lpqjhxnnvasjhliywgpt`, Canada), secret `ANTHROPIC_API_KEY`, fonction `fiche` déployée.
- App inscrite dans HoldingAI Compte (`le-pourquoi`, personnage Emma, https://app.lepourquoi.ai).

## Mise en ligne (automatique)

Cloudflare Pages, projet **le-pourquoi**, est relié à ce dépôt : chaque `git push` sur `main` publie l'app (dossier `web/`, aucune commande de build) sur https://app.lepourquoi.ai et https://le-pourquoi.pages.dev.
Pour que les gens voient la mise à jour, changer `VERSION` dans `web/sw.js` : l'app affiche alors « Nouvelle version du Pourquoi · Mettre à jour ».

La fonction serveur se déploie à part : `supabase functions deploy fiche --no-verify-jwt` (projet `lpqjhxnnvasjhliywgpt`).
`wrangler.jsonc` et `worker/` restent seulement en solution de rechange (Worker Cloudflare) ; ils ne servent pas pour la mise en ligne actuelle.

## Coûts

Une nouvelle fiche, c'est un appel à Claude : la fonction `fiche` exige un compte vérifié au serveur (signature du jeton du compte commun, clés publiques de `wwakxuzuhmdmweluafiz`), sinon elle répond 401 `compte`. Les tables n'acceptent aucune écriture directe (RLS sans règle) : seule la fonction écrit. Les limites (réglables dans les secrets Supabase) : `LIMITE_JOUR` = 25 nouvelles fiches par compte par 24 h, `LIMITE_GLOBALE` = 1 500 pour toute l'app. Une question déjà posée par quelqu'un est servie depuis le cache, sans frais. Le modèle se règle avec `MODELE` (par défaut `claude-sonnet-5-5`).
