/* BEAD kiosk: cache everything once, then run fully offline. Handles video Range requests (Safari). */
const CACHE='bead-v10';
const FILES=['./','index.html','bead-logo-motion.js','manifest.json','i/for.png','i/ht.png','i/logo.png','i/icon180.png','i/icon192.png','i/icon512.png','i/PretendardVariable.woff2','r/map_base.svg','r/map_zone.svg','r/roads.webp','r/f1.jpg','r/f2.jpg','r/f3.jpg','r/f4.jpg','r/f5.jpg','r/f6.jpg','r/sil_side.webp','r/sil_front.webp',
'v/attract.mp4','v/T1.mp4','v/T2.mp4','v/T3.mp4','v/T4.mp4','v/T5.mp4','v/T6.mp4','v/bike.mp4','v/bike_loaded.jpg','v/board.mp4','v/crab.mp4','v/drive.mp4',
'v/ramp.mp4','v/side.mp4','v/signal.mp4','v/signal_neutral.jpg','v/spin.mp4','v/spin_rev.mp4','v/tt_board.mp4','v/tt_drive.mp4'];
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(CACHE);
  for(const f of FILES){try{const r=await fetch(f,{cache:'reload'});if(r.ok) await c.put(f,r)}catch(err){}}
  self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys()) if(k!==CACHE) await caches.delete(k);await self.clients.claim()})())});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET') return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const isPage=req.mode==='navigate'||/\/(index\.html)?$/.test(new URL(req.url).pathname)||/\.(js|json)$/.test(new URL(req.url).pathname);
    if(isPage){try{const r=await fetch(req,{cache:'no-store'});if(r.ok){c.put(req,r.clone());return r}}catch(err){}}
    const url=new URL(req.url);let hit=await c.match(url.pathname.endsWith('/')?url.pathname+'index.html':req,{ignoreSearch:true})||await c.match(req,{ignoreSearch:true});
    if(!hit){try{const r=await fetch(req);if(r.ok&&!req.headers.get('range')) c.put(req,r.clone());return r}catch(err){return new Response('',{status:504})}}
    const range=req.headers.get('range');
    if(!range) return hit;
    const buf=await hit.arrayBuffer();const m=/bytes=(\d*)-(\d*)/.exec(range);
    let s=m&&m[1]?+m[1]:0,end=m&&m[2]?+m[2]:buf.byteLength-1;end=Math.min(end,buf.byteLength-1);
    return new Response(buf.slice(s,end+1),{status:206,headers:{'Content-Type':hit.headers.get('Content-Type')||'video/mp4','Content-Range':`bytes ${s}-${end}/${buf.byteLength}`,'Content-Length':String(end-s+1),'Accept-Ranges':'bytes'}});
  })());
});
