// Guarda l'última versió del joc: si cau internet, recarregar continua funcionant.
const C='mon-4';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.add('./')).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  // El so només el demana la tele; un cop baixat, surt sempre de la memòria
  if(/\/so\.json/.test(e.request.url))return e.respondWith((async()=>{const c=await caches.open(C),d=await c.match(e.request);if(d)return d;
    try{const r=await fetch(e.request);if(!r.ok)throw Error(r.status);await c.put(e.request,r.clone());for(const k of await c.keys())if(/\/so\.json/.test(k.url)&&k.url!==e.request.url)await c.delete(k);return r}
    catch(x){return await c.match(e.request,{ignoreSearch:true})||Response.error()}})());
  if(e.request.mode!=='navigate')return;
  const desat=()=>caches.match('./',{cacheName:C}),
    xarxa=fetch(e.request.url,{cache:'no-cache'}).then(async r=>{if(!r.ok)throw Error(r.status);const c=await caches.open(C);await c.put('./',r.clone());return r});
  e.waitUntil(xarxa.catch(()=>{}));
  e.respondWith(Promise.race([xarxa,new Promise((_,n)=>setTimeout(n,4000))]).catch(async()=>await desat()||xarxa))});
