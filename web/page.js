{
const $=i=>document.getElementById(i),calme=matchMedia('(prefers-reduced-motion:reduce)').matches,cv=$('fond'),gl=cv.getContext('webgl2',{antialias:false,alpha:false});
/* Les cinq niveaux */
$('echelle').innerHTML=[['Univers','toute la mémoire',150,5,'Tout ce que Claude sait'],['Groupe','Projets',124,4,'Des galaxies qui vont ensemble'],['Galaxie','Boréal',98,3,'Un projet ou un grand sujet'],['Constellation','Technique',74,2,'Un thème dans ce sujet'],['Étoile','Choix du framework',52,1,'Une seule chose apprise']].map(([n,e,l,k,a])=>`<li data-tip="${a}" style="--l:${l}px"><svg viewBox="-50 -50 100 100" aria-hidden="true">${Array.from({length:k-1},(_,i)=>`<circle r="${47-i*(38/(k-1||1))}" fill="none" stroke="#00e08a" stroke-opacity="${.95-i*.17}" stroke-width="${i?1:2}" ${i%2?'stroke-dasharray="3 4"':''}/>`).join('')}<circle r="${k===1?16:5}" fill="#fff" style="filter:drop-shadow(0 0 7px #00e08a) drop-shadow(0 0 14px #00e08a)"/></svg><div><b>${n}</b><span>${e}</span></div></li>`).join('');
/* Menu : section en cours */
const liens=[...document.querySelectorAll('nav a')],secs=[...document.querySelectorAll('section')];
let choisi='dragon';const noms=Object.keys(ANIMAUX);
$('choix').append(...noms.map(n=>{const b=document.createElement('button');b.textContent=ANIMAUX[n][0];b.setAttribute('aria-pressed',n===choisi);b.onclick=()=>{choisi=n;[...$('choix').children].forEach(x=>x.setAttribute('aria-pressed',x===b));glisseChoix.vise();forme(n)};return b}));
let forme=()=>{};const glisseMenu=glisse(document.querySelector('nav'),'a','.ici',true),glisseChoix=glisse($('choix'),'button','[aria-pressed=true]',false);
if(!gl){document.body.style.background='radial-gradient(120vw 70vh at 50% -10%,#00a565,#00301d 45%,#000 70%) no-repeat #000'}
else{
const H='#version 300 es\nprecision highp float;',prog=(v,f)=>{const p=gl.createProgram();[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].forEach(([t,s])=>{const o=gl.createShader(t);gl.shaderSource(o,H+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));gl.attachShader(p,o)});gl.linkProgram(p);return new Proxy({p},{get:(o,k)=>k==='p'?p:o[k]??=gl.getUniformLocation(p,k)})};
// L'anneau : coeur blanc, bord menthe, halo émeraude. Plus épais loin du point bas, comme un objet courbe vu de près.
const A=prog('void main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}',`out vec4 o;uniform vec2 R,C,S;uniform float r,e,g,t,z;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 x=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),p=x-C;float l=length(p),a=atan(p.x,p.y*S.y);vec2 n=p/max(l,1.);
 float c=.5-.5*n.y*S.y,w=e*mix(1.,mix(.42,2.1,smoothstep(.02,.62,c)),z)*(1.+.1*sin(a*3.+t*.5)+.06*sin(a*7.-t*.8));
 float d=l-r,b=abs(d)/w,m=exp(-b*b*1.5),q=exp(-b*1.05),f=exp(-b*.42);if(d<0.)f*=.8;
 float k=mix(1.,mix(.5,1.25,smoothstep(.0,.5,c)),z);
 vec3 v=vec3(0.,.16,.09)*f+vec3(0.,.72,.43)*q*k+vec3(.45,1.,.78)*m*.75*k+vec3(1.)*exp(-b*b*4.2)*1.1*k*k;
 v+=vec3(.25,.16,0.)*exp(-pow(b-1.05,2.)*14.)*.35*k;
 v=1.-exp(-v*1.5*g);o=vec4(v+(h(gl_FragCoord.xy+fract(t))-.5)/170.,1);}`);
const P=prog(`layout(location=0)in vec4 a;layout(location=1)in vec4 na;layout(location=2)in vec4 b;layout(location=3)in vec4 nb;layout(location=4)in vec3 q;uniform vec2 R,C,A;uniform float s,m,g,k,t;out vec4 c;
void main(){float e=smoothstep(q.x*.35,q.x*.35+.65,m),w=sin(e*3.1416);vec3 p=mix(a.xyz,b.xyz,e);float y=w*(q.y-.5)*2.;p.xy=mat2(cos(y),-sin(y),sin(y),cos(y))*p.xy*(1.+w*(q.x-.3)*.8);p.z+=w*sin(q.y*40.)*.5;p+=.004*sin(t*.6+q.x*70.+vec3(0,2,4));
 vec4 n=mix(na,nb,e);float T=mix(a.w,b.w,e),u=cos(A.x),i=sin(A.x),f=cos(A.y),j=sin(A.y);mat3 M=mat3(u,j*i,-f*i,0,f,j,i,-j*u,f*u);vec3 v=M*p,N=M*n.xyz;float z=1.+v.z*.38;
 vec2 x=C+v.xy*s/z;gl_Position=vec4(x/R*vec2(2,-2)+vec2(-1,1),0,1);gl_PointSize=k*(1.1+q.y*q.y*q.y*2.4)/z;
 float L=mix(mix(smoothstep(.25,-.15,N.z),1.,n.w)*.9+.1,1.,w)*(.3+1.1*pow(1.-min(1.,abs(N.z)),1.5)+.4*max(0.,-N.y));
 vec3 h=mix(vec3(0.,.78,.48),vec3(.62,1.,.85),clamp(T,0.,1.));h=mix(h,vec3(1),clamp((T-1.)*.6,0.,1.)+step(.97,q.x)*.6);c=vec4(h*(.5+.6*T)*L*g*(.75+.25*sin(t*(1.+q.y)+q.x*90.)),1);}`,
`in vec4 c;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;o=c*(exp(-d*d*4.)-.018);}`);
const vide=gl.createVertexArray(),va=gl.createVertexArray(),N=36000,ba=gl.createBuffer(),bb=gl.createBuffer();let cur=contour(choisi).d.slice(0,N*8),debut=-9;
gl.bindVertexArray(va);[ba,bb].forEach((x,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,x);gl.bufferData(gl.ARRAY_BUFFER,cur,gl.DYNAMIC_DRAW);for(const k of[0,1]){gl.enableVertexAttribArray(i*2+k);gl.vertexAttribPointer(i*2+k,4,gl.FLOAT,false,32,k*16)}});
{const q=new Float32Array(N*3).map(()=>Math.random());gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,q,gl.STATIC_DRAW);gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,3,gl.FLOAT,false,0,0)}
forme=n=>{const d=contour(n).d.slice(0,N*8);gl.bindBuffer(gl.ARRAY_BUFFER,ba);gl.bufferData(gl.ARRAY_BUFFER,cur,gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,bb);gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW);cur=d;debut=performance.now();lacet=.5};
gl.blendFunc(gl.ONE,gl.ONE);
let W,Hh,D,lacet=.5,tang=.14,vit=0,tire=null,mx=0,my=0,sx=0,sy=0;
const taille=()=>{D=Math.min(devicePixelRatio||1,1.500);W=innerWidth;Hh=innerHeight;cv.width=W*D;cv.height=Hh*D};taille();addEventListener('resize',taille);
// Position de l'anneau pour chaque section : centre x, centre y, rayon, épaisseur, lumière, relief, sens
const etats=()=>{const t=W<=820,R=t?Math.max(W*.66,Hh*.36):Math.max(W*.43,Hh*.62),b=t?.5:.62,r2=t?Math.min(W*.42,Hh*.24):Math.min(W*.235,Hh*.39);
 return[[W/2,Hh*b-R,R,t?.05*W+14:.03*W+14,1,1,1],[t?W/2:W*.735,t?Hh*.3:Hh*.52,r2,t?7:10,.8,0,1],t?[W*1.05,-Hh*.05,Hh*.17,16,.6,0,1]:[W*1.08,Hh*.02,Hh*.42,24,.5,0,1],t?[W*1.1,Hh*1.02,Hh*.13,14,.35,0,1]:[W*1.02,Hh*.1,Hh*.36,22,.5,0,1],[W/2,Hh*.6+R,R,t?22:.02*W+12,.9,1,-1]]};
