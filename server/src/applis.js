'use strict';
// Trouve les dernières applis fabriquées par GitHub et y envoie la personne.
const { Router } = require('express'), r = Router(), depot = process.env.DEPOT_APPLIS || process.env.RENDER_GIT_REPO_SLUG || '';
const FICHIERS = { windows: /\.exe$/, mac: /\.dmg$/, linux: /\.AppImage$/, debian: /\.deb$/, android: /\.apk$/ }; let memo, fin = 0;
const lit = (u, h) => fetch(u, { headers: { 'user-agent': 'emerald', ...h }, signal: AbortSignal.timeout(8000) }).then(x => { if (!x.ok) throw new Error('GitHub ' + x.status); return x; });
const range = (out, nom, a) => { for (const k in FICHIERS) if (!out[k] && FICHIERS[k].test(nom)) out[k] = a; };
async function parApi() { const out = {}; for (const v of await (await lit(`https://api.github.com/repos/${depot}/releases?per_page=20`, { accept: 'application/vnd.github+json' })).json()) if (!v.draft) for (const a of v.assets) range(out, a.name, { version: v.name || v.tag_name, taille: a.size, lien: a.browser_download_url }); return out; }
// L'API de GitHub est limitée par adresse, et Render partage les siennes entre beaucoup de sites : la page publique sert de secours.
async function parPage() {
  const out = {}, base = `https://github.com/${depot}/releases`, x = await lit(base + '/latest'), tag = x.url.split('/releases/tag/')[1]; if (!tag) return out;
  for (const m of (await (await lit(`${base}/expanded_assets/${tag}`)).text()).matchAll(/href="(\/[^"]+\/releases\/download\/[^"]+\/([^"\/]+))"/g)) range(out, m[2], { version: tag, taille: 0, lien: 'https://github.com' + m[1] });
  return out;
}
async function cherche() {
  if (memo && Date.now() < fin) return memo; let out = {};
  if (/^[\w.-]+\/[\w.-]+$/.test(depot)) for (const f of [parApi, parPage]) try { out = await f(); break; } catch (e) { console.error('Applis : ' + e.message); }
  // Une réponse vide n'est presque pas gardée, et n'efface jamais une liste déjà connue.
  const plein = Object.keys(out).length > 0; fin = Date.now() + (plein ? 5 * 60e3 : 20e3); return memo = { ...memo, ...out };
}
r.get('/api/applis', async (_q, res) => { const a = await cherche(); res.json({ depot, applis: Object.fromEntries(Object.entries(a).map(([k, v]) => [k, { version: v.version, taille: v.taille }])) }); });
r.get('/telecharger/:quoi', async (req, res) => { const a = (await cherche())[req.params.quoi]; res.redirect(a?.lien.startsWith('https://github.com/') ? a.lien : '/installer'); });
module.exports = { routes: r, parApi, parPage };
