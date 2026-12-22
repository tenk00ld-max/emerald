'use strict';
// Base Postgres (Neon, gratuit). Render efface son disque à chaque redémarrage : rien n'est gardé ailleurs.
const { Pool } = require('pg');
const adresse = process.env.DATABASE_URL;
if (!adresse) { console.error('Il manque DATABASE_URL (l’adresse de la base Postgres). Voir docs/METTRE-EN-LIGNE.md'); process.exit(1); }
const u = new URL(adresse), locale = ['localhost', '127.0.0.1'].includes(u.hostname);
const liaison = u.searchParams.get('channel_binding') === 'require';
for (const k of ['sslmode', 'channel_binding', 'uselibpqcompat']) u.searchParams.delete(k);
const pool = new Pool({ connectionString: u.toString(), enableChannelBinding: liaison, max: 5, ssl: locale ? false : { rejectUnauthorized: true }, idleTimeoutMillis: 10000, connectionTimeoutMillis: 20000 });
pool.on('error', e => console.error('Base : connexion perdue (' + e.message + '), elle sera rouverte.'));

const TABLES = `
create table if not exists comptes (id uuid primary key default gen_random_uuid(), email text unique not null, pseudo text not null, mdp text not null, rev bigint not null default 0, cree timestamptz not null default now());
create unique index if not exists comptes_pseudo on comptes (lower(pseudo));
create table if not exists sessions (jeton text primary key, id uuid not null default gen_random_uuid(), compte uuid not null references comptes on delete cascade, genre text not null, nom text not null, cree timestamptz not null default now(), vu timestamptz not null default now(), expire timestamptz);
create index if not exists sessions_compte on sessions (compte);
create table if not exists codes (email text primary key, code text not null, essais int not null default 0, ticket text, expire timestamptz not null);
create table if not exists liaisons (code text primary key, secret text unique not null, nom text not null, compte uuid references comptes on delete cascade, expire timestamptz not null);
create table if not exists fichiers (compte uuid not null references comptes on delete cascade, chemin text not null, contenu text, rev bigint not null, maj timestamptz not null default now(), primary key (compte, chemin));
create index if not exists fichiers_rev on fichiers (compte, rev);
create unique index if not exists fichiers_casse on fichiers (compte, lower(chemin)) where contenu is not null;
create table if not exists corbeille (id bigint generated always as identity primary key, compte uuid not null references comptes on delete cascade, chemin text not null, contenu text not null, jete timestamptz not null default now());
create index if not exists corbeille_compte on corbeille (compte, chemin);`;
async function prepare() { // la base gratuite peut dormir : on insiste un peu
  for (let i = 1; ; i++) try { await pool.query(TABLES); return; } catch (e) { if (i >= 6) throw e; console.error('Base pas encore prête : ' + e.message); await new Promise(r => setTimeout(r, i * 2000)); }
}
async function transaction(f) {
  const c = await pool.connect(); let casse;
  try { await c.query('begin'); const r = await f(c); await c.query('commit'); return r; } catch (e) { try { await c.query('rollback'); } catch (x) { casse = x; } throw e; } finally { c.release(casse); }
}
async function nettoie() {
  await pool.query("delete from sessions where expire < now(); delete from codes where expire < now(); delete from liaisons where expire < now(); delete from corbeille where jete < now() - interval '30 days'");
}
module.exports = { pool, q: (t, p) => pool.query(t, p).then(r => r.rows), prepare, transaction, nettoie };
