/* 8 клас · Уроки 23–24 · офлайн-кеш гри та картки прогресу.
   Дані учнів зберігаються окремо в localStorage, не в кеші. */
const CACHE='branching8-offline-20261129-v9';
const RESOURCES=['./','./index.html','./progress/','./progress/index.html','./practice/','./practice/index.html','./offline.js'];
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  // Отримуємо актуальні сторінки, минаючи старий HTTP-кеш браузера.
  await cache.addAll(RESOURCES.map(p=>new Request(new URL(p,self.registration.scope).href,{cache:'reload'})));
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
 if(url.origin!==self.location.origin ||
    !url.pathname.startsWith(new URL(self.registration.scope).pathname))return;

 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const isPage=request.mode==='navigate' ||
    url.pathname.endsWith('/index.html') ||
    url.pathname.endsWith('/');
  // ONLINE: сторінки завжди отримуємо з мережі — учні та вчитель бачать
  // останню версію. OFFLINE: використовуємо локальну копію без втрати прогресу.
  if(isPage){
   try{
    const fresh=await fetch(new Request(request,{cache:'no-store'}));
    if(fresh.ok){
     const canonical=url.origin+url.pathname;
     await cache.put(canonical,fresh.clone());
     // Обидва формати посилань на цю саму сторінку працюватимуть офлайн.
     const alternative=url.pathname.endsWith('/index.html')
        ? url.origin+url.pathname.replace(/index\.html$/,'')
        : url.pathname.endsWith('/')
          ? url.origin+url.pathname+'index.html'
          : null;
     if(alternative)await cache.put(alternative,fresh.clone());
    }
    return fresh;
   }catch(error){
    const cached=await cache.match(url.origin+url.pathname,{ignoreSearch:true});
    if(cached)return cached;
    throw error;
   }
  }

  const cached=await cache.match(request,{ignoreSearch:true});
  if(cached)return cached;
  try{return await fetch(request)}
  catch(error){throw error}
 })());
});