/* 함박꽃북토리 검색 PC: 인터넷이 끊겨도 화면이 열리도록 PC에 저장해 두기
   - 화면(index.html)·공개 자료(json): 인터넷이 되면 새로 받고, 안 되면 저장해 둔 것
   - 그림·글꼴·3D 도구: 저장해 둔 것을 먼저 씀 */
const CACHE='bookstory-v1';
const CORE=['./','index.html','cloud-config.js','site-data.json','locate.json','manifest.webmanifest','map/index.html','vendor/three.module.js','vendor/addons/controls/OrbitControls.js','assets/16f6c9c28c.woff2','assets/47eb1257cd.woff2','assets/7b44684484.jpg','assets/98154c16dd.png','assets/9923c930e0.woff2','assets/scene-winter.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const fresh=p=>p.endsWith('/')||/\.(html|json|webmanifest)$/.test(p)||p.endsWith('cloud-config.js');
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 if(fresh(u.pathname)){e.respondWith((async()=>{const c=await caches.open(CACHE);try{const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),5000);const res=await fetch(r,{cache:'no-cache',signal:ctl.signal});clearTimeout(t);if(res.ok)c.put(u.origin+u.pathname,res.clone());return res}catch(err){return (await c.match(r,{ignoreSearch:true}))||(await c.match(u.pathname.endsWith('/')?'index.html':r,{ignoreSearch:true}))||Response.error()}})());return}
 e.respondWith((async()=>{const c=await caches.open(CACHE),hit=await c.match(r,{ignoreSearch:true});if(hit)return hit;const res=await fetch(r);if(res.ok)c.put(r,res.clone());return res})())});
