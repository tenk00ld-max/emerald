'use strict';
// Fin de réponse : après assez de travail sans rien noter, demande une fois à Claude ce qui mérite d'être retenu.
const fs = require('fs'), path = require('path'), { Coffre } = require('../lib/coffre');
const SEUIL = 12;
try {
  const e = JSON.parse(fs.readFileSync(0, 'utf8')); if (e.stop_hook_active || e.permission_mode === 'plan' || !e.transcript_path) process.exit(0);
  const c = new Coffre(), dir = path.join(c.racine, '.emerald', 'sessions'), f = path.join(dir, String(e.session_id).replace(/[^\w-]/g, '') + '.json');
  let debut = 0; try { debut = JSON.parse(fs.readFileSync(f, 'utf8')).octet; } catch {}
  const t = fs.readFileSync(e.transcript_path); if (debut > t.length) debut = 0; let pts = 0;
  for (const l of t.subarray(debut).toString('utf8').split('\n')) {
    let m; try { m = JSON.parse(l); } catch { continue; } if (m.isSidechain || m.isMeta) continue; const k = m.message?.content;
    if (m.type === 'user' && (typeof k === 'string' || k?.some?.(x => x.type === 'text'))) pts += 2;
    if (m.type === 'assistant' && Array.isArray(k)) for (const x of k) if (x.type === 'tool_use') { if (/emerald_retiens$/.test(x.name)) pts = 0; else if (!/emerald_/.test(x.name)) pts++; }
  }
  if (pts < SEUIL) process.exit(0);
  fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(f, JSON.stringify({ octet: t.length }));
  for (const x of fs.readdirSync(dir)) { const a = path.join(dir, x); if (Date.now() - fs.statSync(a).mtimeMs > 30 * 864e5) fs.rmSync(a); }
  process.stdout.write(JSON.stringify({ decision: 'block', reason: 'Emerald : avant de t’arrêter, as-tu appris quelque chose de durable depuis ta dernière note (préférence, décision et sa raison, avancée d’un projet, skill, exemple de design, erreur à éviter) ? Si oui, note-le avec emerald_retiens, puis dis en une ligne ce que tu as retenu. Sinon, termine sans rien ajouter. Ne répète pas ta réponse précédente.' }));
} catch { process.exit(0); }
