const C="planner-v1",F=["./","index.html","icon.png","manifest.json"];
addEventListener("install",e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
addEventListener("activate",e=>e.waitUntil(clients.claim()));
addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;e.respondWith(fetch(r).then(x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put(r,y))}return x}).catch(()=>caches.match(r,{ignoreSearch:true})))});
