{
const $=i=>document.getElementById(i),NOMS=['Univers','Groupe','Galaxie','Constellation','Étoile'],PLUR=['','groupes de galaxies','galaxies','constellations','étoiles'],SING=['','groupe de galaxies','galaxie','constellation','étoile'];
const compte=(n,niv)=>n+' '+(n>1?PLUR:SING)[niv];
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches,petit=()=>innerWidth<=760;
const lis=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const norme=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,' ');
function el(t,a={},...k){const e=document.createElement(t);for(const i in a){if(i==='on')e.onclick=a.on;else if(i==='c')e.style.setProperty('--c',a.c);else if(i in e&&i!=='list')e[i]=a[i];else e.setAttribute(i,a[i])}e.append(...k);return e}

/* ---------- Ambiances : les accents de MySleep, étendus à tout le ciel ---------- */
const MOODS={
 emeraude:{n:'Émeraude',a:'#b8ffe0',c:['#3fe0a0','#c8f58a','#4fc8e8','#f3e3a0','#9fb4ff'],ciel:['#02100b','#0d6b4c','#125a72']},
 reve:{n:'Rêve',a:'#f2e7a6',c:['#8f9dff','#f7dc8c','#ff94c2','#6fd6f0','#86e6b4'],ciel:['#070918','#3b46a8','#8a3f78']},
 aurore:{n:'Aurore',a:'#ffb3d3',c:['#ff8fc0','#ffc48a','#b79bff','#7ee0e6','#ff8f8f'],ciel:['#10071a','#8c2f6c','#2c5a9c']},
 menthe:{n:'Menthe',a:'#a4f0c4',c:['#7debb2','#d8f090','#78c8ff','#5fe3dc','#f5e6a0'],ciel:['#04110f','#14665a','#1d4a86']},
 or:{n:'Or',a:'#ffd25e',c:['#ffc65c','#ff9b63','#ff7d7d','#ffe9b0','#9fc2ff'],ciel:['#120a07','#8a4a1c','#6d2436']}};
let mood='emeraude',ciel=null,fond=.06;

/* ---------- Données ---------- */
const CLE='univers-notes-1';let ids=0,racine,notes=[],noeuds=[];
function monte(d,niv,parent){
 if(typeof d==='string'){const i=d.indexOf('|');d={n:d.slice(0,i),t:d.slice(i+1)}}
 const o={id:ids++,n:d.n,niv,parent,ox:0,oy:0,oz:0,or:.1,tx:0,ty:0,tz:0,tr:.1,la:0,lum:0,src:d.src,virtuel:d.virtuel};
 if(niv===4){o.t=d.t||'';o.c=null;o.epingle=d.epingle??d.src?.epingle}else{o.s=d.s;o.pts=d.pts;o.c=d.c??0;o.d=d.d||'';o.k=(d.k||[]).map(x=>monte(x,niv+1,o))}
 return o}
const extrait=o=>o.niv===4?{n:o.n,t:o.t,src:o.src,epingle:o.epingle}:{n:o.n,s:o.s,pts:o.pts,c:o.c,d:o.d,src:o.src,virtuel:o.virtuel,k:o.k.map(extrait)};
let minuteur,envoi=null,encore=false;const L=EnLigne;
const prefs=()=>{try{localStorage.setItem(CLE,JSON.stringify(L.actif||!charge.pret?{...JSON.parse(localStorage.getItem(CLE)||'{}'),v:2,mood,fond}:{v:2,mood,fond,racine:extrait(racine)}))}catch{}};
const garde=()=>{clearTimeout(minuteur);if(L.actif)statut('Enregistrement…');minuteur=setTimeout(sauve,L.actif?900:250)};
async function sauve(){clearTimeout(minuteur);minuteur=0;prefs();if(!L.actif)return;if(envoi){encore=true;return envoi}
 envoi=(async()=>{try{const b=await L.pousse(racine);statut('À jour');if(b?.conflits.length){recharge();toast('Cette note a aussi changé ailleurs : les deux versions sont gardées.')}if(b?.refus.length)toast('Pas enregistré en ligne : '+b.refus[0].chemin.split('/').pop().replace('.md','')+' '+b.refus[0].raison+'.')}
  catch(e){if(e.statut===401)location.href='/compte';statut('Hors connexion. Nouvel essai bientôt.');minuteur=setTimeout(sauve,8000)}})();await envoi;envoi=null;if(encore){encore=false;return sauve()}}
function statut(t){L.etat=t;const e=$('statut');if(e)e.textContent=t}
addEventListener('pagehide',prefs);addEventListener('beforeunload',e=>{if(L.actif&&(envoi||minuteur))e.preventDefault()});
const forme=o=>contour(o.s,o.pts);
function range(o,direct){ // place les enfants sur la forme du parent
 const p=places(forme(o),o.k.length);let m=9;
 for(let i=0;i<p.length;i++)for(let j=0;j<i;j++)m=Math.min(m,Math.hypot(p[i][0]-p[j][0],p[i][1]-p[j][1],p[i][3]-p[j][3]));
 const r=o.niv===3?.06:Math.min(forme(o).animal?.21:.4,m*.47);
 o.k.forEach((e,i)=>{e.tx=p[i][0];e.ty=p[i][1];e.trait=p[i][2];e.tz=p[i][3];e.tr=r;if(direct){e.ox=e.tx;e.oy=e.ty;e.oz=e.tz;e.or=r}})}
function indexe(){notes=[];noeuds=[];(function v(o){if(o.niv===4)notes.push(o);else{noeuds.push(o);o.k.forEach(v)}})(racine);
 const par=new Map(notes.map(o=>[norme(o.n),o]));noeuds.forEach(o=>par.has(norme(o.n))||par.set(norme(o.n),o));
 notes.forEach(o=>{o.liens=new Set;o.deg=0});
 notes.forEach(o=>{for(const m of o.t.matchAll(/\[\[([^\]]+)\]\]/g)){const c=par.get(norme(m[1].trim()));if(c&&c!==o){o.liens.add(c);if(c.liens)c.liens.add(o)}}});
 notes.forEach(o=>o.deg=o.liens.size)}
function charge(d){racine=monte(d,0,null);racine.or=1;indexe();noeuds.forEach(o=>{range(o,true);Rendu.poussiere(o,forme(o))});charge.pret=true}
const cheminDe=o=>ancetres(o).slice(1).map(x=>x.n).join('/');
function recharge(){ // remonte l'univers après un changement venu d'ailleurs, sans bouger la caméra
 const vieux=new Map([...noeuds,...notes].map(o=>[cheminDe(o),o])),ou=cheminDe(foyer);racine=monte(L.arbre(),0,null);racine.or=1;indexe();
 noeuds.forEach(o=>{const v=vieux.get(cheminDe(o));range(o,true);if(v?.nuage){o.nuage=v.nuage;o.rgb=v.rgb;if(v.s!==o.s||JSON.stringify(v.pts)!==JSON.stringify(o.pts))Rendu.poussiere(o,forme(o))}else Rendu.poussiere(o,forme(o))});
 for(const o of[...noeuds,...notes]){const v=vieux.get(cheminDe(o));if(v&&o.parent){o.ox=v.ox;o.oy=v.oy;o.oz=v.oz;o.or=v.or}else if(o.parent)o.or=0}
 pose(racine,0,0,0,1000);stop();phares.clear();survol=null;foyer=null;const p=ou.split('/');let o=racine;for(const x of ou?p:[]){const e=o.k?.find(e=>e.n===x);if(!e)break;o=e}choisit(o)}
