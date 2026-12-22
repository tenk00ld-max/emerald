const test = require('node:test'), A = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path'), { fork } = require('child_process');
const { Coffre, Refus, nomSur, decoupe, assemble, secretDans } = require('../lib/coffre');
const neuf = () => { const c = new Coffre(fs.mkdtempSync(path.join(os.tmpdir(), 'em-'))); c.init(); return c; };
const P = 'Claude/Mémoire/Préférences', brut = (c, r) => fs.readFileSync(path.join(c.racine, r), 'utf8');
const refuse = (f, r) => A.throws(f, e => e instanceof Refus && r.test(e.message));

test('départ : structure créée une fois, dossier existant respecté', () => {
  const c = neuf(); A.match(c.carte(), /Préférences/); A.equal(c.init(), false);
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'em-')); fs.writeFileSync(path.join(d, 'Ma note.md'), 'coucou'); const e = new Coffre(d); e.init(); A.deepEqual(fs.readdirSync(d).sort(), ['.emerald', 'Ma note.md']); A.match(e.lis(['ma note']), /coucou/);
});
test('retenir : crée, complète, n’ajoute pas deux fois, remplace, historise', () => {
  const c = neuf(); A.match(c.retiens({ titre: 'Langue', texte: 'Répondre en français.', ou: 'claude/memoire/preferences', tags: ['ton'], epingle: true }), /Nouvelle étoile : Claude\/Mémoire\/Préférences\/Langue/);
  A.match(c.retiens({ titre: 'langue', texte: 'Tutoyer.' }), /Complétée/); A.match(c.retiens({ titre: 'Langue', texte: 'tutoyer' }), /Déjà noté/);
  const t = brut(c, P + '/Langue.md'); A.match(t, /français\.\n\nTutoyer\./); A.match(t, /epingle: true/); A.equal(t.match(/maj:/g).length, 1);
  c.retiens({ titre: 'Langue', texte: 'Anglais.', mode: 'remplace' }); A.doesNotMatch(brut(c, P + '/Langue.md'), /français/);
  A.equal(fs.readdirSync(path.join(c.racine, '.emerald/historique', P, 'Langue')).length, 2); A.match(c.accueil(), /Langue : Anglais/);
});
test('retenir : dossier obligatoire, doublon proche signalé, force', () => {
  const c = neuf(); refuse(() => c.retiens({ titre: 'X', texte: 'y' }), /précise où/); c.retiens({ titre: 'Verre liquide et reflets', texte: 'a', ou: 'Inspiration/Design/Exemples' });
  const q = { titre: 'Reflets et verre liquide', texte: 'b', ou: 'Inspiration/Design/Exemples' }; refuse(() => c.retiens(q), /proches/); A.match(c.retiens({ ...q, force: true }), /Nouvelle/);
});
test('secrets refusés, texte normal accepté', () => {
  const c = neuf(); refuse(() => c.retiens({ titre: 'Clé', texte: 'sk-ant-' + 'a1'.repeat(20), ou: P }), /clé/); A.ok(secretDans('mot de passe : Azerty123')); A.ok(secretDans('postgres://moi:motdepasse@hote/db'));
  for (const s of ['Mot de passe : un code en plus à la connexion', 'token: utiliser la variable API_TOKEN', 'https://exemple.fr:8080/a', 'Le secret : bien dormir']) A.equal(secretDans(s), undefined, s);
});
test('impossible de sortir du coffre', () => {
  const c = neuf(), dehors = fs.mkdtempSync(path.join(os.tmpdir(), 'dehors-')); c.retiens({ titre: '../../../evil', texte: 'x y z', ou: '../../..//a/../b/c'.split('/').filter(x => x && x !== '..').join('/') });
  refuse(() => c.retiens({ titre: 'e', texte: 'x', ou: '../../..' }), /invalide|sort/); fs.symlinkSync(dehors, path.join(c.racine, 'Piege')); refuse(() => c.retiens({ titre: 'e', texte: 'x', ou: 'Piege/a/b' }), /raccourci/); A.deepEqual(fs.readdirSync(dehors), []);
});
test('noms valables sous Windows', () => { A.equal(nomSur('Quoi ? a/b: "c" [[d]]'), 'Quoi a b c d'); A.equal(nomSur('CON'), 'Note CON'); A.equal(nomSur('.caché. '), 'caché'); refuse(() => nomSur('///'), /invalide/); });
test('en-tête : lignes d’Obsidian gardées, valeurs spéciales relues', () => {
  const d = decoupe('---\r\naliases:\r\n  - a\r\ntags:\r\n  - x\r\n  - y\r\nmaj: 2020-01-01\r\n---\r\nCorps\r\n'); A.deepEqual(d.meta.tags, ['x', 'y']);
  const r = 'dit : « a: "b" » # fin', t = assemble(d.lignes, { tags: ['z'], resume: r }, d.corps), e = decoupe(t); A.deepEqual(e.meta.aliases, ['a']); A.deepEqual(e.meta.tags, ['z']); A.equal(e.meta.resume, r); A.equal(e.corps, 'Corps');
  A.equal(decoupe('---\n---\nabc').corps, 'abc'); A.equal(decoupe('texte\n---\nsuite').corps, 'texte\n---\nsuite');
});
test('chercher : accents, pluriels, titre avant corps', () => {
  const c = neuf(); c.retiens({ titre: 'Aurores boréales', texte: 'En Islande.', ou: 'Vie/Voyages/Envies' }); c.retiens({ titre: 'Fond du site', texte: 'Un dégradé qui rappelle une aurore.', ou: 'Projets/Site/Design' });
  const r = c.cherche('aurore boreale'); A.equal(r[0].note.titre, 'Aurores boréales'); A.equal(r.length, 2); A.deepEqual(c.cherche('zzz'), []); A.deepEqual(c.cherche('le de'), []);
});
test('ranger : renommer met à jour les liens, corbeille et retour', () => {
  const c = neuf(); c.retiens({ titre: 'Alpha', texte: 'première idée', ou: P }); c.retiens({ titre: 'Beta', texte: 'voir [[Alpha|la une]] et [[alpha#x]]', ou: P });
  A.match(c.range({ quoi: 'Alpha', renomme: 'Oméga' }), /1 liens/); A.match(brut(c, P + '/Beta.md'), /\[\[Oméga\|la une\]\] et \[\[Oméga#x\]\]/);
  c.range({ quoi: 'Oméga', vers: 'Projets/Test/Idées' }); A.match(c.lis(['Beta']), /Vers : Projets\/Test\/Idées\/Oméga/); c.range({ quoi: 'Oméga', supprime: true }); A.match(c.menage(), /Beta → Oméga/); c.range({ quoi: 'Oméga', restaure: true }); A.match(c.lis(['Oméga']), /première idée/);
  refuse(() => c.range({ quoi: 'Projets', supprime: true }), /contient/); refuse(() => c.range({ quoi: 'Beta' }), /Une seule/); c.range({ quoi: 'Beta', renomme: 'beta' }); A.match(c.lis(['beta']), /beta ===/); A.match(c.range({ quoi: 'Projets/Test', vers: 'Inspiration' }), /Inspiration\/Test/); refuse(() => c.range({ quoi: 'Claude/Outils', vers: 'Claude/Outils' }), /Destination/);
});
test('titres identiques : demande le chemin', () => {
  const c = neuf(); for (const x of ['A', 'B']) { fs.mkdirSync(path.join(c.racine, 'P', x, 'c'), { recursive: true }); fs.writeFileSync(path.join(c.racine, 'P', x, 'c', 'Contexte.md'), 'de ' + x); }
  refuse(() => c.lis(['Contexte']), /Plusieurs/); A.match(c.lis(['P/B/c/Contexte']), /de B/); c.retiens({ titre: 'Contexte', texte: 'ajout', ou: 'P/B/c' }); A.match(brut(c, 'P/B/c/Contexte.md'), /ajout/); A.match(c.retiens({ titre: 'Contexte', texte: 'troisième', ou: 'P/C/c', force: true }), /Nouvelle/);
});
test('privé : hérité, fiche conservée', () => { const c = neuf(); c.retiens({ titre: 'Intime', texte: 'x', ou: 'Vie/Santé/Suivi' }); c.fiche({ chemin: 'Vie/Santé', prive: true, resume: 'Perso' }); c.fiche({ chemin: 'vie/sante', forme: 'loup' }); const n = c.trouveNote('Intime'); A.equal(n.prive, true); A.equal(n.dossier.parent.resume, 'Perso'); refuse(() => c.fiche({ forme: 'licorne' }), /Formes/); });
test('grand coffre : accueil court et rapide', () => {
  const c = neuf(); for (let i = 0; i < 2000; i++) { const d = path.join(c.racine, 'G' + i % 12, 'Ga' + i % 60, 'C' + i % 300); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, `N${i}.md`), `---\nepingle: ${i < 40}\n---\nTexte ${i} ` + 'mot '.repeat(60)); }
  const t = Date.now(), a = c.accueil(); A.ok(a.length < 9500, a.length); A.ok(Date.now() - t < 3000); const u = Date.now(); A.equal(c.cherche('N1234')[0].note.titre, 'N1234'); A.ok(Date.now() - u < 1500, 'recherche ' + (Date.now() - u));
});
test('quatre sessions écrivent en même temps : rien n’est perdu', async () => {
  const c = neuf(); c.retiens({ titre: 'Commun', texte: 'debut', ou: P }); const f = path.join(c.racine, '.emerald', 'w.js');
  fs.writeFileSync(f, `const{Coffre}=require(${JSON.stringify(path.resolve(__dirname, '../lib/coffre'))});const c=new Coffre(${JSON.stringify(c.racine)});for(let i=0;i<15;i++)c.retiens({titre:'Commun',texte:'ligne-'+process.argv[2]+'-'+i+'-fin'})`);
  await Promise.all([1, 2, 3, 4].map(k => new Promise((r, x) => fork(f, [String(k)]).on('exit', n => n ? x(Error('sortie ' + n)) : r())))); A.equal(brut(c, P + '/Commun.md').match(/ligne-/g).length, 60);
});

test('derrière un proxy, les commandes se relancent une seule fois avec le bon réglage', () => {
  const assert = require('node:assert'), { spawnSync } = require('node:child_process'), code = "if(!require('./lib/reseau').relance())console.log('ici',process.env.NODE_USE_ENV_PROXY||'sans')", f = require('path').join(require('os').tmpdir(), `emerald-proxy-${process.pid}.js`);
  require('fs').writeFileSync(f, code.replace('./lib', require('path').join(__dirname, '..', 'lib').replace(/\\/g, '/')));
  const lance = env => { const e = { ...process.env, ...env }; for (const k in e) if (e[k] === '') delete e[k]; return spawnSync(process.execPath, [f], { env: e, encoding: 'utf8' }).stdout.trim(); };
  try { assert.equal(lance({ HTTPS_PROXY: 'http://127.0.0.1:9', NODE_USE_ENV_PROXY: '' }), 'ici 1'); assert.equal(lance({ HTTPS_PROXY: '', https_proxy: '', NODE_USE_ENV_PROXY: '' }), 'ici sans'); } finally { require('fs').rmSync(f); }
});
