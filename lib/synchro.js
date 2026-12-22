'use strict';
// Synchronisation du coffre avec le compte en ligne.
// - Ce qui est privé, ou ressemble à un mot de passe, n'est jamais envoyé.
// - Rien n'est perdu : si deux appareils ont changé la même étoile, les deux versions sont gardées.
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const { Coffre, Refus, decoupe } = require('./coffre'), { cheminSur, secretDans, DEPART, ficheDepart, norme } = require('./texte');
const FICHE = '_fiche.md', TAILLE = 200000;
const fichierCompte = () => process.env.EMERALD_COMPTE || path.join(os.homedir(), '.emerald-compte.json');
const h = s => crypto.createHash('sha256').update(s).digest('hex');
const propre = s => s.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
const defauts = new Map(DEPART.map(ficheDepart).map(f => [f.chemin, f.contenu]));

function compte() { try { const c = JSON.parse(fs.readFileSync(fichierCompte(), 'utf8')); return c.jeton && c.site ? c : null; } catch { return null; } }
function deconnecte() { fs.rmSync(fichierCompte(), { force: true }); }
function adresse(s) {
  let u; try { u = new URL(/^https?:\/\//.test(s) ? s : 'https://' + s); } catch { throw new Refus('Adresse du site invalide.'); }
  if (u.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(u.hostname)) throw new Refus('Le site doit être en https.');
  return u.origin;
}
async function api(site, chemin, { jeton, corps, delai = 90000 } = {}) {
  let r; try {
    r = await fetch(site + chemin, { method: corps ? 'POST' : 'GET', redirect: 'error', headers: { ...(corps && { 'content-type': 'application/json' }), ...(jeton && { authorization: 'Bearer ' + jeton }) }, body: corps && JSON.stringify(corps), signal: AbortSignal.timeout(delai) });
  } catch { throw new Refus('Le site ne répond pas (il se réveille peut-être). Les notes restent sur ce PC, la synchro réessaiera.'); }
  const d = await r.json().catch(() => ({}));
  if (r.status === 401) throw new Refus('Ce PC n’est plus relié au compte. Relie-le à nouveau.');
  if (!r.ok) throw new Refus(d.erreur || 'Erreur du site (' + r.status + ').');
  return d;
}

/* ---------- Relier ce PC ---------- */
async function demande(site, nom = os.hostname()) {
  site = adresse(site); const c = compte();
  if (c && c.site !== site) throw new Refus(`Ce PC est déjà relié à ${c.site}. Pour changer de site, l’utilisateur doit d’abord le déconnecter lui-même : node "${path.join(__dirname, '..', 'outils', 'emerald.js')}" deconnexion`);
  const d = await api(site, '/api/liaisons', { corps: { nom: String(nom).slice(0, 60) } });
  return { site, secret: d.secret, code: d.code, lien: `${site}/compte?code=${d.code}` };
}
async function attendsAccord(d, { pause = 3000, fini = Date.now() + 10 * 60e3 } = {}) {
  while (Date.now() < fini) {
    let r; try { r = await api(d.site, '/api/liaisons/attente', { corps: { secret: d.secret }, delai: 20000 }); } catch (e) { if (/expiré/.test(e.message)) throw e; }
    if (r?.jeton) { fs.writeFileSync(fichierCompte(), JSON.stringify({ site: d.site, jeton: r.jeton, pseudo: r.pseudo, id: r.id }) + '\n', { mode: 0o600 }); return r.pseudo; }
    await new Promise(f => setTimeout(f, pause));
  }
  throw new Refus('La demande a expiré. Recommence.');
}

/* ---------- Synchroniser ---------- */
function etatLocal(c) { // tout ce qui a le droit de partir, et ce qui reste ici
  const s = c.scan(), envoi = new Map(), prives = new Set(), retenus = [];
  const voit = (rel, segs, nom, prive) => {
    const chemin = [...segs, nom].map(x => x.normalize('NFC')).join('/');
    if (prive) return prives.add(chemin);
    let t; try { t = propre(fs.readFileSync(c.abs(rel), 'utf8')); } catch { return; }
    if (decoupe(t).meta.prive === true) return prives.add(chemin);
    const non = !cheminSur(chemin) ? 'nom ou emplacement non pris en charge' : Buffer.byteLength(t) > TAILLE ? 'trop longue' : t.includes('\0') ? 'illisible' : secretDans(chemin + '\n' + t);
    if (non) retenus.push({ chemin, raison: non }); else envoi.set(chemin, { t, h: h(t), rel });
  };
  for (const d of s.dossiers) if (fs.existsSync(path.join(c.racine, ...d.segs, FICHE))) voit(path.join(...d.segs, FICHE), d.segs, FICHE, d.prive);
  for (const n of s.notes) voit(n.rel, n.dossier.segs, path.basename(n.rel), n.prive);
  const zones = s.dossiers.filter(d => d.prive).map(d => d.segs.map(x => x.normalize('NFC')).join('/').toLowerCase());
  const interdit = ch => prives.has(ch) || zones.some(z => !z || ch.toLowerCase().startsWith(z + '/')) || retenus.some(r => r.chemin === ch);
  return { envoi, interdit, prives, retenus, dossiers: s.dossiers };
}
async function synchronise({ coffre = new Coffre(), delai, force = false } = {}) {
  const cpt = compte(); if (!cpt) throw new Refus('Ce PC n’est relié à aucun compte.');
  coffre.init();
  const pose = path.join(coffre.racine, '.emerald', 'synchro.verrou');
  try { fs.mkdirSync(pose); } catch { let age = 0; try { age = Date.now() - fs.statSync(pose).mtimeMs; } catch {} if (age < 5 * 60e3) return { occupe: true }; fs.utimesSync(pose, new Date(), new Date()); }
  try { return await passe(coffre, cpt, delai, force); } finally { try { fs.rmdirSync(pose); } catch {} }
}
async function passe(c, cpt, delai, force) {
  const f = path.join('.emerald', 'synchro.json'), bilan = { recues: 0, envoyees: 0, retirees: 0, conflits: [], retenus: [] };
  let e = { site: cpt.site, id: cpt.id, rev: 0, fichiers: {} };
  try { const v = JSON.parse(fs.readFileSync(c.abs(f), 'utf8')); if (v.site === cpt.site && v.id === cpt.id) e = v; } catch {}
  const garde = () => c.ecris(f, JSON.stringify(e));
  for (let tour = 0; tour < 5; tour++) {
    const recu = await api(cpt.site, '/api/coffre?depuis=' + e.rev, { jeton: cpt.jeton, delai });
    c.verrou(() => { recois(c, e, recu.fichiers, bilan); e.rev = recu.rev; garde(); });
    const L = c.verrou(() => etatLocal(c)), ch = []; bilan.retenus = L.retenus;
    for (const [p, k] of Object.entries(e.fichiers)) if (!L.envoi.has(p)) ch.push({ chemin: p, contenu: null, base: k.rev, ...(L.interdit(p) && { efface: true }) });
    const perdus = ch.filter(x => !x.efface).length, connus = Object.keys(e.fichiers).length;
    if (!force && perdus > 20 && perdus > connus / 2) throw new Refus(`${perdus} étoiles sur ${connus} ont disparu de ce PC. Par prudence, rien n’a été supprimé en ligne. Si c’est voulu : emerald sync --force`);
    for (const [p, l] of L.envoi) if (e.fichiers[p]?.h !== l.h) ch.push({ chemin: p, contenu: l.t, base: e.fichiers[p]?.rev || 0 });
    if (!ch.length) return bilan;
    let conflit = false;
    while (ch.length) {
      const lot = []; let poids = 0; while (ch.length && lot.length < 200 && poids < 1e6) { const x = ch.shift(); lot.push(x); poids += x.contenu?.length || 0; }
      const r = await api(cpt.site, '/api/coffre', { jeton: cpt.jeton, corps: { changements: lot }, delai });
      for (const a of r.acceptes) { const x = lot.find(y => y.chemin === a.chemin); if (x.contenu === null) { delete e.fichiers[a.chemin]; bilan.retirees++; } else { e.fichiers[a.chemin] = { h: h(x.contenu), rev: a.rev }; bilan.envoyees++; } }
      for (const x of r.refus) { bilan.retenus.push(x); if (lot.find(y => y.chemin === x.chemin)?.contenu === null) delete e.fichiers[x.chemin]; }
      conflit ||= r.conflits.length > 0; garde();
    }
    if (!conflit) return bilan;
  }
  return bilan;
}
function recois(c, e, fichiers, bilan) {
  const L = etatLocal(c), avant = Object.fromEntries(L.dossiers.map(d => [norme(d.chemin), d.segs]));
  const place = ch => { // reprend l'orthographe des dossiers déjà présents
    const s = ch.split('/'), nom = s.pop(), r = []; for (const x of s) { const v = avant[norme([...r, x].join('/'))]; r.push(v && v.at(-1).toLowerCase() === x.toLowerCase() ? v.at(-1) : x); } return path.join(...r, nom); };
  for (const f of [...fichiers].sort((a, b) => (b.contenu === null) - (a.contenu === null))) {
    const ch = f.chemin; if (!cheminSur(ch)) continue;
    if (f.contenu !== null && e.fichiers[ch]?.rev === f.rev) continue; // l'écho de notre propre envoi
    if (L.interdit(ch)) { if (f.contenu !== null) e.fichiers[ch] = { h: '', rev: f.rev }; else delete e.fichiers[ch]; continue; } // privé ici : on n'y touche pas, et on demandera de l'effacer en ligne
    const l = L.envoi.get(ch), k = e.fichiers[ch], change = l ? l.h !== k?.h : !!k, rel = l?.rel || place(ch);
    if (f.contenu === null) {
      if (l && !change) { const v = path.join('.emerald', 'corbeille', new Date().toISOString().replace(/[:.]/g, '-'), rel); fs.mkdirSync(path.dirname(c.abs(v)), { recursive: true }); fs.renameSync(c.abs(rel), c.abs(v)); bilan.recues++; menageVide(c, path.dirname(rel)); }
      delete e.fichiers[ch]; continue; // changée ici entre-temps : elle sera renvoyée
    }
    const d = f.contenu, note = { h: h(d), rev: f.rev };
    if (l && l.h === note.h) { e.fichiers[ch] = note; continue; }
    if (l && change) {
      const a = decoupe(l.t).corps, b = decoupe(d).corps;
      if (defauts.get(ch) === d || (b !== a && a.includes(b) && a.startsWith(b))) { e.fichiers[ch] = { h: '', rev: f.rev }; continue; } // la version d'ici contient déjà l'autre : elle partira
      c.archive(rel);
      if (path.basename(ch) !== FICHE && !b.startsWith(a)) {
        const base = rel.slice(0, -3); let n = `${base} (autre version ${new Date().toISOString().slice(0, 10)}).md`; for (let i = 2; fs.existsSync(c.abs(n)); i++) n = `${base} (autre version ${new Date().toISOString().slice(0, 10)} n${i}).md`;
        c.ecris(n, l.t); bilan.conflits.push(ch.slice(0, -3));
      }
    } else if (l) c.archive(rel);
    c.ecris(rel, d); e.fichiers[ch] = note; bilan.recues++;
  }
}
function menageVide(c, d) { while (d && d !== '.') { try { fs.rmdirSync(c.abs(d)); } catch { return; } d = path.dirname(d); } }
const phrase = b => b.occupe ? 'Une synchro est déjà en cours.' : [b.envoyees && `${b.envoyees} envoyées`, b.recues && `${b.recues} reçues`, b.retirees && `${b.retirees} retirées du site`].filter(Boolean).join(', ').replace(/^$/, 'Tout est à jour') + '.' + (b.conflits?.length ? `\nDeux versions gardées, à départager : ${b.conflits.join(' ; ')}` : '') + (b.retenus?.length ? `\nRestées sur ce PC :\n` + b.retenus.map(r => `- ${r.chemin} : ${r.raison}`).join('\n') : '');
// Lance la synchro à part, sans faire attendre Claude.
function enFond() { if (!compte()) return; try { require('child_process').spawn(process.execPath, [path.join(__dirname, '..', 'outils', 'emerald.js'), 'sync'], { detached: true, stdio: 'ignore', windowsHide: true }).unref(); } catch {} }
module.exports = { compte, deconnecte, demande, attendsAccord, synchronise, phrase, enFond };
