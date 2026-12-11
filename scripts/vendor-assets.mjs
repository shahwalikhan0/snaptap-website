/**
 * Serve every runtime asset from our own origin. Run by `predev` / `prebuild`.
 *
 *   npm run vendor:assets
 *
 * Without this the site depends on two third-party hosts at runtime:
 *
 * 1. Icons — @iconify/react fetches icon data from api.iconify.design the
 *    first time each icon set is used, on every page. An outage, a slow
 *    network or a strict CSP leaves blank squares where the UI's icons go.
 *    This scans src/ for every "set:name" icon string, takes ONLY those icons
 *    from the installed @iconify-json/* packages, and writes them to
 *    src/app/icons/bundle.json, which offlineIcons.ts registers at startup.
 *    An icon name that doesn't exist fails the script, so a typo is caught
 *    at build time instead of rendering nothing.
 *
 * 2. 3D decoders — <model-viewer> loads the Draco decoder (our GLBs are
 *    Draco-compressed) from www.gstatic.com and the KTX2 transcoder from the
 *    same CDN. We copy the decoders that ship inside the installed `three`
 *    package to public/vendor/, and modelViewerSetup.ts points model-viewer
 *    at them. Same idea as snaptap-server's scripts/vendor-model-viewer.js.
 *
 * Outputs are committed, so a plain `next build` works too; this script only
 * refreshes them.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { getIcons } from "@iconify/utils";

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const SETS = ["solar", "mdi", "lucide", "tabler"];

// ── 1. icons ────────────────────────────────────────────────────────────────
function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else if (/\.(tsx?|jsx?)$/.test(entry.name)) out.push(p);
  }
  return out;
}

const pattern = new RegExp(`["'\`](${SETS.join("|")}):([a-z0-9]+(?:-[a-z0-9]+)*)["'\`]`, "g");
const wanted = Object.fromEntries(SETS.map((s) => [s, new Set()]));
for (const file of walk(path.join(root, "src"))) {
  const text = fs.readFileSync(file, "utf8");
  for (const m of text.matchAll(pattern)) wanted[m[1]].add(m[2]);
}

const bundle = [];
const missing = [];
for (const set of SETS) {
  const names = [...wanted[set]].sort();
  if (!names.length) continue;
  const data = require(`@iconify-json/${set}/icons.json`);
  const subset = getIcons(data, names);
  if (!subset) throw new Error(`no icons found in set "${set}"`);
  for (const n of names) {
    if (!subset.icons[n] && !subset.aliases?.[n]) missing.push(`${set}:${n}`);
  }
  bundle.push(subset);
}
if (missing.length) {
  console.error(`[vendor-assets] unknown icon(s): ${missing.join(", ")}`);
  process.exit(1);
}
const iconsOut = path.join(root, "src/app/icons/bundle.json");
fs.mkdirSync(path.dirname(iconsOut), { recursive: true });
fs.writeFileSync(iconsOut, JSON.stringify(bundle) + "\n");
const count = bundle.reduce((n, s) => n + Object.keys(s.icons).length + Object.keys(s.aliases ?? {}).length, 0);
console.log(`[vendor-assets] ${count} icons from ${bundle.length} sets → src/app/icons/bundle.json`);

// ── 2. model-viewer decoders ────────────────────────────────────────────────
// The `three` that model-viewer itself resolves (its package.json isn't an
// exported subpath, so walk up from the entry file).
function packageDir(name, from) {
  let dir = path.dirname(createRequire(from).resolve(name));
  while (!fs.existsSync(path.join(dir, "package.json")) || JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8")).name !== name) {
    const up = path.dirname(dir);
    if (up === dir) throw new Error(`cannot locate package ${name}`);
    dir = up;
  }
  return dir;
}
const threeDir = packageDir("three", require.resolve("@google/model-viewer"));
const threeLibs = path.join(threeDir, "examples/jsm/libs");
const copies = [
  ["draco/gltf/draco_wasm_wrapper.js", "draco/draco_wasm_wrapper.js"],
  ["draco/gltf/draco_decoder.wasm", "draco/draco_decoder.wasm"],
  ["draco/gltf/draco_decoder.js", "draco/draco_decoder.js"],
  ["basis/basis_transcoder.js", "basis/basis_transcoder.js"],
  ["basis/basis_transcoder.wasm", "basis/basis_transcoder.wasm"],
];
for (const [from, to] of copies) {
  const dest = path.join(root, "public/vendor", to);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(path.join(threeLibs, from), dest);
}
const threeVersion = JSON.parse(fs.readFileSync(path.join(threeDir, "package.json"), "utf8")).version;
console.log(`[vendor-assets] Draco + KTX2 decoders from three@${threeVersion} → public/vendor/`);
