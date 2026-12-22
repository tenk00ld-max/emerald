/* Animations reprises de MySleep : onglet glissant, boutons magnétiques, lumière, bulle, dévoilement. */
const doux=matchMedia('(prefers-reduced-motion:reduce)').matches;
let aimante;
// L'avant du glisseur part en premier, l'arrière rattrape. survol : il suit aussi la souris.
function glisse(boite,quoi,actif,survol){
  const g=document.createElement('span');g.className='glisseur';g.setAttribute('aria-hidden','true');boite.prepend(g);let avant=null;
  const va=e=>{if(!e||!e.offsetWidth)return;const l=e.offsetLeft;if(avant!==null&&l!==avant)g.className='glisseur la '+(l>avant?'droite':'gauche');else g.classList.add('la');
    for(const [k,v] of [['l',l],['r',boite.clientWidth-l-e.offsetWidth],['t',e.offsetTop],['h',e.offsetHeight]])g.style.setProperty('--'+k,v+'px');
    avant=l;boite.querySelectorAll(quoi).forEach(x=>x.classList.toggle('sur',x===e))};
  const vise=()=>{const e=boite.querySelector(actif);if(e)va(e);else g.classList.remove('la')};
  if(survol){boite.addEventListener('pointerover',e=>{const x=e.pointerType==='mouse'&&e.target.closest(quoi);if(x)va(x)});boite.addEventListener('focusin',e=>va(e.target.closest(quoi)));boite.addEventListener('pointerleave',vise);boite.addEventListener('focusout',vise)}
  addEventListener('resize',vise);document.fonts?.ready.then(vise);vise();return{vise};
}
{
let aimants=[];const lum=document.getElementById('lumiere');
aimante=()=>{aimants=[...document.querySelectorAll('.boutons a')];aimants.forEach(a=>{if(a.firstElementChild)return;const s=document.createElement('span');s.append(...a.childNodes);a.append(s)})};aimante();new MutationObserver(aimante).observe(document.querySelector('main'),{childList:true,subtree:true});
const b=document.createElement('div');b.className='bulle';b.setAttribute('aria-hidden','true');document.body.append(b);
let cible=null,x=0,y=0,lx=0,lt=0,angle=0,but=0,raf=0,dem=0,ev;
const balance=()=>{angle+=(but-angle)*.18;but*=.88;const w=b.offsetWidth/2+8;b.style.transform=`translate(${Math.max(w,Math.min(innerWidth-w,x))}px,${y+24}px) translateX(-50%) rotate(${angle}deg)`;raf=cible||Math.abs(angle)>.1?requestAnimationFrame(balance):0};
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;
  const t=e.target.closest?.('[data-tip]')||null;if(t!==cible){cible=t;if(t)b.textContent=t.dataset.tip;b.classList.toggle('la',!!t)}
  const n=performance.now(),v=(e.clientX-lx)/Math.max(n-lt,8);lx=x=e.clientX;lt=n;y=e.clientY;if(!doux)but=Math.max(-22,Math.min(22,but-v*9));if(!raf)raf=requestAnimationFrame(balance);
  ev=e;if(dem||doux)return;dem=requestAnimationFrame(()=>{dem=0;lum.classList.add('la');lum.style.setProperty('--cx',ev.clientX+'px');lum.style.setProperty('--cy',ev.clientY+'px');
    for(const a of aimants){const r=a.getBoundingClientRect(),dx=ev.clientX-r.left-r.width/2,dy=ev.clientY-r.top-r.height/2,p=Math.abs(dx)<r.width/2+24&&Math.abs(dy)<r.height/2+24;
      if(!p&&!a.classList.contains('pres'))continue;a.classList.toggle('pres',p);a.style.transform=p?`translate(${dx*.1}px,${dy*.18}px)`:'';a.firstChild.style.transform=p?`translate(${dx*.07}px,${dy*.12}px)`:''}})},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>{lum.classList.remove('la');b.classList.remove('la');cible=null});
addEventListener('scroll',()=>{if(cible){cible=null;b.classList.remove('la')}},{passive:true});
// Les textes se dévoilent quand on arrive dessus
if(!doux&&'IntersectionObserver'in window)addEventListener('DOMContentLoaded',()=>{
  const o=new IntersectionObserver(l=>l.forEach(({isIntersecting:i,target:t})=>{if(i){o.unobserve(t);t.classList.remove('attend');t.classList.add('vu');t.addEventListener('animationend',()=>t.classList.remove('vu'),{once:true})}}),{threshold:.15});
  document.querySelectorAll('#formes .texte,#memoire .texte,#memoire li,#niveaux .texte,#echelle li,.deux>div,#fin h2,#fin .geant').forEach(e=>{e.style.setProperty('--d',e.matches('li,.deux>div')?[...e.parentNode.children].indexOf(e)*.13+'s':'0s');e.classList.add('attend');o.observe(e)})});
}

if(document.body.classList.contains('page'))glisse(document.querySelector('nav'),'a','.ici',true);
