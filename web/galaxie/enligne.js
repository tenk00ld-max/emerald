/* Relie la galaxie au compte : fichiers en ligne <-> arbre affiché. */
const EnLigne={
 actif:false,moi:null,rev:0,connus:new Map(),etat:'À jour',
 async api(u,corps){let r;try{r=await fetch(u,corps?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(corps)}:{})}catch{throw Error('Pas de connexion.')}
  const d=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(Error(d.erreur||'Le site ne répond pas.'),{statut:r.status});return d},
 async ouvre(){try{this.moi=await this.api('/api/moi')}catch(e){if(e.statut===401)return false;throw e}this.actif=true;await this.tire(true);return true},
 async tire(tout){const d=await this.api('/api/coffre?depuis='+(tout?0:this.rev)),neufs=[];if(tout)this.connus.clear();
  for(const f of d.fichiers){const k=this.connus.get(f.chemin);if(k&&k.rev>=f.rev)continue;if(f.contenu===null)this.connus.delete(f.chemin);else{if(!f.chemin.endsWith('_fiche.md'))neufs.push([f.chemin,!!k]);this.connus.set(f.chemin,{contenu:f.contenu,rev:f.rev})}}
  const change=d.rev!==this.rev;this.rev=d.rev;return{change,neufs}},
 arbre(){const T=Texte,vide=(n,p)=>({n,c:p.c??0,s:'anneau',d:'',k:[]}),racine={n:this.moi.pseudo,s:'dragon',c:0,d:'',k:[],src:{brut:null}},dos=new Map([['',racine]]);
  const dossier=segs=>{const p=segs.join('/');let o=dos.get(p);if(!o){const pere=dossier(segs.slice(0,-1)),formes=['spirale','fleur','etoile','coeur','infini','papillon','lune','anneau'];let g=0;for(const c of p)g=(g*31+c.codePointAt(0))%997;
    o={...vide(segs.at(-1),pere),s:formes[g%8],c:g%5,src:{brut:null,nom:segs.at(-1)}};Object.assign(o.src,{s:o.s,c:o.c,d:'',pts:undefined});dos.set(p,o);pere.k.push(o)}return o};
  for(const[ch,f]of[...this.connus].sort((a,b)=>a[0].localeCompare(b[0],'fr'))){const s=ch.slice(0,-3).split('/'),nom=s.pop(),d=T.decoupe(f.contenu);
   if(nom==='_fiche'){const o=dossier(s);o.d=d.corps;let pts;if(d.meta.dessin)try{pts=JSON.parse(d.meta.dessin)}catch{}
    if(d.meta.forme==='dessin'&&pts?.length){o.s='dessin';o.pts=pts}else if(T.FORMES.includes(d.meta.forme))o.s=d.meta.forme;if(/^[0-4]$/.test(d.meta.couleur))o.c=+d.meta.couleur;o.src={brut:f.contenu,lignes:d.lignes,s:o.s,c:o.c,d:o.d,pts:JSON.stringify(o.pts),nom:o.src.nom}}
   else{let o=dossier(s);for(let i=s.length;i<3;i++){let v=o.k.find(x=>x.virtuel);if(!v){v={...vide('À ranger',o),d:'Des étoiles qui n’ont pas encore de place.',virtuel:true};o.k.push(v)}o=v}
    o.k.push({n:nom,t:d.corps,src:{brut:f.contenu,lignes:d.lignes,t:d.corps,maj:d.meta.maj,tags:[].concat(d.meta.tags||[]),epingle:d.meta.epingle===true}})}}
  racine.src.s??='dragon';racine.src.c??=0;racine.src.d??='';return racine},
 fichiers(racine){const T=Texte,m=new Map();(function v(o,p){
   if(o.niv===4){const s=o.src,ch=[...p,o.n].join('/')+'.md',ep=!!o.epingle;m.set(ch,s&&s.t===o.t&&s.epingle===ep?s.brut:T.assemble(s?.lignes||[],{epingle:ep?true:null,...(s?{}:{cree:T.jour()}),maj:T.jour()},o.t));return}
   const q=o.virtuel||!o.niv?p:[...p,o.n];if(!o.virtuel){const s=o.src,pts=o.s==='dessin'?JSON.stringify(o.pts):undefined,pareil=s&&s.s===o.s&&s.c===o.c&&s.d===o.d&&(o.s!=='dessin'||s.pts===pts);
    if(!pareil)m.set([...q,'_fiche.md'].join('/'),T.assemble(s?.lignes||[],{forme:o.s,couleur:String(o.c),dessin:pts??null},o.d));else if(s.brut!==null)m.set([...q,'_fiche.md'].join('/'),s.brut)}
   o.k.forEach(e=>v(e,q))})(racine,[]);return m},
 changements(racine){const m=this.fichiers(racine),ch=[];for(const[p,k]of this.connus)if(!m.has(p))ch.push({chemin:p,contenu:null,base:k.rev});for(const[p,c]of m)if(this.connus.get(p)?.contenu!==c)ch.push({chemin:p,contenu:c,base:this.connus.get(p)?.rev||0});return ch},
 async pousse(racine){const ch=this.changements(racine);if(!ch.length)return null;const bilan={conflits:[],refus:[]};
  for(let i=0;i<ch.length;i+=200){const lot=ch.slice(i,i+200),r=await this.api('/api/coffre',{changements:lot});
   for(const a of r.acceptes){const x=lot.find(y=>y.chemin===a.chemin);if(x.contenu===null)this.connus.delete(a.chemin);else this.connus.set(a.chemin,{contenu:x.contenu,rev:a.rev})}
   for(const c of r.conflits){const x=lot.find(y=>y.chemin===c.chemin);if(c.contenu===null)this.connus.delete(c.chemin);else this.connus.set(c.chemin,{contenu:c.contenu,rev:c.rev});
    if(x.contenu!==null&&c.contenu!==null&&!c.chemin.endsWith('_fiche.md')){const n=c.chemin.slice(0,-3)+' (autre version '+Texte.jour()+').md',q=await this.api('/api/coffre',{changements:[{chemin:n,contenu:x.contenu,base:0}]});for(const a of q.acceptes)this.connus.set(n,{contenu:x.contenu,rev:a.rev})}bilan.conflits.push(c.chemin)}
   bilan.refus.push(...r.refus)}
  return bilan},
 ecoute(f){const s=new EventSource('/api/coffre/direct');s.onmessage=e=>{const d=JSON.parse(e.data);if(d.rev>this.rev)f(d)};s.onopen=()=>f({});return s}
};
/* Markdown vers éléments de page : jamais de HTML venu de la note. */
function markdown(t,lien){const E=(n,...k)=>{const e=document.createElement(n);e.append(...k);return e};
 const ligne=s=>{const o=[],R=/`([^`]+)`|\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*|\[\[([^\]|]+)(?:\|([^\]]+))?\]\]|\[([^\]]+)\]\((https?:[^)\s]+)\)|(https?:\/\/[^\s<>)]+)/g;let i=0;
  for(const m of s.matchAll(R)){o.push(s.slice(i,m.index));i=m.index+m[0].length;if(m[1])o.push(E('code',m[1]));else if(m[2])o.push(E('strong',m[2]));else if(m[3])o.push(E('em',m[3]));else if(m[4])o.push(lien(m[4],m[5]||m[4]));else{const a=E('a',m[6]||m[8]);a.href=m[7]||m[8];a.target='_blank';a.rel='noopener noreferrer';o.push(a)}}o.push(s.slice(i));return o};
 const z=E('div'),L=t.split('\n');z.className='lu';for(let i=0;i<L.length;i++){let l=L[i],m;if(!l.trim())continue;
  if(/^```/.test(l)){const c=[];while(++i<L.length&&!/^```/.test(L[i]))c.push(L[i]);z.append(E('pre',E('code',c.join('\n'))));continue}
  if(m=l.match(/^(#{1,6})\s+(.*)/)){z.append(E(m[1].length<3?'h3':'h4',...ligne(m[2])));continue}
  if(/^\s*([-*]|\d+[.)])\s+/.test(l)){const u=E(/^\s*\d/.test(l)?'ol':'ul');for(;i<L.length&&(m=L[i].match(/^\s*(?:[-*]|\d+[.)])\s+(.*)/));i++){const c=m[1].match(/^\[([ xX])\]\s+(.*)/);u.append(E('li',...ligne(c?(c[1]===' '?'☐ ':'☑ ')+c[2]:m[1])))}i--;z.append(u);continue}
  if(/^>\s?/.test(l)){z.append(E('blockquote',...ligne(l.replace(/^>\s?/,''))));continue}if(/^(---|\*\*\*)\s*$/.test(l)){z.append(E('hr'));continue}
  const p=[l];while(i+1<L.length&&L[i+1].trim()&&!/^(#|```|>|\s*([-*]|\d+[.)])\s)/.test(L[i+1]))p.push(L[++i]);const e=E('p');p.forEach((x,k)=>{if(k)e.append(E('br'));e.append(...ligne(x))});z.append(e)}
 return z}
