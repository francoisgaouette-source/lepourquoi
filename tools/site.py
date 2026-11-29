# Génère les pages du site lepourquoi.ai (dossier web/site/).
# Lancer : python3 tools/site.py   — puis pousser sur GitHub.
import os, datetime

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.join(ICI, '..', 'web', 'site')
APP = 'https://app.lepourquoi.ai'
COURRIEL = 'bonjour@lepourquoi.ai'

# Le portrait officiel d'Emma (le même dans toutes les apps de L’Établi).
EMMA_URL = 'https://compte.letabli.ai/personnages/emma.webp'
EMMA = f'''<img src="{EMMA_URL}" alt="" width="320" height="320" decoding="async" style="border-radius:50%;object-fit:cover">'''
# Le symbole du Pourquoi (maquettes de L’Établi) : un point d'interrogation bleu encre et une étincelle orange. Ne pas recolorer.
SYMBOLE_SVG = '''<svg width="28" height="28" viewBox="0 0 64 64" aria-hidden="true"><path d="M17 21a13 13 0 1 1 20 11c-4 3-5 5-5 9v3" fill="none" stroke="#0A3179" stroke-width="8" stroke-linecap="round"/><circle cx="32" cy="55" r="5" fill="#0A3179"/><path d="M50 32l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#D9662F"/></svg>'''
SYMBOLE = f'<span class="symb">{SYMBOLE_SVG}</span>'
# Le petit établi de la signature commune.
ETABLI = '''<svg width="12" height="12" viewBox="0 0 64 64" aria-hidden="true"><rect x="40" y="10" width="14" height="10" rx="2" fill="#B8954A"/><rect x="45" y="20" width="4" height="4" fill="#B8954A"/><rect x="4" y="24" width="56" height="9" rx="2.5" fill="currentColor"/><rect x="10" y="33" width="6" height="25" rx="1.5" fill="currentColor"/><rect x="48" y="33" width="6" height="25" rx="1.5" fill="currentColor"/><rect x="16" y="45" width="32" height="4" fill="currentColor"/><rect x="2" y="27" width="5" height="12" rx="1.5" fill="#B8954A"/></svg>'''
ACTION = 'Commencer'  # app gratuite : le même libellé partout sur le site

# Le menu commun des sites de L’Établi : toujours ces quatre liens, dans cet ordre.
MENU = [('#comment', 'Comment ça marche'), ('#personnage', 'Emma'), ('#prix', 'Prix'), ('#questions', 'Questions')]

def page(chemin, titre, description, corps, haut=''):
    base = '' if chemin == '/' else '/'
    liens = ''.join(f'<a href="{base}{a}">{t}</a>' for a, t in MENU)
    return f'''<!DOCTYPE html>
<html lang="fr-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titre}</title>
<meta name="description" content="{description}">
<meta property="og:title" content="{titre}">
<meta property="og:description" content="{description}">
<meta property="og:type" content="website">
<meta property="og:url" content="https://lepourquoi.ai{chemin}">
<meta name="theme-color" content="#01173A">
<link rel="icon" href="/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,700;9..144,800&family=Nunito+Sans:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/site.css">
</head>
<body>
<div class="nuit">
<header id="entete" class="nav"><div class="wrap">
  <a class="logo" href="/"><b>{SYMBOLE}Le Pourquoi</b><i>Fait à L’Établi</i></a>
  <nav class="liens" aria-label="Sections">{liens}</nav>
  <div class="droite">
    <details class="menu"><summary>Menu</summary><nav aria-label="Sections" onclick="this.parentNode.open = false">{liens}</nav></details>
    <a class="connexion" href="{APP}">Se connecter</a>
    <a class="btn marque petit" href="{APP}">{ACTION}</a>
  </div>
</div></header>
{haut}</div>
<main>
{corps}
</main>
<footer id="pied"><div class="wrap">
  <div class="signature">{SYMBOLE}<div><div class="sig-nom">Le Pourquoi</div><div class="sig-etabli">{ETABLI}Fait à L’Établi</div></div></div>
  <nav class="liens-pied" aria-label="Pied de page"><a href="/confidentialite">Confidentialité</a><a href="/conditions">Conditions</a><a href="mailto:{COURRIEL}">Nous écrire</a><a href="https://letabli.ai/#apps">Les autres apps de L’Établi</a></nav>
  <p class="copy">© 2026 L’Établi. Fait au Québec.</p>
</div></footer>
</body>
</html>
'''

