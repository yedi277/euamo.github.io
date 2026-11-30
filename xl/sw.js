/* 减脂塑形方案 离线缓存（service worker）
   策略：图片/动图 cache-first（健身房没信号也能看示范）；页面 network-first（有网先拿最新，断网回退缓存）。 */
const VER='xl-v20261130b';
const CORE=['./','./1.html','./index.html'];

self.addEventListener('install',function(e){
  e.waitUntil(
    caches.open(VER).then(function(c){
      return Promise.all(CORE.map(function(u){ return c.add(u).catch(function(){}); }));
    }).then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener('activate',function(e){
  e.waitUntil(
    caches.keys().then(function(ks){
      return Promise.all(ks.filter(function(k){ return k!==VER; }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET') return;
  let url;
  try{ url=new URL(e.request.url); }catch(err){ return; }
  if(url.origin!==location.origin) return;
  const p=url.pathname;

  if(/\.(jpg|jpeg|png|gif|webp|mp4)$/i.test(p)){
    // 媒体：cache-first
    e.respondWith(
      caches.match(e.request).then(function(r){
        if(r) return r;
        return fetch(e.request).then(function(resp){
          if(resp && resp.ok){
            const cl=resp.clone();
            caches.open(VER).then(function(c){ c.put(e.request,cl); });
          }
          return resp;
        });
      })
    );
  }else if(p.endsWith('/')||/\.html$/i.test(p)||!/\.[a-z0-9]{1,6}$/i.test(p)){
    // 页面：network-first，断网回退缓存
    e.respondWith(
      fetch(e.request).then(function(resp){
        if(resp && resp.ok){
          const cl=resp.clone();
          caches.open(VER).then(function(c){ c.put(e.request,cl); });
        }
        return resp;
      }).catch(function(){
        return caches.match(e.request).then(function(r){ return r||caches.match('./'); });
      })
    );
  }
});