const occupe=()=>$('contenu').contains(document.activeElement)&&/INPUT|TEXTAREA/.test(document.activeElement.tagName);let attente=null;
async function nouvelles(d){try{if(envoi||minuteur)await sauve();if(L.changements(racine).length)return;const{change,neufs}=await L.tire();if(!change)return;const fini=()=>{attente=null;recharge();
  if(neufs.length){const vise=neufs.map(([c])=>notes.find(o=>cheminDe(o)===c.slice(0,-3))).filter(Boolean);vise.forEach(o=>{phares.set(o,1);phares.set(o.parent,1)});setTimeout(()=>vise.forEach(o=>{phares.delete(o);phares.delete(o.parent)}),5000);
   if(vise[0])toast((d.de?d.de+' : ':'')+(neufs.length>1?neufs.length+' étoiles nouvelles ou modifiées':neufs[0][1]?'« '+vise[0].n+' » complétée':'nouvelle étoile « '+vise[0].n+' »'),()=>va(vise[0]),'Voir')}};
 if(occupe()){attente=fini;$('contenu').addEventListener('focusout',()=>setTimeout(()=>{if(attente&&!occupe()){const f=attente;L.changements(racine).length?sauve().then(f):f()}},60),{once:true})}else fini()}catch{statut('Hors connexion')}}
// Noms valables comme noms de fichiers, et uniques dans leur dossier
function nomLibre(p,v,moi){let n;try{n=Texte.nomSur(v)}catch{n='Sans nom'}const pris=x=>p&&p.k.some(e=>e!==moi&&e.n.toLowerCase()===x.toLowerCase());if(!pris(n))return n;for(let i=2;;i++)if(!pris(n+' '+i))return n+' '+i}
function renomme(o,v){const av=o.n,n=nomLibre(o.parent,v,o);if(n===av)return;o.n=n;if(o.niv===4)for(const x of notes)x.t=x.t.replace(Texte.LIEN,(m,l,f)=>norme(Texte.cible(l))===norme(av)?`[[${n}${f}]]`:m);indexe();garde()}
function pose(o,x,y,z,r){o.x=x;o.y=y;o.z=z;o.r=r;if(o.k)for(const e of o.k){const v=calme?1:.075;e.ox+=(e.tx-e.ox)*v;e.oy+=(e.ty-e.oy)*v;e.oz+=(e.tz-e.oz)*v;e.or+=(e.tr-e.or)*v;pose(e,x+e.ox*r,y+e.oy*r,z+e.oz*r,e.or*r)}}
const couleur=o=>MOODS[mood].c[(o.niv===4?o.parent:o).c%5];
const ancetres=o=>{const a=[];for(;o;o=o.parent)a.unshift(o);return a};

/* ---------- Caméra ---------- */
let W=1,H=1,vue={x:0,y:0,m:500},but=null;const cam={x:0,y:0,z:0,w:2500,a:-.5,b:.2}; // a : tour, b : hauteur
let foyer,vol=null,elan=[0,0],zv=0,zp=[0,0],souris=[0,0],par=[0,0],survol=null;
const FOCALE=1.4;
const angle=o=>o.niv===4?{a:cam.a,b:cam.b}:forme(o).animal?{a:.5,b:.16}:o.s==='spirale'&&o.niv<3?{a:-.35,b:.8}:o.niv===3?{a:-.2,b:.1}:{a:-.4,b:.2};
const cadre=o=>({x:o.x,y:o.y,z:o.z,w:o.niv===4?o.parent.r/2.1:o.r*(forme(o).animal?1.8:o.niv?2.25:2.05),...angle(o)});
let M=[1,0,0,0,1,0,0,0,1]; // colonnes : axes x, y, z du monde vus par la caméra
function oriente(){const a=cam.a+par[0]*.05,b=cam.b+par[1]*.04,c=Math.cos(a),s=Math.sin(a),d=Math.cos(b),e=Math.sin(b);M=[c,e*s,-d*s,0,d,e,s,-e*c,d*c]}
const ech=()=>vue.m/cam.w;
const versCam=o=>{const D=cam.w*FOCALE,x=(o.x-cam.x)/D,y=(o.y-cam.y)/D,z=(o.z-cam.z)/D;return[M[0]*x+M[3]*y+M[6]*z,M[1]*x+M[4]*y+M[7]*z,M[2]*x+M[5]*y+M[8]*z]};
const ecran=o=>{const v=versCam(o),z=1+v[2];if(z<.06)return[-1e6,-1e6,0,0,v];const s=vue.m*FOCALE/z;return[v[0]*s+vue.x,v[1]*s+vue.y,o.r*ech()/z,ech()/z,v]};
const deplace=(dx,dy,dz=0)=>{cam.x+=M[0]*dx+M[1]*dy+M[2]*dz;cam.y+=M[3]*dx+M[4]*dy+M[5]*dz;cam.z+=M[6]*dx+M[7]*dy+M[8]*dz};
// Trajectoire de zoom de van Wijk et Nuij : recule, traverse, puis plonge.
function trajet(a,b){const q=1.25,dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,d2=dx*dx+dy*dy+dz*dz,d=Math.sqrt(d2);
 if(d<1e-6*a.w){const S=Math.abs(Math.log(b.w/a.w))/q;return{S,f:t=>({x:b.x,y:b.y,z:b.z,w:a.w*(b.w/a.w)**t})}}
 const b0=(b.w**2-a.w**2+q**4*d2)/(2*a.w*q*q*d),b1=(b.w**2-a.w**2-q**4*d2)/(2*b.w*q*q*d),r0=Math.asinh(-b0),r1=Math.asinh(-b1),S=(r1-r0)/q;
 return{S,f:t=>{const s=t*S,u=a.w/(q*q*d)*(Math.cosh(r0)*Math.tanh(q*s+r0)-Math.sinh(r0));return{x:a.x+u*dx,y:a.y+u*dy,z:a.z+u*dz,w:a.w*Math.cosh(r0)/Math.cosh(q*s+r0)}}}}
