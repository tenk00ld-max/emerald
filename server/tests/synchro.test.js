'use strict';
// Demande une base de test : DATABASE_URL=postgresql://… npm test (tout y est effacé)
const test = require('node:test'), A = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');
const { Client } = require('pg'), { Coffre } = require('../../lib/coffre'), S = require('../../lib/synchro');
const PORT = 3987, site = 'http://localhost:' + PORT, tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'emerald-')); let srv, sortie = '', db;
test.before(async () => {
  db = new Client(process.env.DATABASE_URL); await db.connect(); await db.query('drop schema public cascade; create schema public');
  srv = spawn(process.execPath, ['src/serveur.js'], { cwd: path.join(__dirname, '..'), env: { ...process.env, PORT } }); for (const f of [srv.stdout, srv.stderr]) f.on('data', d => sortie += d);
  for (let i = 0; i < 100 && !/Emerald :/.test(sortie); i++) await new Promise(r => setTimeout(r, 50));
});
test.after(async () => { srv.kill(); await db.end(); fs.rmSync(tmp, { recursive: true, force: true }); });
function nav() { let c = ''; return async (chemin, corps, plus = {}) => { const r = await fetch(site + chemin, { method: corps ? 'POST' : 'GET', headers: { ...(corps && { 'content-type': 'application/json', origin: site }), cookie: c, ...plus }, body: corps && JSON.stringify(corps) }); const s = r.headers.get('set-cookie'); if (s) c = s.split(';')[0]; return { s: r.status, d: await r.json().catch(() => ({})) }; }; }
const code = () => [...sortie.matchAll(/Code Emerald : (\d{6})/g)].at(-1)[1], MDP = 'Une-Phrase-Longue-42';
async function inscris(n, email, pseudo) { await n('/api/code', { email }); await new Promise(r => setTimeout(r, 30)); const { d } = await n('/api/code/verifie', { email, code: code() }); return n('/api/inscription', { email, ticket: d.ticket, pseudo, mdp: MDP }); }
const pc = nom => { const c = new Coffre(path.join(tmp, nom)); c.init(); return { c, compte: path.join(tmp, nom + '.json'), async sync(o) { process.env.EMERALD_COMPTE = this.compte; return S.synchronise({ coffre: c, ...o }); }, async relie(n) { process.env.EMERALD_COMPTE = this.compte; const d = await S.demande(site, nom); A.equal((await n('/api/liaisons/voir', { code: d.code })).d.nom, nom); await n('/api/liaisons/accepte', { code: d.code }); return S.attendsAccord(d, { pause: 10 }); } }; };
const a = nav(), b = nav(); let p1, p2;
const enLigne = async (n = a) => new Map((await n('/api/coffre')).d.fichiers.map(f => [f.chemin, f]));