const sc=$('scene');sc.onpointerdown=e=>{tire=[e.clientX,e.clientY];sc.setPointerCapture(e.pointerId)};sc.onpointermove=e=>{if(!tire)return;vit=(e.clientX-tire[0])*-.006;lacet+=vit;tang=Math.max(-.9,Math.min(.9,tang+(e.clientY-tire[1])*.004));tire=[e.clientX,e.clientY]};sc.onpointerup=sc.onpointercancel=()=>tire=null;
addEventListener('pointermove',e=>{mx=e.clientX/W-.5;my=e.clientY/Hh-.5});
let v=null;
const image=ms=>{const t=calme?0:ms/1000,m=scrollY+Hh/2,mil=secs.map(s=>s.offsetTop+s.offsetHeight/2),E=etats();let i=0;while(i<mil.length-2&&m>mil[i+1])i++;
 const f=Math.max(0,Math.min(1,(m-mil[i])/(mil[i+1]-mil[i]))),k=f*f*(3-2*f),c=E[i].map((x,j)=>x+(E[i+1][j]-x)*k);c[6]=k<.5?E[i][6]:E[i+1][6];if(i===3||W<=820&&i===2)c[4]*=Math.abs(k*2-1)**1.500; // l'anneau s'éteint pendant qu'il change de côté
 const intro=calme?1:1-Math.pow(1-Math.min(1,ms/1900),4);sx+=(mx-sx)*.05;sy+=(my-sy)*.05;
 gl.viewport(0,0,cv.width,cv.height);gl.disable(gl.BLEND);gl.bindVertexArray(vide);gl.useProgram(A.p);gl.uniform2f(A.R,cv.width,cv.height);gl.uniform2f(A.C,(c[0]+(calme?0:sx*24))*D,(c[1]-(1-intro)*Hh*.35+(calme?0:sy*14))*D);gl.uniform2f(A.S,0,c[6]);gl.uniform1f(A.r,c[2]*D);gl.uniform1f(A.e,c[3]*D);gl.uniform1f(A.g,c[4]*intro);gl.uniform1f(A.z,c[5]);gl.uniform1f(A.t,t);gl.drawArrays(gl.TRIANGLES,0,3);
 const pres=i===0?k:i===1?1-k:0;if(pres>.02){if(!tire){vit*=.94;lacet+=vit+(calme?0:Math.cos(ms/5000)*.0014)}
  const q=E[1];gl.enable(gl.BLEND);gl.bindVertexArray(va);gl.useProgram(P.p);gl.uniform2f(P.R,cv.width,cv.height);gl.uniform2f(P.C,(q[0]+(c[0]-q[0])*.5)*D,(q[1]+(secs[1].offsetTop-scrollY)*.55)*D);gl.uniform2f(P.A,lacet,tang);gl.uniform1f(P.s,q[2]*1.12*D);gl.uniform1f(P.k,D*(W<=820?1.25:1.7));gl.uniform1f(P.m,calme?1:Math.min(1,(ms-debut)/2000));gl.uniform1f(P.g,pres**2*1.050);gl.uniform1f(P.t,t);gl.drawArrays(gl.POINTS,0,W<=820?22000:N)}
 const s=secs.findIndex((x,n)=>n===secs.length-1||m<x.offsetTop+x.offsetHeight);if(s!==v){v=s;liens.forEach((l,n)=>{l.classList.toggle('ici',n===Math.min(s,3))});glisseMenu.vise()}
 requestAnimationFrame(image)};requestAnimationFrame(image)}
}