function va(o,duree){zv=0;elan=[0,0];const c=cadre(o);choisit(o);
 if(calme){Object.assign(cam,c);vol=null;return Promise.resolve()}
 const j=trajet({...cam},c),a0=cam.a,b0=cam.b,da=Math.atan2(Math.sin(c.a-a0),Math.cos(c.a-a0)),db=c.b-b0;vol?.fin();
 return new Promise(fin=>vol={f:t=>({...j.f(t),a:a0+da*t,b:b0+db*t}),t0:performance.now(),d:duree||Math.max(900,Math.min(2600,Math.abs(j.S)*620)),fin})}
const stop=()=>{if(vol){const v=vol;vol=null;v.fin()}};
const proche=(x,y)=>{if(foyer.niv>2||cam.w>foyer.r*1.2)return null;const d=o=>{const p=ecran(o);return Math.hypot(p[0]-x,p[1]-y)};return foyer.k.reduce((a,b)=>!a||d(b)<d(a)?b:a,null)};
function zoom(x,y,f){const mini=racine.r*2.900;
 if(f>1&&foyer.niv<3)f=Math.max(1,Math.min(f,cam.w/(foyer.r*.3))); // ne pas se perdre dans le vide
 const v=Math.max(racine.r*.0012,Math.min(mini,cam.w/f)),g=cam.w/v,o=g>1?touche(x,y,true)||proche(x,y):null;
 if(o){const k=1-1/g;for(const i of['x','y','z'])cam[i]+=(o[i]-cam[i])*Math.min(1,k*1.25)} // on plonge vers ce qui est sous le curseur
 else{const k=(1/ech())*(1-1/g);deplace((x-vue.x)*k,(y-vue.y)*k);if(g<1&&foyer.parent)for(const i of['x','y','z'])cam[i]+=(foyer.parent[i]-cam[i])*(1-g)*.5}
 cam.w=v}
function cherche(){ // quel élément remplit l'écran ?
 let o=racine;for(;;){if(o.niv===3){const r=o.r*ech();let m=null,d=vue.m*.3;if(r>vue.m*(foyer.niv===4?1.35:1.650))for(const e of o.k){const p=ecran(e),q=Math.hypot(p[0]-vue.x,p[1]-vue.y);if(q<d){d=q;m=e}}return m||o}
  const e=o.k.find(e=>{return e.r/cam.w>.27&&Math.hypot(e.x-cam.x,e.y-cam.y,e.z-cam.z)<e.r*1.1});if(!e)return o;o=e}}

/* ---------- Image ---------- */
const ui=$('ui'),x2=ui.getContext('2d');
function taille(){W=innerWidth;H=innerHeight;const d=Math.min(2,devicePixelRatio||1);ui.width=W*d;ui.height=H*d;x2.setTransform(d,0,0,d,0,0);Rendu.taille(W,H);cible(but===null)}
function cible(net){const pl=$('panneau').classList.contains('plie'),bu=$('bulle').hidden?0:$('bulle').offsetHeight+10;let w=W,h=H-150-bu*.8,y=H/2-14-bu*.5;
 if(petit()){const f=pl?76:H*.46+8;document.documentElement.style.setProperty('--feuille',f+'px');h=H-f-150-bu*.8;y=70+(H-f-150-bu)/2}else if(!pl)w=W-364;
 document.body.classList.toggle('large',pl);but={x:w/2,y,m:Math.max(150,Math.min(w-40,h))};if(net)vue={...but}}
