// Service Worker 运行时缓存（Web 部署用，Capacitor/Electron 不走此路径）。
//
// 面向高延迟 / 易丢包服务器的弱网策略：
// - 导航请求（HTML 文档）：stale-while-revalidate —— 有缓存立即返回实现秒开，
//   同时后台拉取新 HTML 并预热其中引用的 hash 产物；内容变化时通知页面提示刷新。
//   无缓存时走网络并缓存，保证首次访问正常。
// - 带内容哈希的构建产物（full/js|css|fonts|img）与共用 LX 音源（shared/）：cache-first
//   内容永不变化，命中即零网络等待。
// - 图片（含跨域封面）：cache-first，统一存进 music-images 缓存
//   （与 src/renderer/utils/webCache.ts 的 IMAGE_CACHE_NAME 一致，统计与三档清理共用）。
// - 其余同源静态文件：stale-while-revalidate。
// - API 请求（含同域 api.php / biliapi）：一律不拦截，保持浏览器默认行为，
//   避免缓存动态数据、避免 SW 线程与本地单线程 PHP 服务器争抢首屏连接。
// - activate 只清理旧缓存，不在安装/激活瞬间抢占带宽预热入口（本地 php -S 为单线程，
//   预热会与首屏 HTML/JS/CSS 排队造成白屏数秒）；首次导航无缓存时由 fetch 自动预热。
// - 缓存版本：打包脚本每次按入口 hash 注入唯一 VERSION，activate 时清理所有旧版本缓存；
//   music-images 独立保留，避免发版后封面全部重新跨洋下载。
// - 容量控制：hash 产物 / 静态 / 图片分别按最旧淘汰（200 / 120 / 400 条）。
// - 子路径部署：资源匹配兼容 /music/assets/... 这类非站点根目录访问。

const VERSION = '2027-01-02-2in1-B0tuSrxH';
// 打包脚本按构建变体注入：full=false / light=true（GitHub 海外轻量版）
const IS_LITE = false;
const ASSET_CACHE = `pp-assets-${VERSION}`; // hash 产物：cache-first
const PAGE_CACHE = `pp-pages-${VERSION}`; // HTML 导航：stale-while-revalidate
const STATIC_CACHE = `pp-static-${VERSION}`; // 无 hash 静态：stale-while-revalidate
const API_CACHE = `pp-api-${VERSION}`; // 轻量版海外只读接口：stale-while-revalidate
const IMAGE_CACHE = 'music-images'; // 图片（含跨域封面）：与 webCache.ts 同名

/** 缓存条目上限（activate 清空重建后重新累计） */
const ASSET_CACHE_MAX = 200;
const STATIC_CACHE_MAX = 120;
const API_CACHE_MAX = 60;
const IMAGE_CACHE_MAX = 400;
/** 轻量版海外只读接口缓存有效期（ms）与后台刷新延迟 */
const API_CACHE_TTL_MS = 5 * 60 * 1000;
const API_REFRESH_DELAY_MS = 300;

/** 后台刷新去重：同一导航 URL 30 秒内只发一次跨洋请求 */
const REFRESH_TTL_MS = 30_000;
/** 后台刷新延迟：让首屏 HTML/JS/CSS 先通过本地单线程服务器，再拉新版本 */
const REFRESH_DELAY_MS = 600;
const inflightRefresh = new Map();
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

self.addEventListener('install', () => {
  // 立即激活；入口预热统一放到 activate，install 不阻塞安装、不重复请求
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // 清理所有旧版本缓存；music-images 独立保留，发版不清空封面
      const names = await caches.keys();
      await Promise.all(
        names
          .filter(
            (n) =>
              (n.startsWith('pp-') || n.startsWith('music-') || n.startsWith('alger-')) &&
              n !== ASSET_CACHE &&
              n !== PAGE_CACHE &&
              n !== STATIC_CACHE &&
              n !== API_CACHE &&
              n !== IMAGE_CACHE
          )
          .map((n) => caches.delete(n))
      );
      await self.clients.claim();
    })()
  );
});

/** 判断是否为可长期缓存的产物路径：
 *  - 完整版构建产物：full/{js,css,fonts,img,misc}/（文件名含 hash，内容永不变化）
 *  - 共用 LX 音源：shared/（原版插件脚本，仅在替换文件时变化）
 *  兼容站点子路径部署（如 /music/full/js/...）。 */