SCHEMA = '''<svg class="schema" viewBox="0 0 400 200" role="img" aria-label="Exemple de dessin : une goutte de pluie qui sépare la lumière en couleurs">
<defs><marker id="f" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0L10,5L0,10z" fill="#e23d3d"/></marker><marker id="j" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0L10,5L0,10z" fill="#f5b700"/></marker></defs>
<circle cx="46" cy="40" r="20" fill="#f5b700" fill-opacity=".3" stroke="#f5b700" stroke-width="2.5"/>
<line x1="70" y1="50" x2="160" y2="80" stroke="#f5b700" stroke-width="3.5" marker-end="url(#j)"/>
<circle cx="220" cy="105" r="62" fill="#5fb3e8" fill-opacity=".28" stroke="#5fb3e8" stroke-width="2.5"/>
<line x1="160" y1="80" x2="276" y2="88" stroke="#e23d3d" stroke-width="3.5"/><line x1="160" y1="80" x2="270" y2="134" stroke="#7b4ddb" stroke-width="3.5"/>
<line x1="276" y1="88" x2="190" y2="158" stroke="#e23d3d" stroke-width="3.5"/><line x1="270" y1="134" x2="200" y2="164" stroke="#7b4ddb" stroke-width="3.5"/>
<line x1="190" y1="158" x2="80" y2="188" stroke="#e23d3d" stroke-width="3.5" marker-end="url(#f)"/>
<text x="46" y="80" text-anchor="middle" font-family="Nunito Sans,sans-serif" font-weight="700" font-size="13" fill="currentColor">Soleil</text>
<text x="335" y="110" text-anchor="middle" font-family="Nunito Sans,sans-serif" font-weight="700" font-size="13" fill="#e8462a">Les couleurs</text>
<text x="335" y="126" text-anchor="middle" font-family="Nunito Sans,sans-serif" font-weight="700" font-size="13" fill="#e8462a">s'écartent</text>
</svg>'''

COMMENT = f'''<section class="bande"><div class="wrap narrow prose">
  <h1>Comment ça marche</h1>
  <p>Le Pourquoi transforme une question en une fiche courte et visuelle. Voici ce qui se passe quand tu demandes « le GPS » ou « une éolienne ».</p>
  <div class="grille" style="margin:28px 0">
    <div class="bloc"><div class="num">1</div><h3>Tu demandes</h3><p>Tape une chose qui t'intrigue, touche une suggestion ou appuie sur « Surprends-moi ». Choisis ton niveau : Simple, Poussé ou Avancé.</p></div>
    <div class="bloc"><div class="num">2</div><h3>Emma prépare la fiche</h3><p>En quelques secondes : le concept, une définition simple, une image du quotidien, les étapes du mécanisme et un dessin.</p></div>
    <div class="bloc"><div class="num">3</div><h3>Tu regardes ou tu écoutes</h3><p>Avance étape par étape, ou laisse Emma tout te lire pendant que le dessin se complète.</p></div>
    <div class="bloc"><div class="num">4</div><h3>Tu vas plus loin</h3><p>Le curseur « Et si…? », la question de vérification, puis les questions liées pour continuer.</p></div>
  </div>
  <h2>Installer l'app</h2>
  <p><strong>iPhone</strong> : ouvre <a href="{APP}">app.lepourquoi.ai</a> dans Safari, touche le bouton Partager, puis « Sur l'écran d'accueil ».</p>
  <p><strong>Android</strong> : ouvre l'adresse dans Chrome, puis le menu ⋮ et « Installer l'application ».</p>
  <p><strong>Ordinateur</strong> : dans Chrome ou Edge, clique sur l'icône d'installation dans la barre d'adresse.</p>
  <h2>D'où viennent les explications&nbsp;?</h2>
  <p>Les fiches sont rédigées par une intelligence artificielle (Claude, d'Anthropic), guidée pour être exacte, claire et adaptée au niveau choisi. Une notion déjà demandée par quelqu'un est servie telle quelle, ce qui garde l'app rapide et gratuite. Comme toute explication courte, une fiche simplifie : pour une décision importante (santé, argent, droit), vérifie auprès d'une source spécialisée.</p>
  <p><a class="btn marque" href="{APP}">{ACTION}</a></p>
</div></section>'''

