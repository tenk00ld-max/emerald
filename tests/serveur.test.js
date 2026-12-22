const test = require('node:test'), A = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const R = path.join(__dirname, '..'), dir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'em-')), node = (f, input, coffre) => spawnSync('node', [path.join(R, f)], { input, encoding: 'utf8', env: { ...process.env, EMERALD_COFFRE: coffre } });
test('serveur : dialogue complet', () => {
  const d = dir(), q = (id, method, params) => JSON.stringify({ jsonrpc: '2.0', id, method, params }), call = (id, name, a) => q(id, 'tools/call', { name, arguments: a });
  const r = node('lib/serveur.js', [q(1, 'initialize', { protocolVersion: '2025-06-18' }), JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }), q(2, 'tools/list'), call(3, 'emerald_retiens', { titre: 'Été', texte: 'soleil', ou: 'A/B/C' }), call(4, 'emerald_lis', { etoiles: ['ete'] }), call(5, 'emerald_lis', {}), call(6, 'emerald_carte', { nimporte: 1 }), call(7, 'toString', {}), 'pas du json', q(8, 'inconnu')].join('\n') + '\n', d);
  const o = r.stdout.trim().split('\n').map(JSON.parse), id = i => o.find(x => x.id === i); A.equal(o.length, 9); A.equal(id(1).result.protocolVersion, '2025-06-18'); A.equal(id(2).result.tools.length, 8); A.match(id(4).result.content[0].text, /soleil/); A.ok(id(5).result.isError && id(6).result.isError); A.equal(id(7).error.code, -32602); A.equal(id(8).error.code, -32601); A.equal(r.stderr, '');
});
test('début : la carte arrive', () => { const j = JSON.parse(node('hooks/debut.js', '{}', dir()).stdout); A.match(j.hookSpecificOutput.additionalContext, /Carte :\nUnivers/); });
test('fin : rappelle après assez de travail, une seule fois, pas si déjà noté', () => {
  const d = dir(), t = path.join(d, 't.jsonl'), outil = n => JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', name: n, input: {} }] } }) + '\n', fin = (p = {}) => node('hooks/fin.js', JSON.stringify({ session_id: 's/1', transcript_path: t, ...p }), d).stdout;
  fs.writeFileSync(t, outil('Bash').repeat(5)); A.equal(fin(), ''); fs.appendFileSync(t, outil('Bash').repeat(8)); A.equal(fin({ stop_hook_active: true }), ''); A.equal(JSON.parse(fin()).decision, 'block'); A.equal(fin(), '');
  fs.appendFileSync(t, outil('Bash').repeat(20) + outil('mcp__plugin_emerald_coffre__emerald_retiens')); A.equal(fin(), ''); A.equal(node('hooks/fin.js', 'nul', d).status, 0);
});
