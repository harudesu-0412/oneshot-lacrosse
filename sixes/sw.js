const key='oneshot-sixes-v1',home=new URL('./',self.location).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(key);
 await cache.addAll(['./','manifest.webmanifest','icon192.png','icon512.png','apple.png'].map(path=>new Request(new URL(path,home),{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url);
 if(r.method!=='GET'||!u.href.startsWith(home))return;
 const path=u.pathname.slice(new URL(home).pathname.length);
 if(!['','index.html','manifest.webmanifest','icon192.png','icon512.png','apple.png'].includes(path))return;
 const url=home+(path==='index.html'?'':path);
 event.respondWith((async()=>{
  const cache=await caches.open(key);
  try{
   const response=await fetch(r,{cache:'no-cache'});
   if(response.ok)await cache.put(url,response.clone()).catch(()=>{});
   return response;
  }catch{return (await cache.match(url))||Response.error()}
 })());
});
