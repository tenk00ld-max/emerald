{
const el=(t,a={},...k)=>{const e=document.createElement(t);for(const i in a){if(i in e)e[i]=a[i];else e.setAttribute(i,a[i])}e.append(...k.filter(x=>x!=null&&x!==false));return e};
const ico=d=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS(s.namespaceURI,'path');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');p.setAttribute('d',d);s.append(p);return s};
const ua=navigator.userAgent,pomme=/iPhone|iPad/.test(ua)||/Mac/.test(ua)&&navigator.maxTouchPoints>1,moi=pomme?'apple':/Android/.test(ua)?'android':/Windows/.test(ua)?'windows':/Mac/.test(ua)?'mac':'linux';
const ECRAN='M3 5h18v11H3zM8 20h8M12 16v4',TEL='M8 2.500h8a1.500 1.500 0 0 1 1.500 1.500v16a1.500 1.500 0 0 1-1.500 1.500H8A1.500 1.500 0 0 1 6.500 20V4A1.500 1.500 0 0 1 8 2.500zM11 18.500h2',PORT='M5 5h14v10H5zM2.500 19h19L19 15H5z';
const A={
 windows:{n:'Windows',i:ECRAN,d:'Windows 10 et 11.',b:[['windows','Télécharger pour Windows']],e:['Ouvre le fichier téléchargé.','Windows peut afficher un écran bleu, car l’appli n’a pas de signature payante : clique « Informations complémentaires », puis « Exécuter quand même ».']},
 mac:{n:'Mac',i:PORT,d:'Puces Apple et Intel, avec un macOS récent.',b:[['mac','Télécharger pour Mac']],e:['Ouvre le fichier, puis glisse Emerald dans Applications.','Au premier lancement, macOS le bloque, car l’appli n’a pas de signature payante : va dans Réglages Système, Confidentialité et sécurité, puis « Ouvrir quand même ».']},
 linux:{n:'Linux',i:PORT,d:'AppImage pour toutes les distributions, ou .deb pour Ubuntu et Debian.',b:[['linux','AppImage'],['debian','Fichier .deb']],e:['AppImage : clic droit, Propriétés, autorise l’exécution, puis ouvre-le.','.deb : ouvre-le avec ta logithèque.']},
 android:{n:'Android',i:TEL,d:'Téléphones et tablettes, Android 8 ou plus récent.',b:[['android','Télécharger pour Android']],e:['Ouvre le fichier téléchargé.','Android demande d’autoriser ton navigateur à installer des applis : accepte, puis reviens en arrière et installe.']},
 apple:{n:'iPhone et iPad',i:TEL,d:'Pas de téléchargement : Emerald s’ajoute depuis Safari et s’ouvre comme une appli.',b:[],e:['Ouvre cette page dans Safari.','Touche le bouton Partager (le carré avec une flèche).','Choisis « Sur l’écran d’accueil », puis Ajouter.']}};
const Mo=n=>n<1e6?'moins de 1 Mo':Math.round(n/1e6)+' Mo';
function dessine(applis){const ordre=[moi,...Object.keys(A).filter(k=>k!==moi)];
 document.getElementById('applis').replaceChildren(...ordre.map(k=>{const a=A[k],m=k===moi,dispo=a.b.filter(([q])=>applis?.[q]);
  const bs=a.b.length?el('div',{className:'boutons'},...(dispo.length?dispo.map(([q,t],i)=>el('a',{className:i?'lueur':'blanc',href:'/telecharger/'+q},t+(applis[q].taille?' · '+Mo(applis[q].taille):''))):[el('p',{},applis?'Bientôt disponible.':'Recherche de la dernière version…')])):null;
  return el('article',{className:'appli'+(m?' mien':'')},ico(a.i),el('div',{},el('h2',{},a.n),el('p',{},(m?'C’est ton appareil. ':'')+a.d)),bs,el('div',{className:'suite'},el('ol',{},...a.e.map(x=>el('li',{},x)))))}));
}
function commande(t){const b=el('button',{type:'button'},'Copier');b.onclick=async()=>{try{await navigator.clipboard.writeText(t);b.textContent='Copié'}catch{b.textContent='Sélectionne le texte'}setTimeout(()=>b.textContent='Copier',2000)};return el('div',{className:'commande'},el('code',{},t),b)}
function etapes(depot){const E=[['Ajoute Emerald à Claude Code',...(depot?[commande('/plugin marketplace add '+depot),commande('/plugin install emerald@emerald')]:[el('p',{},'Les commandes s’afficheront ici dès que le site sera relié à son dépôt GitHub.')])],
 ['Demande-lui de se relier à ton compte',el('p',{},'Redémarre Claude Code, puis dis-lui :'),commande('Relie ma mémoire Emerald à '+location.origin)],
 ['Accepte sur cette page',el('p',{},'Claude te donne un lien et un code. Tu l’ouvres, tu vérifies que le code est le même, tu acceptes. Tes étoiles arrivent toutes seules.')]];
 document.getElementById('etapes').replaceChildren(...E.map(([t,...k])=>el('li',{},el('h3',{},t),...k)))}
dessine();etapes();
fetch('/api/applis').then(r=>r.json()).then(d=>{dessine(d.applis);etapes(d.depot)}).catch(()=>dessine({}));
// Si le navigateur sait installer le site comme une appli, on le propose en plus.
addEventListener('beforeinstallprompt',e=>{e.preventDefault();const z=document.querySelector('.mien .boutons');if(!z)return;const b=el('button',{type:'button',className:'bouton lueur'},'Installer sans télécharger');b.onclick=()=>e.prompt();z.append(b)});
if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
}
