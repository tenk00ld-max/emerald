{
const boite=document.getElementById('boite'),params=new URLSearchParams(location.search);let code=params.get('code')||'',email='',ticket='',pour='inscription';
function el(t,a={},...k){const e=document.createElement(t);for(const i in a){if(i==='on')e.onclick=a.on;else if(i in e)e[i]=a[i];else e.setAttribute(i,a[i])}e.append(...k.filter(x=>x!=null));return e}
async function api(u,corps){let r;try{r=await fetch(u,corps?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(corps)}:{})}catch{throw Error('Pas de connexion internet, ou le site se réveille. Réessaie dans un instant.')}const d=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(Error(d.erreur||'Le site ne répond pas. Réessaie dans un instant.'),{statut:r.status,code:d.code});return d}
const montre=(...k)=>{boite.replaceChildren(...k.filter(Boolean));boite.classList.remove('entre');void boite.offsetWidth;boite.classList.add('entre');boite.querySelector('input:not([type=checkbox])')?.focus({preventScroll:true})};
const champ=(nom,label,a={})=>el('label',{},label,el('input',{id:nom,name:nom,required:true,...a}));
const rester=()=>el('label',{className:'case'},el('input',{type:'checkbox',id:'rester',name:'rester',checked:true}),'Rester connecté sur cet appareil');
const lien=(t,f)=>el('button',{type:'button',className:'texte-bouton',on:f},t);
function formulaire(bouton,envoie,...champs){const al=el('p',{className:'alerte',hidden:true,role:'alert'}),b=el('button',{className:'bouton blanc'},bouton);
 const f=el('form',{onsubmit:async e=>{e.preventDefault();al.hidden=true;b.disabled=true;const lent=setTimeout(()=>b.textContent='Le site se réveille…',4000);const v=Object.fromEntries([...f.elements].filter(x=>x.name).map(x=>[x.name,x.type==='checkbox'?x.checked:x.value]));
  try{await envoie(v)}catch(x){if(x.code==='debut')return debut(x.message);al.textContent=x.message;al.hidden=false}finally{clearTimeout(lent);b.disabled=false;b.textContent=bouton}}},...champs,al,b);return f}
const entre=()=>{if(code)accueil();else location.href='/galaxie/'};

function connexion(message){montre(el('h1',{},'Connecte-toi'),message&&el('p',{className:'bien'},message),code&&el('p',{},'Pour relier ton PC, connecte-toi ou crée un compte.'),
 formulaire('Se connecter',async v=>{await api('/api/connexion',v);entre()},champ('qui','E-mail ou pseudo',{autocomplete:'username',autocapitalize:'none'}),champ('mdp','Mot de passe',{type:'password',autocomplete:'current-password'}),rester()),
 el('div',{className:'duo'},lien('Créer un compte',()=>{pour='inscription';debut()}),lien('Mot de passe oublié',()=>{pour='oubli';debut()})))}
function debut(message){montre(el('h1',{},pour==='oubli'?'Nouveau mot de passe':'Crée ton compte'),message&&el('p',{className:'alerte'},message),el('p',{},'On t’envoie un code à 6 chiffres pour vérifier ton adresse.'),
 formulaire('Recevoir le code',async v=>{email=v.email;const r=await api('/api/code',{email,pour});saisie(r.parti)},champ('email','Adresse e-mail',{type:'email',autocomplete:'email',value:email})),lien('J’ai déjà un compte',()=>connexion()))}
function saisie(parti){montre(el('h1',{},'Regarde tes e-mails'),el('p',{},parti?`Un message est parti vers ${email}. Il peut arriver dans les indésirables.`:'L’envoi d’e-mails n’est pas encore réglé sur ce site. Le code est affiché dans les journaux du serveur (Render, onglet Logs).'),
 formulaire('Continuer',async v=>{ticket=(await api('/api/code/verifie',{email,code:v.code})).ticket;fin()},champ('code','Code à 6 chiffres',{className:'code',inputMode:'numeric',autocomplete:'one-time-code',maxLength:7})),lien('Renvoyer un code',()=>debut()))}
function fin(){const n=pour==='inscription';montre(el('h1',{},n?'Dernière étape':'Choisis ton mot de passe'),
 formulaire(n?'Créer mon univers':'Enregistrer',async v=>{await api(n?'/api/inscription':'/api/motdepasse',{...v,email,ticket});entre()},n?champ('pseudo','Pseudo',{autocomplete:'username',minLength:3,maxLength:20,autocapitalize:'none'}):null,champ('mdp','Mot de passe',{type:'password',autocomplete:'new-password',minLength:10}),el('small',{},'10 caractères au moins, avec trois sortes : minuscules, majuscules, chiffres ou symboles.'),rester()))}

