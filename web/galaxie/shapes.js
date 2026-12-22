// Formes : chaque forme est une liste de traits, ramenée dans un cercle de rayon 1.
const TAU=Math.PI*2, seq=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const FORMES={
 spirale:['Spirale',()=>[seq(160,t=>{const a=t*TAU*1.45-2.2,r=.16+.84*t;return[Math.cos(a)*r,Math.sin(a)*r]})]],
 anneau:['Anneau',()=>[seq(120,t=>[Math.sin(t*TAU),-Math.cos(t*TAU)])]],
 coeur:['Cœur',()=>[seq(160,t=>{const a=t*TAU;return[16*Math.sin(a)**3,-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))]})]],
 etoile:['Étoile',()=>[seq(10,t=>{const i=Math.round(t*10),r=i%2?.45:1,a=i*Math.PI/5;return[Math.sin(a)*r,-Math.cos(a)*r]})]],
 infini:['Infini',()=>[seq(160,t=>{const a=t*TAU+.4,d=1+Math.sin(a)**2;return[Math.cos(a)/d,1.25*Math.sin(a)*Math.cos(a)/d]})]],
 papillon:['Papillon',()=>[seq(260,t=>{const a=t*TAU,r=Math.exp(Math.sin(a))-2*Math.cos(4*a)+Math.sin((2*a-Math.PI)/24)**5;return[r*Math.cos(a),-r*Math.sin(a)]})]],
 lune:['Lune',()=>[[...seq(80,t=>{const a=-.95+t*(TAU-1.900)+Math.PI*0+1.900;return[Math.cos(a),Math.sin(a)]}),...seq(60,t=>{const a=-.95+0,x0=Math.cos(.95),y0=Math.sin(.95),b=1-2*t;return[x0-.92*(1-b*b)*.92,-y0*b]})]]],
 fleur:['Fleur',()=>[seq(240,t=>{const a=t*TAU,r=.62+.38*Math.cos(5*a);return[Math.sin(a)*r,-Math.cos(a)*r]})]]
};
const cache={};
// Rend {p:[x,y,trait], ferme} : 240 points espacés régulièrement le long de la forme.
function contour(nom,traits){
 const cle=nom==='dessin'?JSON.stringify(traits):nom; if(cache[cle])return cache[cle];
 if(ANIMAUX[nom])return cache[cle]=animal(nom);
 const tr=nom==='dessin'?traits:FORMES[nom][1]();
 let a=[1e9,1e9],b=[-1e9,-1e9];
 tr.flat().forEach(p=>{for(const i of[0,1]){a[i]=Math.min(a[i],p[i]);b[i]=Math.max(b[i],p[i])}});
 const cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2,q=1/Math.max(1e-6,...tr.flat().map(p=>Math.hypot(p[0]-cx,p[1]-cy)));
 const seg=[];let L=0;
 tr.forEach((t,k)=>{for(let i=1;i<t.length;i++){const u=t[i-1],v=t[i],l=Math.hypot(v[0]-u[0],v[1]-u[1]);if(l>0){seg.push([u,v,l,L,k]);L+=l}}});
 const p=[];let j=0;
 for(let i=0;i<240;i++){const d=i/239.999*L;while(j<seg.length-1&&seg[j][3]+seg[j][2]<d)j++;const[u,v,l,s,k]=seg[j],f=(d-s)/l;p.push([((u[0]+(v[0]-u[0])*f)-cx)*q,((u[1]+(v[1]-u[1])*f)-cy)*q,k,0])}
 const z=p[239],ferme=tr.length===1&&Math.hypot(z[0]-p[0][0],z[1]-p[0][1])<.25;
 return cache[cle]={p,ferme,nom};
}

const gauss=()=>(Math.random()+Math.random()+Math.random()+Math.random()-2)*.86;

/* ---------- Animaux en 3D : des tubes [x, y, z, rayon] et des voiles (ailes). y vers le haut, tête vers -x. ---------- */
const miroir=l=>[l,l.map(p=>[p[0],p[1],-p[2],p[3]])];
const V={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mix:(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit:a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)}};
function lisse(p,n=9){const o=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)];
 for(let k=0;k<n;k++){const t=k/n;o.push(b.map((_,j)=>{const v=.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3);return j===3?Math.max(.008,v):v}))}}o.push(p.at(-1));return o}
