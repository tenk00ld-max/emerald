#!/usr/bin/env node
'use strict';
if (require('../lib/reseau').relance()) return;
const fs = require('fs'), os = require('os'), path = require('path'), { Coffre, Refus } = require('../lib/coffre'), S = require('../lib/synchro');
const [cmd = 'carte', ...r] = process.argv.slice(2), a = r.join(' '), c = new Coffre();
const F = {
  carte: () => c.carte(a, 1e5), cherche: () => c.cherche(a, 15).map(x => `${x.note.chemin}\n    ${x.extrait}`).join('\n') || 'Rien trouvé.', lis: () => c.lis([a]), menage: () => c.menage(),
  corbeille: () => c.corbeille().map(x => x.chemin).join('\n') || 'Corbeille vide.', restaure: () => c.range({ quoi: a, restaure: true }),
  dossier: () => { if (!a) return c.racine; const d = path.resolve(a); fs.writeFileSync(path.join(os.homedir(), '.emerald.json'), JSON.stringify({ coffre: d }) + '\n'); new Coffre(d).init(); return 'Coffre : ' + d; },
  connexion: async () => { if (!a) throw new Refus('Donne l’adresse du site : emerald connexion https://…'); const d = await S.demande(a); console.log(`Ouvre cette page, connecte-toi et accepte :\n  ${d.lien}\nCode : ${d.code}`); const p = await S.attendsAccord(d); return `Relié au compte de ${p}. ` + S.phrase(await S.synchronise({ coffre: c })); },
  deconnexion: () => { S.deconnecte(); return 'Ce PC n’est plus relié. Tes notes restent ici.'; },
  sync: async () => S.phrase(await S.synchronise({ coffre: c, force: r.includes('--force') })),
};
(async () => {
  if (cmd !== 'dossier') c.init();
  console.log(Object.hasOwn(F, cmd) ? await F[cmd]() : 'Commandes : carte [dossier], cherche <mots>, lis <étoile>, menage, corbeille, restaure <étoile>, dossier [chemin], connexion <site>, sync, deconnexion');
})().catch(e => { console.error(e instanceof Refus ? e.message : e.stack); process.exitCode = 1; });