async function relie(){let l;try{l=await api('/api/liaisons/voir',{code})}catch(e){const m=e.message;code='';return accueil(m)}
 montre(el('h1',{},`Relier « ${l.nom} » ?`),el('p',{},'Cet ordinateur pourra lire et modifier ton univers en ligne. Accepte seulement si c’est toi qui viens de le demander, et si le même code est affiché là-bas.'),el('input',{className:'code',value:code.toUpperCase(),readOnly:true,'aria-label':'Code'}),
  formulaire('Oui, relier',async()=>{await api('/api/liaisons/accepte',{code});code='';history.replaceState(null,'','/compte');accueil(null,`« ${l.nom} » est relié. Ses étoiles arrivent dans quelques secondes.`)}),lien('Non, annuler',()=>{code='';history.replaceState(null,'','/compte');accueil()}))}
const quand=d=>{const j=Math.floor((Date.now()-new Date(d))/864e5);return j<1?'aujourd’hui':j<2?'hier':`il y a ${j} jours`};
async function accueil(alerte,bien){let m;try{m=await api('/api/moi')}catch(e){if(e.statut===401)return connexion();return montre(el('h1',{},'Le site se réveille'),el('p',{},e.message),el('button',{className:'bouton blanc',on:()=>accueil()},'Réessayer'))}
 if(code)return relie();boite.classList.add('grande');const pcs=m.appareils.filter(a=>a.genre==='appareil'),autres=m.appareils.filter(a=>a.genre==='site');
 const rang=a=>el('li',{},el('div',{},a.nom,el('small',{},a.id===m.session?'cet appareil':'vu '+quand(a.vu))),a.id===m.session?null:lien('Déconnecter',async e=>{e.target.disabled=true;try{await api('/api/appareils/retire',{id:a.id});accueil(null,`« ${a.nom} » est déconnecté.`)}catch(x){accueil(x.message)}}));
 const cor=el('ul',{className:'rangs'});const ouvreCor=async e=>{if(!e.target.open)return;try{const l=await api('/api/corbeille');cor.replaceChildren(...(l.length?l.map(x=>{const n=x.chemin.slice(0,-3).split('/');return el('li',{},el('div',{},n.at(-1),el('small',{},n.slice(0,-1).join(' / ')+', '+quand(x.jete))),lien('Restaurer',async b=>{b.target.disabled=true;const f=await api('/api/corbeille/'+x.id),r=await api('/api/coffre',{changements:[{chemin:f.chemin,contenu:f.contenu,base:0}]});b.target.replaceWith(r.acceptes.length?'Restaurée':'Impossible')}))}):[el('li',{},'La corbeille est vide.')]))}catch(x){cor.replaceChildren(el('li',{},x.message))}};
 montre(el('h1',{},'Salut '+m.pseudo),alerte&&el('p',{className:'alerte'},alerte),bien&&el('p',{className:'bien'},bien),el('p',{},m.email),
  el('div',{className:'boutons'},el('a',{className:'blanc',href:'/galaxie/'},'Ouvrir mon univers'),el('a',{className:'lueur',href:'/installer'},'Installer sur un appareil')),
  el('h2',{},'Ordinateurs reliés'),pcs.length?el('ul',{className:'rangs'},...pcs.map(rang)):el('p',{},'Aucun pour l’instant. La page Installer explique comment donner cette mémoire à Claude.'),
  el('details',{},el('summary',{},'J’ai un code à saisir'),formulaire('Vérifier',async v=>{code=v.code;await relie()},champ('code','Code affiché sur l’ordinateur',{className:'code',maxLength:9,autocapitalize:'characters',autocomplete:'off'}))),
  el('h2',{},'Appareils connectés'),el('ul',{className:'rangs'},...autres.map(rang)),
  el('details',{ontoggle:ouvreCor},el('summary',{},'Corbeille (30 jours)'),cor),
  el('details',{},el('summary',{},'Supprimer mon compte'),el('p',{},'Tout ce qui est en ligne sera effacé pour de bon. Les fichiers sur tes ordinateurs restent.'),formulaire('Supprimer définitivement',async v=>{await api('/api/compte/supprime',v);connexion('Ton compte est supprimé.')},champ('mdp','Ton mot de passe',{type:'password',autocomplete:'current-password'}))),
  el('div',{},lien('Se déconnecter',async()=>{await api('/api/deconnexion',{});boite.classList.remove('grande');connexion('À bientôt.')})));if(document.activeElement?.tagName==='INPUT')document.activeElement.blur()}
accueil();
}
