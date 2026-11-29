/* Офлайн-індикатор для нового 10-рівневого квесту і картки. */
(()=>{
 'use strict';
 const status=document.getElementById('offlineState');if(!status)return;
 const scriptURL=new URL('sw.js',document.currentScript.src);
 const scope=new URL('./',scriptURL);
 const CACHE='branching8-offline-20261129-v9';
 const FILES=['./','./index.html','./progress/','./progress/index.html','./practice/','./practice/index.html','./offline.js'];
 let installed=false,pending=false;
 const set=(message,kind)=>{status.textContent=message;status.dataset.state=kind};
 function show(){
  if(installed){set(navigator.onLine?
   '✅ 10 рівнів, практична майстерня та картка збережені для роботи без інтернету.':
   '📴 Офлайн: обидва уроки та картка доступні. Прогрес зберігається в телефоні.',
   navigator.onLine?'ready':'offline');
  }else set(navigator.onLine?'⏳ Зберігаємо обидва уроки та картку для роботи без інтернету…':
    '⚠️ Спочатку відкрий гру один раз з інтернетом і дочекайся ✅.',navigator.onLine?'pending':'error');
 }
 async function ready(){
  if(!('caches' in window))return false;
  const names=await caches.keys();
  if(!names.includes(CACHE))return false;
  const cache=await caches.open(CACHE);
  const results=await Promise.all(FILES.map(p=>cache.match(new URL(p,scope).href)));
  return results.every(Boolean);
 }
 async function install(){
  if(pending)return;
  pending=true;
  try{
   if(!('serviceWorker' in navigator)||!('caches' in window)){
    set('⚠️ Цей браузер не підтримує офлайн-кеш. Спробуй Chrome або Safari.','error');return;
   }
   show();
   let reg=await navigator.serviceWorker.getRegistration(scope.href);
   if(reg&&reg.scope!==scope.href)reg=null;
   if(!reg){
    if(!navigator.onLine){show();return}
    reg=await navigator.serviceWorker.register(scriptURL.href,{scope:scope.href,updateViaCache:'none'});
   }else if(navigator.onLine){
    try {await reg.update()}catch{}
   }
   await navigator.serviceWorker.ready;
   installed=await ready();
   if(!installed&&navigator.onLine){
    try{await reg.update()}catch{}
    for(let i=0;i<24&&!installed;i++){
     installed=await ready();
     if(!installed)await new Promise(resolve=>setTimeout(resolve,400));
    }
   }
   if(!installed&&navigator.onLine)set('⚠️ Кеш ще не готовий. Онови сторінку з інтернетом і дочекайся зеленого повідомлення.','error');
   else show();
  }catch(e){set('⚠️ Не вдалося зберегти комплект. Перевір інтернет і відкрий сторінку ще раз.','error')}
  finally{pending=false}
 }
 window.addEventListener('online',()=>{show();if(!installed)install()});
 window.addEventListener('offline',show);
 install();
})();