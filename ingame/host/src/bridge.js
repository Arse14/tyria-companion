// Tyria Companion dans le jeu (v0.90) : remplace le pont natif de l'application de bureau (Tauri).
// Les commandes natives (clé API dans le coffre Windows, lecture de pages sans CORS, liens externes)
// sont exécutées par le programme compagnon via /invoke ; les fonctions de fenêtre n'existent pas en jeu.
window.__TC_INGAME__ = true;
window.__TAURI__ = {
  core: {
    invoke: async (cmd, args) => {
      const r = await fetch('/invoke', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cmd, args: args || {} }) });
      const j = await r.json();
      if (j && Object.prototype.hasOwnProperty.call(j, 'err')) throw j.err;
      return j ? j.ok : null;
    },
  },
  event: { listen: async () => () => {} },
};