let phares=new Map; // étoiles et nuages allumés par Claude ou la recherche
function image(ms){
 const t=ms/1e3;for(const i in vue)vue[i]+=(but[i]-vue[i])*(calme?1:.09);
 pose(racine,0,0,0,1000);
 if(vol){const v=vol,q=Math.min(1,(ms-v.t0)/v.d),e=q<.5?4*q**3:1-(2-2*q)**3/2;Object.assign(cam,v.f(e));if(q>=1){vol=null;v.fin()}}
 else{if(Math.abs(zv)>1e-4){zoom(zp[0],zp[1],Math.exp(zv*.16));zv*=.84}
  if(!doigts.size&&(elan[0]||elan[1])){const s=ech();if(glisse)deplace(-elan[0]/s,-elan[1]/s);else tourne(elan[0],elan[1]);elan=elan.map(v=>Math.abs(v)<.05?0:v*.93)}
  let bx=0,by=0,bz=0;for(const c of touches){bx+=(c==='KeyD'||c==='ArrowRight')-(c==='KeyA'||c==='ArrowLeft');bz+=(c==='KeyW'||c==='ArrowUp')-(c==='KeyS'||c==='ArrowDown');by+=(c==='KeyQ')-(c==='KeyE')}
  pas3=pas3.map((v,i)=>v+([bx,by,bz][i]-v)*.12);if(pas3.some(v=>Math.abs(v)>.002)){const k=cam.w*.014;deplace(pas3[0]*k,pas3[1]*k,pas3[2]*k);repos=ms}
  const L=Math.hypot(cam.x,cam.y,cam.z)/(racine.r*1.4);if(L>1)for(const i of['x','y','z'])cam[i]/=L;
  if(!calme&&!doigts.size&&foyer.niv<3&&ms-repos>2500)cam.a+=Math.cos(ms/7000)*.0011;
  const f=cherche();if(f!==foyer&&!scene)choisit(f)}
 for(const i of[0,1])par[i]+=((calme?0:souris[i])-par[i])*.05;
 oriente();const z=Math.log2(2500/cam.w),but3=MOODS[mood].ciel.map(hex);
 ciel=ciel?ciel.map((v,i)=>v.map((n,j)=>n+(but3[i][j]-n)*.04)):but3;
 const D3=cam.w*FOCALE;Rendu.ciel({M,O:[vue.x,vue.y],S:vue.m*FOCALE},calme?0:t,z,ciel,fond);
 x2.clearRect(0,0,W,H);
 const dedans=(p,r)=>p[0]+r>0&&p[0]-r<W&&p[1]+r>0&&p[1]-r<H,etiq=[];
 for(const o of noeuds){const p=ecran(o),r=p[2];o.lum+=((phares.get(o)||(o===survol?.5:0))-o.lum)*.1;if(!dedans(p,r*1.4))continue;
  o.rgb=(o.rgb||hex(couleur(o))).map((v,i)=>v+(hex(couleur(o))[i]-v)*.06);
  const q=r/vue.m,A=o.rgb,B=o.parent?o.parent.rgb||A:A.map(v=>v*.7),force=(forme(o).animal?[1.75,1.6,1.5,.7]:[.7,.8,.85,.5])[o.niv],a=lis(2,14,r)*(1-lis(.8,2.6,q)*.93)*force*(1+o.lum*1.4);
  if(o.niv>0)Rendu.astre(p[0],p[1],r*(o.niv===2?1.15:1.35),A,(o.niv===2?.3:.08)*(1-lis(.35,1.1,q)*.75)*lis(1,8,r)*(1+o.lum*2),0,t,0);
  if(o.niv===2)Rendu.astre(p[0],p[1],r*.34,[1,.95,.88],.6*(1-lis(.3,.9,q)),0,t,0);
  Rendu.nuage(o,p[4],o.r/D3,r,a,A,B,t,calme);
  if(o.niv&&o.niv<=foyer.niv+1&&o!==foyer)etiq.push([o,p[0],p[1]+r*(o.niv===3?1:.98)+6,(1-lis(.5,.75,q))*lis(16,34,r),o.niv===1?18:16]);
  if(o.niv===3&&r>26){ // lignes de la constellation
   const n=o.k.length,f=forme(o).ferme,al=lis(26,90,r)*(1-lis(1.2,2.6,q)*.6);x2.lineWidth=1.2;x2.strokeStyle=couleur(o);
   for(let i=0;i<n;i++){const u=o.k[i],v=o.k[(i+1)%n];if(i===n-1&&(!f||n<3)||u.trait!==v.trait)continue;const a1=ecran(u),b1=ecran(v),L=Math.hypot(b1[0]-a1[0],b1[1]-a1[1]),g=Math.min(L*.3,ecran(u)[2]*.55+3),dx=(b1[0]-a1[0])/L,dy=(b1[1]-a1[1])/L;if(L<g*2||L>5e4)continue;
    x2.globalAlpha=al*.55;x2.beginPath();x2.moveTo(a1[0]+dx*g,a1[1]+dy*g);x2.lineTo(b1[0]-dx*g,b1[1]-dy*g);x2.stroke();
    if(!calme){const w=((t*.22+i*.37)%1.600);if(w<1){x2.globalAlpha=al*Math.sin(w*Math.PI);x2.fillStyle='#fff';x2.beginPath();x2.arc(a1[0]+dx*(g+w*(L-2*g)),a1[1]+dy*(g+w*(L-2*g)),1.600,0,TAU);x2.fill()}}}}}
 for(const o of notes){const p=ecran(o),rc=o.parent.r*p[3];o.lum+=((phares.get(o)||(o===survol?.6:0))-o.lum)*.12;
  const mag=.8+Math.min(.6,o.deg*.15),r=Math.max(1.8+o.lum*9,rc*.15*mag*(1+o.lum*.7));if(rc<9&&o.lum<.05||!dedans(p,r))continue;
  const c=hex(couleur(o)).map(v=>v*.88+.12),pu=calme?1:1+.12*Math.sin(t*1.3+o.id*2.1);
  Rendu.astre(p[0],p[1],r*(o===foyer?1.25:1),c,lis(5,45,rc)*pu*1.35*(1+o.lum),lis(40,90,r),calme?1:t,1);
  if(foyer.niv>=3&&rc>vue.m*.28&&o!==foyer)etiq.push([o,p[0],p[1]+Math.min(r*.42,40)+6,o.parent===(foyer.niv===4?foyer.parent:foyer)?1:.0,14])}
 // liens de la note ouverte
 if(foyer.niv===4){const a=ecran(foyer);for(const o of foyer.liens){const b=ecran(o);if(b[0]<-1e5)continue;const mx=(a[0]+b[0])/2-(b[1]-a[1])*.18,my=(a[1]+b[1])/2+(b[0]-a[0])*.18;x2.globalAlpha=.75;x2.strokeStyle=MOODS[mood].a;x2.lineWidth=1.500;x2.setLineDash([2,9]);x2.lineCap='round';x2.lineDashOffset=calme?0:-t*22;x2.beginPath();x2.moveTo(a[0],a[1]);x2.quadraticCurveTo(mx,my,b[0],b[1]);x2.stroke();x2.setLineDash([])}}
 for(const[o,v]of phares){if(v<1)continue;const p=ecran(o),r=o.niv===4?20:p[2]*.9;for(const k of[0,.5]){const q=calme?.5:(t*.7+k)%1;x2.globalAlpha=(1-q)*.8;x2.strokeStyle=MOODS[mood].a;x2.lineWidth=1.500;x2.beginPath();x2.arc(p[0],p[1],r*(.75+q*.5),0,TAU);x2.stroke()}}
 // noms, sans chevauchement
 const pris=[];x2.textAlign='center';x2.textBaseline='top';x2.lineJoin='round';const vus=new Set;
 etiq.sort((a,b)=>(b[0]===survol)-(a[0]===survol)||a[0].niv-b[0].niv||b[0].la-a[0].la);
 for(const[o,x,y,a,c]of etiq){x2.font=(c>15?'500 ':'')+c+'px '+(c>15?'Geist':'Geist')+',sans-serif';const w=x2.measureText(o.n).width/2+5;
  const libre=!pris.some(q=>x-w<q[1]&&x+w>q[0]&&y<q[3]&&y+c+4>q[2]);if(libre&&a>.05)pris.push([x-w,x+w,y,y+c+4]);
  vus.add(o);o.la+=((libre?a:0)-o.la)*(calme?1:.14);if(o.la<.02)continue;x2.globalAlpha=o.la;x2.lineWidth=4;x2.strokeStyle='rgb(7 9 24 / .75)';x2.strokeText(o.n,x,y);x2.fillStyle='#eef0fc';x2.fillText(o.n,x,y)}
 for(const o of[...noeuds,...notes])if(!vus.has(o))o.la*=.8;
 x2.globalAlpha=1;requestAnimationFrame(image)}

/* ---------- Gestes ---------- */
const doigts=new Map;let bouge=0,ecart=0;
let glisse=false,repos=0,pas3=[0,0,0];const touches=new Set;
function tourne(dx,dy){cam.a-=dx*.0055;cam.b=Math.max(-1.45,Math.min(1.45,cam.b+dy*.0055))}
function touche(x,y,large){let m=null,d=26;
 if(foyer.niv>=3)for(const o of notes){const p=ecran(o);if(o.parent!==(foyer.niv===4?foyer.parent:foyer))continue;const q=Math.hypot(p[0]-x,p[1]-y)-Math.min(60,p[2]*.35);if(q<d){d=q;m=o}}
 if(m||large&&foyer.niv>=3)return m;
 for(const o of noeuds){if(o.niv>foyer.niv+1||o===foyer)continue;const p=ecran(o);if(p[2]>12&&Math.hypot(p[0]-x,p[1]-y)<p[2]*(large?1.3:1.05)&&(!m||o.niv>m.niv||o.niv===m.niv&&p[4][2]<ecran(m)[4][2])&&!ancetres(foyer).includes(o))m=o}
 return m}
