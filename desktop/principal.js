'use strict';
// L'appli d'ordinateur : ton univers dans sa fenêtre, et le dossier du PC synchronisé tant qu'elle est ouverte.
const { app, BrowserWindow, Menu, dialog, shell, session } = require('electron'), fs = require('fs'), path = require('path');
const S = require('./lib/synchro'), { Coffre } = require('./lib/coffre');
const site = (process.env.EMERALD_SITE || require('./site.json').adresse || '').replace(/\/+$/, '');
let f, coffre, guet, minuteur, demandeFaite = false, enCours = false;
const prefs = () => path.join(app.getPath('userData'), 'prefs.json'), lisPrefs = () => { try { return JSON.parse(fs.readFileSync(prefs(), 'utf8')); } catch { return {}; } };
const chezNous = u => { try { return new URL(u).origin === new URL(site).origin; } catch { return false; } };
const dehors = u => { try { if (['https:', 'http:'].includes(new URL(u).protocol)) shell.openExternal(u); } catch {} };

function ouvre() {
  f = new BrowserWindow({ width: 1320, height: 860, minWidth: 380, minHeight: 560, backgroundColor: '#000000', title: 'Emerald', icon: path.join(__dirname, 'construction', 'icon.png'), webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false } });
  const w = f.webContents; w.setUserAgent(w.getUserAgent().replace(/ (emerald|Electron)\/\S+/gi, '') + ' EmeraldApp/bureau');
  w.setWindowOpenHandler(({ url }) => { if (chezNous(url)) f.loadURL(url); else dehors(url); return { action: 'deny' }; });
  w.on('will-navigate', (e, u) => { if (!chezNous(u)) { e.preventDefault(); dehors(u); } });
  w.on('will-prevent-unload', e => { if (dialog.showMessageBoxSync(f, { type: 'question', message: 'Tes derniers changements ne sont pas encore enregistrés en ligne.', buttons: ['Rester', 'Quitter quand même'], defaultId: 0, cancelId: 0 }) === 1) e.preventDefault(); });
  let essai; const charge = () => { clearTimeout(essai); f?.loadURL(site + '/galaxie/').catch(() => {}); };
  w.on('did-fail-load', (_e, c, _d, _u, principal) => { if (principal && c !== -3) { f.loadFile('attente.html').catch(() => {}); essai = setTimeout(charge, 4000); } });
  w.on('did-finish-load', () => { if (w.getURL().startsWith(site + '/galaxie')) propose(); });
  f.on('focus', () => bientot(500)); f.on('closed', () => { clearTimeout(essai); f = null; });
  f.loadFile('attente.html').then(charge);
}
async function connecte() { try { const r = await session.defaultSession.fetch(site + '/api/moi', { credentials: 'include' }); return r.ok; } catch { return false; } }
async function propose(force) {
  if (S.compte()) return surveille();
  if (!force && (demandeFaite || lisPrefs().non)) return; if (!await connecte()) return force && dialog.showMessageBox(f, { message: 'Connecte-toi d’abord à ton compte dans la fenêtre.' });
  demandeFaite = true; const c = new Coffre();
  const { response: r } = await dialog.showMessageBox(f, { type: 'question', message: 'Relier cet ordinateur à ton univers ?', detail: `Tes étoiles seront aussi gardées en fichiers dans ${c.racine}, où Claude peut les lire et en ajouter. Ce qui est marqué privé reste sur cet ordinateur.`, buttons: ['Relier', 'Plus tard', 'Ne plus demander'], defaultId: 0, cancelId: 1 });
  if (r === 2) fs.writeFileSync(prefs(), JSON.stringify({ non: true })); if (r) return;
  await relie();
}
async function relie() { try { const d = await S.demande(site); f.loadURL(d.lien); await S.attendsAccord(d); await synchro(); surveille(); f?.loadURL(site + '/galaxie/'); } catch (e) { if (f) dialog.showErrorBox('Emerald', e.message); } }
async function synchro(dis) {
  if (enCours || !S.compte()) return; enCours = true;
  try { const b = await S.synchronise({ coffre: coffre ||= new Coffre() }); if (dis) dialog.showMessageBox(f, { message: S.phrase(b) }); }
  catch (e) { if (dis || /Par prudence|plus relié/.test(e.message)) dialog.showErrorBox('Emerald', e.message); else bientot(60e3); } finally { enCours = false; }
}
const bientot = ms => { clearTimeout(minuteur); minuteur = setTimeout(synchro, ms); };
function surveille() { // Claude écrit dans le dossier : on envoie quelques secondes après
  if (guet) return; coffre ||= new Coffre(); coffre.init();
  try { guet = fs.watch(coffre.racine, { recursive: true }, (_t, n) => { if (n && !String(n).startsWith('.emerald')) bientot(3000); }); guet.on('error', () => { guet = null; }); } catch {}
  bientot(500); setInterval(synchro, 3600e3).unref?.();
}
const menu = () => Menu.setApplicationMenu(Menu.buildFromTemplate([
  { label: 'Emerald', submenu: [
    { label: 'Mon univers', accelerator: 'CmdOrCtrl+Shift+H', click: () => f?.loadURL(site + '/galaxie/') }, { label: 'Mon compte', click: () => f?.loadURL(site + '/compte') }, { type: 'separator' },
    { label: 'Synchroniser maintenant', click: () => S.compte() ? synchro(true) : propose(true) }, { label: 'Ouvrir le dossier de mes étoiles', click: () => { const c = new Coffre(); c.init(); shell.openPath(c.racine); } },
    { label: 'Ne plus relier cet ordinateur', click: () => { S.deconnecte(); guet?.close(); guet = null; dialog.showMessageBox(f, { message: 'Cet ordinateur n’est plus relié. Tes fichiers restent ici.' }); } }, { type: 'separator' }, { role: 'quit', label: 'Quitter' }] },
  { label: 'Édition', submenu: [{ role: 'undo', label: 'Annuler' }, { role: 'redo', label: 'Rétablir' }, { type: 'separator' }, { role: 'cut', label: 'Couper' }, { role: 'copy', label: 'Copier' }, { role: 'paste', label: 'Coller' }, { role: 'selectAll', label: 'Tout sélectionner' }] },
  { label: 'Affichage', submenu: [{ role: 'reload', label: 'Recharger' }, { role: 'togglefullscreen', label: 'Plein écran' }, { role: 'resetZoom', label: 'Taille normale' }, { role: 'zoomIn', label: 'Agrandir' }, { role: 'zoomOut', label: 'Réduire' }] },
]));
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (f) { if (f.isMinimized()) f.restore(); f.focus(); } });
  app.whenReady().then(() => {
    if (!site) { dialog.showErrorBox('Emerald', 'L’adresse du site manque dans cette version.'); return app.quit(); }
    session.defaultSession.setPermissionRequestHandler((_w, _p, ok) => ok(false)); menu(); ouvre(); if (S.compte()) surveille();
    app.on('activate', () => { if (!f) ouvre(); });
  });
  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
}
