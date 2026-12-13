// rvion.fr's part of the shed, the out folder its import copies (rvion.fr: content/imports.ts, agent/architecture.md,
// Modules). node scripts/build-rvion.mjs [--watch]
//   rvion/shed.module.js   still(): the dossier drawn here in jsdom, so the page reads whole with no script;
//                          mount(): the page's html, then the app, three bundled in (no global, no CDN)
//   rvion/shed.module.css  site/abri.css for a box of a page: rvion.fr scopes it to the box
//   rvion/shed.files/      the documents and what they load, served beside the page as files/
// the page on rvion.fr has no menu of its own: the site's project panel lists the sections from each h2 (data-menu
// its short label, data-menu="" out), so the aside goes; its documents link joins the header's actions, and its repo
// link is on the project's About page
import * as esbuild from "esbuild";
import { JSDOM } from "jsdom";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, watch, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();
const SITE = join(ROOT, "site");
const OUT = join(ROOT, "rvion");
const NAME = "shed";

// a relative address of the page (not #…, ?…, /…, nor a scheme) → the same file under files/
const intoFiles = (url) => (url === "" || /^([#?/]|[a-z][a-z0-9+.-]*:)/i.test(url) ? url : `files/${url}`);

// the page's body for rvion.fr: no aside (its documents link in the header's actions), no script, its files under files/
function pageBody(html) {
  const dom = new JSDOM(html);
  const doc = dom.window.document;
  const actions = doc.querySelector("header.barre .actions");
  const print = actions?.querySelector("button");
  for (const a of doc.querySelectorAll('aside.menu nav.ailleurs a[href^="docs/"]')) actions?.insertBefore(a, print ?? null);
  doc.querySelector("aside.menu")?.remove();
  for (const s of doc.querySelectorAll("script")) s.remove();
  for (const el of doc.querySelectorAll("[href], [src]"))
    for (const at of ["href", "src"]) if (el.hasAttribute(at)) el.setAttribute(at, intoFiles(el.getAttribute(at)));
  return doc.body.innerHTML.trim();
}

// what the page reads: params.js (params.json and the frozen plans of the archived shapes)
const paramsOf = () =>
  JSON.parse(readFileSync(join(SITE, "params.js"), "utf8").replace(/^[\s\S]*?window\.SHED_PARAMS = /, "").replace(/;\s*$/, ""));

let stamp = 0;
// the dossier as the app draws it, in jsdom with no 3D: what a visitor with no script reads
async function stillOf(body, params) {
  const dom = new JSDOM(`<!DOCTYPE html><html lang="fr"><body>${body}</body></html>`, { pretendToBeVisual: true, url: "http://localhost/projects/garden-office/" });
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  const out = join(ROOT, "build/rvion_still.mjs");
  await esbuild.build({ entryPoints: ["site/src/abri_page.ts"], bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "warning" });
  const page = await import(`${pathToFileURL(out).href}?v=${++stamp}`);
  page.dossier_docs("files/docs/");
  page.rend_abri(page.calcule_abri(JSON.parse(JSON.stringify(params))));
  const doc = dom.window.document;
  const viewer = doc.getElementById("viewer");
  if (viewer) viewer.innerHTML = '<p class="viewer-fallback">Le modèle 3D s\'affiche avec JavaScript. Les plans ci-dessous sont complets sans lui.</p>';
  doc.getElementById("vignettes")?.setAttribute("hidden", "");
  for (const el of doc.querySelectorAll(".vue-barre, #bascules")) el.setAttribute("hidden", "");
  return doc.body.innerHTML.trim();
}

// abri.css for a box: the page's own rules on the box (rvion.fr reads :root as the box), nothing on html
function cssOf() {
  return readFileSync(join(SITE, "abri.css"), "utf8")
    .replace(/^html \{[^}]*\}\n/m, "")
    .replace(/^body \{/m, ":root {")
    // its modes on <body> (abri_page.ts), copied onto the box by rvion_module.ts
    .replace(/\bbody\.(document|sans-prix|sans-alternatives)\b/g, ":root.$1")
    // the title keeps its line beside the actions in a column narrower than the app's own page
    .concat("header.barre > div:first-child { flex: 1 1 15em; }\nheader.barre .actions { flex: 0 1 auto; flex-wrap: wrap; justify-content: flex-end; min-width: 0; }\nsection[id] { scroll-margin-top: 3.4rem; }\n");
}

// every file a document loads, the documents' own folders; a link to the page itself goes to rvion.fr's page
function copyFiles(dest) {
  const skip = new Set(["index.html", "abri.js", "abri.css", "three.js", "params.js", "src"]);
  for (const f of readdirSync(SITE)) {
    if (skip.has(f) || f.startsWith(".")) continue;
    cpSync(join(SITE, f), join(dest, f), { recursive: true, filter: (p) => !p.split("/").includes("agent") });
  }
  const html = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? html(join(dir, f)) : f.endsWith(".html") ? [join(dir, f)] : []));
  for (const file of html(dest)) {
    const up = relative(dirname(file), dest);
    const home = `${up === "" ? "" : `${up}/`}../`;
    const text = readFileSync(file, "utf8").replace(/(\shref=")([^"#?]*index\.html)"/g, (m, head, url) =>
      new URL(url, pathToFileURL(file)).pathname === pathToFileURL(join(dest, "index.html")).pathname ? `${head}${home}"` : m,
    );
    writeFileSync(file, text);
  }
}

async function build() {
  const t0 = performance.now();
  const params = paramsOf();
  const template = pageBody(readFileSync(join(SITE, "index.html"), "utf8"));
  const still = await stillOf(template, params);
  // written in place, never the folder swapped: rvion.fr's dev server watches this folder
  mkdirSync(OUT, { recursive: true });
  await esbuild.build({
    entryPoints: ["site/src/rvion_module.ts"],
    bundle: true,
    format: "esm",
    platform: "browser",
    target: "es2020",
    minify: true,
    legalComments: "none",
    outfile: join(OUT, `${NAME}.module.js`),
    define: { RVION_STILL: JSON.stringify(still), RVION_TEMPLATE: JSON.stringify(template), RVION_PARAMS: JSON.stringify(params) },
    logLevel: "warning",
  });
  writeFileSync(join(OUT, `${NAME}.module.css`), cssOf());
  const files = join(OUT, `${NAME}.files`);
  rmSync(files, { recursive: true, force: true });
  copyFiles(files);
  for (const f of readdirSync(OUT)) if (![`${NAME}.module.js`, `${NAME}.module.css`, `${NAME}.files`].includes(f)) rmSync(join(OUT, f), { recursive: true, force: true });
  console.log(`rvion/ built in ${Math.round(performance.now() - t0)} ms (still ${Math.round(still.length / 1024)} KB)`);
}

await build();
if (process.argv.includes("--watch")) {
  let wait = null;
  let running = Promise.resolve();
  const again = () => {
    clearTimeout(wait);
    wait = setTimeout(() => (running = running.then(build).catch((e) => console.error(`BUILD FAILED: ${e.message}`))), 120);
  };
  for (const p of ["site/src", "site/index.html", "site/abri.css", "site/params.js", "site/docs"].map((p) => join(ROOT, p)))
    if (existsSync(p)) watch(p, { recursive: true }, again);
  console.log("watching site/ → rvion/");
}
