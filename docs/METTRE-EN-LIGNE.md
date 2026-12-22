# Mettre Emerald en ligne gratuitement

Comme pour MySleep : Render (le site), Neon (les données), Brevo (les e-mails). Compte 20 minutes.

## 1. La base de données : Neon

1. Sur **neon.com**, crée un nouveau projet `emerald`, région **Frankfurt**. N'utilise pas la base de MySleep.
2. Clique **Connect** et copie l'adresse qui commence par `postgresql://`. C'est ta valeur `DATABASE_URL`.

Si le mot de passe est caché (`****`), clique **Show password** avant de copier.

Elle contient un mot de passe : colle-la seulement dans Render, jamais dans GitHub ni dans une conversation.

## 2. Les e-mails : Brevo

Ton compte Brevo de MySleep suffit. Crée une nouvelle clé (**SMTP et API**, puis **Clés API**).

- `BREVO_API_KEY` : cette clé (elle commence par `xkeysib-`)
- `MAIL_FROM` : la même adresse d'envoi que pour MySleep, déjà validée

Sans Brevo, le site marche, mais les codes s'affichent seulement dans l'onglet **Logs** de Render.

## 3. Le site : Render

1. Sur **render.com** : **New**, puis **Blueprint**, puis le dépôt `emerald`.
2. Colle les trois valeurs, puis **Apply**.
3. Après 2 à 3 minutes, l'adresse du site apparaît, du genre `https://emerald-xxxx.onrender.com`.

## 4. Les applis

1. Mets cette adresse dans `site.json`, à la racine du dépôt : `{ "adresse": "https://emerald-xxxx.onrender.com" }`
2. GitHub fabrique les applis tout seul (onglet **Actions**, environ 10 minutes).
3. Elles apparaissent sur la page **Installer** du site. Le dépôt doit être public pour que tout le monde puisse les télécharger.

### Facultatif : une clé fixe pour Android

Sans elle, chaque mise à jour de l'appli Android demande de désinstaller puis réinstaller (tes étoiles sont en ligne, rien n'est perdu). Avec elle, la mise à jour s'installe par-dessus.

```bash
keytool -genkeypair -keystore emerald.keystore -alias emerald -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=Emerald"
```

Dans GitHub, **Settings**, **Secrets and variables**, **Actions**, ajoute `ANDROID_KEYSTORE_B64` (le fichier en base64) et `ANDROID_KEYSTORE_PASSWORD`. Garde le fichier et son mot de passe en lieu sûr.

## Ce que « gratuit » veut dire

- Render endort le site après 15 minutes sans visite. La visite suivante attend environ une minute.
- Render offre 750 heures par mois **pour tous tes sites réunis**. MySleep et Emerald éveillés en permanence ensemble dépasseraient. N'ajoute donc pas de réveil automatique pour Emerald.
- Neon gratuit : 0,5 Go. Emerald limite chaque compte à 30 Mo et 8 000 étoiles.
- Brevo gratuit : 300 e-mails par jour, partagés avec MySleep.
- Applis Windows et Mac sans signature payante : un avertissement s'affiche à la première ouverture.
- iPhone : pas d'App Store (99 $ par an chez Apple). Emerald s'ajoute à l'écran d'accueil depuis Safari.
