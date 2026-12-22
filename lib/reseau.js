'use strict';
// Node n'utilise le proxy de la machine (sessions en ligne, entreprises) que si NODE_USE_ENV_PROXY est là au démarrage : au besoin, on se relance avec.
function relance() {
  const e = process.env;
  if (!(e.HTTPS_PROXY || e.https_proxy) || e.NODE_USE_ENV_PROXY) return false;
  const r = require('child_process').spawnSync(process.execPath, process.argv.slice(1), { stdio: 'inherit', windowsHide: true, env: { ...e, NODE_USE_ENV_PROXY: '1', NODE_NO_WARNINGS: '1' } });
  process.exitCode = r.status ?? 1; return true;
}
module.exports = { relance };
