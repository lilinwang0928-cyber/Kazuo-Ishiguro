/* 石黑一雄互動學習單：離線支援 */
const SHELL='ishiguro-shell-6658b7a4a6',AUDIO='ishiguro-audio',PAGE='%E7%9F%B3%E9%BB%91%E4%B8%80%E9%9B%84%E4%BA%92%E5%8B%95%E5%AD%B8%E7%BF%92%E5%96%AE-%E5%85%8B%E6%8B%89%E6%8B%89%E8%88%87%E5%A4%AA%E9%99%BD%E4%B8%AD%E6%96%87%E4%BC%B4%E8%AE%80.html',A={"ishiguro-ep1.m4a": "b11e2386", "ishiguro-ep2.m4a": "54bfaf53", "ishiguro-kokoro-quotes.m4a": "74cf99c2", "ishiguro-kokoro-passages.m4a": "c59ec059", "ishiguro-kokoro-chunks.m4a": "8c0efcd8", "ishiguro-kokoro-words.m4a": "03014d10", "ishiguro-kokoro-patterns.m4a": "3c27dcc0", "ishiguro-kokoro-1987.m4a": "c5f8ad7c", "ishiguro-kokoro-tap.m4a": "b6511623"};
const FILES=['index.html',PAGE,'manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('ishiguro-shell-')&&k!==SHELL)await caches.delete(k);
 const c=await caches.open(AUDIO);for(const r of await c.keys()){const u=new URL(r.url);if(A[u.pathname.split('/').pop()]!==u.searchParams.get('v'))await c.delete(r)}
 await self.clients.claim()})())});
/* iPhone 與 Chrome 播放音檔時只要一小段，從存好的檔案切出來 */
async function audio(req,name){const hit=await caches.match(name+'?v='+A[name],{cacheName:AUDIO});if(!hit)return fetch(req);
 const b=await hit.blob(),m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range')||''),h={'Content-Type':'audio/mp4','Accept-Ranges':'bytes'};
 if(!m||(!m[1]&&!m[2]))return new Response(b,{headers:{...h,'Content-Length':b.size}});
 let s=m[1]?+m[1]:Math.max(0,b.size-+m[2]),e=m[1]&&m[2]?Math.min(+m[2],b.size-1):b.size-1;
 if(s>=b.size||s>e)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+b.size}});
 return new Response(b.slice(s,e+1,'audio/mp4'),{status:206,headers:{...h,'Content-Range':`bytes ${s}-${e}/${b.size}`,'Content-Length':e-s+1}})}
/* 網頁先抓最新的，沒有網路才用存好的 */
async function page(req){const c=await caches.open(SHELL);try{const r=await Promise.race([fetch(req.url,{cache:'no-cache'}),new Promise((_,j)=>setTimeout(j,8000))]);if(r.ok&&!r.redirected)c.put(req.url.split(/[?#]/)[0],r.clone());return r}catch(x){return await c.match(req,{ignoreSearch:true})||await c.match(PAGE)||Response.error()}}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
 const n=u.pathname.split('/').pop();
 if(A[n]){if(!u.searchParams.has('v'))e.respondWith(audio(e.request,n));return}
 if(e.request.mode==='navigate'){e.respondWith(page(e.request));return}
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
