'use strict';
// Comptes, connexion, appareils reliés.
const { Router } = require('express'), { q, transaction } = require('./base'), mail = require('./mail');
const { Erreur, hacheMdp, verifieMdp, problemeMdp, jeton, h, egal, chiffres, code, limite } = require('./outils');
const { DEPART, ficheDepart } = require('../../lib/texte');
const r = Router(), COOKIE = 'emerald', JOUR = 86400;
const enHttps = (process.env.RENDER_EXTERNAL_URL || process.env.PUBLIC_URL || '').startsWith('https://');
const texte = (v, n = 300) => typeof v === 'string' ? v.trim().slice(0, n) : '';
const courriel = v => { const e = texte(v, 255).toLowerCase(); if (!/^[^\s@<>"]{1,64}@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(e)) throw new Erreur(400, 'Cette adresse e-mail n’est pas valide.'); return e; };

/* ---------- Session ---------- */
const memoire = new Map(); // évite de réveiller la base à chaque requête
async function session(req) {
  const c = /(?:^|;\s*)emerald=([\w-]+)/.exec(req.headers.cookie || '')?.[1], b = /^Bearer ([\w-]+)$/.exec(req.headers.authorization || '')?.[1], brut = b || c; if (!brut) return null;
  const cle = h(brut), m = memoire.get(cle); if (m && m.fin > Date.now()) return m.s.genre === (b ? 'appareil' : 'site') ? m.s : null;
  const [s] = await q("select s.id, s.compte, s.genre, s.nom, s.vu, c.pseudo, c.email from sessions s join comptes c on c.id = s.compte where s.jeton = $1 and (s.expire is null or s.expire > now())", [cle]);
  if (!s || s.genre !== (b ? 'appareil' : 'site')) return null;
  if (Date.now() - s.vu > 3600e3) await q('update sessions set vu = now() where jeton = $1', [cle]);
  memoire.set(cle, { s, fin: Date.now() + 5 * 60e3 }); if (memoire.size > 5000) memoire.clear(); return s;
}
const departs = []; // prévient quand des sessions sont coupées
const oublie = compte => { for (const [k, m] of memoire) if (m.s.compte === compte) memoire.delete(k); departs.forEach(f => f(compte)); };
const pose = (res, v, age) => res.append('Set-Cookie', `${COOKIE}=${v}; Path=/; HttpOnly; SameSite=Lax${enHttps ? '; Secure' : ''}${age === undefined ? '' : '; Max-Age=' + age}`);
async function ouvre(req, res, compte, rester) {
  const j = jeton(), ua = req.headers['user-agent'] || '', nom = (/EmeraldApp\/(\w+)/.exec(ua)?.[1] ? 'Appli ' : 'Navigateur sur ') + (/iPhone|iPad/.exec(ua)?.[0] || /Android|Windows|Mac|Linux/.exec(ua)?.[0] || 'un appareil');
  await q("insert into sessions (jeton, compte, genre, nom, expire) values ($1, $2, 'site', $3, now() + $4 * interval '1 second')", [h(j), compte, nom, (rester ? 90 : 1) * JOUR]);
  pose(res, j, rester ? 90 * JOUR : undefined);
}
const connecte = async (req, _res, next) => { req.s = await session(req); if (!req.s) throw new Erreur(401, 'Connecte-toi d’abord.'); next(); };
const surSite = (req, _res, next) => { if (req.s.genre !== 'site') throw new Erreur(403, 'À faire depuis le site.'); next(); };

/* ---------- Inscription et mot de passe oublié : un code par e-mail ---------- */
r.post('/api/code', async (req, res) => {
  const email = courriel(req.body.email), pour = req.body.pour === 'oubli' ? 'oubli' : 'inscription'; limite('code' + req.ip, 20); limite('code' + email, 4);
  const [c] = await q('select 1 from comptes where email = $1', [email]);
  // La réponse est la même que le compte existe ou non : personne ne peut tester une adresse.
  try {
    if (pour === 'inscription' && c) await mail.envoie(email, 'Tu as déjà un compte Emerald', ['Quelqu’un a voulu créer un compte avec cette adresse, mais elle en a déjà un.', 'Si c’est toi, connecte-toi, ou choisis « Mot de passe oublié ».']);
    else if (pour === 'oubli' && !c) await mail.envoie(email, 'Aucun compte Emerald', ['Quelqu’un a demandé un nouveau mot de passe pour cette adresse, mais aucun compte ne l’utilise.']);
    else {
      const n = chiffres(); await q("insert into codes (email, code, expire) values ($1, $2, now() + interval '10 minutes') on conflict (email) do update set code = $2, essais = 0, ticket = null, expire = excluded.expire", [email, h(email + n)]);
      if (!mail.actif) console.log(`[e-mail non configuré] Code Emerald : ${n}`);
      await mail.envoie(email, `Ton code Emerald : ${n}`, [pour === 'oubli' ? 'Voici ton code pour choisir un nouveau mot de passe.' : 'Bienvenue. Voici ton code pour créer ton compte.', 'Il est valable 10 minutes. Si tu n’as rien demandé, ignore ce message.'], n);
    }
  } catch (e) { console.error(e.message); throw new Erreur(502, 'L’e-mail n’a pas pu partir. Réessaie dans un instant.'); }
  res.json({ parti: mail.actif });
});
r.post('/api/code/verifie', async (req, res) => {
  const email = courriel(req.body.email); limite('verif' + req.ip, 40);
  const [c] = await q('update codes set essais = essais + 1 where email = $1 and expire > now() returning *', [email]);
  if (!c || c.essais > 5) throw new Erreur(400, 'Ce code n’est plus valable. Demandes-en un nouveau.');
  if (c.ticket || !egal(h(email + texte(req.body.code).replace(/\s/g, '')), c.code)) throw new Erreur(400, 'Code incorrect.');
  const t = jeton(); await q("update codes set ticket = $2, expire = now() + interval '20 minutes' where email = $1", [email, h(t)]); res.json({ ticket: t });
});
async function ticket(db, email, t) { const { rowCount } = await db.query('delete from codes where email = $1 and ticket = $2 and expire > now()', [email, h(t || '')]); if (!rowCount) throw new Erreur(400, 'Cette étape a expiré. Recommence avec ton e-mail.', { code: 'debut' }); }
r.post('/api/inscription', async (req, res) => {
  const email = courriel(req.body.email), pseudo = texte(req.body.pseudo, 40), mdp = req.body.mdp; limite('insc' + req.ip, 20);
  if (!/^[\p{L}\p{N}_-]{3,20}$/u.test(pseudo)) throw new Erreur(400, 'Le pseudo fait 3 à 20 caractères : lettres, chiffres, tirets.');
  const p = problemeMdp(mdp, email, pseudo); if (p) throw new Erreur(400, p);
  if ((await q('select 1 from comptes where lower(pseudo) = lower($1)', [pseudo])).length) throw new Erreur(400, 'Ce pseudo est déjà pris.');
  const m = await hacheMdp(mdp);
  const id = await transaction(async db => {
    await ticket(db, email, req.body.ticket);
    const { rows: [c] } = await db.query('insert into comptes (email, pseudo, mdp, rev) values ($1, $2, $3, $4) returning id', [email, pseudo, m, DEPART.length]);
    let i = 0; for (const f of DEPART.map(ficheDepart)) await db.query('insert into fichiers (compte, chemin, contenu, rev) values ($1, $2, $3, $4)', [c.id, f.chemin, f.contenu, ++i]);
    return c.id;
  }).catch(e => { throw e.code === '23505' ? new Erreur(400, 'Ce pseudo ou cette adresse est déjà pris.') : e; });
  await ouvre(req, res, id, !!req.body.rester); res.json({ ok: true });
});
r.post('/api/motdepasse', async (req, res) => {
  const email = courriel(req.body.email); limite('mdp' + req.ip, 20);
  const [c] = await q('select id, pseudo from comptes where email = $1', [email]), p = problemeMdp(req.body.mdp, email, c?.pseudo || '\0'); if (p) throw new Erreur(400, p);
  const m = await hacheMdp(req.body.mdp);
  await transaction(async db => { await ticket(db, email, req.body.ticket); if (!c) throw new Erreur(400, 'Compte introuvable.'); await db.query('update comptes set mdp = $2 where id = $1', [c.id, m]); await db.query('delete from sessions where compte = $1', [c.id]); });
  oublie(c.id); await ouvre(req, res, c.id, !!req.body.rester); res.json({ ok: true });
});
r.post('/api/connexion', async (req, res) => {
  const qui = texte(req.body.qui).toLowerCase(), mdp = typeof req.body.mdp === 'string' ? req.body.mdp.slice(0, 300) : ''; limite('cx' + req.ip, 40); limite('cx' + qui, 10);
  const [c] = await q('select id, mdp from comptes where email = $1 or lower(pseudo) = $1', [qui]);
  if (!await verifieMdp(mdp, c?.mdp)) throw new Erreur(400, 'E-mail, pseudo ou mot de passe incorrect.');
  await ouvre(req, res, c.id, !!req.body.rester); res.json({ ok: true });
});
r.post('/api/deconnexion', async (req, res) => { const s = await session(req); if (s) { await q('delete from sessions where id = $1', [s.id]); oublie(s.compte); } pose(res, '', 0); res.json({ ok: true }); });

/* ---------- Mon compte ---------- */
r.get('/api/moi', connecte, async (req, res) => {
  const app = req.s.genre === 'site' ? await q("select id, nom, genre, vu from sessions where compte = $1 and (expire is null or expire > now()) order by genre, vu desc", [req.s.compte]) : [];
  res.json({ pseudo: req.s.pseudo, email: req.s.email, id: req.s.compte, session: req.s.id, appareils: app });
});
r.post('/api/appareils/retire', connecte, surSite, async (req, res) => { if (!/^[0-9a-f-]{36}$/.test(req.body.id)) throw new Erreur(400, 'Appareil inconnu.'); await q('delete from sessions where id = $1 and compte = $2', [req.body.id, req.s.compte]); oublie(req.s.compte); res.json({ ok: true }); });
r.post('/api/compte/supprime', connecte, surSite, async (req, res) => {
  limite('suppr' + req.s.compte, 5); const [c] = await q('select mdp from comptes where id = $1', [req.s.compte]);
  if (!await verifieMdp(req.body.mdp || '', c?.mdp)) throw new Erreur(400, 'Mot de passe incorrect.');
  await q('delete from comptes where id = $1', [req.s.compte]); oublie(req.s.compte); pose(res, '', 0); res.json({ ok: true });
});

/* ---------- Relier un PC : il affiche un code, la personne l'accepte sur le site ---------- */
r.post('/api/liaisons', async (req, res) => {
  limite('lia' + req.ip, 20); const c = code(), s = jeton(), nom = texte(req.body.nom, 60).replace(/[\x00-\x1f]/g, '') || 'Un PC';
  await q("insert into liaisons (code, secret, nom, expire) values ($1, $2, $3, now() + interval '10 minutes')", [c, h(s), nom]); res.json({ code: c, secret: s });
});
r.post('/api/liaisons/attente', async (req, res) => {
  const cle = h(texte(req.body.secret));
  const [l] = await q('select compte, nom from liaisons where secret = $1 and expire > now()', [cle]); if (!l) throw new Erreur(400, 'La demande a expiré. Recommence.');
  if (!l.compte) return res.json({});
  const { rowCount } = await transaction(async db => db.query('delete from liaisons where secret = $1', [cle])); if (!rowCount) return res.json({});
  const j = jeton(); await q("insert into sessions (jeton, compte, genre, nom) values ($1, $2, 'appareil', $3)", [h(j), l.compte, l.nom]);
  const [c] = await q('select id, pseudo from comptes where id = $1', [l.compte]); res.json({ jeton: j, pseudo: c.pseudo, id: c.id });
});
const leCode = v => texte(v, 20).toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^(.{4})(.{4})$/, '$1-$2');
r.post('/api/liaisons/voir', connecte, surSite, async (req, res) => { limite('lc' + req.s.compte, 20); const [l] = await q('select nom from liaisons where code = $1 and compte is null and expire > now()', [leCode(req.body.code)]); if (!l) throw new Erreur(404, 'Code inconnu ou expiré.'); res.json(l); });
r.post('/api/liaisons/accepte', connecte, surSite, async (req, res) => { limite('la' + req.s.compte, 20); const l = await q('update liaisons set compte = $1 where code = $2 and compte is null and expire > now() returning nom', [req.s.compte, leCode(req.body.code)]); if (!l.length) throw new Erreur(404, 'Code inconnu ou expiré.'); res.json(l[0]); });
module.exports = { routes: r, connecte, session, surDepart: f => departs.push(f) };