ui.addEventListener('pointerdown',e=>{ui.setPointerCapture(e.pointerId);aide();if(!doigts.size)glisse=mode==='glisse'||e.button===2||e.button===1||e.shiftKey;doigts.set(e.pointerId,[e.clientX,e.clientY]);if(doigts.size===1)bouge=0;else bouge=99;stop();arrete();elan=[0,0];zv=0;ecart=0;ferme()});
ui.addEventListener('pointermove',e=>{const p=doigts.get(e.pointerId);
 if(!p){survol=touche(e.clientX,e.clientY);ui.classList.toggle('vise',!!survol);return}
 const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;bouge+=Math.abs(dx)+Math.abs(dy);if(bouge<5)return;ui.classList.add('tire');
 const s=ech(),n=doigts.size;repos=performance.now();if(n>1||glisse)deplace(-dx/s/n,-dy/s/n);else tourne(dx,dy);elan=n>1?[0,0]:[elan[0]*.5+dx*.5,elan[1]*.5+dy*.5];
 if(n===2){const[a,b]=[...doigts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(ecart)zoom((a[0]+b[0])/2,(a[1]+b[1])/2,d/ecart);ecart=d}});
const leve=e=>{if(!doigts.delete(e.pointerId))return;ecart=0;ui.classList.remove('tire');if(e.type==='pointerup'&&e.button===0&&bouge<5){const o=touche(e.clientX,e.clientY);if(o)va(o)}};
ui.addEventListener('pointerup',leve);ui.addEventListener('pointercancel',leve);ui.addEventListener('pointerleave',()=>survol=null);
ui.addEventListener('contextmenu',e=>e.preventDefault());
ui.addEventListener('wheel',e=>{e.preventDefault();aide();repos=performance.now();stop();arrete();zp=[e.clientX,e.clientY];zv=Math.max(-1.2,Math.min(1.2,zv-e.deltaY*(e.deltaMode?.03:e.ctrlKey?.012:.0016)))},{passive:false});
ui.addEventListener('keydown',e=>{if(e.key==='+'||e.key==='='||e.key==='-'){stop();zp=[vue.x,vue.y];zv=e.key==='-'?-.6:.6}});
const saisie=e=>/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey;
addEventListener('keydown',e=>{if(!saisie(e)&&/^(Key[WASDQE]|Arrow\w+)$/.test(e.code)&&$('dessin').hidden){if(e.target!==ui&&e.code[0]==='A'&&$('contenu').contains(e.target))return;touches.add(e.code);stop();arrete();aide();e.preventDefault()}});
addEventListener('keyup',e=>touches.delete(e.code));addEventListener('blur',()=>touches.clear());
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();ouvre('chercher')}
 if(e.key==='Escape'){if(!$('dessin').hidden)$('dessin').hidden=true;else if(!$('bulle').hidden)ferme();else if(foyer.parent)va(foyer.parent)}});
window.retour=()=>{if(!$('dessin').hidden)$('dessin').hidden=true;else if(!$('bulle').hidden)ferme();else if(petit()&&!$('panneau').classList.contains('plie'))plie(true);else if(foyer?.parent)va(foyer.parent);else return false;return true}; // touche Retour d'Android
const verres=[...document.querySelectorAll('.verre')];
addEventListener('pointermove',e=>{souris=[e.clientX/W*2-1,e.clientY/H*2-1];if(e.pointerType==='touch')return;for(const v of verres){if(v.hidden)continue;const r=v.getBoundingClientRect();v.style.setProperty('--mx',e.clientX-r.left+'px');v.style.setProperty('--my',e.clientY-r.top+'px')}});

let mode='tourne';$('mode').onclick=()=>{mode=mode==='tourne'?'glisse':'tourne';$('mode').setAttribute('aria-pressed',mode==='glisse');$('mode').querySelector('span').textContent=mode==='glisse'?'Glisser déplace':'Glisser tourne'};
function aide(){$('aide').hidden=true}
if(matchMedia('(pointer:coarse)').matches)$('aide').textContent='Un doigt pour tourner, deux doigts pour zoomer et te déplacer.';

/* ---------- Panneau ---------- */
function choisit(o){if(o===foyer)return;foyer=o;chemin();panneau()}
const logo=el('a',{id:'logo',href:'/','aria-label':'Emerald, accueil'});logo.innerHTML='<svg viewBox="0 0 24 24"><path d="M8 2h8l6 6-3 3-4.500-4.500h-5L5 11 2 8zM22 11v5l-6 6H8l-6-6v-5l5 5 2.500 2.500h5L17 16z"/></svg>';
function chemin(){$('chemin').replaceChildren(logo,...ancetres(foyer).map(o=>el('button',{on:()=>{arrete();va(o)}},o.n)));$('chemin').scrollLeft=9999;
 [...$('niveaux').children].forEach((b,i)=>{b.className=i===foyer.niv?'ici':'';b.setAttribute('aria-current',i===foyer.niv)});$('moins').disabled=!foyer.parent;$('plus').disabled=!foyer.k?.length}
