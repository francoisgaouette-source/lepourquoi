// Le Pourquoi : compte HoldingAI obligatoire (norme commune à toutes les apps HoldingAI).
// Démarrage commun (holdingai.js) : retour de chez Philippe, puis le compte suit. Sans session : barrière de Philippe (porte.js).
(async () => {
  "use strict";
  // Sur téléphone : l'app s'utilise depuis l'écran d'accueil (règle commune de L'Établi, installer.js).
  // Passent toujours : le retour de connexion du compte et les liens d'invitation (?hai=…) reçus d'un proche.
  const exception = (HoldingAI.estRetour && HoldingAI.estRetour()) || new URLSearchParams(location.search).has("hai");
  if (window.Installer && !Installer.verifier({ nom: "Le Pourquoi", personnage: "Emma", portrait: "/emma.webp",
    marque: "#0A3179", douce: "#DBDAD8", tu: true, exception })) { window.LP_INSTALLER = true; return; }
  const dep = await HoldingAI.demarrer({ obligatoire: true });
  if (dep.redirection) return;
  window.HOLDINGAI_PORTE = {
    app: "le-pourquoi", nomApp: "Le Pourquoi", personnage: "Emma",
    connecte: !!dep.session, prenom: dep.session ? dep.session.nom : "",
    surDeconnexion: () => { HoldingAI.deconnexion(); location.reload(); },
  };
  if (!dep.session) {
    window.HOLDINGAI_PORTE.barriere = true;
    if (window.HoldingAIPorte) HoldingAIPorte.barriere();
  }
})();
