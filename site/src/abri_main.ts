// Point d'entree de la page d'accueil : calcule l'abri depuis window.SHED_PARAMS,
// remplit la page, puis branche la scene 3D (qui echoue proprement sans WebGL).
import { lance } from "site/src/abri_app.ts";

document.addEventListener("DOMContentLoaded", () => {
  const params = (window as any).SHED_PARAMS;
  if (!params) { console.error("params.js manquant (window.SHED_PARAMS)."); return; }
  lance(params);
});
