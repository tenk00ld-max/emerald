'use strict';
// Trouve les dernières applis fabriquées par GitHub et y envoie la personne.
const { Router } = require('express'), r = Router(), depot = process.env.DEPOT_APPLIS || process.env.RENDER_GIT_REPO_SLUG || '';
const FICHIERS = { windows: /\.exe$/, mac: /\.dmg$/, linux: /\.AppImage$/, debian: /\.deb$/, android: /\.apk$/ }; let memo, fin = 0;
async function cherche() {
  if (Date.now() < fin) return memo; fin = Date.now() + 10 * 60e3; const out = {};
  if (/^[\w.-]+\/[\w.-]+$/.test(depot)) try {
    const x = await fetch(`https://api.github.com/repos/${depot}/releases?per_page=20`, { headers: { accept: 'application/vnd.github+json', 'user-agent': 'emerald' }, signal: AbortSignal.timeout(8000) });
    if (!x.ok) throw new Error('GitHub ' + x.status);
    for (const v of await x.json()) if (!v.draft) for (const a of v.assets) for (const k in FICHIERS) if (!out[k] && FICHIERS[k].test(a.name)) out[k] = { version: v.name || v.tag_name, taille: a.size, lien: a.browser_download_url };
    memo = out;
  } catch (e) { console.error('Applis : ' + e.message); fin = Date.now() + 60e3; }
  return memo ||= out;
}
r.get('/api/applis', async (_q, res) => { const a = await cherche(); res.json({ depot, applis: Object.fromEntries(Object.entries(a).map(([k, v]) => [k, { version: v.version, taille: v.taille }])) }); });
r.get('/telecharger/:quoi', async (req, res) => { const a = (await cherche())[req.params.quoi]; res.redirect(a?.lien.startsWith('https://github.com/') ? a.lien : '/installer'); });
module.exports = { routes: r };
