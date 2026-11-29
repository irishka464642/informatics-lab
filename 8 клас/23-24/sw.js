/* 8 клас · Уроки 23–24 · офлайн-кеш гри та картки прогресу.
   Дані учнів зберігаються окремо в localStorage, не в кеші. */
const CACHE='branching8-offline-20261129-v2';
const RESOURCES=['./','./index.html','./progress/','./progress/index.html','./offline.js'];
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(RESOURCES.map(p=>new URL(p,self.registration.scope).href));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const list=await caches.keys();
  await Promise.all(list.filter(x=>x.startsWith('branching8-offline-')&&x!==CACHE).map(x=>caches.delete(x)));
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin||!url.pathname.startsWith(new URL(self.registration.scope).pathname))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const cached=await cache.match(request,{ignoreSearch:true});
  if(cached)return cached;
  try{return await fetch(request)}
  catch(e){
   if(request.mode==='navigate'){
    const alt=url.pathname.replace(/\/index\.html$/,'/');
    const response=await cache.match(url.origin+alt,{ignoreSearch:true});
    if(response)return response;
   }
   throw e;
  }
 })());
});