// Aile : os depuis le poignet, membrane entre chaque os.
function aile(epaule,coude,poignet,doigts,racine){const t=[[...epaule,.12],[...coude,.085],[...poignet,.06]],T=[t],W=[];
 for(const d of doigts)T.push([[...poignet,.045],[...V.mix(poignet,d,.5).map((v,i)=>i===1?v+.12:v),.03],[...d,.008]]);
 const b=[...doigts,racine];for(let i=0;i<b.length-1;i++)W.push([poignet,b[i],b[i+1],.2]);W.push([coude,poignet,racine,0],[coude,racine,epaule,0]);
 const f=p=>[p[0],p[1],-p[2],...p.slice(3)];return{T:[...T,...T.map(x=>x.map(f))],W:[...W,...W.map(w=>[f(w[0]),f(w[1]),f(w[2]),w[3]])]}}
const plume=(a,b,l)=>{const d=V.sub(b,a),n=V.unit(V.cross(d,[0,.3,1])).map(v=>v*l),m=V.mix(a,b,.6);return[[a,m.map((v,i)=>v+n[i]),b,0],[a,m.map((v,i)=>v-n[i]),b,0]]};
const taches=(u,a,s)=>{const x=u*s,y=a/TAU*9,i=Math.floor(x),j=Math.floor(y+(i%2)*.5),d=Math.hypot(x-i-.5,(y+(i%2)*.5)-j-.5);return d>.2&&d<.4?1.6:.05};
const ANIMAUX={
 dragon:['Dragon',()=>{const dos=[[4.3,.9,-.5,.02],[3.7,.35,-.35,.07],[2.9,-.15,.1,.13],[2.1,-.1,.25,.2],[1.3,.1,.05,.32],[.5,.2,0,.47],[-.3,.35,0,.5],[-.9,.75,0,.33],[-1.25,1.35,0,.24],[-1.45,1.95,0,.2],[-1.85,2.3,0,.2]];
  const a=aile([-.4,.7,.3],[.15,1.75,1],[-.3,2.75,1.7],[[-.5,3.5,3.7],[1.1,3.25,3.6],[2.3,2.3,3],[2.5,1.2,1.9]],[1.2,.35,.3]),L=lisse(dos,4);
  const pics=L.slice(4,-2).filter((_,i)=>i%2===0).map(p=>{const h=.12+p[3]*.55;return[[p[0],p[1]+p[3]*.8,p[2],.055],[p[0]+.1,p[1]+p[3]*.9+h,p[2],.006]]});
  return{dos,T:[dos,[[-1.75,2.3,0,.19],[-2.1,2.33,0,.25],[-2.5,2.2,0,.18],[-2.95,2.08,0,.13],[-3.1,2.02,0,.07]],[[-2,2.15,0,.13],[-2.4,1.92,0,.1],[-2.8,1.75,0,.06]],
   ...miroir([[-2,2.48,.12,.08],[-1.6,2.8,.25,.055],[-1.1,2.92,.34,.01]]),...miroir([[-1.95,2.25,.2,.06],[-1.6,2.3,.42,.03],[-1.35,2.42,.5,.008]]),
   ...miroir([[-.5,.2,.34,.23],[-.78,-.4,.52,.15],[-.5,-.85,.54,.1],[-.72,-1.25,.56,.08],[-1.05,-1.3,.58,.04]]),...miroir([[.85,.05,.32,.32],[.55,-.5,.55,.22],[1.05,-.85,.56,.11],[.85,-1.25,.56,.09],[.45,-1.3,.58,.04]]),...pics,...a.T],
   W:[...a.W,[[3.9,.5,-.4],[4.5,1.5,-.3],[4.9,.9,-.6],0],[[3.9,.5,-.4],[4.75,.35,-.7],[4.9,.9,-.6],0]],yeux:[[-2.32,2.4,.17]],teinte:(k,u,a)=>k===0?(Math.sin(a)<-.35?1.25:.15+.3*(Math.sin(u*120)>.3)):null}}],
 jaguar:['Jaguar',()=>{const dos=[[1.45,.5,0,.27],[1.1,.6,0,.39],[.55,.55,0,.38],[0,.47,0,.4],[-.55,.55,0,.43],[-1,.65,0,.36],[-1.4,.8,0,.28]];
  return{dos:[[3.2,.85,.2,.05],[2.6,.15,.12,.08],[1.9,.4,0,.1],...dos,[-1.8,.95,0,.25]],T:[dos,[[-1.3,.85,0,.25],[-1.62,.97,0,.3],[-1.88,.9,0,.25],[-2.1,.78,0,.17],[-2.17,.74,0,.09]],[[-1.75,.75,0,.16],[-2.02,.62,0,.11]],
   ...miroir([[-1.52,1.18,.17,.1],[-1.5,1.33,.21,.035]]),[[1.5,.65,0,.12],[2,.4,0,.085],[2.5,.08,.1,.075],[2.95,.22,.18,.075],[3.2,.72,.2,.07]],
   [[-.8,.45,.22,.27],[-1.05,-.08,.26,.17],[-1.2,-.55,.26,.115],[-1.32,-.95,.26,.1],[-1.55,-1.02,.26,.1]],[[-.75,.45,-.22,.27],[-.62,-.08,-.26,.17],[-.35,-.5,-.26,.115],[-.28,-.94,-.26,.1],[-.5,-1.02,-.26,.1]],
   [[1.1,.45,.2,.34],[.9,-.02,.27,.23],[1.25,-.42,.27,.12],[1.05,-.92,.27,.1],[.8,-1.02,.27,.1]],[[1.15,.45,-.2,.34],[1.35,-.02,-.27,.22],[1.85,-.4,-.27,.12],[1.75,-.88,-.27,.1],[1.52,-1.02,-.27,.1]]],W:[],yeux:[[-1.93,.99,.16]],
   teinte:(k,u,a)=>k===0?taches(u,a,11):k===4||k===5?(Math.sin(u*34)>.35?1.5:.15):k>5&&u<.6?taches(u,a,5):.2}}],
 loup:['Loup',()=>{const dos=[[1.25,.4,0,.27],[.85,.5,0,.33],[.3,.5,0,.33],[-.3,.55,0,.41],[-.75,.75,0,.4],[-1.08,1.15,0,.31],[-1.3,1.6,0,.24]];
  return{dos:[[2.1,-.55,0,.05],[1.6,.1,0,.1],...dos,[-1.7,2.35,0,.1]],T:[dos,[[-1.2,1.55,0,.22],[-1.38,1.83,0,.25],[-1.55,2.08,0,.17],[-1.75,2.42,0,.1],[-1.8,2.52,0,.06]],[[-1.5,1.85,0,.12],[-1.72,2.08,0,.08],[-1.9,2.28,0,.04]],
   ...miroir([[-1.2,1.92,.15,.1],[-1.02,2.08,.2,.05],[-.88,2.18,.22,.01]]),[[1.35,.45,0,.12],[1.65,.1,0,.2],[1.95,-.35,0,.19],[2.15,-.75,0,.02]],
   [[-.6,.5,.2,.27],[-.72,-.05,.23,.14],[-.72,-.6,.23,.085],[-.74,-1.1,.23,.075],[-.95,-1.16,.23,.07]],[[-.5,.5,-.2,.27],[-.45,-.05,-.23,.14],[-.42,-.6,-.23,.085],[-.44,-1.1,-.23,.075],[-.65,-1.16,-.23,.07]],
   [[.95,.35,.18,.28],[.8,-.12,.24,.18],[1.2,-.52,.24,.09],[1.08,-1.08,.24,.075],[.86,-1.16,.24,.07]],[[1,.35,-.18,.28],[1.12,-.12,-.24,.18],[1.52,-.52,-.24,.09],[1.42,-1.08,-.24,.075],[1.2,-1.16,-.24,.07]]],W:[],yeux:[[-1.52,2.02,.14]],teinte:(k,u,a)=>k===0?(Math.sin(a)<-.3?1.3:.15):k===5?.4+u:.3}}],
 cerf:['Cerf',()=>{const dos=[[1.15,.6,0,.25],[.8,.68,0,.33],[.2,.6,0,.33],[-.4,.65,0,.37],[-.8,.95,0,.3],[-1.05,1.45,0,.2],[-1.2,1.9,0,.16]];
  const bois=[[[-1.2,2.25,.09,.05],[-1,2.75,.4,.045],[-.75,3.2,.75,.04],[-.95,3.75,.95,.01]],[[-1.12,2.45,.2,.035],[-1.5,2.75,.35,.03],[-1.65,3.05,.38,.008]],[[-.98,2.8,.44,.035],[-1.35,3.15,.62,.028],[-1.45,3.5,.62,.008]],[[-.76,3.15,.72,.035],[-.4,3.45,1,.025],[-.35,3.85,1.05,.008]]].flatMap(miroir);
  return{dos:[...dos,[-1.7,1.95,0,.1]],T:[dos,[[-1.12,1.98,0,.17],[-1.35,2.06,0,.18],[-1.65,1.93,0,.12],[-1.95,1.78,0,.08],[-2,1.76,0,.05]],...miroir([[-1.15,2.1,.14,.05],[-1,2.18,.33,.07],[-.92,2.22,.46,.01]]),[[1.3,.75,0,.09],[1.48,.6,0,.02]],
   [[-.55,.6,.2,.25],[-.62,.02,.22,.13],[-.6,-.6,.22,.06],[-.62,-1.2,.22,.05],[-.7,-1.38,.22,.055]],[[-.55,.6,-.2,.25],[-.85,.1,-.22,.13],[-1.15,-.3,-.22,.06],[-.95,-.8,-.22,.045],[-.98,-.98,-.22,.05]],
   [[.9,.55,.18,.29],[.78,.02,.23,.17],[1.1,-.45,.23,.065],[.98,-1.2,.23,.05],[.9,-1.38,.23,.055]],[[.95,.55,-.18,.29],[1.08,.02,-.23,.17],[1.4,-.45,-.23,.065],[1.3,-1.2,-.23,.05],[1.22,-1.38,-.23,.055]],...bois],W:[],yeux:[[-1.42,2.12,.15]],teinte:(k,u,a)=>k>8?1.5:k===0&&u<.6&&Math.sin(a)>.1?(Math.sin(u*70)*Math.sin(a*9)>.6?1.6:.15):.2}}],
 phenix:['Phénix',()=>{const dos=[[.9,-.5,0,.1],[.45,-.15,0,.24],[0,.2,0,.33],[-.35,.65,0,.27],[-.5,1.05,0,.17],[-.65,1.35,0,.15]],W=[],T=[dos,[[-.6,1.35,0,.15],[-.8,1.43,0,.16],[-1.02,1.36,0,.08],[-1.2,1.24,0,.015]]];
  for(const z of[1,-1]){T.push([[-.15,.6,z*.2,.14],[-.35,1.15,z*.95,.1],[-.1,1.6,z*1.8,.07],[.1,2.2,z*2.6,.02]]);
   for(let i=0;i<13;i++){const t=i/12,b=t<.5?V.mix([-.15,.6,.2],[-.35,1.2,1],t*2):V.mix([-.35,1.2,1],[.1,2.15,2.6],t*2-1),l=.75+t*1.25,e=[b[0]+l*(.95-t*.35),b[1]-l*(.55-t*.95),b[2]+l*t*.75];W.push(...plume([b[0],b[1],b[2]*z],[e[0],e[1],e[2]*z],.1+t*.03))}}
  for(let i=0;i<7;i++){const t=i/6-.5,q=[[.75,-.4,t*.12,.05],[1.6,-1.1-Math.abs(t)*.3,t*1.1,.045],[2.5,-1.25+Math.abs(t)*.5,t*2.2,.035],[3.3,-.75+Math.abs(t),t*3,.02]];T.push(q);const e=q[3];W.push(...plume([e[0]-.45,e[1]-.25,e[2]*.93],[e[0]+.35,e[1]+.3,e[2]*1.05],.17))}
  for(const z of[-.12,0,.12])T.push([[-.78,1.55,z*.5,.03],[-.6,1.85,z,.025],[-.35,2.02,z*2.2,.008]]);
  return{dos:[[3,-.95,0,.03],[1.8,-1.1,0,.04],...dos,[-.9,1.4,0,.1]],T,W,yeux:[[-.88,1.47,.12]],teinte:(k,u)=>k>3?.5+u*.9:.3}}],
 baleine:['Baleine',()=>{const dos=[[3.1,.75,0,.09],[2.4,.35,0,.18],[1.5,.05,0,.42],[.5,0,0,.72],[-.5,.02,0,.82],[-1.3,.05,0,.72],[-1.9,.02,0,.5],[-2.35,-.05,0,.2],[-2.45,-.06,0,.05]],W=[];
  for(const z of[1,-1]){W.push([[2.95,.7,0],[3.55,1.15,z*1.25],[3.45,.95,z*.2],0],[[2.95,.7,0],[3.05,.85,z*.55],[3.55,1.15,z*1.25],0],[[-.9,-.4,z*.6],[-.35,-1.15,z*1.75],[-.25,-.5,z*.65],0],[[-.9,-.4,z*.6],[-.75,-.95,z*1.45],[-.35,-1.15,z*1.75],0]);}
  const jet=[-.6,-.2,.2,.6].map(a=>[[-1.35,.8,0,.03],[-1.35+a*.3,1.35,a*.3,.05],[-1.35+a*1.2,1.65,a,.02]]);
  return{dos,T:[dos,[[1.6,.42,0,.12],[1.85,.72,0,.05],[2,.78,0,.01]],...jet],W,yeux:[[-1.75,-.12,.55]],teinte:(k,u,a)=>k===0?(Math.sin(a)<-.25&&u>.45?(Math.sin(a*26)>0?1.5:.25):.15):k>1?1.6:.4}}]
};
function animal(nom){const m=ANIMAUX[nom][1](),N=44000,T=m.T.map(t=>lisse(t)),pts=[];
 const bouts=[];T.forEach((t,k)=>{for(let i=0;i<t.length-1;i++)bouts.push([k,i,Math.hypot(...V.sub(t[i+1],t[i]).slice(0,3))*(t[i][3]+.025)*TAU])});
 m.W.forEach((w,k)=>bouts.push([-1,k,Math.hypot(...V.cross(V.sub(w[1],w[0]),V.sub(w[2],w[0])))*.5*.8]));
 let S=0;const cum=bouts.map(b=>S+=b[2]),tire=()=>{const r=Math.random()*S;let a=0,b=cum.length-1;while(a<b){const c=a+b>>1;cum[c]<r?a=c+1:b=c}return bouts[a]};
 const boites=T.map(t=>{const a=[9,9,9],b=[-9,-9,-9];t.forEach(p=>{for(let i=0;i<3;i++){a[i]=Math.min(a[i],p[i]-p[3]);b[i]=Math.max(b[i],p[i]+p[3])}});return[a,b]});
 const dedans=(p,k)=>T.some((t,j)=>{if(j===k)return false;const[a,b]=boites[j];if(p[0]<a[0]||p[0]>b[0]||p[1]<a[1]||p[1]>b[1]||p[2]<a[2]||p[2]>b[2])return false;return t.some(q=>q[3]>.07&&(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2<q[3]*q[3]*.88)});
 for(let e=0;pts.length<N-m.yeux.length*160&&e<N*4;e++){const[k,i]=tire();
  if(k<0){const[a,b,c,f]=m.W[i],v=Math.random(),u=Math.sqrt(Math.random())*(1-f*Math.sin(v*Math.PI)),q=V.mix(b,c,v),p=V.mix(a,q,u),n=V.unit(V.cross(V.sub(b,a),V.sub(c,a)));pts.push([...p,.35+u*.7,...n,1]);continue}
  const t=T[k],f=Math.random(),a=t[i],b=t[i+1],c=V.mix(a,b,f),d=V.unit(V.sub(b,a)),s=V.unit(V.cross(d,Math.abs(d[1])>.95?[1,0,0]:[0,1,0])),h=V.cross(s,d),w=Math.random()*TAU,n=h.map((v,j)=>v*Math.sin(w)+s[j]*Math.cos(w)),p=[c[0]+n[0]*c[3],c[1]+n[1]*c[3],c[2]+n[2]*c[3]];
  if(c[3]>.012&&dedans(p,k))continue;pts.push([...p,m.teinte(k,(i+f)/(t.length-1),w)??.55,...n,0])}
 m.yeux.forEach(y=>{for(let i=0;i<160;i++){const z=i%2?1:-1;pts.push([y[0]+gauss()*.03,y[1]+gauss()*.03,(y[2]+gauss()*.02)*z,3,0,0,0,0])}});
 const a=[9,9,9],b=[-9,-9,-9];pts.forEach(p=>{for(let i=0;i<3;i++){a[i]=Math.min(a[i],p[i]);b[i]=Math.max(b[i],p[i])}});const c=a.map((v,i)=>(v+b[i])/2);let R=0;pts.forEach(p=>R=Math.max(R,Math.hypot(p[0]-c[0],p[1]-c[1])));
 const q=.98/R,d=new Float32Array(pts.length*8);for(let i=pts.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[pts[i],pts[j]]=[pts[j],pts[i]]}
 pts.forEach((p,i)=>d.set([(p[0]-c[0])*q,-(p[1]-c[1])*q,(p[2]-c[2])*q,p[3],p[4],-p[5],p[6],p[7]],i*8));
 const l=lisse(m.dos,20),pas=(l.length-1)/239,p=Array.from({length:240},(_,i)=>{const x=l[Math.round(i*pas)];return[(x[0]-c[0])*q/.82,-(x[1]-c[1])*q/.82,0,(x[2]-c[2])*q/.82]});
 return{p,ferme:false,nom,animal:true,d,n:pts.length}}

/* ---------- Formes simples, gonflées en volume ---------- */
function volume(c){if(c.d)return c;const N=c.nom==='spirale'?16000:9000,d=new Float32Array(N*8),P=c.p,T=.3;
 const tube=['anneau','infini'].includes(c.nom)||!c.ferme;
 for(let i=0;i<N;i++){let g;
  if(c.nom==='spirale'){const h=Math.random();if(h<.2){const r=Math.abs(gauss())*.3,a=Math.random()*TAU,b=Math.acos(2*Math.random()-1);g=[Math.sin(b)*Math.cos(a)*r,Math.sin(b)*Math.sin(a)*r,Math.cos(b)*r*.6,1.2,0,0,0,0]}
   else{const t=Math.random()**.8,a=t*TAU*.95+Math.floor(Math.random()*3)/3*TAU+gauss()*.34*(1.1-t*.5),r=.08+t*.92+gauss()*.05;g=[Math.cos(a)*r,Math.sin(a)*r,gauss()*.05,Math.random(),0,0,0,0]}}
  else if(tube){const k=Math.random()*240|0,q=P[k],s=P[(k+1)%240],l=Math.hypot(s[0]-q[0],s[1]-q[1])||1,nx=-(s[1]-q[1])/l,ny=(s[0]-q[0])/l,a=Math.random()*TAU,r=.095,f=Math.random(),e=s[2]===q[2]&&l<.2?f:0;g=[(q[0]+(s[0]-q[0])*e)*.82+nx*Math.cos(a)*r,(q[1]+(s[1]-q[1])*e)*.82+ny*Math.cos(a)*r,Math.sin(a)*r,Math.random(),nx*Math.cos(a),ny*Math.cos(a),Math.sin(a),0]}
  else{let x,y,w=0,b=9,bx=0,by=0;for(let e=0;e<40;e++){x=Math.random()*2-1;y=Math.random()*2-1;w=0;for(let k=0;k<240;k+=2){const u=P[k],v=P[(k+2)%240];if(u[1]<=y!==v[1]<=y){const X=u[0]+(y-u[1])/(v[1]-u[1])*(v[0]-u[0]);if(X>x)w+=v[1]>u[1]?1:-1}}if(w)break}
   for(let k=0;k<240;k+=2){const m=Math.hypot(P[k][0]-x,P[k][1]-y);if(m<b){b=m;bx=P[k][0]-x;by=P[k][1]-y}}
   const t=Math.min(1,b/T),o=1-t,z=Math.sqrt(1-o*o)*(i%2?1:-1);g=[x*.82,y*.82,z*T*.8,Math.random()*.7+o*.5,bx/(b||1)*o,by/(b||1)*o,z,0]}
  d.set(g,i*8)}
 c.d=d;c.n=N;return c}
const hasard=i=>{const v=Math.sin(i*91.7+3.1)*43758.5;return v-Math.floor(v)};
function places(c,n){return Array.from({length:n},(_,i)=>{const q=c.p[Math.min(239,Math.round((c.ferme?i/n:n===1?.5:(i+.25)/(n-.5))*239))];return[q[0]*.82,q[1]*.82,q[2],c.animal?q[3]*.82:(hasard(i+n)-.5)*.34]})}
function vignette(c){let d='',k=-1;c.p.forEach((q,i)=>{if(i%3&&q[2]===k)return;d+=(q[2]===k?'L':'M')+(q[0]*10+12).toFixed(1)+' '+(q[1]*10+12).toFixed(1);k=q[2]});return d+(c.ferme?'Z':'')}
const apercus={};
function apercu(nom){if(apercus[nom])return apercus[nom];const c=contour(nom),v=document.createElement('canvas');v.width=180;v.height=132;const x=v.getContext('2d');x.fillStyle='#fff';
 for(let i=0;i<9000;i++){const[a,b,z,t,nx,ny,nz]=c.d.subarray(i*8,i*8+7),q=.45,X=a*Math.cos(q)+z*Math.sin(q),nZ=-nx*Math.sin(q)+nz*Math.cos(q);x.globalAlpha=nZ>.1?.08:.18+.5*(1-Math.abs(nZ))**2;x.fillRect(90+X*82,66+b*82,1.7,1.7)}return apercus[nom]=v.toDataURL()}
