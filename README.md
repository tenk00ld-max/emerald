# Emerald

La mémoire permanente de Claude, rangée en univers d'étoiles. Claude y lit et y écrit lui-même.

| Dossier | Contenu |
|---|---|
| racine, `lib`, `outils`, `hooks`, `skills` | le plugin Claude Code et le coffre sur PC |
| `server`, `web` | le site : comptes, synchronisation, galaxie 3D ([mise en ligne](docs/METTRE-EN-LIGNE.md)) |
| `desktop`, `android` | les applis Windows, Mac, Linux et Android |

## Le coffre sur PC

Tout est en fichiers Markdown dans un dossier de ton PC. Rien ne part sur Internet tant que tu ne relies pas ce PC à un compte. Ce que Claude lit dans le coffre fait partie de sa conversation, comme n'importe quel fichier.

## Installer

Il faut [Claude Code](https://code.claude.com) et [Node.js](https://nodejs.org) 18 ou plus récent. Décompresse ce dossier à un endroit où il restera, ouvre un terminal **dans ce dossier**, puis :

```bash
claude plugin marketplace add ./
```

```bash
claude plugin install emerald@emerald
```

Relance Claude Code. Le coffre est créé dans `Emerald`, dans ton dossier personnel. La première fois que Claude utilise un outil d'Emerald, choisis « ne plus demander ».

Pour mettre le coffre ailleurs, par exemple dans un coffre Obsidian existant (rien n'y est modifié au départ) :

```bash
node outils/emerald.js dossier "C:/Users/toi/Documents/MonCoffre"
```

## Utiliser

Travaille normalement. Claude reçoit la carte au début de chaque session, note ce qu'il apprend, et te le dit en une ligne. Tu peux aussi dire « retiens ça », « qu'est-ce que tu sais sur… » ou « fais le ménage ».

Dans Obsidian : « Ouvrir un dossier comme coffre », puis choisis le dossier `Emerald`.

En ligne de commande : `node outils/emerald.js carte`, `cherche`, `lis`, `menage`, `corbeille`, `restaure`.

## Relier à un compte

Dis à Claude « Relie ma mémoire Emerald à https://… » avec l'adresse de ton site, ou :

```bash
node outils/emerald.js connexion https://adresse-de-ton-site
```

Les étoiles privées et celles qui contiennent un mot de passe ou une clé restent sur le PC. `sync` force une synchronisation, `deconnexion` coupe le lien.

## Rangement

```
Emerald/                     univers
  Projets/                   groupe
    Boréal/                  galaxie
      Technique/             constellation
        Choix du framework.md   étoile
        _fiche.md            résumé, forme, couleur, privé
  .emerald/                  corbeille et anciennes versions
```

`prive: true` dans une fiche marque tout le dossier comme privé : il n'est jamais envoyé en ligne. Claude, sur ton PC, peut toujours le lire.

## Tester

```bash
npm test
```

Le serveur se teste avec une base Postgres vide, qui sera effacée : `DATABASE_URL=postgresql://… npm test` dans `server`.
