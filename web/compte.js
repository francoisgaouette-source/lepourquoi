// Le Pourquoi : le compte HoldingAI (le même pour toutes les apps de L'Établi).
// « Résultat d'abord » (29 novembre 2026) : la première visite montre tout de suite une fiche, dans le navigateur,
// sans compte ni installation. Le compte se demande seulement quand la personne veut poser sa propre question.
// window.LP_COMPTE : une promesse que app.js attend avant de démarrer → { session, essai, bloque }.
window.LP_REGLAGES_INSTALLER = { nom: "Le Pourquoi", personnage: "Emma", portrait: "/emma.webp", marque: "#0A3179", douce: "#DBDAD8", tu: true };
window.LP_COMPTE = (async () => {
  "use strict";
  // Passent toujours l'écran d'accueil : le retour de connexion du compte et les liens d'invitation (?hai=…) reçus d'un proche.
  const exception = (HoldingAI.estRetour && HoldingAI.estRetour()) || new URLSearchParams(location.search).has("hai");
  let dep = { session: null };
  try { dep = await HoldingAI.demarrer({ obligatoire: false }); } catch (e) { dep = { session: null, erreur: e }; }
  if (dep.redirection) return { session: null, bloque: true };
  // Avec un compte, sur téléphone, l'app s'utilise depuis l'écran d'accueil (règle du 28 novembre, installer.js).
  if (dep.session && window.Installer && !Installer.verifier(Object.assign({ exception }, window.LP_REGLAGES_INSTALLER))) {
    return { session: dep.session, bloque: true };
  }
  window.HOLDINGAI_PORTE = {
    app: "le-pourquoi", nomApp: "Le Pourquoi", personnage: "Emma",
    connecte: !!dep.session, prenom: dep.session ? dep.session.nom : "",
    surDeconnexion: () => { HoldingAI.deconnexion(); location.reload(); },
  };
  // « Se connecter » sur le site (app.lepourquoi.ai/?connexion=1) : sans compte, droit à la connexion, sans l'essai
  // (sur téléphone, d'abord l'écran d'accueil).
  const q = new URLSearchParams(location.search);
  if (q.has("connexion")) {
    q.delete("connexion");
    history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q : "") + location.hash);
    if (!dep.session && (!window.Installer || Installer.demander(Object.assign({}, window.LP_REGLAGES_INSTALLER, {
      raison: "Pour te connecter, mets d'abord Le Pourquoi sur ton écran d'accueil; tu retrouveras ton compte en l'ouvrant." })))) {
      try { await HoldingAI.connecter(); return { session: null, bloque: true }; } catch (e) { /* l'essai reste affiché */ }
    }
  }
  return { session: dep.session, essai: !dep.session, bloque: false };
})();