EMMA_PAGE = f'''<section class="bande"><div class="wrap">
  <div class="emma-grand">{EMMA}<div class="prose">
    <h1>Voici Emma</h1>
    <p>Emma est le personnage de l'app Le Pourquoi. C'est une curieuse sympathique qui adore savoir comment tout marche : pourquoi le pain lève, comment le frigo fait du froid, d'où vient le tonnerre.</p>
    <p>Son truc : aller droit à l'idée qui fait « ah, c'est donc ça&nbsp;! », puis le montrer avec un dessin plutôt qu'un long texte. Elle tutoie, elle parle simplement, et elle peut tout te lire à voix haute.</p>
    <p>Emma fait partie de la famille des personnages de L’Établi, avec Catherine du Commis, Louis-Philippe du Tiroir, Colette du Plumeau et les autres.</p>
    <p><a class="btn marque" href="{APP}">{ACTION}</a></p>
  </div></div>
</div></section>'''

QR = [
 ("C'est vraiment gratuit ?", "Oui. Le Pourquoi est gratuit; tu entres avec ton compte, le même pour toutes les apps de L’Établi. Pour garder l'app gratuite, il y a une limite raisonnable de nouvelles fiches par jour et par appareil ; les notions déjà demandées par d'autres ne comptent pas."),
 ("Dois-je créer un compte ?", "Pas pour essayer : ouvre l'app, fais ta prédiction et regarde le dessin d'Emma sur une fiche toute prête. Pour poser tes propres questions, oui : ton compte est gratuit et sert pour toutes les apps de L’Établi (sur téléphone, mets d'abord Le Pourquoi sur ton écran d'accueil). Tes fiches ne sont pas liées à ton compte, et ton historique reste sur ton appareil."),
 ("Comment faire parler Emma ?", "Sur une fiche, appuie sur le bouton « Écouter Emma ». Elle utilise la voix française installée sur ton téléphone ou ton ordinateur. Après la première fois, elle lit automatiquement les nouvelles fiches. Si tu n'entends rien, vérifie que le son de l'appareil est activé."),
 ("Quelle différence entre Simple, Poussé et Avancé ?", "Simple : des mots de tous les jours, aucun jargon. Poussé : plus de détails et le vrai vocabulaire expliqué. Avancé : les termes techniques, des chiffres et les nuances, pour un connaisseur. Ton choix est retenu."),
 ("Les explications sont-elles fiables ?", "Elles sont rédigées par une intelligence artificielle guidée pour être exacte, mais une fiche d'une minute simplifie forcément et peut contenir une erreur. Pour la santé, l'argent ou le droit, vérifie auprès d'un professionnel ou d'une source officielle."),
 ("Est-ce que je peux poser n'importe quelle question ?", "Toute chose qu'on peut expliquer : un objet, un phénomène, une notion d'économie ou de science, un geste pratique (conserver, choisir, utiliser). Emma ne répond pas aux demandes qui visent à nuire."),
 ("Ça marche sans Internet ?", "L'app s'ouvre hors ligne et garde tes dernières fiches, mais une nouvelle question demande une connexion."),
 ("Comment installer l'app sur mon téléphone ?", f"Sur iPhone, ouvre <a href=\"{APP}\">app.lepourquoi.ai</a> dans Safari, touche le bouton Partager, puis « Sur l'écran d'accueil ». Sur Android, ouvre l'adresse dans Chrome, puis le menu ⋮ et « Installer l'application »."),
]
QUESTIONS = '<section class="bande"><div class="wrap narrow"><h1>Questions</h1>' + ''.join(f'<details><summary>{q}</summary><p>{r}</p></details>' for q, r in QR) + f'<p style="margin-top:24px"><a class="btn marque" href="{APP}">{ACTION}</a></p></div></section>'

