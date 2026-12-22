// Garde l'interface en réserve. Les notes, elles, ne sont jamais gardées ici.
const V='emerald-2',BASE=['/galaxie/','/galaxie/style.css','/commun/texte.js','/galaxie/data.js','/galaxie/shapes.js','/galaxie/render.js','/galaxie/enligne.js','/galaxie/app.js','/icones/192.png'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(BASE)))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api')||u.pathname.startsWith('/telecharger'))return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok&&BASE.includes(u.pathname)){const c=r.clone();caches.open(V).then(k=>k.put(u.pathname,c))}return r}).catch(async x=>(await caches.match(u.pathname))||Promise.reject(x)))});
