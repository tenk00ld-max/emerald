'use strict';
const test = require('node:test'), assert = require('node:assert'), { lisAdresse } = require('../src/adresse');
const bonne = 'postgresql://moi:Secret42@ep-x.eu-central-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';
test('l’adresse Neon est comprise quelle que soit la façon de la coller', () => {
  for (const v of [bonne, ` ${bonne}\n`, `'${bonne}'`, `psql '${bonne}'`, `psql "${bonne}"`, `DATABASE_URL=${bonne}`, `DATABASE_URL="${bonne}"`]) assert.equal(lisAdresse(v).href, bonne);
});
test('une mauvaise valeur donne une explication, jamais le mot de passe', () => {
  for (const [v, attendu] of [[undefined, /vide/], ['  ', /vide/], ['https://console.neon.tech/app', /postgresql:\/\//], ['postgresql://moi:****@ep-x.neon.tech/neondb', /caché/], ['postgresql://moi:Secret42@ep-x:port/neondb', /incomplète/]])
    assert.throws(() => lisAdresse(v), e => attendu.test(e.message) && !e.message.includes('Secret42'));
});
