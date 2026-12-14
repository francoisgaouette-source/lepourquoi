// Le Pourquoi : une notion expliquée en une minute, avec un dessin qui se construit étape par étape.
(() => {
const C = window.TT_CONFIG || {};
// La petite fenêtre commune « Une idée? » et « Questions et problèmes » (aide.js) : on écrit, on envoie, on reste dans l'app
if (window.Aide) Aide.regler({ app: 'Le Pourquoi', slug: 'le-pourquoi', source: 'app.lepourquoi.ai', marque: '#0A3179', tu: true, portrait: '/emma.webp',
  // Un exemple tiré du Pourquoi dans la case de la fenêtre (demande de Francois, 8 décembre 2026)
  exemples: { idee: "Ma fille me demande pourquoi le ciel est bleu, et je n'arrive jamais à lui expliquer simplement.", question: "Le dessin de ma fiche ne s'affiche pas en entier sur mon téléphone." } });
const DEMO = !C.supabaseUrl;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = (v, lo, hi, d) => { v = Number(v); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
const VOIX = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
if (VOIX) { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => {}; }
const EMMA = `<img class="emma" src="/emma.webp" alt="" width="320" height="320" decoding="async">`;
const COL = {sun:'#f5b700',sky:'#5fb3e8',blue:'#2f6fd6',red:'#e23d3d',orange:'#f08a24',violet:'#7b4ddb',green:'#2e9d5b',brown:'#8a5a2b',gray:'#9a948a',pink:'#e0569b',coral:'#e8462a',ink:'currentColor'};
const CHIPS = ['le Wi-Fi','un frigo','l\'inflation','un vaccin à ARN','le GPS','un taux d\'intérêt'];
const POOL = window.TT_POOL || [];
const ls = {get(k,d){try{return JSON.parse(localStorage.getItem(k)) ?? d}catch(e){return d}}, set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };

const NIVEAUX = {simple:'Simple', pousse:'Poussé', avance:'Avancé'};
const niv = v => ({normal:'simple', pro:'avance'})[v] || (NIVEAUX[v] ? v : 'simple');
let niveau = niv(ls.get('lp-niveau', 'simple'));
let busy = false, cur = null, step = 0, timer = null, touched = false;
// « Résultat d'abord » : sans compte, l'essai montre les fiches toutes prêtes (aucune nouvelle fiche n'est préparée).
let ESSAI = false;
let PRET = false; // vrai une fois le démarrage fini : la fiche du démarrage ne change pas l'onglet demandé (ex. #/reglages)
const CHIPS_ESSAI = ['un arc-en-ciel','un frigo','le GPS'];


/* ---------- Questions ---------- */
$('chips').innerHTML = CHIPS.map(c => `<button class="chip" type="button" data-q="${esc(c)}">${esc(c)}</button>`).join('');
$('chips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) { $('q').value = b.dataset.q; ask(b.dataset.q); } });
$('q').addEventListener('input', () => $('err').textContent = '');
$('f').addEventListener('submit', e => {
  e.preventDefault();
  const v = $('q').value.trim();
  if (!v) { $('err').textContent = 'Tape d\'abord une chose qui t\'intrigue, par exemple « le GPS ».'; $('q').focus(); return; }
  $('q').blur(); ask(v);
});
$('surp').addEventListener('click', () => {
  $('q').value = '';
  if (DEMO || ESSAI) { const d = window.TT_DEMO[Math.floor(Math.random()*window.TT_DEMO.length)]; touched = true; show({...d, level:'normal', kind:'surprise'}); return; }
  ask(POOL[Math.floor(Math.random()*POOL.length)], 'normal', 'surprise');
});

function findDemo(q) {
  const k = q.toLowerCase().replace(/^(un|une|le|la|les|l'|des)\s*/,'').trim();
  return window.TT_DEMO.find(d => d.q.toLowerCase().includes(k) || k.includes(d.q.toLowerCase().replace(/^(un|une|le|la|les|l')\s*/,'')));
}

async function callFiche(body) {
  const headers = {'Content-Type':'application/json', apikey: C.supabaseAnonKey};
  // Nouvelle fiche : le serveur exige le jeton du compte (vérifié par sa signature).
  const t = window.HoldingAI && HoldingAI.jeton ? await HoldingAI.jeton().catch(() => null) : null;
  headers.Authorization = 'Bearer ' + (t || C.supabaseAnonKey);
  const r = await fetch(`${C.supabaseUrl}/functions/v1/fiche`, {method:'POST', headers, body: JSON.stringify(body)});
  let data = {}; try { data = await r.json(); } catch (e) {}
  if (!r.ok) { const err = new Error(data.erreur || 'Erreur'); err.code = data.code || ('http_' + r.status); throw err; }
  return data.fiche;
}

function loadingCard(q, lbl) {
  allerDecouvrir();
  $('card').innerHTML = `<div class="loading" aria-label="Préparation de la fiche"><div class="meta"><span class="qui">${EMMA}${lbl?`<span class="tag">${esc(lbl)}</span> `:''}${q ? `Emma dessine ta fiche sur « ${esc(q)} »…` : 'Emma prépare la surprise du jour…'}</span></div><div class="bar" style="width:50%;height:34px"></div><div class="bar" style="width:88%"></div><div class="bar" style="width:100%;height:220px;margin-top:8px;border-radius:18px"></div><div class="bar" style="width:70%"></div></div>`;
}

async function ask(q, level, kind) {
  if (kind !== 'daily' && typeof taire === 'function') taire();
  level = niv(level || niveau);
  const bg = kind === 'daily';
  if (busy && !bg) return;
  if (!bg) touched = true;
  $('note').textContent = '';
  if (ESSAI && kind !== 'daily') {
    const d = q && findDemo(q);
    if (d) { show({...d, level:'normal', kind:''}); return; }
    carteCompte(q); return;
  }
  if (DEMO) {
    const d = findDemo(q);
    if (d) { show({...d, level:'normal', kind:''}); return; }
    $('err').textContent = 'Mode démonstration : seules l\'arc-en-ciel, le frigo et le GPS sont disponibles. Branche Supabase pour tout le reste.';
    return;
  }
  if (!bg) { busy = true; $('go').disabled = $('surp').disabled = true; }
  const lbl = bg ? 'Surprise du jour' : kind === 'surprise' ? 'Surprise' : '';
  if (!bg || !touched) loadingCard(q, lbl);
  try {
    const d = await callFiche(bg ? {mode:'jour', date: today()} : {question:q, niveau: level});
    d.level = niv(d.level || level); d.kind = kind || '';
    if (bg) ls.set('tt-day', {date: today(), d});
    if (!bg || !touched) show(d);
    if (!bg) saveHist(d, q, d.level);
  } catch (e) {
    if (bg && touched) return;
    if (bg) { showDefault(); return; }
    if (e.code === 'compte' && window.HoldingAI) { $('card').innerHTML = `<p style="margin:0 0 14px">Connecte-toi pour qu'Emma prépare cette fiche.</p><button class="btn" type="button" id="retry">Continuer</button>`; $('retry').onclick = () => HoldingAI.connecter(); return; }
    const msg = e.code === 'limite' ? 'Tu as atteint la limite de fiches pour aujourd\'hui. Reviens demain !'
      : e.code === 'pause' ? 'Emma fait une pause : beaucoup de monde aujourd\'hui. Réessaie un peu plus tard.'
      : navigator.onLine === false ? 'Tu n\'es pas connecté à Internet.'
      : 'La fiche n\'a pas pu être préparée. Réessaie, ou reformule.';
    $('card').innerHTML = `<p style="margin:0 0 14px">${esc(msg)}</p><button class="btn" type="button" id="retry">Réessayer</button>`;
    $('retry').onclick = () => ask(q, level, kind);
  } finally {
    if (!bg) { busy = false; $('go').disabled = $('surp').disabled = false; }
  }
}

/* ---------- Essai sans compte ---------- */
// Pour une question à soi : le compte, directement dans le navigateur (plus d'obligation d'écran d'accueil, 10 décembre 2026).
function commencer() {
  taire();
  HoldingAI.connecter();
}
function carteCompte(q) {
  const garde = cur;
  $('card').innerHTML = `<div class="essai-compte"><div class="dit">${EMMA}<div class="bulle"><small>Emma</small><p>${q ? `« ${esc(q)} » ? Bonne question !` : 'Bonne question !'} Je te prépare une fiche rien que pour toi dès que tu as ton compte.</p></div></div>
<p>C'est gratuit. Un seul compte pour toutes les apps de L'Établi.</p>
<div class="more"><button class="btn primary" type="button" data-commencer>Créer mon compte</button>${garde ? '<button class="btn" type="button" id="retourfiche">Revenir à la fiche</button>' : ''}</div>
<p class="note" style="margin-top:14px">En attendant, essaie : ${CHIPS_ESSAI.map(c => `<button class="lien" type="button" data-essai="${esc(c)}">${esc(c)}</button>`).join(', ')}.</p></div>`;
  if ($('retourfiche')) $('retourfiche').onclick = () => show(garde);
  $('card').querySelectorAll('[data-essai]').forEach(b => b.onclick = () => { $('q').value = b.dataset.essai; ask(b.dataset.essai); });
}
document.addEventListener('click', e => { if (e.target.closest('[data-commencer]')) { e.preventDefault(); commencer(); } });
// Le premier « wow » : je fais une prédiction, puis le dessin d'Emma révèle l'explication.
function predire(d) {
  const p = $('predire'); if (!p) return;
  p.onclick = e => {
    const b = e.target.closest('.opt'); if (!b || p.classList.contains('fait')) return;
    const ok = +b.dataset.i === +d.verif.bonne;
    p.classList.add('fait'); b.classList.add(ok ? 'good' : 'bad');
    if (!ok) p.querySelector(`.opt[data-i="${+d.verif.bonne}"]`)?.classList.add('good');
    $('predit').hidden = false;
    $('predit').textContent = ok ? 'Bonne intuition ! Regarde maintenant comment ça marche, étape par étape.' : 'Pas tout à fait. Regarde le dessin d’Emma : tout s’explique, étape par étape.';
    $('card').querySelector('.atelier').classList.remove('voile');
    step = 0; paintStep();
    setTimeout(() => $('card').querySelector('.atelier').scrollIntoView({behavior:'smooth', block:'start'}), 250);
  };
}

/* ---------- Dessin ---------- */
// Le dessin : un schéma de carnet de labo, sur une toile de 400 × 260.
// Types simples (circle, ellipse, rect, poly, line, arrow, text) et types riches : path (forme libre en SVG),
// curve (flèche courbe), label (étiquette dans une pastille, reliée par un trait à la pièce qu'elle nomme).
// Options : fill "plein" | "clair" (défaut) | "aucun"; sw = épaisseur du trait (1 à 8); dash = trait pointillé.
const melange = (hex, vers, t) => { const n = parseInt(hex.slice(1), 16), v = vers === 'blanc' ? 255 : 0;
  const r = Math.round(((n >> 16) & 255) * (1 - t) + v * t), g = Math.round(((n >> 8) & 255) * (1 - t) + v * t), bl = Math.round((n & 255) * (1 - t) + v * t);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1); };
const FONCE = Object.fromEntries(Object.entries(COL).filter(([k]) => k !== 'ink').map(([k, v]) => [k, melange(v, 'noir', .22)]));
const CHEMIN = /^[MmLlHhVvCcSsQqTtAaZz0-9.,\s-]{1,900}$/;
function drawScene(scene) {
  return (Array.isArray(scene) ? scene : []).slice(0, 60).map(e => {
    const k = e.c in COL ? e.c : 'ink', ink = k === 'ink', s = num(e.step,0,9,0), cls = `class="el" data-s="${s}"`;
    const c = COL[k], trait = ink ? 'currentColor' : FONCE[k];
    const mode = ['plein','clair','aucun'].includes(e.fill) ? e.fill : 'clair';
    const remplir = mode === 'aucun' ? 'fill="none"' : ink ? `fill="currentColor" fill-opacity="${mode === 'plein' ? .9 : .12}"` : `fill="url(#g-${k})" fill-opacity="${mode === 'plein' ? 1 : .42}"`;
    const ombre = mode === 'aucun' ? '' : ' filter="url(#ombre)"';
    const ep = num(e.sw, 1, 8, 0), tiret = e.dash ? ' stroke-dasharray="6 5"' : '';
    const forme = (ep0) => `${remplir} stroke="${trait}" stroke-width="${ep || ep0}" stroke-linejoin="round" stroke-linecap="round"${tiret}${ombre}`;
    const fleche = `marker-end="url(#ah-${k})"`;
    switch (e.t) {
      case 'circle': return `<circle ${cls} cx="${num(e.x,0,400,200)}" cy="${num(e.y,0,260,130)}" r="${num(e.r,1,200,10)}" ${forme(2.2)}/>`;
      case 'ellipse': return `<ellipse ${cls} cx="${num(e.x,0,400,200)}" cy="${num(e.y,0,260,130)}" rx="${num(e.rx,1,200,20)}" ry="${num(e.ry,1,200,10)}" ${forme(2.2)}/>`;
      case 'rect': return `<rect ${cls} x="${num(e.x,0,400,0)}" y="${num(e.y,0,260,0)}" width="${num(e.w,1,400,20)}" height="${num(e.h,1,260,20)}" rx="${num(e.rx,0,60,6)}" ${forme(2.2)}/>`;
      case 'poly': { const p = (Array.isArray(e.pts)?e.pts:[]).slice(0,60).map(q => Array.isArray(q) ? `${num(q[0],0,400,0)},${num(q[1],0,260,0)}` : '').filter(Boolean).join(' ');
        return p ? `<polygon ${cls} points="${p}" ${forme(2.2)}/>` : ''; }
      case 'path': { const d = String(e.d || '').trim();
        return CHEMIN.test(d) ? `<path ${cls} d="${d}" ${forme(2.2)}/>` : ''; }
      case 'line': case 'arrow': return `<line ${cls} x1="${num(e.x1,0,400,0)}" y1="${num(e.y1,0,260,0)}" x2="${num(e.x2,0,400,0)}" y2="${num(e.y2,0,260,0)}" stroke="${ink ? 'currentColor' : c}" stroke-width="${ep || 3}" stroke-linecap="round"${tiret}${e.t==='arrow' ? ' ' + fleche : ''}/>`;
      case 'curve': return `<path ${cls} d="M${num(e.x1,0,400,0)} ${num(e.y1,0,260,0)} Q${num(e.cx,0,400,200)} ${num(e.cy,0,260,130)} ${num(e.x2,0,400,0)} ${num(e.y2,0,260,0)}" fill="none" stroke="${ink ? 'currentColor' : c}" stroke-width="${ep || 3}" stroke-linecap="round"${tiret}${e.arrow === false ? '' : ' ' + fleche}/>`;
      case 'text': return `<text class="el lab" data-s="${s}" x="${num(e.x,0,400,200)}" y="${num(e.y,0,260,130)}" text-anchor="middle" font-size="${num(e.size,10,20,13)}" fill="${ink ? 'currentColor' : trait}">${esc(String(e.s||'').slice(0,40))}</text>`;
      case 'label': { const t = String(e.s || '').slice(0, 40); if (!t) return '';
        const x = num(e.x,0,400,200), y = num(e.y,0,260,130), w = t.length * 6.4 + 16;
        const rappel = ('px' in e && 'py' in e) ? `<line x1="${num(e.px,0,400,0)}" y1="${num(e.py,0,260,0)}" x2="${x}" y2="${y}" stroke="${ink ? 'currentColor' : trait}" stroke-width="1.3" stroke-opacity=".75"/><circle cx="${num(e.px,0,400,0)}" cy="${num(e.py,0,260,0)}" r="2.6" fill="${ink ? 'currentColor' : trait}"/>` : '';
        const vise = ('px' in e && 'py' in e) ? ` data-px="${num(e.px,0,400,0)}" data-py="${num(e.py,0,260,0)}"` : '';
        return `<g class="el etiquette" data-s="${s}" data-x="${x}" data-y="${y}"${vise}>${rappel}<rect x="${(x - w/2).toFixed(1)}" y="${y - 10}" width="${w.toFixed(1)}" height="20" rx="10" class="pastille" stroke="${ink ? 'currentColor' : trait}" stroke-opacity=".35"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11.5" fill="${ink ? 'currentColor' : trait}">${esc(t)}</text></g>`; }
      default: return '';
    }
  }).join('');
}
// Les définitions communes du dessin : pointes de flèche, dégradés (un peu plus clairs en haut) et ombre douce.
const markers = () => Object.keys(COL).map(k => `<marker id="ah-${k}" viewBox="0 0 12 12" refX="9" refY="6" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse"><path d="M1,1.5 L11,6 L1,10.5 Q3.5,6 1,1.5z" fill="${k === 'ink' ? 'currentColor' : COL[k]}"/></marker>`).join('')
  + Object.keys(FONCE).map(k => `<linearGradient id="g-${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${melange(COL[k], 'blanc', .35)}"/><stop offset="1" stop-color="${COL[k]}"/></linearGradient>`).join('')
  + `<filter id="ombre" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="1.6" stdDeviation="1.6" flood-color="#0a1a3a" flood-opacity=".18"/></filter>`;

/* ---------- Fiche ---------- */
function show(d) {
  if (d.kind !== 'daily') allerDecouvrir();
  cur = d; step = 0; $('err').textContent = ''; renderHist();
  const et = d.curseur.etats, mid = Math.floor((et.length-1)/2);
  // Essai sans compte : d'abord une prédiction, puis le dessin d'Emma se dévoile
  const pred = ESSAI && d.verif && Array.isArray(d.verif.choix) && d.verif.choix.length > 1;
  const lbl = d.kind==='daily' ? 'Surprise du jour' : d.kind==='surprise' ? 'Surprise' : 'Niveau ' + NIVEAUX[niv(d.level)].toLowerCase();
  $('card').innerHTML = `
<div class="meta"><span>${lbl?`<span class="tag">${lbl}</span>`:'Fiche'}</span>
<span class="timer"><svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="9" fill="none" stroke="var(--line)" stroke-width="3"/><circle id="ring" cx="11" cy="11" r="9" fill="none" stroke="var(--coral)" stroke-width="3" stroke-linecap="round" stroke-dasharray="56.5" stroke-dashoffset="0"/></svg><span id="tleft">1:00</span></span></div>
<h2>${esc(d.titre)}</h2>
<div class="dit">${EMMA}<div class="bulle"><small>Emma t'explique le concept</small><p>${esc(d.concept)}</p></div></div>
${VOIX ? `<button class="ecoute" type="button" id="ecoute" aria-pressed="false"><span class="ico" aria-hidden="true">▶</span><span class="lbl">Écouter Emma</span></button>` : ''}
<p class="lead">${esc(d.phrase)}</p>
${pred ? `<div class="predire" id="predire"><small>Ta prédiction</small><p class="pq">Avant de regarder le dessin : ${esc(d.verif.question)}</p>
  <div class="opts">${d.verif.choix.map((c,i)=>`<button class="opt" type="button" data-i="${i}">${esc(c)}</button>`).join('')}</div><p class="why" id="predit" hidden></p></div>` : ''}
<section class="atelier${pred ? ' voile' : ''}" aria-label="Le dessin, étape par étape">
  <div class="plan">
    <div class="plan-tete"><span class="plan-ico" aria-hidden="true">✎</span><div><b>Le dessin</b><small id="plansous"></small></div></div>
    <div class="stage"><svg id="scene" viewBox="0 0 400 260" role="img" aria-label="Schéma : ${esc(d.titre)}" style="color:var(--ink)"><defs>${markers()}</defs>${drawScene(d.scene)}<g id="notes" aria-hidden="true"></g></svg></div>
  </div>
  <div class="etape" aria-live="polite">
    <div class="et-tete"><span class="et-num" id="etnum"></span><div><small id="cnt"></small><h3 id="st"></h3></div></div>
    <p class="stepText" id="sx"></p>
    <div class="regarde" id="regarde"><small>À regarder sur le dessin</small><div class="pieces" id="pieces"></div></div>
    <div class="nav"><button class="btn" type="button" id="prev">← Précédent</button><span class="touches" aria-hidden="true"><kbd>←</kbd><kbd>→</kbd> étapes</span><button class="btn primary" type="button" id="next">Suivant</button></div>
  </div>
  <div class="bande" id="dots" role="group" aria-label="Étapes">${d.etapes.map((s,i)=>`<button class="vign" type="button" data-i="${i}"><svg viewBox="0 0 400 260" aria-hidden="true" style="color:var(--ink)">${drawScene((d.scene||[]).filter(e => num(e.step,0,9,0) <= i || i === d.etapes.length-1))}</svg><span class="vn">${String(i+1).padStart(2,'0')}</span><span class="vt">${esc(s.titre)}</span></button>`).join('')}</div>
</section>
${d.analogie?`<div class="ana"><b>Imagine</b><span>${esc(d.analogie)}</span></div>`:''}
<h3 class="sec">${esc(d.curseur.question||'Et si…')}</h3>
<div class="box">
  <div class="sl"><span>${esc(et[0].label)}</span><input type="range" id="rg" min="0" max="${et.length-1}" step="1" value="${mid}" aria-label="${esc(d.curseur.variable||'Facteur')}"><span>${esc(et[et.length-1].label)}</span></div>
  <p class="state" id="sl"></p><p id="se"></p>
</div>
${pred ? '' : `<h3 class="sec">Tu as compris&nbsp;?</h3>
<div class="box"><p style="font-weight:600">${esc(d.verif.question)}</p>
  <div class="opts" id="opts">${d.verif.choix.map((c,i)=>`<button class="opt" type="button" data-i="${i}">${esc(c)}</button>`).join('')}</div>
  <p class="why" id="why" hidden></p></div>`}
${ESSAI ? `<div class="essai-fin"><div class="dit">${EMMA}<div class="bulle"><small>Emma</small><p>À ton tour : demande-moi n'importe quoi, je te fais ta fiche.</p></div></div>
  <button class="btn primary" type="button" data-commencer>Poser ma question</button><p class="note">Gratuit, avec ton compte. Un seul compte pour toutes les apps de L'Établi.</p></div>` : ''}
${!DEMO && !ESSAI && Array.isArray(d.suites) && d.suites.length ? `<h3 class="sec">Pour aller plus loin</h3>
<div class="suites">${d.suites.map(x => `<button class="suite" type="button" data-q="${esc(x)}">${esc(x)}<span aria-hidden="true">›</span></button>`).join('')}</div>` : ''}
<div class="more">
  ${DEMO || ESSAI ?'':Object.keys(NIVEAUX).filter(k => k !== niv(d.level)).map(k => `<button class="btn" type="button" data-l="${k}">Version ${({simple:'simple',pousse:'poussée',avance:'avancée'})[k]}</button>`).join('')}
  <button class="btn" type="button" id="again">Une autre surprise</button>
  ${navigator.share?'<button class="btn" type="button" id="share">Partager</button>':''}
  ${DEMO || ESSAI ?'':'<button class="btn" type="button" data-hai-inviter>Inviter quelqu\'un</button>'}
</div>`;
  paintStep(); paintSlider(); if (pred) predire(d);
  $('dots').onclick = e => { const b = e.target.closest('.vign'); if (b) { step = +b.dataset.i; paintStep(); } };
  $('pieces').onmouseover = $('pieces').onfocusin = e => { const b = e.target.closest('.piece'); if (b) viser(+b.dataset.k); };
  $('pieces').onmouseout = $('pieces').onfocusout = () => viser(-1);
  $('prev').onclick = () => { if (step > 0) { step--; paintStep(); } };
  $('next').onclick = () => { if (step < cur.etapes.length-1) { step++; paintStep(); } else $('rg').focus(); };
  $('rg').oninput = paintSlider;
  if ($('opts')) $('opts').onclick = e => {
    const b = e.target.closest('.opt'); if (!b) return;
    const ok = +b.dataset.i === +cur.verif.bonne;
    [...$('opts').children].forEach(o => o.classList.remove('good','bad'));
    b.classList.add(ok ? 'good' : 'bad');
    const w = $('why'); w.hidden = false; w.textContent = ok ? 'Exact. ' + (cur.verif.pourquoi||'') : 'Pas tout à fait. Regarde le dessin et réessaie.';
  };
  $('card').querySelectorAll('[data-l]').forEach(b => b.onclick = () => ask(cur.q || cur.titre, b.dataset.l));
  $('card').querySelectorAll('.suite').forEach(b => b.onclick = () => { $('q').value = b.dataset.q; window.scrollTo({top:0, behavior:'smooth'}); ask(b.dataset.q); });
  $('again').onclick = () => $('surp').click();
  // Le lien porte l'invitation HoldingAI (?hai=CODE) : l'ouverture et l'arrivée de la personne sont comptées
  if ($('share') && window.HoldingAIPorte && HoldingAIPorte.codeInvitation) HoldingAIPorte.codeInvitation(); // prêt avant le toucher
  if ($('share')) $('share').onclick = async () => {
    const P = window.HoldingAIPorte;
    const url = P && P.ajouterInvitation ? await P.ajouterInvitation(location.origin + '/').catch(() => location.origin) : location.origin;
    navigator.share({title: d.titre, text: `${d.titre} : ${d.concept}`, url}).then(() => { if (P && P.noterPartage) P.noterPartage('fiche'); }).catch(() => {});
  };
  startTimer();
  if ($('ecoute')) $('ecoute').onclick = () => parle ? taire() : raconter();
  taire();
  if (VOIX && ls.get('lp-voix', false) && d.kind !== 'daily' && !pred) setTimeout(raconter, 300);
}

/* ---------- Emma parle ---------- */
let parle = false, jeton = 0;
function voixFr() {
  const v = speechSynthesis.getVoices();
  const fr = v.filter(x => /^fr/i.test(x.lang));
  const femme = /am[ée]lie|chantal|audrey|denise|sylvie|julie|hortense|marie|c[ée]line|l[ée]a|aur[ée]lie|claire|virginie|ariane|sophie|female|femme/i;
  return fr.find(x => /fr[-_]CA/i.test(x.lang) && femme.test(x.name)) || fr.find(x => femme.test(x.name)) || fr.find(x => /fr[-_]CA/i.test(x.lang)) || fr.find(x => /natural|neural|premium|enhanced/i.test(x.name)) || fr[0] || null;
}
function dire(texte, id) {
  return new Promise(res => {
    if (!texte || id !== jeton) return res();
    const u = new SpeechSynthesisUtterance(texte);
    const v = voixFr(); if (v) u.voice = v; u.lang = v ? v.lang : 'fr-CA'; u.rate = 1.02; u.pitch = 1.1;
    u.onend = u.onerror = () => res();
    try { speechSynthesis.speak(u); } catch (e) { res(); }
  });
}
function etatVoix(on) {
  parle = on;
  const b = $('ecoute'); if (b) { b.setAttribute('aria-pressed', String(on)); b.querySelector('.ico').textContent = on ? '■' : '▶'; b.querySelector('.lbl').textContent = on ? 'Arrêter Emma' : 'Écouter Emma'; }
  document.querySelectorAll('.dit .emma').forEach(x => x.classList.toggle('parle', on));
}
function taire() { jeton++; if (VOIX) speechSynthesis.cancel(); etatVoix(false); }
async function raconter() {
  if (!VOIX || !cur) return;
  taire(); const id = jeton; const d = cur; etatVoix(true); ls.set('lp-voix', true);
  await dire(d.titre + '.', id);
  await dire(d.concept, id);
  await dire(d.phrase, id);
  for (let i = 0; i < d.etapes.length && id === jeton; i++) {
    step = i; paintStep();
    if (i === 0) $('scene').scrollIntoView({behavior:'smooth', block:'center'});
    await dire(`${d.etapes[i].titre}. ${d.etapes[i].texte}`, id);
  }
  if (d.analogie) await dire('Imagine : ' + d.analogie, id);
  if (d.verif && d.verif.question) await dire('À toi de jouer : ' + d.verif.question, id);
  if (id === jeton) etatVoix(false);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) taire(); });
function paintStep() {
  const s = cur.etapes[step], n = cur.etapes.length, deux = i => String(i+1).padStart(2,'0');
  $('st').textContent = s.titre || ''; $('sx').textContent = s.texte || '';
  $('cnt').textContent = `Étape ${step+1} sur ${n}`; $('etnum').textContent = deux(step);
  $('plansous').textContent = `Étape ${step+1} · ${s.titre || ''}`;
  [...$('dots').children].forEach((d,i) => { d.classList.toggle('on', i === step); d.classList.toggle('vu', i < step); d.setAttribute('aria-current', i === step ? 'step' : 'false'); });
  const vc = $('dots').children[step]; if (vc && $('dots').scrollWidth > $('dots').clientWidth) $('dots').scrollTo({left: vc.offsetLeft - 16, behavior:'smooth'});
  const maxS = Math.max(0, ...(cur.scene||[]).map(e => num(e.step,0,9,0)));
  const dernier = step === n-1, view = dernier ? Math.max(step, maxS) : step;
  const neufs = [];
  $('scene').querySelectorAll('.el').forEach(el => {
    const e = +el.dataset.s;
    el.classList.toggle('hide', e > view); el.classList.toggle('past', e < step && e > 0 && !dernier);
    if (e === step || (dernier && e > step)) neufs.push(el);
  });
  // « À regarder » : les pièces que cette étape nomme sur le dessin (une étiquette sur deux lignes compte pour une)
  $('scene').querySelectorAll('text.el, .etiquette').forEach(el => { el.classList.remove('cle'); delete el.dataset.k; });
  const pieces = [];
  neufs.filter(estNom).forEach(el => {
    const x = +(el.dataset.x ?? el.getAttribute('x')), y = +(el.dataset.y ?? el.getAttribute('y'));
    const p = pieces.find(p => Math.abs(p.x - x) < 4 && Math.abs(p.y - y) <= 22);
    if (p) { p.textes.push(el); p.y = y; } else pieces.push({x, y, textes: [el]});
  });
  pieces.forEach((p, k) => p.textes.forEach(el => { el.dataset.k = k; el.classList.add('cle'); }));
  $('pieces').innerHTML = pieces.map((p, k) => `<button class="piece" type="button" data-k="${k}">${esc(p.textes.map(el => el.textContent).join(' '))}</button>`).join('');
  $('regarde').hidden = !pieces.length;
  annoter(neufs, pieces, s.titre);
  $('prev').hidden = !step;
  $('next').textContent = step < n-1 ? `Suivant : ${cur.etapes[step+1].titre || 'étape ' + (step+2)} →` : 'Et si… ? →';
}

// Un nom sur le dessin : une étiquette simple (text) ou une étiquette dans sa pastille (label)
const estNom = el => (el.tagName === 'text' || el.classList.contains('etiquette')) && !!el.textContent.trim();
/* ---------- Annotations à la main (crayon orange) ---------- */
function boite(els) {
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
  els.forEach(el => { try { const b = el.getBBox(); if (!b.width && !b.height) return; x1 = Math.min(x1, b.x); y1 = Math.min(y1, b.y); x2 = Math.max(x2, b.x + b.width); y2 = Math.max(y2, b.y + b.height); } catch (e) {} });
  return x1 === Infinity ? null : {x1, y1, x2, y2};
}
// Un ovale tracé à la main : un peu irrégulier, qui dépasse son point de départ, comme au crayon.
function ovale(b, graine, marge) {
  let r = graine * 9301 + 49297; const hasard = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  const cx = (b.x1 + b.x2) / 2, cy = (b.y1 + b.y2) / 2;
  const rx = Math.min(205, (b.x2 - b.x1) / 2 + marge), ry = Math.min(135, (b.y2 - b.y1) / 2 + marge);
  const debut = hasard() * Math.PI * 2, pts = [];
  for (let i = 0; i <= 16; i++) {
    const a = debut + i / 16 * (Math.PI * 2 + 0.45), j = 1 + (hasard() - 0.5) * 0.09;
    pts.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]);
  }
  let p = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i+1][0]) / 2, my = (pts[i][1] + pts[i+1][1]) / 2;
    p += ` Q${pts[i][0].toFixed(1)},${pts[i][1].toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)}`;
  }
  return {p, cx, cy, rx, ry};
}
function etiquette(texte, x, y) {
  const t = texte.length > 28 ? texte.slice(0, 27) + '…' : texte, w = t.length * 6.4 + 16;
  x = Math.min(398 - w / 2, Math.max(2 + w / 2, x)); y = Math.min(250, Math.max(12, y));
  return `<g class="etiq"><rect x="${(x - w/2).toFixed(1)}" y="${(y - 10).toFixed(1)}" width="${w.toFixed(1)}" height="20" rx="6"/><text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle">${esc(t)}</text></g>`;
}
// Chaque pièce nommée par l'étape est entourée : la forme la plus proche de son étiquette.
// Sans étiquette, un seul ovale entoure ce que l'étape ajoute, avec le titre de l'étape.
function annoter(els, pieces, titre) {
  const g = $('notes'); if (!g) return;
  const centre = b => [(b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2];
  const formes = els.filter(el => !estNom(el)).map(el => ({el, b: boite([el])})).filter(f => f.b);
  const visibles = [...$('scene').querySelectorAll('.el:not(.hide)')].filter(el => !estNom(el)).map(el => ({el, b: boite([el])})).filter(f => f.b);
  let html = '';
  if (pieces.length) {
    const prises = new Set();
    pieces.forEach((p, k) => {
      const bl = boite(p.textes); if (!bl) return;
      const ptr = p.textes.find(el => el.dataset.px !== undefined);
      const [lx, ly] = ptr ? [+ptr.dataset.px, +ptr.dataset.py] : centre(bl);
      const proche = liste => liste.filter(f => !prises.has(f.el)).map(f => {
        const dx = Math.max(f.b.x1 - lx, 0, lx - f.b.x2), dy = Math.max(f.b.y1 - ly, 0, ly - f.b.y2);
        return {f, d: Math.hypot(dx, dy)};
      }).sort((a, b) => a.d - b.d)[0];
      const c = proche(formes) || proche(visibles);
      if (c && c.d < 60) {
        prises.add(c.f.el);
        html += `<path class="trait" data-k="${k}" d="${ovale(c.f.b, k + step * 7 + 1, 8).p}" pathLength="100" style="animation-delay:${(k * .15).toFixed(2)}s"/>`;
      } else {
        html += `<path class="trait" data-k="${k}" d="${ovale(bl, k + step * 7 + 1, 6).p}" pathLength="100" style="animation-delay:${(k * .15).toFixed(2)}s"/>`;
      }
    });
  } else {
    const b = boite(els);
    if (b) {
      const o = ovale(b, step + 1, 12);
      const haut = o.cy - o.ry - 12, ety = haut > 14 ? haut : o.cy + o.ry + 14;
      html = `<path class="trait" d="${o.p}" pathLength="100"/>${etiquette(titre || '', o.cx, ety)}`;
    }
  }
  g.innerHTML = html;
}
// Survoler une pièce dans « À regarder » fait ressortir son ovale et son nom sur le dessin.
function viser(k) {
  $('notes').querySelectorAll('.trait').forEach(t => t.classList.toggle('vise', +t.dataset.k === k));
  $('scene').querySelectorAll('text.el, .etiquette').forEach(t => t.classList.toggle('vise', k >= 0 && t.dataset.k === String(k)));
}
document.addEventListener('keydown', e => {
  if (!cur || !$('dots') || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.target.closest && e.target.closest('input,textarea,select,[contenteditable]')) return;
  if (e.key === 'ArrowRight' && step < cur.etapes.length - 1) { step++; paintStep(); }
  else if (e.key === 'ArrowLeft' && step > 0) { step--; paintStep(); }
});
function paintSlider() { const s = cur.curseur.etats[+$('rg').value]; $('sl').textContent = s.label || ''; $('se').textContent = s.effet || ''; }
function startTimer() {
  clearInterval(timer); let t = 60;
  timer = setInterval(() => {
    t--; const r = $('ring'), l = $('tleft'); if (!r) { clearInterval(timer); return; }
    r.style.strokeDashoffset = String(56.5*(60-t)/60);
    l.textContent = t > 0 ? `0:${String(t).padStart(2,'0')}` : 'Compris ?';
    if (t <= 0) clearInterval(timer);
  }, 1000);
}
function showDefault() {
  const day = ls.get('tt-day', null);
  if (day && day.d) { show(day.d); return; }
  show({...window.TT_DEMO[0], level:'normal', kind:''});
  $('note').textContent = DEMO ? 'Mode démonstration : fiches d\'exemple.' : 'Fiche d\'exemple.';
}

/* ---------- Niveau ---------- */
function paintNiveau() { document.querySelectorAll('#niv button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.n === niveau))); }
$('niv').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; niveau = b.dataset.n; ls.set('lp-niveau', niveau); paintNiveau(); });
paintNiveau();

/* ---------- Historique (sur l'appareil) ---------- */
let hist = ls.get('lp-hist', []);
function saveHist(d, q, niveau) {
  hist = [{question: q, niveau, contenu: d}, ...hist.filter(x => !(x.question.toLowerCase() === q.toLowerCase() && x.niveau === niveau))].slice(0, 20);
  ls.set('lp-hist', hist); renderHist();
}
function renderHist() {
  const n = hist.length, ligne = (x, i) => `<button type="button" data-hist="${i}" data-i="${i}"${cur && cur.titre === (x.contenu?.titre) ? ' aria-current="true"' : ''}><b>${esc(x.contenu?.titre || x.question)}</b><small>${esc(x.contenu?.concept || '')}</small>${niv(x.niveau) !== 'simple' ? `<i>${NIVEAUX[niv(x.niveau)]}</i>` : ''}</button>`;
  const compte = n ? `${n} explication${n > 1 ? 's' : ''} sauvegardée${n > 1 ? 's' : ''} sur cet appareil` : '';
  $('hist').hidden = !n; $('hist-vide').hidden = !!n;
  $('hist-compte').textContent = compte;
  $('hl').innerHTML = hist.map(ligne).join('');
  const panneau = `<h2>Carnet de découvertes</h2><p class="carnet-compte">${compte || 'Tes fiches se rangeront ici.'}</p><div class="carnet-liste">${hist.slice(0, 12).map(ligne).join('')}</div>${n ? '<a class="lien-carnet" href="#/carnet">Revoir tout le carnet</a>' : ''}`;
  $('detail').innerHTML = panneau; $('liste-carnet').innerHTML = panneau;
}
// Ouvrir une fiche du carnet, d'où qu'on la touche
document.addEventListener('click', e => {
  const b = e.target.closest('[data-hist]'); if (!b) return;
  const x = hist[+b.dataset.hist]; if (!x) return;
  touched = true; $('note').textContent = '';
  show({...x.contenu, q: x.question, level: x.niveau, kind:''});
  window.scrollTo({top:0, behavior:'smooth'});
});

/* ---------- Navigation selon l'appareil : Découvrir, Carnet, Recherche (et Compte) ---------- */
const VUES = { '#/carnet': 'carnet', '#/recherche': 'recherche', '#/reglages': 'reglages' };
function vueCourante() { return VUES[location.hash] || 'decouvrir'; }
function route() {
  const vue = ESSAI ? 'essai' : vueCourante();
  document.body.dataset.vue = vue;
  document.querySelectorAll('[data-nav]').forEach(x => { const a = !ESSAI && x.dataset.nav === vue; x.classList.toggle('actif', a); if (a) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
  if (vue === 'reglages' && window.Reglages) Reglages.monter($('rg-communs'), { app: 'le-pourquoi', nom: 'Le Pourquoi', tu: true,
    base: { url: TT_CONFIG.supabaseUrl, cle: TT_CONFIG.supabaseAnonKey }, surDeconnexion: () => location.replace('/') });
  if (vue === 'recherche' && matchMedia('(hover: hover)').matches) setTimeout(() => $('q').focus({ preventScroll: true }), 50);
}
// Une fiche s'affiche toujours dans Découvrir
function allerDecouvrir() { if (PRET && !ESSAI && vueCourante() !== 'decouvrir') { history.pushState(null, '', '#/'); route(); } }
window.addEventListener('hashchange', () => { if (VUES[location.hash] || location.hash === '#/' || location.hash === '') { route(); window.scrollTo(0, 0); } });
// Première visite : « Essayer une question » mène à la prédiction; « Se connecter » lance la connexion
document.addEventListener('click', e => {
  if (e.target.closest('[data-essayer]')) { e.preventDefault(); const p = $('predire') || $('card'); p.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
}, true);
document.querySelector('.rond').addEventListener('click', e => { if (ESSAI) { e.preventDefault(); e.stopImmediatePropagation(); commencer(); } }, true);

/* ---------- Mise à jour automatique ---------- */
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('/sw.js').then(reg => {
    const offer = w => { $('toast').hidden = false; $('upd').onclick = () => w.postMessage('activer'); };
    if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      w && w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w); });
    });
    setInterval(() => reg.update().catch(() => {}), 60*60*1000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
  }).catch(() => {});
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloaded) { reloaded = true; location.reload(); } });
}

/* ---------- Démarrage ---------- */
// On attend de savoir si la personne a un compte (compte.js). Sans compte : l'essai, avec les fiches toutes prêtes.
(window.LP_COMPTE || Promise.resolve({ session: null, essai: false })).then(etat => {
  try {
  if (etat.bloque) return; // passage par la page du compte
  ESSAI = !!etat.essai && !DEMO;
  document.body.classList.toggle('connecte', !ESSAI);
  // Le rond du compte montre le symbole de L'Établi (décision de Francois, 5 décembre 2026)
  const rond = document.querySelector('.rond'); rond.setAttribute('aria-label', ESSAI ? 'Se connecter' : 'Votre compte'); rond.title = ESSAI ? 'Se connecter' : 'Votre compte';
  route();
  renderHist();
  if (ESSAI) {
    $('chips').innerHTML = CHIPS_ESSAI.map(c => `<button class="chip" type="button" data-q="${esc(c)}">${esc(c)}</button>`).join('');
    document.body.classList.add('essai');
    show({...window.TT_DEMO[0], level:'normal', kind:''});
    $('note').textContent = 'Essai sans compte : des fiches toutes prêtes. Pour poser ta propre question, crée ton compte (gratuit).';
    return;
  }
  if (DEMO) { showDefault(); return; }
  const day = ls.get('tt-day', null);
  if (day && day.date === today() && day.d) show(day.d);
  else { showDefault(); ask('', 'normal', 'daily'); }
  } finally { PRET = true; }
});
})();
