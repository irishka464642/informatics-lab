const CACHE='informatics-editors-offline-v1';
const ROOT=new URL('./',self.location.href);
const pages=['27/','28/'].map(p=>new URL(p,ROOT).href);
const photos=[29,43,15,152,10,101,1018,1024,1039].flatMap(id=>['320/200','640/400'].map(size=>'https://picsum.photos/id/'+id+'/'+size));
async function prepare(){const c=await caches.open(CACHE);await Promise.all([...pages,...photos].map(async url=>{if(await c.match(url))return;const r=await fetch(url,{mode:'cors',cache:'reload'});if(!r.ok)throw Error('Unavailable: '+url);await c.put(url,r)}));}
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(async c=>{await Promise.all(pages.map(async url=>{const r=await fetch(url,{cache:'reload'});if(!r.ok)throw Error('Page unavailable');await c.put(url,r)}));await self.skipWaiting()}))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{if(e.data==='prepare-offline'){const p=e.ports[0];e.waitUntil(prepare().then(()=>p.postMessage({ok:true})).catch(err=>p.postMessage({ok:false,error:String(err)})))}});
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);const page=pages.find(p=>u.origin===ROOT.origin&&(u.pathname===new URL(p).pathname||u.pathname===new URL(p+'index.html').pathname));if(req.mode==='navigate'&&page){e.respondWith((async()=>{const c=await caches.open(CACHE);try{const r=await fetch(req);if(r.ok){await c.put(page,r.clone());return r}}catch{}return await c.match(page)||Response.error()})());return}if(photos.includes(u.href)){e.respondWith((async()=>{const c=await caches.open(CACHE);const hit=await c.match(u.href);if(hit)return hit;const r=await fetch(u.href,{mode:'cors'});if(r.ok)await c.put(u.href,r.clone());return r})())}});
