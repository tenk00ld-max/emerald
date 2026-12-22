// Copie dans l'appli les règles du coffre et l'adresse du site, qui vivent à la racine du dépôt.
const fs = require('fs'), path = require('path'), r = path.join(__dirname, '..');
fs.rmSync(path.join(__dirname, 'lib'), { recursive: true, force: true }); fs.mkdirSync(path.join(__dirname, 'lib'));
for (const f of ['texte.js', 'coffre.js', 'synchro.js']) fs.copyFileSync(path.join(r, 'lib', f), path.join(__dirname, 'lib', f));
fs.copyFileSync(path.join(r, 'site.json'), path.join(__dirname, 'site.json'));