const ligne=(o,txt)=>el('button',{on:()=>{arrete();va(o)},onmouseenter:()=>survol=o,onmouseleave:()=>survol=null},el('b',{c:couleur(o)}),el('span',{},o.n),txt?el('small',{},txt):'');
const total=o=>o.niv===4?1:o.k.reduce((s,e)=>s+total(e),0);
function panneau(){const o=foyer,z=$('contenu'),k=[];z.scrollTop=0;
 k.push(el('input',{className:'titre',id:'nom',value:o.n,maxLength:60,'aria-label':'Nom',autocomplete:'off',disabled:!!o.virtuel,readOnly:L.actif&&!o.niv,oninput:e=>{ajuste(e.target);$('chemin').lastChild.textContent=e.target.value},onkeydown:e=>{if(e.key==='Enter')e.target.blur()},onchange:e=>{if(o.niv)renomme(o,e.target.value);else{o.n=e.target.value||'Mon univers';garde()}e.target.value=o.n;chemin()}}));
 if(o.niv===4){
  const liens=el('div',{});const maj=()=>liens.replaceChildren(...(o.liens.size?[el('h2',{},'Reliée à'),el('div',{className:'liste'},...[...o.liens].map(x=>ligne(x,x.parent.n)))]:[el('p',{className:'gris'},'Écris [[titre d’une autre note]] pour créer un lien.')]));
  const i=o.parent.k.indexOf(o),n=o.parent.k.length,corps=el('div',{});
  const edite=()=>{const z=el('textarea',{id:'texte',value:o.t,'aria-label':'Texte de la note',oninput:e=>{o.t=e.target.value;indexe();maj();garde()}});corps.replaceChildren(z,el('div',{className:'rang'},el('button',{className:'fort',on:lit},'Terminé')));z.style.height=Math.min(420,Math.max(150,z.scrollHeight))+'px';return z};
  const lit=()=>{if(!o.t.trim())return edite();corps.replaceChildren(markdown(o.t,(c,t)=>{const x=[...notes,...noeuds].find(e=>norme(e.n)===norme(Texte.cible(c)));return x?el('button',{className:'lien',on:()=>va(x)},t):el('span',{className:'gris'},t)}),el('div',{className:'rang'},el('button',{on:()=>edite().focus()},'Modifier'),el('button',{'aria-pressed':!!o.epingle,on:e=>{o.epingle=!o.epingle;e.target.setAttribute('aria-pressed',o.epingle);e.target.textContent=o.epingle?'Épinglée':'Épingler';garde()},title:'Claude lit les étoiles épinglées au début de chaque conversation'},o.epingle?'Épinglée':'Épingler')))};lit();
  k.push(el('p',{className:'gris'},'Étoile de '+o.parent.n+(o.src?.maj?', mise à jour le '+o.src.maj.split('-').reverse().join('/'):'')),corps,liens,
   el('div',{className:'rang'},el('button',{on:()=>va(o.parent.k[(i+n-1)%n]),disabled:n<2},'Précédente'),el('button',{on:()=>va(o.parent.k[(i+1)%n]),disabled:n<2},'Suivante')),
   deplacer(o),el('div',{className:'rang'},el('button',{on:()=>supprime(o)},'Supprimer la note')));maj()
 }else{
  k.push(el('p',{className:'gris'},NOMS[o.niv]+(o.niv===1?' de galaxies':'')+' : '+compte(o.k.length,o.niv+1)+(o.niv<3?', '+compte(total(o),4):'')),o.virtuel?el('p',{},o.d):el('textarea',{id:'resume',className:'resume',value:o.d,rows:2,placeholder:'Une phrase : ce qu’on trouve ici','aria-label':'Résumé',oninput:e=>{o.d=e.target.value.trim();garde()}}));
  const neuf=['Nouveau groupe','Nouvelle galaxie','Nouvelle constellation','Nouvelle étoile'][o.niv];if(!o.virtuel)k.push(el('form',{className:'rang',onsubmit:e=>{e.preventDefault();const v=e.target.elements.neuve.value.trim();if(v)ajoute(o,v)}},el('input',{className:'champ',id:'neuve',placeholder:neuf,maxLength:60,'aria-label':neuf,autocomplete:'off'}),el('button',{className:'fort'},'Ajouter')));
  const f=el('div',{id:'formes'}),g=el('div',{id:'animaux'}),c=el('div',{id:'couleurs'});
  const coche=()=>{[...f.children,...g.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===o.s));[...c.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===o.c%5))};
  const ico=d=>{const n=document.createElementNS('http://www.w3.org/2000/svg','svg'),q=document.createElementNS(n.namespaceURI,'path');n.setAttribute('viewBox','0 0 24 24');q.setAttribute('d',d);n.append(q);return n};
  for(const n in FORMES)f.append(el('button',{'data-f':n,on:()=>{change(o,n);coche();va(o)}},ico(vignette(contour(n))),FORMES[n][0]));
  for(const n in ANIMAUX){const i=el('i');i.style.webkitMaskImage=i.style.maskImage=`url(${apercu(n)})`;g.append(el('button',{'data-f':n,on:()=>{change(o,n);coche();va(o)}},i,ANIMAUX[n][0]))}
  f.append(el('button',{'data-f':'dessin',on:()=>dessine(o)},ico(o.pts?vignette(contour('dessin',o.pts)):'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3'),'Dessiner'));
  MOODS[mood].c.forEach((h,i)=>c.append(el('button',{c:h,'aria-label':'Couleur '+(i+1),on:()=>{o.c=i;coche();garde()}})));coche();
  if(!o.virtuel)k.push(el('h2',{},'Animaux en 3D'),g,el('h2',{},'Formes'),f);if(o.niv&&!o.virtuel)k.push(el('h2',{},'Couleur'),c);
  k.push(el('h2',{},o.niv===3?'Ses étoiles':'À l’intérieur'),el('div',{className:'liste'},...o.k.map(e=>ligne(e,e.niv<4?compte(total(e),4):''))));
  if(o.niv&&!o.virtuel)k.push(deplacer(o),el('div',{className:'rang'},el('button',{on:()=>supprime(o)},'Supprimer '+['','ce groupe','cette galaxie','cette constellation'][o.niv])));
  if(!o.niv&&L.actif)k.push(el('p',{className:'gris',id:'statut',style:'margin-top:16px'},L.etat),el('p',{className:'gris'},'Les galaxies privées restent sur ton PC : elles n’apparaissent pas ici.'));
  if(!o.niv&&!L.actif)k.push(el('p',{className:'gris',style:'margin-top:16px'},'Univers d’exemple. Tes changements restent dans ce navigateur. ',el('a',{href:'/compte'},'Crée ton compte'),' pour avoir le tien.'),el('div',{className:'rang'},el('button',{on:()=>{const av={mood,racine:extrait(racine)};charge(EXEMPLE);foyer=null;choisit(racine);garde();toast('Univers remis à zéro.',()=>{charge(av.racine);foyer=null;choisit(racine);garde()})}},'Remettre les exemples')))}
 z.replaceChildren(...k);ajuste($('nom'))}
function ajuste(i){i.style.fontSize='';const f=parseFloat(getComputedStyle(i).fontSize);if(i.scrollWidth>i.clientWidth)i.style.fontSize=Math.max(16,f*i.clientWidth/i.scrollWidth*.97)+'px'}
function change(o,s,pts){o.s=s;if(pts)o.pts=pts;range(o);Rendu.poussiere(o,forme(o));garde()}
function ajoute(p,titre){const n=p.niv+1,F=['spirale','fleur','etoile','coeur','infini','papillon','lune'],e=monte(n===4?{n:nomLibre(p,titre),t:''}:{n:nomLibre(p,titre),s:n===1?Object.keys(ANIMAUX)[p.k.length%6]:F[p.k.length%7],c:p.k.length%5,d:'',k:[]},n,p);
 p.k.push(e);indexe();range(p);e.or=0;if(e.k){range(e,true);Rendu.poussiere(e,forme(e))}garde();pose(racine,0,0,0,1000);phares.set(e,1);foyer=null;choisit(p);$('neuve')?.focus({preventScroll:true});setTimeout(()=>phares.delete(e),2200);toast('« '+e.n+' » ajoutée.',()=>{if(!p.k.includes(e))return;p.k.splice(p.k.indexOf(e),1);indexe();range(p);foyer=null;va(p);garde()})}