# La maquette de la fiche (section « L'app à l'écran ») : l'arc-en-ciel à l'étape 2, comme dans l'app.
SCHEMA_ATELIER = '''<svg viewBox="0 0 400 260" aria-hidden="true">
<defs><marker id="ma" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0L10,5L0,10z" fill="#f5b700"/></marker></defs>
<g opacity=".9"><circle cx="46" cy="44" r="20" fill="#f5b700" fill-opacity=".28" stroke="#f5b700" stroke-width="2.5"/>
<line x1="70" y1="56" x2="166" y2="100" stroke="#f5b700" stroke-width="3.5" stroke-linecap="round" marker-end="url(#ma)"/>
<circle cx="228" cy="136" r="70" fill="#5fb3e8" fill-opacity=".28" stroke="#5fb3e8" stroke-width="2.5"/>
<text class="m-lab" x="46" y="82" text-anchor="middle">Soleil</text><text class="m-lab" x="228" y="228" text-anchor="middle">Goutte de pluie</text></g>
<line x1="166" y1="100" x2="290" y2="112" stroke="#e23d3d" stroke-width="3.5" stroke-linecap="round"/>
<line x1="166" y1="100" x2="284" y2="162" stroke="#7b4ddb" stroke-width="3.5" stroke-linecap="round"/>
<text class="m-lab cle" x="345" y="96" text-anchor="middle">Les couleurs</text><text class="m-lab cle" x="345" y="112" text-anchor="middle">s'écartent</text>
<path class="m-trait" d="M228.8,169.9 Q199.0,168.3 188.8,162.2 Q178.6,156.2 171.6,149.5 Q164.5,142.7 162.0,135.0 Q159.5,127.2 162.7,119.1 Q165.8,111.1 177.2,106.0 Q188.6,100.8 201.2,97.2 Q213.9,93.6 228.6,92.5 Q243.4,91.3 257.2,94.9 Q271.0,98.4 279.2,105.3 Q287.5,112.2 294.0,119.7 Q300.6,127.1 296.2,135.1 Q291.9,143.0 286.1,150.4 Q280.2,157.9 267.5,161.9 Q254.8,166.0 240.8,167.1 Q226.9,168.3 212.0,168.0"/>
</svg>'''
VIGNETTES = ''.join(f'<span class="m-vign{" on" if i == 1 else ""}"><i>{i+1:02d}</i>{t}</span>' for i, t in enumerate(['La lumière blanche entre', 'Les couleurs se séparent', 'Rebond au fond de la goutte', 'Un angle de 42 degrés']))
# La page d'accueil suit le gabarit commun des sites de L’Établi (11 sections, dans cet ordre).
QR_HTML = ''.join(f'<details><summary>{q}</summary><p>{r}</p></details>' for q, r in QR)
# Le haut de la page d'accueil (maquettes de L’Établi) : sur le même fond de nuit que le menu.
# À droite, une carte crème qui montre une fiche de l'app (l'arc-en-ciel, étape par étape) et la carte penchée d'Emma.
def mini(etape):
    # Le dessin de l'arc-en-ciel, tel qu'il est à une étape de la fiche (0, 1 ou 2)
    s = '<svg viewBox="0 0 400 260" aria-hidden="true"><circle cx="46" cy="44" r="20" fill="#f5b700" fill-opacity=".35" stroke="#f5b700" stroke-width="5"/><line x1="70" y1="56" x2="166" y2="100" stroke="#f5b700" stroke-width="8" stroke-linecap="round"/><circle cx="228" cy="136" r="70" fill="#5fb3e8" fill-opacity=".3" stroke="#5fb3e8" stroke-width="5"/>'
    if etape >= 1: s += '<line x1="166" y1="100" x2="290" y2="112" stroke="#e23d3d" stroke-width="7" stroke-linecap="round"/><line x1="166" y1="100" x2="284" y2="162" stroke="#7b4ddb" stroke-width="7" stroke-linecap="round"/>'
    if etape >= 2: s += '<line x1="290" y1="112" x2="196" y2="192" stroke="#e23d3d" stroke-width="7"/><line x1="284" y1="162" x2="206" y2="198" stroke="#7b4ddb" stroke-width="7"/><line x1="196" y1="192" x2="74" y2="232" stroke="#e23d3d" stroke-width="7" stroke-linecap="round"/><line x1="206" y1="198" x2="82" y2="246" stroke="#7b4ddb" stroke-width="7" stroke-linecap="round"/><circle cx="56" cy="240" r="12" fill="#1d1b18"/>'
    return s + '</svg>'
