# Emerald : décisions

- **But** : un lieu où Claude note seul ce qu'il apprend (projets, skills, exemples de design, préférences) et le retrouve vite. L'humain regarde, corrige, partage.
- **Niveaux** : univers, groupe, galaxie, constellation, étoile. Un dossier par niveau, une note Markdown par étoile, compatible Obsidian.
- **Choix** : coffre sur le PC, copie synchronisée en ligne, compte sur le site pour récupérer son univers.
- **Écartés** : dépôt GitHub (trop compliqué pour le grand public) ; chiffrement de bout en bout (rend difficiles recherche, partage et accès de Claude dans le cloud).
- **Privé** : les galaxies privées ne quittent jamais le PC. Mots de passe et clés refusés dès l'écriture.
- **Partage et fusion** : doublons signalés, l'humain tranche les conflits, un coffre reçu arrive en quarantaine.
- **Style** : fond presque noir, verre liquide, caméra 3D, animaux en étoiles (dragon, jaguar...), ambiance Émeraude.

## Étapes

1. Coffre sur PC et plugin Claude Code (fait, version 0.1)
2. Compte et synchronisation (fait, version 0.2)
3. Galaxie du site branchée sur le vrai univers (fait, version 0.2)
4. Applis Windows, Mac, Linux, Android, et écran d'accueil sur iPhone (fait, version 0.2)
5. Partage et fusion

## Choix techniques (à corriger si besoin)

- Plugin Claude Code : serveur MCP pour les outils, un déclencheur au début (carte), un à la fin (rappel de noter, après environ 12 actions sans note).
- Node.js sans dépendance. Écriture en deux temps avec verrou, 20 anciennes versions par étoile, suppression vers une corbeille.

- Serveur : Express et Postgres. Chaque compte a un numéro qui augmente à chaque changement ; les appareils demandent ce qui a changé depuis le leur.
- Conflit : les deux versions sont gardées, l'une devient « Titre (autre version date) ».
- Privé : filtré sur le PC avant l'envoi, puis refusé une deuxième fois par le serveur. Une galaxie qui devient privée est effacée du site, corbeille comprise.
- Disparition de plus de la moitié des étoiles d'un PC : la synchro s'arrête au lieu de tout supprimer en ligne.
- Applis d'ordinateur : Electron, pour surveiller le dossier du coffre. Android : une fenêtre web native. iPhone : écran d'accueil.
