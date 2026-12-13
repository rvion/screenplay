// the shed as a module page of rvion.fr: still() is the dossier drawn at build time, so the page reads whole with no
// script; mount() puts the page's html back in the slot and starts the app in place. scripts/build-rvion.mjs injects
// the three values. the contract: rvion.fr's agent/architecture.md, Modules
import { lance } from "site/src/abri_app.ts";
import { dossier_docs } from "site/src/abri_page.ts";

declare const RVION_STILL: string;
declare const RVION_TEMPLATE: string;
declare const RVION_PARAMS: unknown;

export function still(): string {
  return RVION_STILL;
}

// the modes the app sets on <body>: rvion.fr scopes its css to the box, so the box carries them too
const MODES = ["document", "sans-prix", "sans-alternatives"];

export function mount(el: HTMLElement): void {
  el.innerHTML = RVION_TEMPLATE;
  const box = el.closest<HTMLElement>("[data-mount]") ?? el;
  const copy = () => { for (const c of MODES) box.classList.toggle(c, document.body.classList.contains(c)); };
  new MutationObserver(copy).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  dossier_docs("files/docs/");
  lance(RVION_PARAMS);
  copy();
}
