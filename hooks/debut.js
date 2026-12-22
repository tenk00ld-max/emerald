'use strict';
// Début de session : récupère les nouveautés du compte (4 s au plus), puis donne à Claude la carte de sa mémoire.
(async () => {
  if (require('../lib/reseau').relance()) return;
  try {
    const { Coffre } = require('../lib/coffre'), S = require('../lib/synchro'), c = new Coffre(); c.init(); let note = '';
    if (S.compte()) try { await S.synchronise({ coffre: c, delai: 4000 }); } catch (e) { if (/plus relié/.test(e.message)) note = e.message; else S.enFond(); }
    process.stdout.write(JSON.stringify({ ...(note && { systemMessage: 'Emerald : ' + note }), hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: c.accueil() } }));
  } catch (e) { process.stdout.write(JSON.stringify({ systemMessage: 'Emerald : coffre illisible (' + e.message + ')' })); }
})();
