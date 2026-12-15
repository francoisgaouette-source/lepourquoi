// Un seul projet Cloudflare Pages sert deux choses :
// - lepourquoi.ai : le site (fichiers de web/site/)
// - app.lepourquoi.ai (et le-pourquoi.pages.dev) : l'app (web/)
// www.lepourquoi.ai redirige vers lepourquoi.ai.
const PAGES = {
  "/": "/site/", "/comment-ca-marche": "/site/comment-ca-marche", "/emma": "/site/emma",
  "/questions": "/site/questions", "/confidentialite": "/site/confidentialite", "/conditions": "/site/conditions",
};
const FICHIERS = ["/site.css", "/ecran-accueil.js", "/favicon.png", "/symbole.svg", "/robots.txt", "/sitemap.xml"];
const SECURITE = { "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin", "X-Frame-Options": "DENY" };

// L'app est fermée jusqu'à la fin du bêta (décision de Francois, 12 décembre 2026).
// Pour rouvrir : mettre APP_FERMEE à false (ou annuler le commit de fermeture), puis publier.
const APP_FERMEE = true;
const ADRESSES_APP = ["app.lepourquoi.ai", "le-pourquoi.pages.dev"];

const PAGE_FERMEE = `<!doctype html>
<html lang="fr-CA"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Le Pourquoi est en pause</title>
<meta name="robots" content="noindex">
<link rel="icon" href="/site/favicon.png">
<style>
  html,body{margin:0;height:100%}
  body{display:flex;align-items:center;justify-content:center;background:#01173A;color:#fff;
    font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;padding:24px;box-sizing:border-box;text-align:center}
  main{max-width:30rem}
  img{width:96px;height:96px;border-radius:50%;object-fit:cover;border:3px solid #DBDAD8;margin-bottom:20px}
  h1{font-family:Fraunces,Georgia,serif;font-size:2rem;line-height:1.2;margin:0 0 12px}
  p{font-size:1.15rem;line-height:1.5;color:#DBDAD8;margin:0 0 28px}
  a{display:inline-block;background:#C4511B;color:#fff;text-decoration:none;font-weight:600;padding:14px 26px;border-radius:999px}
  a:focus-visible{outline:3px solid #fff;outline-offset:3px}
</style></head>
<body><main>
  <img src="/emma.webp" alt="">
  <h1>Le Pourquoi est en pause.</h1>
  <p>Cet outil de L’Établi est en pause pour l’instant. Vos données sont conservées.</p>
  <a href="https://letabli.ai">Découvrir L'Établi</a>
</main></body></html>`;

// Les téléphones qui avaient installé l'app gardent un ancien service worker : celui-ci le retire.
const SW_FERMETURE = `self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for (const k of await caches.keys()) await caches.delete(k);
  await self.registration.unregister();
  for (const c of await self.clients.matchAll({type:'window'})) c.navigate(c.url);
})()));`;

function appFermee(url, env) {
  if (url.pathname === "/emma.webp" || url.pathname === "/site/favicon.png") return null; // images de la page fermée
  if (url.pathname === "/sw.js") {
    return new Response(SW_FERMETURE, { headers: { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "no-cache" } });
  }
  const h = { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" };
  for (const [k, v] of Object.entries(SECURITE)) h[k] = v;
  return new Response(PAGE_FERMEE, { status: 200, headers: h });
}

export async function onRequest({ request, env, next }) {
  const url = new URL(request.url);
  if (APP_FERMEE && ADRESSES_APP.includes(url.hostname)) {
    const r = appFermee(url, env);
    if (r) return r;
    return next();
  }
  if (url.hostname === "www.lepourquoi.ai") {
    return Response.redirect(`https://lepourquoi.ai${url.pathname}${url.search}`, 301);
  }
  if (url.hostname !== "lepourquoi.ai") return next();
  if (url.pathname === "/simon") return Response.redirect("https://lepourquoi.ai/emma", 301); // ancien nom du personnage

  const chemin = url.pathname.replace(/\.html$/, "").replace(/(.)\/$/, "$1");
  let cible = PAGES[chemin] || (FICHIERS.includes(chemin) ? "/site" + chemin : null);
  let statut = 200;
  if (!cible) { cible = "/site/404"; statut = 404; }
  let r = await env.ASSETS.fetch(new Request(new URL(cible, url.origin), { headers: request.headers }));
  // Pages peut répondre par une redirection (adresses « propres ») : on la suit une fois, côté serveur.
  if (r.status >= 300 && r.status < 400 && r.headers.get("Location")) {
    r = await env.ASSETS.fetch(new Request(new URL(r.headers.get("Location"), url.origin), { headers: request.headers }));
  }
  const h = new Headers(r.headers);
  for (const [k, v] of Object.entries(SECURITE)) h.set(k, v);
  if (statut === 404 || r.status >= 300) h.delete("Location");
  return new Response(r.body, { status: statut === 404 ? 404 : r.status, headers: h });
}
