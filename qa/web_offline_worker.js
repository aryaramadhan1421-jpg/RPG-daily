/* R344 Web-only offline snapshot. VERSION and FILES are injected by package_web.py.
   No localStorage, IndexedDB, user data, API, or cross-origin requests are cached. */
const VERSION=__R344_VERSION__;
const FILES=__R344_FILES__;
const scope=self.registration.scope;
const prefix='system-rpg-offline:'+scope+':';
const cacheName=prefix+VERSION;
const urls=new Set(FILES.map(p=>new URL(p,scope).href));
const entry=new URL('index.html',scope).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  try{await cache.addAll([...urls].map(url=>new Request(url,{cache:'reload'})));}
  catch(error){await caches.delete(cacheName);throw error;}
  // No skipWaiting: let the currently open version finish normally.
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key);
  await self.clients.claim();
})()));
async function rangeResponse(request,response){
 const match=/^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range')||'');
 if(!match||(!match[1]&&!match[2]))return response;
 const data=await response.arrayBuffer(),size=data.byteLength;
 const start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));
 const end=match[1]&&match[2]?Math.min(size-1,Number(match[2])):size-1;
 if(start<0||start>=size||end<start)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${size}`}});
 const h=new Headers(response.headers);h.delete('Content-Encoding');h.set('Content-Range',`bytes ${start}-${end}/${size}`);h.set('Content-Length',String(end-start+1));h.set('Accept-Ranges','bytes');
 return new Response(data.slice(start,end+1),{status:206,headers:h});
}
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const u=new URL(req.url);if(!u.href.startsWith(scope))return;
 u.search='';u.hash='';
 const target=req.mode==='navigate'&&(u.href===scope||u.href===entry)?entry:u.href;
 if(!urls.has(target))return;
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName),hit=await cache.match(target);
  if(!hit)return fetch(req);
  return req.headers.has('range')?rangeResponse(req,hit):hit;
 })());
});