HAUT = f'''<header id="accueil" class="hero"><div class="wrap">
  <div>
    <h1>C’est quoi, et comment ça marche&nbsp;?</h1>
    <p class="lead">Tape une chose qui t'intrigue. Emma te l'explique en une minute, avec un dessin qui se construit sous tes yeux, et elle te le lit à voix haute.</p>
    <div class="actions"><a class="cta" href="{APP}">Poser une question</a><a class="btn fantome" href="#comment">Comment ça marche</a></div>
    <p class="rassure">Gratuit · Avec ton compte · Sur téléphone, ajoute Le Pourquoi à ton écran d'accueil; sur ordinateur, il s'ouvre dans le navigateur.</p>
  </div>
  <div class="ecran" role="img" aria-label="Aperçu de l'app : la fiche de l'arc-en-ciel, étape par étape, et Emma, ta guide">
    <div class="app" aria-hidden="true">
      <div class="points"><i></i><i></i><i></i></div>
      <h4>Un arc-en-ciel, étape par étape</h4>
      <div class="pas">{mini(0)}<div><b><span>1</span>La lumière entre</b><p>La lumière du soleil semble blanche, mais elle mélange toutes les couleurs.</p></div></div>
      <div class="pas">{mini(1)}<div><b><span>2</span>Les couleurs se séparent</b><p>En entrant dans la goutte, chaque couleur se plie un peu différemment.</p></div></div>
      <div class="pas">{mini(2)}<div><b><span>3</span>Rebond, puis un arc</b><p>La lumière rebondit au fond de la goutte et ressort vers toi.</p></div></div>
    </div>
    <div class="carte-emma" aria-hidden="true"><img src="{EMMA_URL}" alt="" width="150" height="150"><b>Emma · Ta guide</b><i></i></div>
  </div>
</div></header>
'''

