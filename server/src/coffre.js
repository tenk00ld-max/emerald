'use strict';
// Les étoiles en ligne : lecture, écriture, prévenir les autres appareils.
const { Router } = require('express'), { q, transaction } = require('./base'), { connecte, session, surDepart } = require('./comptes'), { Erreur, limite } = require('./outils');
const { cheminSur, secretDans, decoupe } = require('../../lib/texte');
const r = Router(), TAILLE = 200000, TOTAL = 30e6, NOMBRE = 8000, revs = new Map(), ecoute = new Map();
const refus = x => !cheminSur(x.chemin) ? 'emplacement non pris en charge' : x.contenu === null ? null : typeof x.contenu !== 'string' || x.contenu.includes('\0') ? 'illisible' : Buffer.byteLength(x.contenu) > TAILLE ? 'trop longue' : decoupe(x.contenu).meta.prive === true ? 'privée : elle reste sur le PC' : (s => s && 'contient ' + s)(secretDans(x.chemin + '\n' + x.contenu));

r.get('/api/coffre', connecte, async (req, res) => {
  const d = Math.max(0, parseInt(req.query.depuis, 10) || 0), id = req.s.compte;
  if (d && revs.get(id) === d) return res.json({ rev: d, fichiers: [] }); // rien de neuf : la base peut dormir
  const [c] = await q('select rev from comptes where id = $1', [id]); if (!c) throw new Erreur(401, 'Connecte-toi d’abord.');
  const rev = Number(c.rev); revs.set(id, rev);
  const f = await q('select chemin, contenu, rev from fichiers where compte = $1 and rev > $2 and rev <= $3' + (d ? '' : ' and contenu is not null') + ' order by rev', [id, d, rev]);
  res.json({ rev, fichiers: f.map(x => ({ ...x, rev: Number(x.rev) })) });
});
r.post('/api/coffre', connecte, async (req, res) => {
  const ch = req.body.changements; if (!Array.isArray(ch) || ch.length > 500 || ch.some(x => !x || typeof x.chemin !== 'string')) throw new Erreur(400, 'Changements illisibles.');
  limite('ecr' + req.s.compte, 600); const id = req.s.compte, out = { acceptes: [], conflits: [], refus: [] };
  const rev = await transaction(async db => {
    let { rows: [{ rev }] } = await db.query('select rev from comptes where id = $1 for update', [id]); rev = Number(rev);
    const { rows: [t] } = await db.query('select count(*)::int n, coalesce(sum(octet_length(contenu)), 0)::bigint o from fichiers where compte = $1 and contenu is not null', [id]); let n = t.n, o = Number(t.o);
    for (const x of [...ch].sort((a, b) => (b.contenu === null) - (a.contenu === null))) { // on libère les places avant de les reprendre
      const non = refus(x); if (non) { out.refus.push({ chemin: x.chemin.slice(0, 300), raison: non }); continue; }
      const { rows: [v] } = await db.query('select contenu, rev from fichiers where compte = $1 and chemin = $2', [id, x.chemin]), base = Number(v?.rev || 0);
      if (x.efface === true) await db.query('delete from corbeille where compte = $1 and chemin = $2', [id, x.chemin]); // devenue privée : aucune trace en ligne
      if (v && v.contenu === x.contenu) { out.acceptes.push({ chemin: x.chemin, rev: base }); continue; }
      if (!v && x.contenu === null) { out.acceptes.push({ chemin: x.chemin, rev: 0 }); continue; }
      if (base !== (x.base || 0) && !x.efface && !(v.contenu === null && x.contenu !== null)) { out.conflits.push({ chemin: x.chemin, contenu: v.contenu, rev: base }); continue; }
      if (x.contenu !== null) {
        n += v?.contenu == null; o += Buffer.byteLength(x.contenu) - Buffer.byteLength(v?.contenu || ''); if (n > NOMBRE || o > TOTAL) { out.refus.push({ chemin: x.chemin, raison: 'l’espace en ligne est plein' }); n -= v?.contenu == null; o -= Buffer.byteLength(x.contenu) - Buffer.byteLength(v?.contenu || ''); continue; }
        const { rowCount } = await db.query('select 1 from fichiers where compte = $1 and lower(chemin) = lower($2) and chemin <> $2 and contenu is not null', [id, x.chemin]); if (rowCount) { out.refus.push({ chemin: x.chemin, raison: 'le même nom existe déjà avec d’autres majuscules' }); continue; }
      } else if (!x.efface && !x.chemin.endsWith('_fiche.md')) await db.query('insert into corbeille (compte, chemin, contenu) values ($1, $2, $3)', [id, x.chemin, v.contenu]);
      rev++; await db.query('insert into fichiers (compte, chemin, contenu, rev) values ($1, $2, $3, $4) on conflict (compte, chemin) do update set contenu = $3, rev = $4, maj = now()', [id, x.chemin, x.contenu, rev]); out.acceptes.push({ chemin: x.chemin, rev });
    }
    await db.query('update comptes set rev = $2 where id = $1', [id, rev]); return rev;
  });
  const neuf = revs.get(id) !== rev; revs.set(id, rev); res.json({ rev, ...out });
  if (neuf) for (const l of ecoute.get(id) || []) if (l.sid !== req.s.id) l.res.write(`data: ${JSON.stringify({ rev, de: req.s.genre === 'appareil' ? req.s.nom : '' })}\n\n`);
});
// Canal ouvert : le site voit Claude écrire en direct.
r.get('/api/coffre/direct', connecte, (req, res) => {
  const id = req.s.compte, L = ecoute.get(id) || new Set, moi = { res, sid: req.s.id }; if (L.size >= 20) throw new Erreur(429, 'Trop de fenêtres ouvertes.');
  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform', 'X-Accel-Buffering': 'no' }); res.write('retry: 5000\n\n'); L.add(moi); ecoute.set(id, L);
  const b = setInterval(() => res.write(':\n\n'), 25000); res.on('close', () => { clearInterval(b); L.delete(moi); if (!L.size) ecoute.delete(id); });
});
surDepart(id => { for (const l of ecoute.get(id) || []) l.res.end(); });
r.get('/api/corbeille', connecte, async (req, res) => res.json(await q('select distinct on (chemin) id::text, chemin, jete from corbeille c where compte = $1 and not exists (select 1 from fichiers f where f.compte = c.compte and f.chemin = c.chemin and f.contenu is not null) order by chemin, jete desc', [req.s.compte])));
r.get('/api/corbeille/:id', connecte, async (req, res) => { const [c] = /^\d{1,18}$/.test(req.params.id) ? await q('select chemin, contenu from corbeille where compte = $1 and id = $2', [req.s.compte, req.params.id]) : []; if (!c) throw new Erreur(404, 'Introuvable.'); res.json(c); });
module.exports = { routes: r };
