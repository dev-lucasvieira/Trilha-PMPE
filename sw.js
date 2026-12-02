const CACHE='trilha-pmpe-__BUILD_HASH__';
const ASSETS=["/src/domain/redacao-analyzer.js","/src/domain/redacao-state.js","/src/cloud/redacao-autosave.js","/src/ui/redacao.js","/data/redacao-temas.json","/","/index.html","/404.html","/src/ui/app.js","/src/domain/core.js","/src/data/data.js","/src/styles/styles.css","/favicon.svg","/src/cloud/cloud.js","/src/data/references.js","/src/data/local-library.js","/trilha-mark.svg","/src/data/study-summaries.js","/src/data/received-materials.js","/src/data/supplemental-quizzes.js","/src/data/pdf-simulado-keys.js","/src/cloud/cloud-config.js","/src/data/public-pdfs.js","/vendor/supabase.js","/manifest.webmanifest","/icons/icon-192.svg","/icons/icon-512.svg","/data/questions.json","/data/supplemental-questions.json","/data/summaries.json"];
// Activate updated caches even while an older app tab is open.
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(ASSETS.map(path=>new self.Request(path,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(key=>key.startsWith('trilha-pmpe-')&&key!==CACHE).map(key=>caches.delete(key)));
 await self.clients.claim();
 // A direct visit to the new section must not remain on an older route map.
 const clients=await self.clients.matchAll({type:'window'});
 for(const client of clients){
  const url=new URL(client.url);
  if(url.hash==='#redacao')await client.navigate(client.url).catch(()=>{});
 }
})()));
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin)return;
 if(request.mode==='navigate'&&(url.pathname==='/'||url.pathname==='/index.html')){
  event.respondWith(caches.open(CACHE).then(cache=>cache.match('/index.html')).then(hit=>hit||fetch(request)));return;
 }
 if(url.search||!ASSETS.includes(url.pathname))return;
 event.respondWith(caches.open(CACHE).then(cache=>cache.match(request)).then(hit=>hit||fetch(request)));
});
