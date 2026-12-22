'use strict';
const express = require('express'), path = require('path'), { prepare, nettoie, pool } = require('./base'), { Erreur } = require('./outils'), mail = require('./mail');
const app = express(), web = path.join(__dirname, '../../web'), prod = !!process.env.RENDER, port = process.env.PORT || 3000;
app.disable('x-powered-by'); if (prod) app.set('trust proxy', 1);
app.use((_q, res, next) => {
  res.set({ 'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'", 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=()', ...(prod && { 'Strict-Transport-Security': 'max-age=31536000' }) }); next(); });
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store'); if (req.method === 'GET') return next();
  if (!req.is('application/json')) throw new Erreur(415, 'Format attendu : JSON.');
  // Une autre page web ne peut pas agir à la place de la personne connectée.
  if (req.headers.cookie && !req.headers.authorization) { let ok = false; try { ok = new URL(req.headers.origin).host === req.headers.host; } catch {} if (!ok) throw new Erreur(403, 'Requête refusée.'); }
  next();
});
app.use('/api/coffre', express.json({ limit: '8mb' })); app.use(express.json({ limit: '20kb' })); app.use('/api', (req, _res, next) => { req.body ??= {}; next(); });
app.get('/api/etat', (_q, res) => res.json({ ok: true, email: mail.actif }));
for (const m of ['./comptes', './coffre', './applis']) app.use(require(m).routes);
app.use('/api', () => { throw new Erreur(404, 'Adresse inconnue.'); });
app.get('/commun/texte.js', (_q, res) => res.sendFile(path.join(__dirname, '../../lib/texte.js')));
app.use(express.static(web, { extensions: ['html'], setHeaders: (res, f) => res.set('Cache-Control', /\.(png|woff2)$/.test(f) ? 'public, max-age=86400' : 'no-cache') }));
app.use((_q, res) => res.status(404).sendFile(path.join(web, '404.html')));
app.use((e, _q, res, _n) => {
  if (e instanceof Erreur) return res.status(e.statut).json({ erreur: e.message, code: e.code });
  if (e.type || (e.status && e.status < 500)) return res.status(e.status || 400).json({ erreur: e.type === 'entity.too.large' ? 'Envoi trop gros.' : 'Requête illisible.' });
  console.error(e); if (!res.headersSent) res.status(500).json({ erreur: 'Erreur du serveur. Réessaie dans un instant.' });
});
prepare().then(() => {
  const s = app.listen(port, () => console.log(`Emerald : ${process.env.RENDER_EXTERNAL_URL || 'http://localhost:' + port}\nE-mails : ${mail.actif ? 'activés' : 'non configurés, les codes s’affichent ici'}`));
  const m = () => nettoie().catch(e => console.error(e.message)); m(); setInterval(m, 24 * 3600e3).unref();
  for (const x of ['SIGTERM', 'SIGINT']) process.on(x, () => { s.close(); s.closeAllConnections(); pool.end().finally(() => process.exit(0)); });
}).catch(e => { console.error('Base injoignable : ' + e.message); process.exit(1); });