function isHashedAsset(url) {
  return /\/(js|css|fonts|img|misc)\//.test(url.pathname) || /\/shared\//.test(url.pathname);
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

/** 轻量版：仅缓存海外 Cloudflare Worker 的无登录态只读稳定接口（与 Worker 边缘缓存白名单一致） */
const OVERSEAS_API_ORIGIN = 'https://wyy.527733.xyz';
const OVERSEAS_READ_PATHS = new Set([
  '/banner',
  '/top/artists',
  '/playlist/catlist',
  '/search/default',
  '/search/hot/detail',
  '/top/album',
  '/album/newest'
]);
function isOverseasReadApi(url) {
  if (url.origin !== OVERSEAS_API_ORIGIN) return false;
  if (!OVERSEAS_READ_PATHS.has(url.pathname)) return false;
  const rawCookie = url.searchParams.get('cookie') || '';
  return !rawCookie.includes('MUSIC_U=');
}

function buildApiCacheKey(url) {
  const key = new URL(url.href);
  for (const p of ['timestamp', 'device', '_t', 't']) key.searchParams.delete(p);
  return key.toString();
}

/** 缓存按插入顺序淘汰最旧条目（caches.keys() 返回插入顺序） */
async function trimCache(cache, max) {
  const keys = await cache.keys();
  if (keys.length <= max) return;
  for (const key of keys.slice(0, keys.length - max)) {
    await cache.delete(key);
  }
}

/** 从 HTML 中提取并预热关键构建产物（入口 JS/CSS），防止后台更新后首次刷新仍跨洋等待 */
async function warmupAssetsFromHtml(html, baseUrl) {
  const urls = new Set();
  const pattern = /<(?:script|link)\b[^>]*?(?:src|href)\s*=\s*["']([^"']+)["']/gi;
  let match;
  while ((match = pattern.exec(html)) && urls.size < 12) {
    const ref = match[1];
    if (!/(^|\/)(js|css)\//.test(ref)) continue;
    try {
      urls.add(new URL(ref, baseUrl).href);
    } catch {
      // 忽略无效相对路径
    }
  }
  if (!urls.size) return;
  const cache = await caches.open(ASSET_CACHE);
  await Promise.all(
    [...urls].map(async (url) => {
      if (await cache.match(url)) return;
      try {
        const res = await fetch(new Request(url, { credentials: 'same-origin' }));
        if (res && res.ok) await cache.put(url, res);
      } catch {
        // 弱网预热失败不影响当前页面
      }
    })
  );
  await trimCache(cache, ASSET_CACHE_MAX);
}

/** 页面空闲时上报的已加载同源产物：写入缓存，下次访问直接命中，减少本地/远端重复读取 */
const PRECACHE_MAX_URLS = 24;
async function precacheAssets(urls) {
  const cache = await caches.open(ASSET_CACHE);
  let added = 0;
  for (const raw of urls.slice(0, PRECACHE_MAX_URLS)) {
    try {
      const url = new URL(raw, self.registration.scope);
      if (url.origin !== self.location.origin || !/\/full\/(js|css|fonts|img)\//.test(url.pathname))
        continue;
      if (await cache.match(url.href)) continue;
      // 串行读取：避免与单线程本地服务器/弱网抢连接
      const res = await fetch(new Request(url.href, { credentials: 'same-origin' }));
      if (res && res.ok) {
        await cache.put(url.href, res);
        added += 1;
      }
    } catch {
      // 单个资源失败跳过
    }
  }
  if (added) await trimCache(cache, ASSET_CACHE_MAX);
}

async function precachePage(pageUrl) {
  try {
    const key = new Request(self.registration.scope);
    const cache = await caches.open(PAGE_CACHE);
    if (await cache.match(key)) return;
    const res = await fetch(new Request(pageUrl, { credentials: 'same-origin' }));
    if (!res || !res.ok) return;
    const html = await res.clone().text();
    if (!html || !html.trimStart().startsWith('<')) return;
    await cache.put(key, new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8' } }));
  } catch {
    // 失败不影响当前页面
  }
}

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || data.type !== 'PP_PRECACHE' || !Array.isArray(data.urls)) return;
  event.waitUntil(
    (async () => {
      await precacheAssets(data.urls);
      if (data.pageUrl) await precachePage(data.pageUrl);
    })()
  );
});

/** 通知已打开的页面：后台已拉到新版本，可提示用户刷新 */
async function notifyNewPage() {
  try {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of list) client.postMessage({ type: 'PP_NEW_PAGE' });
  } catch {
    // 忽略
  }
}

