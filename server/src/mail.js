'use strict';
// E-mails par l'API de Brevo (Render gratuit bloque l'envoi classique). Sans clé : le code s'affiche dans les journaux du serveur.
const cle = process.env.BREVO_API_KEY, de = process.env.MAIL_FROM, actif = Boolean(cle && de);
async function envoie(a, sujet, lignes, code) {
  if (!actif) { console.log(`[e-mail non configuré] ${sujet}`); return false; }
  const html = `<div style="font-family:Arial,sans-serif;background:#000;color:#fff;padding:32px;border-radius:16px"><p style="font-size:20px;letter-spacing:6px;color:#00e08a">EMERALD</p>${lignes.map(l => `<p>${l}</p>`).join('')}${code ? `<p style="font-size:34px;letter-spacing:10px">${code}</p>` : ''}</div>`;
  const r = await fetch('https://api.brevo.com/v3/smtp/email', { method: 'POST', headers: { 'api-key': cle, 'content-type': 'application/json' }, signal: AbortSignal.timeout(15000), body: JSON.stringify({ sender: { name: 'Emerald', email: de }, to: [{ email: a }], subject: sujet, htmlContent: html, textContent: lignes.join('\n\n') + (code ? '\n\n' + code : '') }) });
  if (!r.ok) throw new Error('Brevo : ' + r.status + ' ' + (await r.text()).slice(0, 200));
  return true;
}
module.exports = { actif, envoie };
