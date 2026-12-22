// Notes d'exemple. Une note = "titre|texte". [[Titre]] crée un lien vers une autre note.
const EXEMPLE = {n:'Mon univers',s:'dragon',d:'Toute ta mémoire. Chaque groupe de galaxies est un grand domaine de ta vie.',k:[
 {n:'Claude',s:'anneau',c:0,d:'Ce que Claude sait faire, ce qu’il a retenu et ce dont vous avez parlé.',k:[
  {n:'Outils',s:'spirale',c:0,d:'Les capacités que Claude peut utiliser : skills, serveurs MCP et commandes.',k:[
   {n:'Skills',s:'etoile',c:1,d:'Des modes d’emploi que Claude charge quand la tâche s’y prête.',k:[
    'caveman|Réponses très courtes, avec des mots simples. S’active avec « mode caveman », s’arrête avec « mode normal ». Voir [[Ton des réponses]].',
    'brainstorming|Pose des questions avant de construire, puis propose une direction. Va de pair avec [[writing-plans]].',
    'writing-plans|Transforme une idée validée en étapes de travail claires.',
    'frontend-design|Évite les interfaces banales : couleurs, typographie et mise en page choisies pour le sujet.',
    'superdesign|Crée et compare des maquettes sur un grand canevas. Demande un compte.',
    'paramotion|Fabrique des motion designs animés dans le style des vidéos de lancement. Utile pour [[Intro animée]].',
    'remotion|Crée des vidéos avec du code, puis les exporte en MP4.',
    'dataviz|Choisit le bon graphique et les bonnes couleurs pour des données.',
    'debugging|Cherche la cause d’un bug avant de proposer une correction.',
    'code-review|Relit les changements pour trouver les erreurs avant la mise en ligne.']},
   {n:'MCP',s:'fleur',c:3,d:'Les ponts entre Claude et d’autres services.',k:[
    'GitHub|Lire des dépôts, proposer des changements, suivre les demandes.',
    'Google Drive|Retrouver et lire des documents.',
    'Agenda|Voir les rendez-vous et les créneaux libres.',
    'Gmail|Chercher un message et préparer une réponse.',
    'Fichiers locaux|Donne accès à un dossier précis, comme un coffre Obsidian. Base de [[Lire le coffre]].',
    'Artifacts|Publier une page web privée, comme celle-ci.',
    'Claude Docs|Écrire et modifier des documents à plusieurs.',
    'Slack|Lire un canal et résumer une discussion.']},
   {n:'Commandes',s:'lune',c:2,d:'Les raccourcis à taper pour aller plus vite.',k:[
    '/init|Crée un fichier CLAUDE.md qui décrit le projet.',
    '/code-review|Lance la relecture des changements. Voir [[code-review]].',
    '/simplify|Allège le code sans changer ce qu’il fait.',
    '/loop|Répète une tâche à intervalle régulier.',
    '/config|Change le thème, le modèle et les réglages.',
    '/fast|Active les réponses plus rapides.']}]},
  {n:'Mémoire',s:'coeur',c:2,d:'Ce que Claude doit retenir d’une conversation à l’autre.',k:[
   {n:'Préférences',s:'coeur',c:2,d:'Comment tu aimes travailler avec Claude.',k:[
    'Langue|Toujours répondre en français.',
    'Ton des réponses|Simple et clair, sans jargon. Le style [[caveman]] est trop court pour les explications.',
    'Style visuel|Galaxie, verre liquide, belles transitions. Voir [[Verre liquide]].',
    'Prototype d’abord|Montrer quelque chose à essayer avant de construire la version complète.',
    'Une question à la fois|Ne pas poser une liste de dix questions.',
    'Rien effacer sans accord|Toujours demander avant de supprimer une note ou un fichier.',
    'Exemples concrets|Expliquer avec un exemple plutôt qu’avec une définition.']},
   {n:'Décisions',s:'infini',c:0,d:'Les choix déjà faits, pour ne pas les rediscuter.',k:[
    'Nom du projet|Le projet s’appelle Emerald.',
    'Compléter Obsidian|L’outil s’ajoute à Obsidian et ne le remplace pas.',
    'Cinq niveaux|Univers, groupe, galaxie, constellation, étoile. Détail dans [[Un dossier par niveau]].',
    'Fichiers Markdown|Les notes restent de simples fichiers, lisibles partout.',
    'Web puis logiciel|La version web vient en premier, le logiciel ensuite.',
    'Sans compte au début|La première version est pour une seule personne.',
    'Clés jamais affichées|Les mots de passe et clés d’accès ne sont pas copiés dans les notes.']}]},
  {n:'Conversations',s:'infini',c:3,d:'Les résumés des échanges passés.',k:[
   {n:'Résumés',s:'papillon',c:3,d:'Une étoile par conversation importante.',k:[
    'Découverte d’Obsidian|Explication des coffres, des liens et de la vue en graphe.',
    'Idée de l’univers|Naissance des constellations, galaxies et groupes. Mène à [[Cinq niveaux]].',
    'Choix du style|Verre liquide et ciel profond. Lié à [[Style visuel]].',
    'Limites d’Obsidian|Ce qu’on peut refaire et ce qu’on laisse aux plugins existants.',
    'Mémoire de Claude|Claude ne sait que ce qui est écrit dans les notes et qu’il relit.',
    'Premier prototype|Tester le zoom et les formes avec des notes d’exemple.']},
   {n:'Questions ouvertes',s:'anneau',c:4,d:'Ce qui reste à décider.',k:[
    'Quel logo ?|Une pierre taillée pour l’instant, à confirmer.',
    'Partage à plusieurs ?|Faut-il inviter d’autres personnes dans un univers ?',
    'Son spatial ?|Une ambiance sonore pendant le voyage, à essayer.',
    'Version téléphone ?|Le site suffit-il, ou faut-il une vraie application ?',
    'Combien d’étoiles ?|À partir de combien de notes faut-il regrouper davantage ?']}]}]},
 {n:'Projets',s:'jaguar',c:1,d:'Tout ce qui est en construction.',k:[
  {n:'MySleep',s:'lune',c:1,d:'Accéder à son PC ou à son téléphone depuis Chrome.',k:[
   {n:'Design MySleep',s:'lune',c:1,d:'La direction visuelle du site.',k:[
    'Verre liquide|Surfaces translucides, reflets sur les bords, flou derrière les panneaux.',
    'Console portable|L’accueil montre une console rétro avec un écran LCD.',
    'Titres en pixels|La police Pixelify Sans pour les titres.',
    'Lumière de la souris|Un halo suit le curseur sur toute la page.',
    'Transitions à ressort|Les éléments dépassent un peu leur place puis reviennent.',
    'Quatre accents|Rêve, aurore, menthe et or.',
    'Jour et nuit|Un interrupteur change le thème du site.']},
   {n:'Sécurité',s:'fleur',c:4,d:'Ce qui protège les comptes et les appareils.',k:[
    'Double authentification|Un code en plus du mot de passe à la connexion.',
    'Aucun port ouvert|L’agent se connecte lui-même, sans toucher à la box.',
    'Compte Google|Connexion possible avec Google ou une adresse e-mail.',
    'Appareils autorisés|Garder la liste des appareils et pouvoir en retirer un.',
    'Alertes de connexion|Idée : prévenir quand un nouvel appareil se connecte.']}]},
  {n:'Emerald',s:'spirale',c:3,d:'Le projet que tu es en train d’explorer.',k:[
   {n:'Fonctions',s:'etoile',c:3,d:'Ce que l’outil doit savoir faire.',k:[
    'Zoom continu|De l’univers entier jusqu’à une seule note.',
    'Formes au choix|Une forme toute faite ou un dessin à la main.',
    'Lire le coffre|Ouvrir le même dossier qu’Obsidian. Passe par [[Fichiers locaux]].',
    'Fiches de résumé|Une fiche par niveau pour guider Claude.',
    'Suivre Claude|Voir s’allumer les étoiles qu’il consulte.',
    'Remplissage auto|Créer les étoiles [[brainstorming]], [[GitHub]] et les autres d’après ce qui est installé.',
    'Liens suggérés|Repérer les notes qui parlent du même sujet.',
    'Journal de mémoire|Garder, corriger ou effacer chaque souvenir.']},
   {n:'Technique',s:'anneau',c:0,d:'Comment ce sera construit.',k:[
    'Un dossier par niveau|Univers, groupes, galaxies et constellations sont des dossiers.',
    'Même base web et logiciel|Un seul code, emballé ensuite pour ordinateur.',
    'Synchronisation|Le point le plus délicat : deux modifications en même temps.',
    'Serveur MCP|Le pont qui laissera Claude lire et écrire les notes.',
    'Recherche par le sens|Trouver une note même sans le mot exact.']}]},
  {n:'Vidéos',s:'papillon',c:2,d:'Animations et montages.',k:[
   {n:'Motion design',s:'infini',c:2,d:'Idées d’animations à fabriquer.',k:[
    'Intro animée|Un logo qui se forme avec des étoiles.',
    'Vidéo de lancement|Trente secondes pour présenter le projet. Avec [[remotion]].',
    'Format vertical|Une version pour les téléphones.',
    'Sous-titres|Texte animé, synchronisé avec la voix.',
    'Musique libre|Garder une liste de morceaux utilisables.']}]}]},
 {n:'Vie perso',s:'phenix',c:4,d:'Le quotidien, les loisirs et les envies.',k:[
  {n:'Quotidien',s:'fleur',c:4,d:'La vie de tous les jours.',k:[
   {n:'Recettes',s:'coeur',c:1,d:'Les plats à refaire ou à essayer.',k:[
    'Pâtes au citron|Citron, parmesan, poivre et un peu d’eau de cuisson.',
    'Curry de pois chiches|Lait de coco, tomates, épices. Prêt en trente minutes.',
    'Crêpes|250 g de farine, 4 œufs, 50 cl de lait. Laisser reposer.',
    'Pizza maison|Pâte préparée la veille, four très chaud.',
    'Salade d’été|Tomates, pêches, mozzarella et basilic.',
    'Cookies|Sortir du four encore mous au centre.']},
   {n:'Sport',s:'infini',c:3,d:'Bouger régulièrement.',k:[
    'Course du dimanche|Trente minutes à un rythme où l’on peut parler.',
    'Étirements|Dix minutes le soir. Aide aussi à dormir.',
    'Renforcement|Pompes, squats et gainage, trois séries.',
    'Vélo|Repérer un parcours calme près de l’eau.',
    'Repos|Garder au moins un jour sans rien.']}]},
  {n:'Loisirs',s:'etoile',c:1,d:'Ce qui fait plaisir.',k:[
   {n:'Films',s:'etoile',c:2,d:'À voir ou à revoir.',k:[
    'Interstellar|Pour l’espace, le temps et la musique.',
    'Le Voyage de Chihiro|Un monde caché plein de détails.',
    'Dune|Pour les décors immenses.',
    'Spider-Verse|Référence d’animation pour [[Motion design]].',
    'WALL·E|Presque sans paroles au début, et pourtant très clair.',
    'Gravity|À voir sur un grand écran.']},
   {n:'Jeux',s:'papillon',c:0,d:'Les mondes à explorer.',k:[
    'Outer Wilds|Explorer un petit système solaire et relier les indices.',
    'Zelda|Se perdre, puis trouver mieux que ce qu’on cherchait.',
    'Minecraft|Construire sans plan.',
    'Hollow Knight|Une carte qui se dévoile peu à peu.',
    'Celeste|Difficile, mais jamais injuste.']}]},
  {n:'Voyages',s:'anneau',c:3,d:'Les endroits à découvrir.',k:[
   {n:'Envies',s:'lune',c:3,d:'La liste des destinations rêvées.',k:[
    'Islande|Aurores boréales, cascades et sources chaudes.',
    'Japon|Tokyo, Kyoto et un village de montagne.',
    'Désert d’Atacama|L’un des meilleurs ciels du monde pour voir les étoiles.',
    'Écosse|Les îles, la pluie et les châteaux.',
    'Norvège|Les fjords en train.']}]}]}]};