/** 后台刷新导航缓存并预热新资源（跨洋请求去重） */
function refreshNavigation(req, cachedHtml) {
  const key = req.url;
  const startedAt = Date.now();
  const last = inflightRefresh.get(key);
  if (last && startedAt - last < REFRESH_TTL_MS) return Promise.resolve();
  inflightRefresh.set(key, startedAt);

  return sleep(REFRESH_DELAY_MS)
    .then(() => fetch(req))
    .then(async (res) => {
      if (!res || !res.ok) return;
      const html = await res.clone().text();
      const cache = await caches.open(PAGE_CACHE);
      await cache.put(req, res);
      if (cachedHtml !== html) {
        await warmupAssetsFromHtml(html, req.url);
        await notifyNewPage();
      }
    })
    .catch(() => {})
    .finally(() => {
      setTimeout(() => {
        if (inflightRefresh.get(key) === startedAt) inflightRefresh.delete(key);
      }, REFRESH_TTL_MS);
    });
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (/(^|\/)sw\.js$/.test(new URL(req.url).pathname)) return; // SW 自身：始终网络最新

  // 1. HTML 导航：stale-while-revalidate（弱网秒开，后台更新并预热）
  if (req.mode === 'navigate') {
    event.respondWith(
      (async () => {
        const cache = await caches.open(PAGE_CACHE);
        const hit = await cache.match(req);
        if (hit) {
          event.waitUntil(
            (async () => {
              const cachedHtml = await hit.clone().text();
              await refreshNavigation(req, cachedHtml);
            })()
          );
          return hit;
        }
        const res = await fetch(req);
        if (res && res.ok) {
          event.waitUntil(
            (async () => {
              const html = await res.clone().text();
              await cache.put(
                req,
                new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8' } })
              );
              await warmupAssetsFromHtml(html, req.url);
            })()
          );
        }
        return res;
      })().catch(async () => {
        const cache = await caches.open(PAGE_CACHE);
        return (
          (await cache.match(req)) ||
          (await cache.match(new Request(self.registration.scope))) ||
          new Response('离线且无缓存', { status: 503 })
        );
      })
    );
    return;
  }

  const url = new URL(req.url);

  // 2. 图片（含跨域封面）：cache-first，统一进 music-images
  //    跨域 <img> 为 no-cors，拿到的 opaque 响应同样可由 Cache API 存储与命中
  if (req.destination === 'image') {
    event.respondWith(
      (async () => {
        const cache = await caches.open(IMAGE_CACHE);
        const hit = await cache.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res && (res.ok || res.type === 'opaque')) {
          event.waitUntil(
            cache
              .put(req, res.clone())
              .then(() => trimCache(cache, IMAGE_CACHE_MAX))
              .catch(() => {})
          );
        }
        return res;
      })()
    );
    return;
  }

  // 2.5 轻量版海外只读接口：stale-while-revalidate（5 分钟），
  //    缓存键剔除 timestamp/device 等非语义参数，避免每次打开重复跨洋拉取。
  //    直接缓存原始响应（cache.put(res.clone())），不重建 Response，
  //    避免 body 已解压但 content-encoding 头残留导致回放解析失败/卡顿。
  if (IS_LITE && isOverseasReadApi(url)) {
    event.respondWith(
      (async () => {
        const cacheKey = buildApiCacheKey(url);
        const cache = await caches.open(API_CACHE);
        const hit = await cache.match(cacheKey);
        if (hit) {
          const cachedAt = Date.parse(hit.headers.get('date') || '') || 0;
          if (!cachedAt || Date.now() - cachedAt >= API_CACHE_TTL_MS) {
            event.waitUntil(
              sleep(API_REFRESH_DELAY_MS)
                .then(() => fetch(req))
                .then(async (res) => {
                  if (!res || !res.ok) return;
                  await cache.put(cacheKey, res.clone());
                  await trimCache(cache, API_CACHE_MAX);
                })
                .catch(() => {})
            );
          }
          return hit;
        }
        const res = await fetch(req);
        if (res && res.ok) {
          event.waitUntil(
            cache
              .put(cacheKey, res.clone())
              .then(() => trimCache(cache, API_CACHE_MAX))
              .catch(() => {})
          );
        }
        return res;
      })().catch(
        async () =>
          (await caches.open(API_CACHE).then((c) => c.match(buildApiCacheKey(url)))) ||
          Promise.reject(new Error('offline'))
      )
    );
    return;
  }

  if (url.origin !== self.location.origin) return; // 其余跨域请求（API/统计等）：不拦截

  // 3. hash 产物：cache-first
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

  // 4. 无 hash 静态：stale-while-revalidate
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

  // 5. 其余同源请求（api.php / biliapi 等动态接口）：不拦截，
  //    交由浏览器直连，避免缓存动态响应与本地单线程服务器争抢连接
});