ACCUEIL = f'''<section id="probleme" class="bande"><div class="wrap texte">
  <h2>Tu voulais juste comprendre</h2>
  <p>Tu te demandes comment marche le GPS. Tu cherches, et tu tombes sur un article interminable, une vidéo qui commence par une pub ou une explication pleine de mots que personne ne t'explique.</p>
  <p>Au bout d'un moment, tu en sais plus sur le sujet… mais tu n'as toujours pas l'idée clé, celle qui fait « ah, c'est donc ça&nbsp;! ».</p>
</div></section>

<section id="comment" class="bande teinte"><div class="wrap">
  <h2>Comment ça marche</h2>
  <ol class="etapes">
    <li><span class="num">1</span><div><h3>Tu demandes</h3><p>Tape une chose qui t'intrigue, touche une suggestion ou appuie sur « Surprends-moi ».</p></div></li>
    <li><span class="num">2</span><div><h3>Emma prépare la fiche</h3><p>En quelques secondes : l'idée clé en une phrase, une image du quotidien et un dessin en quelques étapes.</p></div></li>
    <li><span class="num">3</span><div><h3>Tu regardes, tu écoutes, tu joues</h3><p>Avance étape par étape ou laisse Emma tout te lire, puis essaie le curseur « Et si…&nbsp;? » et la petite question.</p></div></li>
  </ol>
</div></section>

<section id="app" class="bande"><div class="wrap">
  <h2>L'app à l'écran</h2>
  <div class="maquette" role="img" aria-label="Aperçu d'une fiche : le dessin de l'arc-en-ciel à l'étape 2, l'étape expliquée à côté et la bande des quatre étapes en bas">
    <div class="m-plan">
      <div class="m-tete"><span class="m-ico">✎</span><div><b>Le dessin</b><small>Étape 2 · Les couleurs se séparent</small></div></div>
      <div class="m-toile">{SCHEMA_ATELIER}</div>
    </div>
    <div class="m-etape">
      <div class="m-et-tete"><span class="m-num">02</span><div><small>Étape 2 sur 4</small><b>Les couleurs se séparent</b></div></div>
      <p>En entrant dans l'eau, chaque couleur se plie un peu différemment : le violet beaucoup, le rouge moins. Le mélange s'étale.</p>
      <small class="m-sous">À regarder sur le dessin</small>
      <span class="m-piece">Les couleurs s'écartent</span>
      <div class="m-nav"><span>← Précédent</span><b>Suivant : Rebond au fond de la goutte →</b></div>
    </div>
    <div class="m-bande">{VIGNETTES}</div>
  </div>
  <ol class="legendes">
    <li><h3>Le dessin annoté</h3><p>Chaque étape ajoute un morceau au dessin, et Emma entoure au crayon ce qu'il faut regarder.</p></li>
    <li><h3>L'étape, à côté</h3><p>Ce qui se passe, en une ou deux phrases, avec les pièces à repérer sur le dessin.</p></li>
    <li><h3>Toutes les étapes en vue</h3><p>Les étapes en vignettes : tu reviens en arrière ou tu sautes plus loin d'un toucher.</p></li>
    <li><h3>La voix, puis « Et si…&nbsp;? »</h3><p>Emma peut tout te lire en faisant avancer les étapes. Ensuite, un curseur et une petite question vérifient que c'est clair.</p></li>
  </ol>
</div></section>

<section id="plus" class="bande teinte"><div class="wrap">
  <div class="grille">
    <div><h2>À ton niveau</h2><p>Choisis comment Emma t'explique : tout simplement, plus en détail, ou comme à un connaisseur.</p><div class="niveaux"><span>Simple</span><span>Poussé</span><span>Avancé</span></div></div>
    <div><h2>Pour aller plus loin</h2><p>Chaque fiche se termine par les questions qu'on se pose ensuite. Le champagne&nbsp;? Emma te propose aussi comment le conserver et comment bien le servir.</p></div>
    <div><h2>Une surprise chaque jour</h2><p>En ouvrant l'app, une nouvelle notion t'attend : le tonnerre, les marées, la pâte qui lève, le sirop d'érable…</p></div>
  </div>
</div></section>

<section id="personnage" class="bande"><div class="wrap">
  <div class="emma-grand"><div class="portrait">{EMMA}</div><div class="prose">
    <h2>Emma</h2>
    <p>Emma, c'est la curieuse sympathique qui adore savoir comment tout marche : pourquoi le pain lève, comment le frigo fait du froid, d'où vient le tonnerre.</p>
    <p>Son truc : aller droit à l'idée qui fait « ah, c'est donc ça&nbsp;! », puis te la montrer avec un dessin plutôt qu'un long texte. Elle te tutoie, parle simplement et peut tout te lire à voix haute.</p>
    <div class="dit grande"><div class="bulle"><small>Emma</small>Une thermopompe, c'est un frigo qui marche à l'envers.</div></div>
  </div></div>
</div></section>

<section id="confiance" class="bande teinte"><div class="wrap">
  <h2>Ce que tu demandes reste à toi</h2>
  <div class="grille">
    <div class="bloc"><h3>Tes fiches ne sont pas liées à ton compte</h3><p>Ton compte sert à te reconnaître. Ta question sert seulement à préparer la fiche, gardée sans aucun lien avec toi.</p></div>
    <div class="bloc"><h3>Ton historique reste sur ton appareil</h3><p>Tes dernières fiches, ton niveau et ta préférence pour la voix sont gardés dans ton navigateur.</p></div>
    <div class="bloc"><h3>Ni pub ni pistage</h3><p>Aucun témoin publicitaire, aucun pistage d'une app à l'autre, et ton adresse IP n'est pas conservée.</p></div>
  </div>
  <p class="suite-lien"><a href="/confidentialite">Tout savoir sur tes données</a></p>
</div></section>

<section id="prix" class="bande"><div class="wrap texte" style="text-align:center">
  <h2>Gratuit. Pour vrai.</h2>
  <p>Le Pourquoi ne coûte rien, et il n'y a rien à télécharger dans un magasin d'apps. Sur téléphone, ajoute-le à ton écran d'accueil; sur ordinateur, il s'ouvre dans le navigateur. Tu entres avec ton compte, le même pour toutes les apps de L’Établi.</p>
  <p class="petit">Pour garder l'app gratuite, il y a une limite raisonnable de nouvelles fiches par jour et par appareil.</p>
  <p><a class="btn marque" href="{APP}">{ACTION}</a></p>
</div></section>

<section id="questions" class="bande teinte"><div class="wrap texte">
  <h2>Questions</h2>
  {QR_HTML}
</div></section>

<section id="appel" class="bande appel nuit"><div class="wrap texte" style="text-align:center">
  <div class="portrait petit">{EMMA}</div>
  <p class="phrase">« Alors, qu'est-ce qui t'intrigue aujourd'hui&nbsp;? »</p>
  <p><a class="btn marque" href="{APP}">{ACTION}</a></p>
</div></section>'''

