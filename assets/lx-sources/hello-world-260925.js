var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
const ENABLE_CACHE = true;
const CACHE_TTL = 20 * 60 * 1e3;
const TIMEOUT = 1e4;
const RACE_APIS = false;
const CONFIG = {
  kw: {
    name: "\u9177\u6211\u97F3\u4E50",
    apis: [
      {
        api: "https://musicserver.haitangw.cc/v1/music/resolve-url",
        idField: ["hash", "songmid", "rid", "id"],
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "Mozilla/5.0"
        },
        body: { source: "kw", rid: "{id}", level: "{quality}" },
        urlField: ["data.url"],
        quality: {
          atmos: "atmos",
          atmos_plus: "atmos_plus",
          master: "master"
        }
      },
      {
        api: "http://nmobi.kuwo.cn/mobi.s?f=web&user=0&source=kwplayerhd_ar_1.1.4.5_tianbao_T1A_qirui.apk&type=convert_url_with_sign&rid={id}&br={quality}",
        idField: ["rid", "hash", "songId", "id", "songmid"],
        urlField: ["data.url"],
        quality: {
          "128k": "128kmp3",
          "320k": "320kmp3",
          flac: "2000kflac",
          flac24bit: "4000kflac",
          hires: "4000kflac",
          atmos: "20201kmflac",
          atmos_plus: "20501kmflac",
          master: "20900kmflac"
        },
        headers: {
          "User-Agent": "Mozilla/5.0 (Linux; Android) AppleWebKit/537.36"
        }
      }
    ]
  },
  kg: {
    name: "\u9177\u72D7\u97F3\u4E50",
    apis: [
      {
        api: "http://103.79.184.97/api/music/url?source=kg&songId={id}&quality={quality}&key=6C1F-53W0-GRKI-EVFG",
        idField: ["hash", "songmid", "id", "rid"],
        headers: {
          "User-Agent": "Mozilla/5.0",
          "X-Card-Key": "6C1F-53W0-GRKI-EVFG"
        },
        urlField: ["url", "data.url"],
        quality: {
          "128k": "128k",
          "320k": "320k",
          flac: "flac"
        }
      },
      {
        api: "https://yy.zddyr.top/lx/api/?source=kg&quality={quality}&mainHash={id}",
        idField: ["hash", "songmid", "id", "rid"],
        urlField: ["url"],
        quality: {
          "128k": "128k",
          "320k": "320k",
          flac: "flac",
          hires: "hires"
        },
        before: /* @__PURE__ */ (() => {
          let deviceId = "", token = "", tokenTs = 0;
          const SCRIPT = "YYMusicSource", VER = "v1.0.0";
          return (params) => {
            var _a, _b, _c;
            if (!deviceId) deviceId = "lx-online-" + Math.random().toString(36).substring(2, 8) + Date.now().toString(36).slice(-4);
            if (!token || Date.now() - tokenTs > 5 * 60 * 1e3) {
              const payload = { device_id: deviceId, ip: "0.0.0.0", timestamp: Math.floor(Date.now() / 1e3), random: Math.random().toString(36).substring(2, 12) };
              try {
                if ((_c = (_b = (_a = globalThis.lx) == null ? void 0 : _a.utils) == null ? void 0 : _b.buffer) == null ? void 0 : _c.from) {
                  const buf = globalThis.lx.utils.buffer.from(JSON.stringify(payload), "utf-8");
                  token = globalThis.lx.utils.buffer.bufToString(buf, "base64");
                } else {
                  token = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
                }
              } catch (e) {
                token = "";
              }
              tokenTs = Date.now();
            }
            params.headers = params.headers || {};
            params.headers["X-Token"] = token;
            params.headers["X-Client"] = `${SCRIPT}/${VER} (Android)`;
            return params;
          };
        })()
      },
      {
        api: "https://musicserver.haitangw.cc/v1/music/resolve-url",
        idField: ["hash", "songmid", "id", "rid"],
        method: "POST",
        headers: { "Content-Type": "application/json", "User-Agent": "Mozilla/5.0" },
        body: { source: "kg", rid: "{id}", level: "{quality}" },
        urlField: ["data.url"],
        quality: {
          "128k": "standard",
          "320k": "exhigh",
          flac: "lossless",
          hires: "hires",
          atmos: "atmos",
          master: "clear"
        }
      }
    ]
  },
  tx: {
    name: "QQ\u97F3\u4E50",
    apis: [
      {
        api: "http://103.79.184.97/api/music/url?source=tx&songId={id}&quality={quality}&key=6C1F-53W0-GRKI-EVFG",
        idField: ["songmid", "id", "hash"],
        headers: { "User-Agent": "Mozilla/5.0", "X-Card-Key": "6C1F-53W0-GRKI-EVFG" },
        urlField: ["url", "data.url"],
        quality: { "128k": "128k", "320k": "320k", flac: "flac", flac24bit: "flac24bit" }
      },
      {
        api: "https://yy.zddyr.top/lx/api/?source=tx&songmid={id}&quality={quality}",
        idField: ["songmid", "id", "hash"],
        urlField: ["url"],
        quality: { "128k": "128k", "320k": "320k", flac: "flac", hires: "hires" },
        before: /* @__PURE__ */ (() => {
          let deviceId = "", token = "", tokenTs = 0;
          const SCRIPT = "YYMusicSource", VER = "v1.0.0";
          return (params) => {
            var _a, _b, _c;
            if (!deviceId) deviceId = "lx-online-" + Math.random().toString(36).substring(2, 8) + Date.now().toString(36).slice(-4);
            if (!token || Date.now() - tokenTs > 5 * 60 * 1e3) {
              const payload = { device_id: deviceId, ip: "0.0.0.0", timestamp: Math.floor(Date.now() / 1e3), random: Math.random().toString(36).substring(2, 12) };
              try {
                if ((_c = (_b = (_a = globalThis.lx) == null ? void 0 : _a.utils) == null ? void 0 : _b.buffer) == null ? void 0 : _c.from) {
                  const buf = globalThis.lx.utils.buffer.from(JSON.stringify(payload), "utf-8");
                  token = globalThis.lx.utils.buffer.bufToString(buf, "base64");
                } else {
                  token = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
                }
              } catch (e) {
                token = "";
              }
              tokenTs = Date.now();
            }
            params.headers = params.headers || {};
            params.headers["X-Token"] = token;
            params.headers["X-Client"] = `${SCRIPT}/${VER} (Android)`;
            return params;
          };
        })()
      },
      {
        api: "https://tang.api.s01s.cn/music_open_api.php?mid={id}",
        idField: ["songmid", "id", "hash"],
        urlField: ["song_play_url_pq", "song_play_url_sq", "song_play_url_hq", "song_play_url_standard", "song_play_url", "song_play_url_fq"],
        quality: {
          "128k": "song_play_url_standard",
          "320k": "song_play_url_hq",
          flac: "song_play_url_sq",
          flac24bit: "song_play_url_pq",
          atmos: "song_play_url_pq"
        },
        after: /* @__PURE__ */ __name((data) => {
          if (!data) throw new Error("tang \u65E0\u54CD\u5E94");
          const fields = ["song_play_url_pq", "song_play_url_sq", "song_play_url_hq", "song_play_url_standard", "song_play_url", "song_play_url_fq"];
          for (const f of fields) {
            if (typeof data[f] === "string" && data[f].trim()) return data[f].trim();
          }
          throw new Error("tang \u65E0\u94FE\u63A5");
        }, "after")
      },
      {
        api: "https://musicserver.haitangw.cc/v1/music/resolve-url",
        idField: ["songmid", "id", "hash"],
        method: "POST",
        headers: { "Content-Type": "application/json", "User-Agent": "Mozilla/5.0" },
        body: { source: "tx", rid: "{id}", level: "{quality}" },
        urlField: ["data.url"],
        quality: {
          "128k": "standard",
          "320k": "exhigh",
          flac: "lossless",
          flac24bit: "hires",
          hires: "hires",
          atmos: "1999",
          atmos_plus: "2999",
          master: "jymaster"
        }
      },
      {
        api: "https://a.aa.cab/qq.music?msg={keyword}&n=1&type={quality}",
        idField: ["songmid", "id", "hash"],
        urlField: ["data.music", "playUrl", "url", "data.url"],
        quality: { "128k": "0", "320k": "1", flac: "4", master: "5" }
      }
    ]
  },
  wy: {
    name: "\u7F51\u6613\u4E91\u97F3\u4E50",
    apis: [
      {
        api: "https://c.wwwweb.top/music/url",
        idField: ["hash", "songmid"],
        urlField: ["url"],
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "lx-music-desktop/2.10.1"
        },
        body: { source: "wy", musicId: "{id}", quality: "{quality}" },
        quality: {
          "128k": "128k",
          "320k": "320k",
          flac: "flac",
          flac24bit: "flac24bit",
          hires: "hires",
          atmos: "atmos",
          master: "master"
        },
        after: /* @__PURE__ */ __name((data) => {
          if (data.code === 200 && data.url) return data.url;
          throw new Error(data.message || "\u65E0\u6570\u636E");
        }, "after")
      },
      {
        api: "https://musicserver.haitangw.cc/v1/music/resolve-url",
        idField: ["songmid", "id", "hash"],
        method: "POST",
        headers: { "Content-Type": "application/json", "User-Agent": "Mozilla/5.0" },
        body: { source: "wy", rid: "{id}", level: "{quality}" },
        urlField: ["data.url"],
        quality: {
          "128k": "standard",
          "320k": "exhigh",
          flac: "lossless",
          flac24bit: "hires",
          hires: "hires",
          atmos: "jyeffect",
          master: "jymaster"
        }
      },
      {
        api: "https://yy.zddyr.top/lx/api/?source=wy&songmid={id}&quality={quality}",
        idField: ["hash", "songmid", "id"],
        urlField: ["url", "data.url"],
        quality: {
          "128k": "128k",
          "320k": "320k",
          flac: "flac",
          hires: "hires"
        },
        before: /* @__PURE__ */ (() => {
          let deviceId = "", token = "", tokenTs = 0;
          const SCRIPT = "YYMusicSource", VER = "v1.0.0";
          return (params) => {
            var _a, _b, _c;
            if (!deviceId) deviceId = "lx-online-" + Math.random().toString(36).substring(2, 8) + Date.now().toString(36).slice(-4);
            if (!token || Date.now() - tokenTs > 5 * 60 * 1e3) {
              const payload = { device_id: deviceId, ip: "0.0.0.0", timestamp: Math.floor(Date.now() / 1e3), random: Math.random().toString(36).substring(2, 12) };
              try {
                if ((_c = (_b = (_a = globalThis.lx) == null ? void 0 : _a.utils) == null ? void 0 : _b.buffer) == null ? void 0 : _c.from) {
                  const buf = globalThis.lx.utils.buffer.from(JSON.stringify(payload), "utf-8");
                  token = globalThis.lx.utils.buffer.bufToString(buf, "base64");
                } else {
                  token = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
                }
              } catch (e) {
                token = "";
              }
              tokenTs = Date.now();
            }
            params.headers = params.headers || {};
            params.headers["X-Token"] = token;
            params.headers["X-Client"] = `${SCRIPT}/${VER} (Android)`;
            return params;
          };
        })()
      },
      {
        api: "https://mcp.nianxinxz.com/share/ceshi/wy.php?id={id}&level={quality}",
        idField: ["hash", "songmid", "id"],
        urlField: ["url"],
        quality: {
          "128k": "standard",
          "320k": "exhigh",
          flac: "lossless",
          flac24bit: "hires",
          hires: "hires",
          master: "jymaster",
          atmos: "jyeffect"
        },
        after: /* @__PURE__ */ __name((data) => {
          if (data.code === 200 && data.url) return data.url;
          throw new Error(data.message || "mcp \u65E0\u6570\u636E");
        }, "after")
      },
      {
        api: "http://103.79.184.97/api/music/url?platform=wy&songId={id}&quality={quality}&key=6C1F-53W0-GRKI-EVFG",
        idField: ["songmid", "songId", "id", "hash"],
        urlField: ["url", "data.url", "data"],
        quality: {
          "128k": "128k",
          "320k": "320k",
          flac: "flac",
          flac24bit: "flac24bit",
          hires: "hires"
        },
        headers: {
          "User-Agent": "lx-music-mobile/2.0.0",
          "X-Card-Key": "6C1F-53W0-GRKI-EVFG"
        }
      }
    ]
  },
  mg: {
    name: "\u54AA\u5495\u97F3\u4E50",
    apis: [
      {
        api: "https://yy.zddyr.top/lx/api/?source=migu&songmid={id}&quality={quality}",
        idField: ["songmid", "id", "hash"],
        urlField: ["url", "data.url"],
        quality: { "128k": "128k", "320k": "320k", flac: "flac", hires: "hires" },
        before: /* @__PURE__ */ (() => {
          let deviceId = "", token = "", tokenTs = 0;
          const SCRIPT = "YYMusicSource", VER = "v1.0.0";
          return (params) => {
            var _a, _b, _c;
            if (!deviceId) deviceId = "lx-online-" + Math.random().toString(36).substring(2, 8) + Date.now().toString(36).slice(-4);
            if (!token || Date.now() - tokenTs > 5 * 60 * 1e3) {
              const payload = { device_id: deviceId, ip: "0.0.0.0", timestamp: Math.floor(Date.now() / 1e3), random: Math.random().toString(36).substring(2, 12) };
              try {
                if ((_c = (_b = (_a = globalThis.lx) == null ? void 0 : _a.utils) == null ? void 0 : _b.buffer) == null ? void 0 : _c.from) {
                  const buf = globalThis.lx.utils.buffer.from(JSON.stringify(payload), "utf-8");
                  token = globalThis.lx.utils.buffer.bufToString(buf, "base64");
                } else {
                  token = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
                }
              } catch (e) {
                token = "";
              }
              tokenTs = Date.now();
            }
            params.headers = params.headers || {};
            params.headers["X-Token"] = token;
            params.headers["X-Client"] = `${SCRIPT}/${VER} (Android)`;
            return params;
          };
        })()
      },
      {
        api: "https://oiapi.net/api/MiGu_Music?msg={keyword}&br={quality}&n=1",
        idField: ["songmid", "id", "hash"],
        urlField: ["data.url", "url"],
        quality: { "128k": "LQ", "320k": "HQ", flac: "SQ", hires: "SQ" }
      }
    ]
  }
};
const { EVENT_NAMES, request, on, send } = globalThis.lx;
const cache = /* @__PURE__ */ Object.create(null);
const sourceKeys = Object.keys(CONFIG);
const getCache = /* @__PURE__ */ __name((k) => {
  var _a;
  return ENABLE_CACHE && ((_a = cache[k]) == null ? void 0 : _a.expire) > Date.now() ? cache[k].data : (delete cache[k], null);
}, "getCache");
const setCache = /* @__PURE__ */ __name((k, d) => ENABLE_CACHE && (cache[k] = { data: d, expire: Date.now() + CACHE_TTL }), "setCache");
const httpRequest = /* @__PURE__ */ __name((url, options = {}) => new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error("\u8BF7\u6C42\u8D85\u65F6")), options.timeout || TIMEOUT);
  request(url, {
    method: options.method || "GET",
    headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36", ...options.headers },
    ...options.body !== void 0 ? { body: options.body } : {}
  }, (err, resp) => {
    clearTimeout(timer);
    if (err) return reject(err instanceof Error ? err : new Error(String(err)));
    if (!resp) return reject(new Error("\u7A7A\u54CD\u5E94"));
    resolve({ body: resp.body, statusCode: resp.statusCode || resp.status || 200, url: resp.url });
  });
}), "httpRequest");
const getField = /* @__PURE__ */ __name((obj, path) => path.split(".").reduce((val, p) => val == null ? void 0 : Array.isArray(val) ? /^\d+$/.test(p) ? val[+p] : val.map((v) => v == null ? void 0 : v[p]).find((v) => v != null && v !== "") : val[p], obj), "getField");
const asUrl = /* @__PURE__ */ __name((v) => typeof v === "string" && /^(https?:)?\/\//.test(v.trim()) ? v.trim().startsWith("//") ? "https:" + v.trim() : v.trim() : null, "asUrl");
const findUrl = /* @__PURE__ */ __name((data, fields) => data == null ? null : asUrl(data) || fields.map((f) => asUrl(getField(data, f))).find(Boolean) || null, "findUrl");
const getSongId = /* @__PURE__ */ __name((info, fields) => {
  var _a, _b;
  return (_b = (_a = fields.map((f) => getField(info, f)).find((v) => v !== void 0 && v !== null && v !== "")) == null ? void 0 : _a.toString()) != null ? _b : "";
}, "getSongId");
const qualitys = /* @__PURE__ */ Object.create(null);
const sources = /* @__PURE__ */ Object.create(null);
const idFieldsBySource = /* @__PURE__ */ Object.create(null);
sourceKeys.forEach((s) => {
  const apiList = CONFIG[s].apis || [];
  const qs = [...new Set(apiList.flatMap((a) => Object.keys(a.quality || {})))];
  qualitys[s] = qs.reduce((acc, q) => (acc[q] = q, acc), {});
  sources[s] = { name: CONFIG[s].name, type: "music", actions: ["musicUrl"], qualitys: qs };
  idFieldsBySource[s] = [...new Set(apiList.flatMap((a) => a.idField || []))];
});
qualitys.local = {};
sources.local = { name: "\u672C\u5730\u97F3\u4E50", type: "music", actions: ["musicUrl", "lyric", "pic"], qualitys: [] };
const FALLBACK = {
  master: ["master", "atmos_plus", "atmos", "hires", "flac24bit", "flac", "320k", "128k"],
  atmos_plus: ["atmos_plus", "atmos", "hires", "flac24bit", "flac", "320k", "128k"],
  atmos: ["atmos", "hires", "flac24bit", "flac", "320k", "128k"],
  hires: ["hires", "flac24bit", "flac", "320k", "128k"],
  flac24bit: ["flac24bit", "flac", "320k", "128k"],
  flac: ["flac", "320k", "128k"],
  "320k": ["320k", "128k"],
  "128k": ["128k"]
};
const substitute = /* @__PURE__ */ __name((val, map) => typeof val === "string" ? val.replace(/\{(id|quality|keyword)\}/g, (_, k) => {
  var _a;
  return (_a = map[k]) != null ? _a : "";
}) : Array.isArray(val) ? val.map((v) => substitute(v, map)) : val && typeof val === "object" ? Object.fromEntries(Object.entries(val).map(([k, v]) => [k, substitute(v, map)])) : val, "substitute");
const hasPlaceholder = /* @__PURE__ */ __name((api, name) => [api.api, api.body, api.headers].some((v) => v && JSON.stringify(v).includes(`{${name}}`)), "hasPlaceholder");
const resolveRedirectUrl = /* @__PURE__ */ __name((resp, baseUrl) => resp.url ? asUrl(resp.url) || (() => {
  try {
    return new URL(resp.url, baseUrl).href;
  } catch {
    return null;
  }
})() : null, "resolveRedirectUrl");
const buildParams = /* @__PURE__ */ __name((api, info, quality, keyword) => {
  const needsId = hasPlaceholder(api, "id");
  const needsKeyword = hasPlaceholder(api, "keyword");
  const id = needsId ? getSongId(info, api.idField) : "";
  if (needsId && !id) throw new Error("\u7F3A\u5C11id\u5B57\u6BB5");
  if (needsKeyword && !keyword) throw new Error("\u7F3A\u5C11\u6B4C\u66F2\u540D");
  const map = { id, keyword, quality: api.quality ? api.quality[quality] : quality };
  let params = {
    url: substitute(api.api, map),
    headers: api.headers ? substitute(api.headers, map) : void 0,
    body: api.body ? substitute(api.body, map) : void 0
  };
  if (typeof api.before === "function") params = api.before(params) || params;
  if (!params.url || /\{[^}]*\}/.test(params.url)) throw new Error("URL\u6A21\u677F\u672A\u914D\u7F6E");
  return params;
}, "buildParams");
const runRaw = /* @__PURE__ */ __name(async (api, params) => {
  if (api.followRedirect === false) return params.url;
  const tryMethod = /* @__PURE__ */ __name(async (method) => {
    const r = await httpRequest(params.url, { method, headers: params.headers, timeout: api.timeout });
    if (r.statusCode >= 400) {
      const err = new Error(`\u72B6\u6001\u7801${r.statusCode}`);
      err.statusCode = r.statusCode;
      throw err;
    }
    return r;
  }, "tryMethod");
  const firstMethod = api.method || "HEAD";
  let resp;
  try {
    resp = await tryMethod(firstMethod);
  } catch (e) {
    if (firstMethod === "GET" || e.statusCode !== 405) throw e;
    resp = await tryMethod("GET");
  }
  if ([301, 302, 303, 307, 308].includes(resp.statusCode)) {
    const abs = resolveRedirectUrl(resp, params.url);
    if (abs) return abs;
  }
  return params.url;
}, "runRaw");
const runStandard = /* @__PURE__ */ __name(async (api, params) => {
  const resp = await httpRequest(params.url, {
    method: api.method || "GET",
    headers: params.headers,
    body: params.body,
    timeout: api.timeout
  });
  if (api.followRedirect !== false && [301, 302, 303, 307, 308].includes(resp.statusCode)) {
    const abs = resolveRedirectUrl(resp, params.url);
    if (abs) return abs;
  }
  const direct = asUrl(resp.body);
  if (direct) return direct;
  const data = typeof resp.body === "string" ? JSON.parse(resp.body) : resp.body;
  const parsed = typeof api.after === "function" ? api.after(data) : data;
  if (typeof parsed === "string") {
    const u = asUrl(parsed);
    if (u) return u;
  }
  const result = findUrl(parsed, api.urlField || ["url", "data.url", "playUrl"]);
  if (result) return result;
  throw new Error("\u54CD\u5E94\u4E2D\u672A\u627E\u5230\u6709\u6548\u94FE\u63A5");
}, "runStandard");
const tryApi = /* @__PURE__ */ __name(async (s, info, quality) => {
  const apiList = CONFIG[s].apis;
  if (!(apiList == null ? void 0 : apiList.length)) throw new Error("\u65E0API\u914D\u7F6E");
  const keyword = encodeURIComponent(info.name || info.songname || "");
  const run = /* @__PURE__ */ __name(async (api) => {
    const tag = api.api.split("?")[0].split("/").pop() || "api";
    if (api.quality && !api.quality[quality]) throw new Error(`${tag}:\u4E0D\u652F\u6301${quality}`);
    try {
      const params = buildParams(api, info, quality, keyword);
      return await (api.raw ? runRaw(api, params) : runStandard(api, params));
    } catch (e) {
      throw new Error(`${tag}:${e.message}`);
    }
  }, "run");
  if (RACE_APIS) {
    try {
      return await Promise.any(apiList.map(run));
    } catch (agg) {
      throw new Error(`\u6240\u6709API\u5747\u5931\u8D25(${quality}) [${(agg.errors || [agg]).map((e) => e.message || String(e)).join(" | ")}]`);
    }
  }
  const fails = [];
  for (const api of apiList) {
    try {
      return await run(api);
    } catch (e) {
      fails.push(e.message || String(e));
    }
  }
  throw new Error(`\u6240\u6709API\u5747\u5931\u8D25(${quality}) [${fails.join(" | ")}]`);
}, "tryApi");
const inflight = /* @__PURE__ */ Object.create(null);
const apis = sourceKeys.reduce((acc, s) => {
  acc[s] = {
    async musicUrl(info, quality) {
      if (!info) throw new Error("\u7F3A\u5C11musicInfo");
      const identity = getSongId(info, idFieldsBySource[s]) || [info.name, info.singer || info.artist].filter(Boolean).join("-");
      const key = `${s}_${identity || `anon${Math.random().toString(36).slice(2)}`}_${quality}`;
      const cached = getCache(key);
      if (cached) return cached;
      if (inflight[key]) return inflight[key];
      const run = (async () => {
        const fails = [];
        for (const q of FALLBACK[quality] || [quality]) {
          if (!qualitys[s].hasOwnProperty(q)) continue;
          try {
            const result = await tryApi(s, info, q);
            if (result) {
              setCache(key, result);
              return result;
            }
          } catch (e) {
            fails.push(e.message || String(e));
          }
        }
        throw new Error(fails.length ? fails.join(" || ") : "\u6240\u6709\u97F3\u8D28\u5747\u5931\u8D25");
      })();
      inflight[key] = run;
      try {
        return await run;
      } finally {
        delete inflight[key];
      }
    }
  };
  return acc;
}, {});
on(EVENT_NAMES.request, ({ source, action, info } = {}) => {
  var _a;
  if (!apis[source] || action !== "musicUrl") return Promise.reject("\u4E0D\u652F\u6301");
  if (!((_a = qualitys[source]) == null ? void 0 : _a[info == null ? void 0 : info.type])) return Promise.reject(`\u4E0D\u652F\u6301\u7684\u97F3\u8D28: ${info == null ? void 0 : info.type}`);
  return apis[source].musicUrl(info.musicInfo, info.type).catch((e) => Promise.reject(e.message));
});
send(EVENT_NAMES.inited, { openDevTools: false, sources });
