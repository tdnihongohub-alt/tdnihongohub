import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';
import { festivalDesigns,generalHeroImage } from '../src/festival-designs';

export function sharedOfflinePlugin():Plugin{return {
 name:'shared-learning-offline',apply:'build',enforce:'post',
 generateBundle(_options,bundle){
  const files=Object.keys(bundle).filter(name=>/^assets\/.+\.(js|css)$/.test(name)).sort();
  const publicCatalog=readFileSync(new URL('../public/published-learning/catalog.json',import.meta.url),'utf8');
  const artwork=[generalHeroImage,'/brand/td-nihongo-hub-logo.jpg',...festivalDesigns.flatMap(design=>[design.image,design.thumbnail])];
  const hash=createHash('sha256').update(files.join('|')+publicCatalog);
  for(const asset of artwork)hash.update(readFileSync(new URL('../public'+asset,import.meta.url)));
  const version=hash.digest('hex').slice(0,14);
  const assets=JSON.stringify(['/index.html',...files.map(name=>'/'+name),'/published-learning/catalog.json',...artwork]);
  this.emitFile({type:'asset',fileName:'shared-offline-sw.js',source:`
const CACHE='td-shared-shell-${version}';
const ASSETS=${assets};
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)));});
self.addEventListener('message',event=>{if(event.data?.type==='APPLY_SITE_UPDATE')event.waitUntil(self.skipWaiting());});
self.addEventListener('activate',event=>{event.waitUntil(Promise.all([self.clients.claim(),caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('td-shared-shell-')&&k!==CACHE).map(k=>caches.delete(k))))]));});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin)return;
 if(request.mode==='navigate'&&(/^\\/share\\/(lesson|quiz|flashcards)\\/[^/]+$/.test(url.pathname)||/^\\/courses\\/[^/]+\\/learn\\/?$/.test(url.pathname)||['/','/free-lessons','/writing','/vocabulary','/interview','/irodori','/courses','/community','/learn'].includes(url.pathname.endsWith('/')?url.pathname.slice(0,-1)||'/':url.pathname))){
  event.respondWith(fetch(request,{cache:'no-store'}).then(async response=>{if(response.ok)return response;return (await caches.match('/index.html',{cacheName:CACHE}))||response;}).catch(()=>caches.match('/index.html',{cacheName:CACHE})));return;
 }
 if(url.pathname==='/published-learning/catalog.json'){
  event.respondWith(caches.open(CACHE).then(async cache=>{try{const response=await fetch(request);if(response.ok){await cache.put(request,response.clone());return response;}return (await cache.match(request))||response;}catch(error){const saved=await cache.match(request);if(saved)return saved;throw error;}}));return;
 }
 if(ASSETS.includes(url.pathname))event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(request))||fetch(request)));
});
`});
 },
};}
