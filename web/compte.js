// Le Pourquoi : le compte HoldingAI (le même pour toutes les apps de L'Établi).
// « Résultat d'abord » (29 novembre 2026) : la première visite montre tout de suite une fiche, dans le navigateur,
// sans compte ni installation. Le compte se demande seulement quand la personne veut poser sa propre question.
// window.LP_COMPTE : une promesse que app.js attend avant de démarrer → { session, essai, bloque }.
window.LP_COMPTE = (async () => {
  "use strict";
  let dep = { session: null };
  try { dep = await HoldingAI.demarrer({ obligatoire: false }); } catch (e) { dep = { session: null, erreur: e }; }
  if (dep.redirection) return { session: null, bloque: true };
  // Plus d'obligation d'installer l'app sur l'écran d'accueil (10 décembre 2026) : tout marche dans le navigateur;
  // les étapes pour l'ajouter sont dans les Réglages.
  window.HOLDINGAI_PORTE = {
    app: "le-pourquoi", nomApp: "Le Pourquoi", personnage: "Emma",
    connecte: !!dep.session, prenom: dep.session ? dep.session.nom : "",
    surDeconnexion: () => { HoldingAI.deconnexion(); location.reload(); },
  };
  // « Se connecter » sur le site (app.lepourquoi.ai/?connexion=1) : sans compte, droit à la connexion, sans l'essai.
  const q = new URLSearchParams(location.search);
  if (q.has("connexion")) {
    q.delete("connexion");
    history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q : "") + location.hash);
    if (!dep.session) {
      try { await HoldingAI.connecter(); return { session: null, bloque: true }; } catch (e) { /* l'essai reste affiché */ }
    }
  }
  return { session: dep.session, essai: !dep.session, bloque: false };
})();