test('compte : inscription, erreurs, connexion', async () => {
  A.equal((await a('/api/moi')).s, 401);
  await a('/api/code', { email: 'a@test.fr' }); A.equal((await a('/api/code/verifie', { email: 'a@test.fr', code: '000000x' })).s, 400);
  A.equal((await a('/api/inscription', { email: 'a@test.fr', ticket: 'faux', pseudo: 'alice', mdp: MDP })).s, 400);
  const { d } = await a('/api/code/verifie', { email: 'a@test.fr', code: code() });
  A.match((await a('/api/inscription', { email: 'a@test.fr', ticket: d.ticket, pseudo: 'alice', mdp: 'court' })).d.erreur, /10 caractères/);
  A.equal((await a('/api/inscription', { email: 'a@test.fr', ticket: d.ticket, pseudo: 'alice', mdp: MDP })).s, 200);
  A.equal((await a('/api/moi')).d.pseudo, 'alice'); A.equal((await inscris(b, 'b@test.fr', 'bob')).s, 200); A.equal((await inscris(nav(), 'c@test.fr', 'ALICE')).s, 400);
  A.equal((await nav()('/api/connexion', { qui: 'alice', mdp: 'non' })).s, 400); A.equal((await nav()('/api/connexion', { qui: 'Alice', mdp: MDP })).s, 200);
  const avant = sortie.length, r = await nav()('/api/code', { email: 'a@test.fr' }); A.deepEqual(r.d, { parti: false }); A.ok(!/Code Emerald/.test(sortie.slice(avant)));
  A.equal((await a('/api/coffre', { changements: [] }, { origin: 'https://pirate.test' })).s, 403);
});
test('synchro : envoi, réception, privé et secrets jamais envoyés', async () => {
  p1 = pc('PC1'); p1.c.retiens({ titre: 'Couleur', texte: 'Il aime le vert émeraude.', ou: 'Claude/Mémoire/Préférences' });
  p1.c.fiche({ chemin: 'Journal', prive: true, resume: 'intime' }); p1.c.retiens({ titre: 'Rêve', texte: 'TEXTE-PRIVE', ou: 'Journal/Nuits/Rêves' });
  fs.writeFileSync(path.join(p1.c.racine, 'Claude/Mémoire/Décisions/cle.md'), 'mot de passe : azerty12345');
  A.equal(await p1.relie(a), 'alice'); const r = await p1.sync(); A.equal(r.conflits.length, 0); A.match(S.phrase(r), /cle\.md : un mot de passe/);
  const f = await enLigne(); A.ok(f.has('Claude/Mémoire/Préférences/Couleur.md')); A.ok(![...f.keys()].some(k => /Journal|cle/.test(k)));
  A.equal((await db.query("select 1 from fichiers where contenu like '%TEXTE-PRIVE%' or contenu like '%azerty%'")).rowCount, 0);
  p2 = pc('PC2'); await p2.relie(a); await p2.sync(); A.match(p2.c.lis('Couleur'), /émeraude/); A.equal((await p2.sync()).envoyees, 0);
  A.equal((await enLigne(b)).size, 13); // bob ne voit que son propre univers
});
test('conflit : les deux versions restent, un ajout simple se fond', async () => {
  p1.c.retiens({ titre: 'Couleur', texte: 'Version du PC 1', mode: 'remplace' }); p2.c.retiens({ titre: 'Couleur', texte: 'Version du PC 2', mode: 'remplace' });
  A.equal((await p1.sync()).conflits.length, 0); const r = await p2.sync(); A.equal(r.conflits.length, 1); const v = p2.c.scan().notes.filter(n => /^Couleur/.test(n.titre)).map(n => n.corps).sort(); A.deepEqual(v, ['Version du PC 1', 'Version du PC 2']);
  await p1.sync(); A.equal(p1.c.scan().notes.filter(n => /^Couleur/.test(n.titre)).length, 2); A.match(p1.c.menage(), /départager/);
});
test('suppression : passe par la corbeille, une modification gagne', async () => {
  p1.c.retiens({ titre: 'Jetable', texte: 'un', ou: 'Projets/X/Y' }); p1.c.retiens({ titre: 'Disputée', texte: 'deux', ou: 'Projets/X/Y' }); await p1.sync(); await p2.sync();
  p1.c.range({ quoi: 'Jetable', supprime: true }); p1.c.range({ quoi: 'Disputée', supprime: true }); p2.c.retiens({ titre: 'Disputée', texte: 'encore utile' }); await p1.sync(); await p2.sync();
  A.ok(p2.c.corbeille().some(x => /Jetable/.test(x.chemin))); await p1.sync(); A.match(p1.c.lis('Disputée'), /encore utile/); A.ok((await a('/api/corbeille')).d.some(x => /Jetable/.test(x.chemin)));
});
test('galaxie devenue privée : effacée en ligne, corbeille comprise', async () => {
  p1.c.fiche({ chemin: 'Projets/X', prive: true }); await p1.sync(); A.ok(![...(await enLigne()).keys()].some(k => k.startsWith('Projets/X/')));
  A.equal((await db.query("select 1 from fichiers where chemin like 'Projets/X/%' and contenu is not null")).rowCount, 0); A.match(p1.c.lis('Disputée'), /utile/);
  A.equal((await db.query("select 1 from corbeille where chemin = 'Projets/X/Y/Disputée.md'")).rowCount, 0);
  await a('/api/coffre', { changements: [{ chemin: 'Projets/X/Y/Intrus.md', contenu: 'x', base: 0 }] }); await p1.sync(); A.ok(!(await enLigne()).has('Projets/X/Y/Intrus.md')); A.ok(!fs.existsSync(path.join(p1.c.racine, 'Projets/X/Y/Intrus.md')));
});
test('garde-fous : chemins, privé, disparition massive, accès coupé', async () => {
  const r = (await a('/api/coffre', { changements: ['../x.md', '/etc/x.md', 'a/b/c/d/e.md', '.emerald/x.md', 'x.txt', 'CON.md'].map(chemin => ({ chemin, contenu: 'x', base: 0 })).concat({ chemin: 'P.md', contenu: '---\nprive: true\n---\nx', base: 0 }) })).d; A.equal(r.refus.length, 7);
  A.equal((await nav()('/api/coffre')).s, 401);
  for (let i = 0; i < 60; i++) p2.c.ecris(`Projets/Gros/Tas/N${i}.md`, 'note ' + i + '\n'); await p2.sync(); for (let i = 0; i < 60; i++) fs.rmSync(path.join(p2.c.racine, `Projets/Gros/Tas/N${i}.md`)); await A.rejects(p2.sync(), /Par prudence/); A.ok((await enLigne()).has('Projets/Gros/Tas/N5.md')); await p2.sync({ force: true }); A.ok(!(await enLigne()).has('Projets/Gros/Tas/N5.md'));
  const m = (await a('/api/moi')).d.appareils.find(x => x.nom === 'PC2'); A.equal((await b('/api/appareils/retire', { id: m.id })).s, 200); await p2.sync(); await a('/api/appareils/retire', { id: m.id }); await A.rejects(p2.sync(), /plus relié/);
});
test('direct : le site est prévenu quand le PC écrit', async () => {
  const cookie = (await fetch(site + '/api/connexion', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ qui: 'alice', mdp: MDP }) })).headers.get('set-cookie').split(';')[0];
  const r = await fetch(site + '/api/coffre/direct', { headers: { cookie } }), l = r.body.getReader(); await l.read(); p1.c.retiens({ titre: 'Direct', texte: 'vu', ou: 'Claude/Mémoire/Préférences' }); await p1.sync(); A.match(Buffer.from((await l.read()).value).toString(), /"de":"PC1"/); await l.cancel();
});
test('mot de passe oublié et suppression du compte', async () => {
  const n = nav(); await n('/api/code', { email: 'b@test.fr', pour: 'oubli' }); await new Promise(r => setTimeout(r, 30)); const { d } = await n('/api/code/verifie', { email: 'b@test.fr', code: code() });
  A.equal((await n('/api/motdepasse', { email: 'b@test.fr', ticket: d.ticket, mdp: 'Nouvelle-Phrase-77' })).s, 200); A.equal((await b('/api/moi')).s, 401); A.equal((await n('/api/compte/supprime', { mdp: 'non' })).s, 400); A.equal((await n('/api/compte/supprime', { mdp: 'Nouvelle-Phrase-77' })).s, 200);
  A.equal((await db.query("select 1 from comptes where pseudo = 'bob'")).rowCount, 0); A.equal((await n('/api/moi')).s, 401);
});