function supprime(o){const p=o.parent,i=p.k.indexOf(o),n=o.k?total(o):0;p.k.splice(i,1);indexe();range(p);va(p);garde();toast('« '+o.n+' » supprimée'+(n?' avec '+compte(n,4):'')+'.',()=>{const q=racine.k.length&&ancetres(p)[0]===racine?p:null;if(!q)return toast('Trop tard, mais elle est dans la corbeille de ton compte.');q.k.splice(i,0,o);indexe();range(q);foyer=null;va(o);garde()})}
function deplacer(o){ // liste des endroits possibles
 const l=noeuds.filter(x=>x.niv===o.niv-1&&!x.virtuel);if(l.length<2)return'';const s=el('select',{className:'champ','aria-label':'Ranger dans',onchange:()=>{const p=l[s.value],v=o.parent;if(p===v)return;v.k.splice(v.k.indexOf(o),1);if(v.virtuel&&!v.k.length)v.parent.k.splice(v.parent.k.indexOf(v),1);o.n=nomLibre(p,o.n);o.parent=p;p.k.push(o);indexe();range(v.parent&&v.virtuel&&!v.k.length?v.parent:v);range(p);garde();pose(racine,0,0,0,1000);foyer=null;va(o)}},...l.map((x,i)=>el('option',{value:i,selected:x===o.parent},ancetres(x).slice(1).map(y=>y.n).join(' / ')||x.n)));
 if(o.parent.virtuel)s.prepend(el('option',{value:'',selected:true,disabled:true},'Choisis un endroit'));return el('label',{className:'ranger'},el('span',{className:'gris'},'Rangée dans'),s)}
let tt;function toast(m,annule,mot='Annuler'){const b=$('toast');b.replaceChildren(el('span',{},m),annule?el('button',{on:()=>{b.hidden=true;annule()}},mot):'');b.hidden=false;clearTimeout(tt);tt=setTimeout(()=>b.hidden=true,6000)}
$('plier').onclick=()=>plie(!$('panneau').classList.contains('plie'));
function plie(v){$('panneau').classList.toggle('plie',v);$('plier').setAttribute('aria-expanded',!v);$('plier').setAttribute('aria-label',v?'Ouvrir les détails':'Replier les détails');cible()}

/* ---------- Dock ---------- */
NOMS.forEach((n,i)=>$('niveaux').append(el('button',{'aria-label':n,title:n,style:`--t:${15-i*2.200}px`,on:()=>{arrete();let o=foyer;while(o.niv>i)o=o.parent;while(o.niv<i&&o.k.length)o=o.k[0];va(o)}},el('span',{},n))));
$('moins').onclick=()=>{arrete();foyer.parent&&va(foyer.parent)};$('plus').onclick=()=>{arrete();foyer.k?.length&&va(foyer.k[0])};
document.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>b.getAttribute('aria-expanded')==='true'?(arrete(),ferme()):ouvre(b.dataset.b));
function ferme(){if($('bulle').hidden)return;$('bulle').hidden=true;phares.clear();document.querySelectorAll('[data-b]').forEach(b=>b.setAttribute('aria-expanded',false))}
function trouve(q){const VIDES='quel quelle quels quelles est que qui les des une dans pour avec mon mes ton tes son sur pas comment plus etre veux voulais fait faire peut quoi ete par ses aux'.split(' '),m=norme(q).split(/[^a-z0-9]+/).filter(w=>w.length>2&&!VIDES.includes(w)).map(w=>w.length>4?w.replace(/s$/,''):w);if(!m.length)return[];
 return notes.map(o=>{const a=norme(o.n),b=norme(o.t),c=norme(ancetres(o.parent).slice(1).map(x=>x.n).join(' '));return[o,m.reduce((s,w)=>s+(a.includes(w)?3:0)+(b.includes(w)?1.500:0)+(c.includes(w)?1:0),0)]}).filter(r=>r[1]).sort((a,b)=>b[1]-a[1]).map(r=>r[0])}
function ouvre(n){arrete();ferme();if(petit())plie(true);const b=$('bulle');b.hidden=false;document.querySelector(`[data-b=${n}]`).setAttribute('aria-expanded',true);
 if(n==='chercher'){const l=el('div',{className:'liste'}),i=el('input',{className:'champ',id:'q',type:'search',placeholder:'Chercher parmi '+notes.length+' notes','aria-label':'Chercher une note',autocomplete:'off',oninput:()=>{const r=trouve(i.value).slice(0,6);phares.clear();trouve(i.value).forEach(o=>phares.set(o,.9));l.replaceChildren(...(r.length?r.map(o=>ligne(o,o.parent.n)):i.value.trim().length>2?[el('p',{className:'gris'},'Aucune note trouvée. Essaie un autre mot.')]:[]))},onkeydown:e=>{if(e.key==='Enter')l.querySelector('button')?.click()}});
  b.replaceChildren(i,l);i.focus({preventScroll:true})}
 if(n==='ambiance'){const g=el('div',{id:'moods'});for(const k in MOODS){const m=MOODS[k];g.append(el('button',{'aria-pressed':k===mood,style:`--g:radial-gradient(circle at 30% 30%,${m.c[0]},transparent 45%),radial-gradient(circle at 75% 65%,${m.ciel[2]},transparent 60%),radial-gradient(circle at 60% 20%,${m.ciel[1]},${m.ciel[0]})`,on:()=>{ambiance(k);garde();[...g.children].forEach(x=>x.setAttribute('aria-pressed',x===document.activeElement));ouvre('ambiance')}},m.n))}const r=el('input',{type:'range',id:'fond',min:0,max:100,value:Math.round(Math.sqrt(fond)*100),oninput:()=>{fond=(r.value/100)**2;garde()}});b.replaceChildren(g,el('label',{className:'reglage'},el('span',{},'Fond noir'),r,el('span',{},'Nébuleuses')))}
 if(n==='claude'){const i=el('input',{className:'champ',id:'demande',placeholder:'Ou pose ta question','aria-label':'Ta question',autocomplete:'off'});
  const Q=[['Quel skill raccourcit tes réponses ?','caveman'],['Comment MySleep protège mon compte ?','Double authentification'],['Comment lire mon coffre Obsidian ?','Lire le coffre']];
  b.replaceChildren(el('p',{},'Regarde le chemin que Claude suivrait pour retrouver une information.'),el('div',{className:'liste'},...(L.actif?[]:Q).map(([q,c])=>el('button',{on:()=>enquete(q,notes.find(o=>o.n===c)||trouve(q)[0])},el('b',{c:MOODS[mood].a}),el('span',{},q)))),
   el('form',{className:'rang',onsubmit:e=>{e.preventDefault();if(i.value.trim())enquete(i.value.trim(),trouve(i.value)[0])}},i,el('button',{className:'fort'},'Demander')),el('p',{className:'gris',style:'margin:12px 0 0'},L.actif?'Quand Claude note quelque chose sur ton PC, l’étoile s’allume ici en direct.':'Simulation sur l’univers d’exemple.'))}}
function ambiance(k){mood=k;document.documentElement.style.setProperty('--accent',MOODS[k].a);if(foyer)panneau()}