# Confidentialité et Conditions ne sont plus générées ici : elles suivent le modèle commun de L’Établi.
# Fiche : pages-legales.json (racine du dépôt). Refaire avec l’outil commun (dépôt epicerie) :
#   node <epicerie>/holdingai/outils/pages-legales.js pages-legales.json web/site

INTROUVABLE = f'''<section class="bande"><div class="wrap narrow" style="text-align:center">
  <div style="width:120px;margin:0 auto 12px">{EMMA}</div>
  <h1>Même Emma ne trouve pas cette page</h1>
  <p>Elle a peut-être changé d'adresse. Mais tu peux toujours lui poser ta question.</p>
  <p><a class="btn marque" href="{APP}">{ACTION}</a> <a class="btn clair" href="/">Retour à l'accueil</a></p>
</div></section>'''

FICHIERS = {
  'index.html': page('/', "Le Pourquoi : c'est quoi, et comment ça marche ?", "Emma t'explique n'importe quelle notion en une minute, avec un dessin qui se construit et sa voix. Gratuit.", ACCUEIL, HAUT),
  'comment-ca-marche.html': page('/comment-ca-marche', "Comment ça marche · Le Pourquoi", "Une question, une fiche d'une minute : le concept, le dessin étape par étape et la voix d'Emma. Installer l'app.", COMMENT),
  'emma.html': page('/emma', "Emma · Le Pourquoi", "Emma, la curieuse sympathique qui t'explique comment tout marche.", EMMA_PAGE),
  'questions.html': page('/questions', "Questions · Le Pourquoi", "Gratuit, compte, voix d'Emma, niveaux, fiabilité : les réponses aux questions fréquentes.", QUESTIONS),
  '404.html': page('/404', "Page introuvable · Le Pourquoi", "Cette page n'existe pas.", INTROUVABLE),
}
for nom, html in FICHIERS.items():
    with open(os.path.join(SORTIE, nom), 'w', encoding='utf-8') as f:
        f.write(html)
print('pages :', ', '.join(FICHIERS))
