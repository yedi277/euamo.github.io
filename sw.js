// Service Worker 运行时缓存（Web 部署用，Capacitor/Electron 不走此路径）。
//
// 策略：
// - 导航请求（HTML 文档）：network-first —— 入口永远走网络，保证发新版后用户能拿到新页面；
//   网络失败（弱网/离线）时回退缓存，至少能打开。
// - 带内容哈希的构建产物（/assets/*、/lx-sources/*）：cache-first —— 文件名含 hash，
//   内容永不变化，命中即秒开；新 HTML 引用新 hash 文件会自动进缓存。
// - 其他同源静态文件（favicon.ico、icon-512.png、manifest.json、sw 自身不拦）：stale-while-revalidate
//   —— 先回缓存保证速度，同时后台更新，下次生效。
// - 跨域请求（API wyy.527733.xyz、统计脚本等）：一律不拦截，保持浏览器默认行为。
// - 缓存版本：打包脚本每次按入口 hash 注入唯一 VERSION，activate 时清理所有旧版本缓存，
//   避免反复发版导致旧 hash 产物在 Cache Storage 中不断堆积。
// - 容量控制：hash 产物与静态缓存分别按最旧淘汰（200 / 120 条），避免无限膨胀。
// - 子路径部署：资源匹配兼容 /music/assets/... 这类非站点根目录访问。
// - 首页（个人网址导航 index.html）：应用壳 SWR —— 预缓存内联了 CSS/JS 的单文件 HTML，
//   命中先返回缓存（秒开）同时后台拉新版；书签数据/雪碧图 SWR，图标（文件名带 hash）cache-first。
//   规则见下方 INDEX_* 常量，缓存名用独立的 idx- 前缀，不干扰音乐播放器缓存。
//   注意：重打包音乐 app 重新生成本文件时，必须保留 INDEX_* 相关代码，否则首页缓存会丢。

const VERSION = '2026-12-28-v1.0-lrG0c20m';
const ASSET_CACHE = `music-assets-${VERSION}`; // hash 产物：cache-first
const PAGE_CACHE = `music-pages-${VERSION}`; // HTML 导航：network-first 的回退
const STATIC_CACHE = `music-static-${VERSION}`; // 无 hash 静态：stale-while-revalidate

/**
 * 首页（个人网址导航 index.html）应用壳缓存。
 * 首页的 CSS/JS 已全部内联进 index.html，首屏只剩 1 个 HTML 请求；
 * 这里再把这份 HTML 预缓存：首次访问装好后，之后打开走 stale-while-revalidate
 * （先返回缓存秒开，同时后台拉新版，下次访问生效）。
 * 缓存名用 idx- 前缀，与音乐播放器的 music-/alger- 缓存互不干扰。
 */
const INDEX_VERSION = '2026-12-30-1';
const INDEX_SHELL_CACHE = `idx-shell-${INDEX_VERSION}`;
const INDEX_DATA_CACHE = `idx-data-${INDEX_VERSION}`;
const INDEX_NAV_PATHS = ['/', '/index.html']; // 首页导航请求
const INDEX_SWR_PATHS = ['/js/bookmarks.js', '/js/ql-sprite.webp', '/js/ql-sprite.png']; // 会变但文件名不带 hash：SWR
const INDEX_ICON_PREFIX = '/js/icons/'; // 文件名带 hash：cache-first

/** 缓存条目上限（activate 清空重建后重新累计） */
const ASSET_CACHE_MAX = 200;
const STATIC_CACHE_MAX = 120;
const INDEX_DATA_CACHE_MAX = 400;

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      // 预缓存首页应用壳，失败不阻塞安装（首次导航时会按需写入）
      try {
        const cache = await caches.open(INDEX_SHELL_CACHE);
        const res = await fetch(`${self.location.origin}/`, { cache: 'no-cache' });
        if (res && res.ok) await cache.put(`${self.location.origin}/`, res);
      } catch (_) {}
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // 清理所有旧版本缓存（VERSION 变更后全量失效）
      const names = await caches.keys();
      await Promise.all(
        names
          .filter(
            (n) =>
              ((n.startsWith('music-') || n.startsWith('alger-') || n.startsWith('pp-')) &&
                n !== ASSET_CACHE &&
                n !== PAGE_CACHE &&
                n !== STATIC_CACHE) ||
              (n.startsWith('idx-') && n !== INDEX_SHELL_CACHE && n !== INDEX_DATA_CACHE)
          )
          .map((n) => caches.delete(n))
      );
      await self.clients.claim();
    })()
  );
});

/** 判断是否为带内容哈希的构建产物路径（兼容站点子路径部署，如 /music/assets/...） */
function isHashedAsset(url) {
  return (
    /(^|\/)assets\//.test(url.pathname) ||
    /(^|\/)lx-sources\//.test(url.pathname)
  );
}