/* ---------- Le voyage de Claude ---------- */
let scene=null;function arrete(){if(scene){scene.fini=true;scene=null;phares.clear()}}
async function enquete(q,but){arrete();const moi=scene={},b=$('bulle'),ol=el('ol'),dors=ms=>new Promise(r=>setTimeout(r,calme?250:ms));b.replaceChildren(el('p',{className:'titre',style:'font-size:18px'},q),ol);
 if(!but){scene=null;b.append(el('p',{},'Aucune note ne répond à cette question.'),el('button',{className:'fort',on:()=>ouvre('claude')},'Poser une autre question'));return}
 const pas=t=>{ol.append(el('li',{},el('span',{},t)));b.scrollTop=9999};let fiches=0;
 if(foyer!==racine)await va(racine);
 for(const o of ancetres(but)){if(moi.fini)return;
  if(o!==racine){phares.clear();phares.set(o,1);pas((o.niv===4?'Ouvre l’étoile ':o.niv===3?'Entre dans la constellation ':o.niv===2?'Choisit la galaxie ':'Va vers le groupe ')+'« '+o.n+' »');await dors(750);if(moi.fini)return;phares.clear();await va(o,1700);if(moi.fini)return}
  if(o.k&&o.niv<3){o.k.forEach(e=>phares.set(e,1));fiches+=o.k.length;await dors(800)}else if(o.k){o.k.forEach(e=>phares.set(e,.9));await dors(700)}}
 if(moi.fini)return;scene=null;phares.clear();
 b.append(el('p',{id:'rep'},but.t.replace(/\[\[|\]\]/g,'')||'Cette note est vide.'),el('p',{className:'gris'},`${fiches} fiches et 1 note lues, au lieu de ${notes.length} notes.`),el('button',{className:'fort',on:()=>ouvre('claude')},'Poser une autre question'));b.scrollTop=9999}

/* ---------- Dessin à la main ---------- */
let traits=[],pour;const fe=$('feuille'),fx=fe.getContext('2d');
function dessine(o){pour=o;traits=[];$('dessin').hidden=false;const d=devicePixelRatio||1;fe.width=W*d;fe.height=H*d;fx.setTransform(d,0,0,d,0,0);trace()}
function trace(){fx.clearRect(0,0,W,H);fx.lineCap=fx.lineJoin='round';for(const[w,c]of[[16,couleur(pour)+'33'],[3,'#fff']]){fx.lineWidth=w;fx.strokeStyle=c;for(const t of traits){fx.beginPath();t.forEach((p,i)=>i?fx.lineTo(...p):fx.moveTo(...p));fx.stroke()}}$('d-ok').disabled=!traits.some(t=>t.length>4)}
let ecrit=false;fe.onpointerdown=e=>{fe.setPointerCapture(e.pointerId);ecrit=true;traits.push([[e.clientX,e.clientY]])};
fe.onpointermove=e=>{if(!ecrit)return;const t=traits.at(-1),q=t.at(-1);if(Math.hypot(e.clientX-q[0],e.clientY-q[1])>4){t.push([e.clientX,e.clientY]);trace()}};fe.onpointerup=fe.onpointercancel=()=>ecrit=false;
$('d-annuler').onclick=()=>$('dessin').hidden=true;$('d-effacer').onclick=()=>{traits=[];trace()};
$('d-ok').onclick=()=>{const t=traits.filter(t=>t.length>4).map(t=>t.map(p=>p.map(Math.round)));$('dessin').hidden=true;change(pour,'dessin',t);va(pour);if(pour===foyer)panneau()};

/* ---------- Réfraction sur les bords du verre (Chrome et Edge sur ordinateur) ---------- */
function lentille(v,i){const w=v.offsetWidth,h=v.offsetHeight;if(!w||!h||v.lw===w&&v.lh===h)return;v.lw=w;v.lh=h;
 const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),d=g.createImageData(w,h),R=Math.min(26,h/2),E=18;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const px=x+.5-w/2,py=y+.5-h/2,qx=Math.abs(px)-w/2+R,qy=Math.abs(py)-h/2+R,l=Math.hypot(Math.max(qx,0),Math.max(qy,0)),s=l+Math.min(Math.max(qx,qy),0)-R;
  let nx=0,ny=0;if(qx>0&&qy>0){nx=qx/l;ny=qy/l}else if(qx>qy)nx=1;else ny=1;const f=Math.max(0,1+s/E)**2*127,k=(y*w+x)*4;d.data[k]=128-Math.sign(px)*nx*f;d.data[k+1]=128-Math.sign(py)*ny*f;d.data[k+2]=128;d.data[k+3]=255}
 g.putImageData(d,0,0);const N='http://www.w3.org/2000/svg',mk=(t,a)=>{const e=document.createElementNS(N,t);for(const k in a)e.setAttribute(k,a[k]);return e},id='l'+i+'-'+w+'-'+h;
 v.lf?.remove();const f=v.lf=mk('filter',{id,x:0,y:0,width:w,height:h,filterUnits:'userSpaceOnUse','color-interpolation-filters':'sRGB'});
 f.append(mk('feImage',{href:c.toDataURL(),x:0,y:0,width:w,height:h,result:'m'}),mk('feGaussianBlur',{in:'SourceGraphic',stdDeviation:3,result:'s'}),mk('feDisplacementMap',{in:'s',in2:'m',scale:46,xChannelSelector:'R',yChannelSelector:'G'}));
 $('lentilles').append(f);v.style.backdropFilter=`url(#${id}) saturate(1.6) brightness(1.06)`}

/* ---------- Départ ---------- */
if(!Rendu){$('fail').hidden=false;$('panneau').hidden=$('bas').hidden=$('chemin').hidden=true}
else(async()=>{let s=null;try{s=JSON.parse(localStorage.getItem(CLE))}catch{}
 if(MOODS[s?.mood])mood=s.mood;if(typeof s?.fond==='number')fond=s.fond;
 let ok=false;for(let i=0;!ok;i++)try{ok=await L.ouvre();break}catch{$('attente').textContent=i?'Le site se réveille, encore un instant…':'Ton univers arrive…';if(i>20){$('attente').textContent='Pas de connexion. Vérifie internet puis recharge la page.';return}await new Promise(r=>setTimeout(r,3000))}
 if(ok)charge(L.arbre());else try{charge(s?.racine||EXEMPLE)}catch{charge(EXEMPLE)}
 $('attente').remove();$('compte').textContent=ok?'Mon compte':'Créer mon compte';ambiance(mood);
 if(petit())$('panneau').classList.add('plie');taille();pose(racine,0,0,0,1000);
 const dep=noeuds.find(o=>o.niv===3)||racine;Object.assign(cam,calme?cadre(racine):cadre(dep));foyer=null;va(racine,3800);
 if(window.chrome&&!/Android|Mobile/.test(navigator.userAgent)){const ro=new ResizeObserver(l=>l.forEach(e=>lentille(e.target,e.target.id)));['chemin','dock'].forEach(i=>ro.observe($(i)))}
 new ResizeObserver(()=>cible()).observe($('bulle'));addEventListener('resize',taille);requestAnimationFrame(image);
 if(ok){let flux;const suit=()=>{flux?.close();flux=document.hidden?null:L.ecoute(nouvelles)};suit();document.addEventListener('visibilitychange',()=>{if(document.hidden&&minuteur)sauve();suit()})}
 if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
})()}