/** 无 hash 但允许 stale-while-revalidate 的静态文件 */
function isStaticFile(url) {
  const path = url.pathname;
  return (
    /(^|\/)favicon\.ico$/.test(path) ||
    /(^|\/)icon-512[^/]*$/.test(path) ||
    /(^|\/)apple-touch-icon\.png$/.test(path) ||
    /(^|\/)manifest\.json$/.test(path)
  );
}

/** 缓存按插入顺序淘汰最旧条目（caches.keys() 返回插入顺序） */
async function trimCache(cache, max) {
  const keys = await cache.keys();
  if (keys.length <= max) return;
  for (const key of keys.slice(0, keys.length - max)) {
    await cache.delete(key);
  }
}

/** 拉网络并写入缓存（成功响应才会写入），返回该响应 */
async function fetchAndPut(cacheName, request, maxEntries) {
  const cache = await caches.open(cacheName);
  const res = await fetch(request);
  if (res && res.ok) {
    cache
      .put(request, res.clone())
      .then(() => trimCache(cache, maxEntries))
      .catch(() => {});
  }
  return res;
}

/** cache-first：命中直接返回；未命中拉网络并写入缓存 */
async function cacheFirst(cacheName, request, maxEntries) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  if (hit) return hit;
  return fetchAndPut(cacheName, request, maxEntries).catch(() => Response.error());
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // API/跨域：不拦截
  if (/(^|\/)sw\.js$/.test(url.pathname)) return; // SW 自身：始终网络最新

  // 0. 首页应用壳：stale-while-revalidate
  //    缓存命中先秒出缓存页，同时后台无缓存拉新版写回，下次访问生效；
  //    未命中（首次访问/清过缓存）则等网络返回。
  if (req.mode === 'navigate' && INDEX_NAV_PATHS.indexOf(url.pathname) !== -1) {
    const shellUrl = `${url.origin}/`; // / 与 /index.html 共用同一份缓存
    const update = fetchAndPut(INDEX_SHELL_CACHE, new Request(shellUrl, { cache: 'no-cache' }), 1).catch(() => null);
    event.waitUntil(update);
    event.respondWith(
      caches
        .open(INDEX_SHELL_CACHE)
        .then((cache) => cache.match(shellUrl))
        .then(
          (hit) =>
            hit ||
            update.then(
              (res) =>
                res ||
                new Response('<!doctype html><meta charset="utf-8"><title>离线</title><p>当前离线，且首页还没有缓存。</p>', {
                  status: 503,
                  headers: { 'Content-Type': 'text/html; charset=utf-8' },
                })
            )
        )
    );
    return;
  }

  // 0.1 首页按需数据（书签数据、图标雪碧图）：SWR，文件名不带 hash 所以要先给缓存再后台更新
  if (INDEX_SWR_PATHS.indexOf(url.pathname) !== -1) {
    const update = fetchAndPut(INDEX_DATA_CACHE, req, INDEX_DATA_CACHE_MAX);
    event.waitUntil(update.then(() => {}, () => {}));
    event.respondWith(
      caches
        .open(INDEX_DATA_CACHE)
        .then((cache) => cache.match(req))
        .then((hit) => hit || update)
    );
    return;
  }

  // 0.2 首页书签图标（文件名带 hash，内容不变）：cache-first
  if (url.pathname.indexOf(INDEX_ICON_PREFIX) === 0) {
    event.respondWith(cacheFirst(INDEX_DATA_CACHE, req, INDEX_DATA_CACHE_MAX));
    return;
  }

  // 1. HTML 导航：network-first
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(PAGE_CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() =>
          caches
            .match(req)
            .then((hit) => hit || caches.match(new Request(self.registration.scope)))
            .then((hit) => hit || new Response('离线且无缓存', { status: 503 }))
        )
    );
    return;
  }

  // 2. hash 产物：cache-first
  if (isHashedAsset(url)) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res && res.ok) {
              const copy = res.clone();
              caches
                .open(ASSET_CACHE)
                .then((c) => c.put(req, copy).then(() => trimCache(c, ASSET_CACHE_MAX)))
                .catch(() => {});
            }
            return res;
          })
      )
    );
    return;
  }

  // 3. 无 hash 静态：stale-while-revalidate
  if (isStaticFile(url)) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const hit = await cache.match(req);
        const network = fetch(req)
          .then((res) => {
            if (res && res.ok) {
              cache
                .put(req, res.clone())
                .then(() => trimCache(cache, STATIC_CACHE_MAX))
                .catch(() => {});
            }
            return res;
          })
          .catch(() => hit);
        return hit || network;
      })
    );
    return;
  }

  // 4. 其余同源请求（如无 hash 的图片等）：network-first，失败回退缓存
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches
            .open(STATIC_CACHE)
            .then((c) => c.put(req, copy).then(() => trimCache(c, STATIC_CACHE_MAX)))
            .catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || Promise.reject(new Error('offline'))))
  );
});
