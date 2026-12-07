var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
const CACHE_TTL_MS = 216e5;
const CACHE_MAX_SIZE = 500;
const HTTP_URL_REGEX = /^https?:\/\//i;
const XINGHAI_MAIN_API = "https://music-api.gdstudio.xyz/api.php?use_xbridge3=true&loader_name=forest&need_sec_link=1&sec_link_scene=im&theme=light";
const XINGHAI_BACKUP_API = "https://music-dl.sayqz.com/api/";
const SUYIN_QQ_API = "https://oiapi.net/api/QQ_Music";
const SUYIN_QQ_KEY = "oiapi-ef6133b7-ac2f-dc7d-878c-d3e207a82575";
const SUYIN_163_API = "https://oiapi.net/api/Music_163";
const SUYIN_KUWO_API = "https://oiapi.net/api/Kuwo";
const SUYIN_MIGU_API = "https://api.xcvts.cn/api/music/migu";
const HUIBQ_API = "https://api.huibq.com/api";
const HUIBQ_REQUEST_KEY = "your_key_here";
const LINGCHUAN_API = "https://api.lingchuan.com/v1";
const CHANGQING_URL_TEMPLATES = {
  tx: "http://175.27.166.236/kgqq/qq.php?type=mp3&id={id}&level={level}",
  wy: "http://175.27.166.236/wy/wy.php?type=mp3&id={id}&level={level}",
  kw: "https://musicapi.haitangw.net/music/kw.php?type=mp3&id={id}&level={level}",
  kg: "https://music.haitangw.cc/kgqq/kg.php?type=mp3&id={id}&level={level}",
  mg: "https://music.haitangw.cc/musicapi/mg.php?type=mp3&id={id}&level={level}"
};
const NIANXIN_URL_TEMPLATES = {
  tx: "https://music.nxinxz.com/kgqq/tx.php?id={id}&level={level}&type=mp3",
  wy: "http://music.nxinxz.com/wy.php?id={id}&level={level}&type=mp3",
  kw: "http://music.nxinxz.com/kw.php?id={id}&level={level}&type=mp3",
  kg: "https://music.nxinxz.com/kgqq/kg.php?id={id}&level={level}&type=mp3",
  mg: "http://music.nxinxz.com/mg.php?id={id}&level={level}&type=mp3"
};
const QISHUI_SOURCE_ID = "qsvip";
const QISHUI_SOURCE_NAME = "\u6C7D\u6C34VIP";
const QISHUI_API_HTTPS = "https://api.vsaa.cn/api/music.qishui.vip";
const QISHUI_API_HTTP = "http://api.vsaa.cn/api/music.qishui.vip";
const QISHUI_PROXY_API = "https://proxy.qishui.vsaa.cn/qishui/proxy";
const PLATFORM_QUALITIES = {
  wy: ["24bit", "flac", "320k", "192k", "128k"],
  tx: ["24bit", "flac", "320k", "192k", "128k"],
  kw: ["24bit", "flac", "320k", "192k", "128k"],
  kg: ["24bit", "flac", "320k", "192k", "128k"],
  mg: ["24bit", "flac", "320k", "192k", "128k"]
};
const PLATFORM_TO_XINGHAI = {
  wy: "netease",
  tx: "tencent",
  kw: "kuwo",
  kg: "kugou",
  mg: "migu"
};
const QUALITY_TO_BR = {
  "128k": "128",
  "192k": "192",
  "320k": "320",
  flac: "740",
  flac24bit: "999",
  "24bit": "999"
};
const PLATFORM_TO_XINGHAI_BACKUP = {
  wy: "netease",
  tx: "qq",
  kw: "kuwo"
};
const QUALITY_TO_SUYIN_QQ_BR = {
  "128k": 7,
  "320k": 5,
  flac: 4,
  hires: 3,
  atmos: 2,
  master: 1,
  "24bit": 1
};
const QUALITY_TO_KUWO_BR = {
  flac: 1,
  "320k": 5,
  "128k": 7,
  "24bit": 1
};
const HIRES_QUALITY_SET = /* @__PURE__ */ new Set(["24bit", "flac", "flac24bit", "hires", "master", "atmos"]);
const QUALITY_PRIORITY = ["flac24bit", "flac", "320k", "192k", "128k"];
const urlCache = /* @__PURE__ */ new Map();
const { EVENT_NAMES, request, on, send } = globalThis.lx;
function httpRequest(url, options = { method: "GET" }) {
  return new Promise((resolve, reject) => {
    request(url, { timeout: 2e3, ...options }, (err, res) => {
      var _a;
      if (err) return reject(new Error(`\u8BF7\u6C42\u9519\u8BEF: ${err.message}`));
      let body = res == null ? void 0 : res.body;
      if (typeof body === "string") {
        const trimmed = body.trim();
        if (trimmed.startsWith("{") || trimmed.startsWith("[") || trimmed.startsWith('"')) {
          try {
            body = JSON.parse(trimmed);
          } catch (e) {
          }
        }
      }
      resolve({
        statusCode: (_a = res == null ? void 0 : res.statusCode) != null ? _a : 0,
        headers: (res == null ? void 0 : res.headers) || {},
        body
      });
    });
  });
}
__name(httpRequest, "httpRequest");
async function httpGet(url, params = {}) {
  const queryStr = Object.entries(params).filter(([, v]) => v !== void 0 && v !== null).map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join("&");
  const fullUrl = url + (queryStr ? (url.includes("?") ? "&" : "?") + queryStr : "");
  const res = await httpRequest(fullUrl, { method: "GET", timeout: 2e3 });
  if (res.statusCode >= 400) throw new Error(`HTTP\u9519\u8BEF: ${res.statusCode}`);
  return res.body;
}
__name(httpGet, "httpGet");
async function httpPost(url, body = {}, timeout = 5e3) {
  const res = await httpRequest(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    timeout
  });
  if (res.statusCode >= 400) throw new Error(`HTTP\u9519\u8BEF: ${res.statusCode}`);
  return res.body;
}
__name(httpPost, "httpPost");
async function httpGetWithFallback(url, params = {}, timeout = 5e3) {
  const urls = url === QISHUI_API_HTTPS ? [QISHUI_API_HTTPS, QISHUI_API_HTTP] : [url];
  let lastError = null;
  for (const u of urls) {
    try {
      const fullUrl = u + buildQueryString(params);
      const res = await httpRequest(fullUrl, { method: "GET", timeout });
      if (res.statusCode >= 400) throw new Error(`HTTP ${res.statusCode}`);
      return res.body;
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError || new Error("\u6C7D\u6C34VIP\u8BF7\u6C42\u5931\u8D25");
}
__name(httpGetWithFallback, "httpGetWithFallback");
function buildQueryString(params = {}) {
  const parts = Object.entries(params).filter(([, v]) => v !== void 0 && v !== null).map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`);
  return parts.length ? "?" + parts.join("&") : "";
}
__name(buildQueryString, "buildQueryString");
function normalizeQuality(quality) {
  const q = String(quality || "").toLowerCase();
  if (q === "128k") return "low";
  if (q === "320k") return "standard";
  if (q === "flac" || q === "flac24bit") return "lossless";
  return "128k";
}
__name(normalizeQuality, "normalizeQuality");
function selectQuality(requestedQuality, supportedQualities) {
  const requested = String(requestedQuality || "128k").toLowerCase();
  if (supportedQualities.includes(requested)) return requested;
  const idx = QUALITY_PRIORITY.indexOf(requested);
  const start = idx >= 0 ? idx : QUALITY_PRIORITY.length - 1;
  for (let i = start; i < QUALITY_PRIORITY.length; i++) {
    if (supportedQualities.includes(QUALITY_PRIORITY[i])) return QUALITY_PRIORITY[i];
  }
  for (let i = QUALITY_PRIORITY.length - 1; i >= 0; i--) {
    if (supportedQualities.includes(QUALITY_PRIORITY[i])) return QUALITY_PRIORITY[i];
  }
  return supportedQualities[0] || "128k";
}
__name(selectQuality, "selectQuality");
function qualityToNetease(quality) {
  const q = String(quality || "128k").toLowerCase();
  if (q === "flac" || q === "flac24bit" || q === "hires" || q === "master" || q === "atmos") return "lossless";
  if (q === "320k" || q === "192k") return "exhigh";
  return "standard";
}
__name(qualityToNetease, "qualityToNetease");
function qualityToSuyinQQ(quality) {
  const q = String(quality || "128k").toLowerCase();
  if (q === "flac24bit") return "hires";
  if (q === "192k") return "320k";
  return QUALITY_TO_SUYIN_QQ_BR[q] ? q : "128k";
}
__name(qualityToSuyinQQ, "qualityToSuyinQQ");
function getMobileUserAgent() {
  return "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1";
}
__name(getMobileUserAgent, "getMobileUserAgent");
function getSongId(songInfo) {
  return ((songInfo == null ? void 0 : songInfo.id) || (songInfo == null ? void 0 : songInfo.songmid) || (songInfo == null ? void 0 : songInfo.songId) || (songInfo == null ? void 0 : songInfo.hash) || (songInfo == null ? void 0 : songInfo.rid) || (songInfo == null ? void 0 : songInfo.mid) || (songInfo == null ? void 0 : songInfo.strMediaMid) || (songInfo == null ? void 0 : songInfo.mediaId) || "").toString();
}
__name(getSongId, "getSongId");
function getHashOrMid(songInfo) {
  var _a, _b, _c;
  return (_c = (_b = (_a = songInfo == null ? void 0 : songInfo.hash) != null ? _a : songInfo == null ? void 0 : songInfo.songmid) != null ? _b : songInfo == null ? void 0 : songInfo.id) != null ? _c : null;
}
__name(getHashOrMid, "getHashOrMid");
function getQQSongId(songInfo) {
  var _a, _b, _c, _d, _e, _f;
  const mid = ((_b = (_a = songInfo == null ? void 0 : songInfo.meta) == null ? void 0 : _a.qq) == null ? void 0 : _b.mid) || ((_c = songInfo == null ? void 0 : songInfo.meta) == null ? void 0 : _c.mid) || (songInfo == null ? void 0 : songInfo.songmid) || (typeof (songInfo == null ? void 0 : songInfo.id) === "string" && !/^\d+$/.test(songInfo.id) ? songInfo.id : null);
  if (mid) return { type: "mid", value: mid };
  const songid = ((_e = (_d = songInfo == null ? void 0 : songInfo.meta) == null ? void 0 : _d.qq) == null ? void 0 : _e.songid) || ((_f = songInfo == null ? void 0 : songInfo.meta) == null ? void 0 : _f.songid) || (typeof (songInfo == null ? void 0 : songInfo.id) === "number" ? songInfo.id : typeof (songInfo == null ? void 0 : songInfo.id) === "string" && /^\d+$/.test(songInfo.id) ? Number(songInfo.id) : null);
  if (songid) return { type: "songid", value: songid };
  return null;
}
__name(getQQSongId, "getQQSongId");
function normalizeSongInfo(raw) {
  const id = (raw == null ? void 0 : raw.id) || (raw == null ? void 0 : raw.vid) ? String(raw.id || raw.vid) : "";
  return {
    id,
    songmid: id,
    hash: id,
    name: (raw == null ? void 0 : raw.name) ? String(raw.name) : "\u672A\u77E5\u6B4C\u66F2",
    singer: (raw == null ? void 0 : raw.artists) ? String(raw.artists) : "\u672A\u77E5\u6B4C\u624B",
    albumName: (raw == null ? void 0 : raw.album) ? String(raw.album) : "",
    duration: (raw == null ? void 0 : raw.duration) ? Math.floor(Number(raw.duration) / 1e3) : 0,
    pic: (raw == null ? void 0 : raw.cover) || (raw == null ? void 0 : raw.pic) ? String(raw.cover || raw.pic) : "",
    _raw: raw || {}
  };
}
__name(normalizeSongInfo, "normalizeSongInfo");
function getFirstData(response) {
  const data = response == null ? void 0 : response.data;
  if (Array.isArray(data)) return data[0] || null;
  if (data && typeof data === "object" && data[0]) return data[0];
  return null;
}
__name(getFirstData, "getFirstData");
function normalizeKeyword(keyword) {
  if (!keyword) return "";
  return String(keyword).replace(/\(\s*Live\s*\)/gi, "").replace(/\([^)]*\)/g, "").replace(/\s+/g, "").replace(/[^\w\u4e00-\u9fa5]/g, "").trim().toLowerCase();
}
__name(normalizeKeyword, "normalizeKeyword");
function titleMatch(a, b) {
  const na = normalizeKeyword(a);
  const nb = normalizeKeyword(b);
  if (!na || !nb) return true;
  return na.includes(nb) || nb.includes(na);
}
__name(titleMatch, "titleMatch");
function buildSearchKeywords(songInfo) {
  const keywords = [];
  const name = (songInfo == null ? void 0 : songInfo.name) || "";
  const album = (songInfo == null ? void 0 : songInfo.albumName) || (songInfo == null ? void 0 : songInfo.album) || "";
  const singer = (songInfo == null ? void 0 : songInfo.singer) || "";
  if (name && album) {
    const kw = normalizeKeyword(name + album);
    if (kw) keywords.push({ keyword: kw, strict: true });
  }
  if (name && singer) {
    const kw = normalizeKeyword(name + singer);
    if (kw) keywords.push({ keyword: kw, strict: true });
  }
  if (name) {
    const kw = normalizeKeyword(name);
    if (kw) keywords.push({ keyword: kw, strict: false });
  }
  return keywords;
}
__name(buildSearchKeywords, "buildSearchKeywords");
function songInfoMatch(responseData, songInfo) {
  var _a, _b, _c;
  const song = (responseData == null ? void 0 : responseData.song) || ((_a = responseData == null ? void 0 : responseData.data) == null ? void 0 : _a.song) || "";
  const singer = (responseData == null ? void 0 : responseData.singer) || ((_b = responseData == null ? void 0 : responseData.data) == null ? void 0 : _b.singer) || "";
  const album = (responseData == null ? void 0 : responseData.album) || ((_c = responseData == null ? void 0 : responseData.data) == null ? void 0 : _c.album) || "";
  if (!titleMatch(song, (songInfo == null ? void 0 : songInfo.name) || "")) return false;
  if ((songInfo == null ? void 0 : songInfo.singer) && singer && !titleMatch(singer, songInfo.singer)) return false;
  if (((songInfo == null ? void 0 : songInfo.albumName) || (songInfo == null ? void 0 : songInfo.album)) && album && !titleMatch(album, songInfo.albumName || songInfo.album)) return false;
  return true;
}
__name(songInfoMatch, "songInfoMatch");
function songTitleMatch(responseData, songInfo) {
  if (!titleMatch((responseData == null ? void 0 : responseData.title) || "", (songInfo == null ? void 0 : songInfo.name) || "")) return false;
  if ((songInfo == null ? void 0 : songInfo.singer) && (responseData == null ? void 0 : responseData.artist) && !titleMatch(responseData.artist, songInfo.singer)) return false;
  if (((songInfo == null ? void 0 : songInfo.albumName) || (songInfo == null ? void 0 : songInfo.album)) && (responseData == null ? void 0 : responseData.album) && !titleMatch(responseData.album, songInfo.albumName || songInfo.album)) return false;
  return true;
}
__name(songTitleMatch, "songTitleMatch");
function parseMessageSongInfo(message) {
  if (!message) return null;
  const result = {};
  const lines = String(message).split("\n");
  for (const line of lines) {
    if (line.startsWith("\u6B4C\u540D\uFF1A")) result.song = line.replace("\u6B4C\u540D\uFF1A", "").trim();
    if (line.startsWith("\u6B4C\u624B\uFF1A")) result.singer = line.replace("\u6B4C\u624B\uFF1A", "").trim();
    if (line.startsWith("\u4E13\u8F91\uFF1A")) result.album = line.replace("\u4E13\u8F91\uFF1A", "").trim();
  }
  return result.song ? result : null;
}
__name(parseMessageSongInfo, "parseMessageSongInfo");
function validateUrl(url, sourceName) {
  if (!url || typeof url !== "string") throw new Error(`${sourceName}\u8FD4\u56DE\u7A7AURL`);
  if (!HTTP_URL_REGEX.test(url.trim())) throw new Error(`${sourceName}\u975E\u6CD5URL\u683C\u5F0F`);
  return url;
}
__name(validateUrl, "validateUrl");
function buildCacheKey(prefix, songInfo, quality = "") {
  const name = (songInfo == null ? void 0 : songInfo.name) || "";
  const singer = (songInfo == null ? void 0 : songInfo.singer) || "";
  const album = (songInfo == null ? void 0 : songInfo.albumName) || (songInfo == null ? void 0 : songInfo.album) || "";
  return `${prefix}_${name}_${singer}_${album}_${quality}`;
}
__name(buildCacheKey, "buildCacheKey");
function getCachedUrl(cacheKey) {
  const entry = urlCache.get(cacheKey);
  if (!entry) return null;
  if (Date.now() - entry.timestamp >= CACHE_TTL_MS) {
    urlCache.delete(cacheKey);
    return null;
  }
  return entry.url;
}
__name(getCachedUrl, "getCachedUrl");
function setCachedUrl(cacheKey, url) {
  urlCache.set(cacheKey, { url, timestamp: Date.now() });
  if (urlCache.size > CACHE_MAX_SIZE) {
    const oldestKey = urlCache.keys().next().value;
    if (oldestKey !== void 0) urlCache.delete(oldestKey);
  }
}
__name(setCachedUrl, "setCachedUrl");
async function xinghaiMainGetUrl(platform, songId, quality, songInfo) {
  const source = PLATFORM_TO_XINGHAI[platform];
  if (!source) throw new Error("\u661F\u6D77\u4E3BAPI\u4E0D\u652F\u6301\u8BE5\u5E73\u53F0");
  const id = songId != null ? songId : getHashOrMid(songInfo);
  if (!id) throw new Error("\u7F3A\u5C11songId");
  const selectedQuality = selectQuality(quality, ["128k", "192k", "320k", "flac", "flac24bit"]);
  const br = QUALITY_TO_BR[selectedQuality];
  if (!br) throw new Error("\u661F\u6D77\u4E3BAPI\u97F3\u8D28\u6620\u5C04\u5931\u8D25");
  const url = `${XINGHAI_MAIN_API}&types=url&source=${encodeURIComponent(source)}&id=${encodeURIComponent(id)}&br=${br}`;
  const res = await httpRequest(url, { method: "GET", headers: { "User-Agent": "LX-Music-Mobile", Accept: "application/json" } });
  const body = res.body;
  if (!body || typeof body !== "object" || !body.url) throw new Error((body == null ? void 0 : body.message) || "\u661F\u6D77\u4E3BAPI\u672A\u8FD4\u56DE\u53EF\u7528URL");
  return body.url;
}
__name(xinghaiMainGetUrl, "xinghaiMainGetUrl");
async function xinghaiBackupGetUrl(platform, songId, quality, songInfo) {
  const source = PLATFORM_TO_XINGHAI_BACKUP[platform];
  if (!source) throw new Error("\u661F\u6D77\u5907API\u4E0D\u652F\u6301\u8BE5\u5E73\u53F0");
  const id = songId != null ? songId : getHashOrMid(songInfo);
  if (!id) throw new Error("\u7F3A\u5C11songId");
  const selectedQuality = selectQuality(quality, ["128k", "192k", "320k", "flac", "flac24bit"]);
  return `${XINGHAI_BACKUP_API}?source=${encodeURIComponent(source)}&id=${encodeURIComponent(id)}&type=url&br=${encodeURIComponent(selectedQuality)}`;
}
__name(xinghaiBackupGetUrl, "xinghaiBackupGetUrl");
async function huibqGetUrl(platform, songId, quality, songInfo) {
  var _a;
  if (!HUIBQ_API || !HUIBQ_REQUEST_KEY) throw new Error("Huibq\u672A\u914D\u7F6E");
  const hashOrMid = (_a = songInfo == null ? void 0 : songInfo.hash) != null ? _a : songInfo == null ? void 0 : songInfo.songmid;
  if (!hashOrMid) throw new Error("Huibq\u7F3A\u5C11hash/songmid");
  const selectedQuality = selectQuality(quality, ["320k", "128k"]);
  const url = `${HUIBQ_API}/url/${platform}/${encodeURIComponent(hashOrMid)}/${encodeURIComponent(selectedQuality)}`;
  const res = await httpRequest(url, {
    method: "GET",
    headers: { "Content-Type": "application/json", "User-Agent": getMobileUserAgent(), "X-Request-Key": HUIBQ_REQUEST_KEY }
  });
  const body = res.body;
  if (!body || typeof body !== "object" || Number.isNaN(Number(body.code))) throw new Error("Huibq\u8FD4\u56DE\u65E0\u6548");
  switch (Number(body.code)) {
    case 0:
      if (!body.url) throw new Error("Huibq\u8FD4\u56DE\u7A7AURL");
      return body.url;
    case 1:
      throw new Error("Huibq block ip");
    case 2:
      throw new Error("Huibq get music url failed");
    case 4:
      throw new Error("Huibq too many requests");
    case 5:
      throw new Error("Huibq param error");
    case 6:
      throw new Error("Huibq internal server error");
    default:
      throw new Error(body.message || "Huibq unknown error");
  }
}
__name(huibqGetUrl, "huibqGetUrl");
async function lingchuanGetUrl(platform, songId, quality, songInfo) {
  var _a;
  if (!LINGCHUAN_API) throw new Error("\u8046\u5DDD\u672A\u914D\u7F6E");
  const hashOrMid = (_a = songInfo == null ? void 0 : songInfo.hash) != null ? _a : songInfo == null ? void 0 : songInfo.songmid;
  if (!hashOrMid) throw new Error("\u8046\u5DDD\u7F3A\u5C11hash/songmid");
  const selectedQuality = selectQuality(quality, ["320k", "128k"]);
  const url = `${LINGCHUAN_API}/url?source=${encodeURIComponent(platform)}&songId=${encodeURIComponent(hashOrMid)}&quality=${encodeURIComponent(selectedQuality)}`;
  const res = await httpRequest(url, {
    method: "GET",
    headers: { "Content-Type": "application/json", "User-Agent": getMobileUserAgent() },
    follow_max: 5
  });
  const body = res.body;
  if (!body || typeof body !== "object" || Number.isNaN(Number(body.code))) throw new Error("\u8046\u5DDD\u8FD4\u56DE\u65E0\u6548");
  switch (Number(body.code)) {
    case 200:
      if (!body.url) throw new Error("\u8046\u5DDD\u8FD4\u56DE\u7A7AURL");
      return body.url;
    case 403:
      throw new Error("\u8046\u5DDD403 forbidden");
    case 429:
      throw new Error("\u8046\u5DDD429 rate limit");
    case 500:
      throw new Error(`\u8046\u5DDD500 ${body.message || "server error"}`);
    default:
      throw new Error(body.message || "\u8046\u5DDD\u672A\u77E5\u9519\u8BEF");
  }
}
__name(lingchuanGetUrl, "lingchuanGetUrl");
async function suyinQQGetUrl(songInfo, quality) {
  const qqId = getQQSongId(songInfo);
  if (!qqId) throw new Error("\u6EAF\u97F3QQ\u7F3A\u5C11songmid/id");
  const normalizedQuality = qualityToSuyinQQ(quality);
  const startBr = QUALITY_TO_SUYIN_QQ_BR[normalizedQuality] || QUALITY_TO_SUYIN_QQ_BR["128k"];
  const brList = [startBr, 4, 5, 7].filter((val, idx, arr) => arr.indexOf(val) === idx && val >= startBr).sort((a, b) => a - b);
  let lastError = null;
  for (const br of brList) {
    try {
      const reqParams = { key: SUYIN_QQ_KEY, type: "json", br, n: 1 };
      if (qqId.type === "mid") reqParams.mid = qqId.value;
      else reqParams.songid = qqId.value;
      const res = await httpGet(SUYIN_QQ_API, reqParams);
      if (res == null ? void 0 : res.music) return res.music;
      if (res == null ? void 0 : res.url) return res.url;
      if (res == null ? void 0 : res.message) {
        const match = String(res.message).match(/音频链接[：:](.+?)(?:\n|$)/);
        if (match && match[1]) return match[1].trim();
      }
      throw new Error("\u6EAF\u97F3QQ\u672A\u627E\u5230\u97F3\u9891\u94FE\u63A5");
    } catch (e) {
      lastError = e;
    }
  }
  throw new Error(`\u6EAF\u97F3QQ\u5168\u90E8\u97F3\u8D28\u5C1D\u8BD5\u5931\u8D25: ${(lastError == null ? void 0 : lastError.message) || "unknown"}`);
}
__name(suyinQQGetUrl, "suyinQQGetUrl");
async function suyin163GetUrl(songInfo) {
  const id = (songInfo == null ? void 0 : songInfo.songmid) || (songInfo == null ? void 0 : songInfo.id);
  if (!id) throw new Error("\u6EAF\u97F3163\u7F3A\u5C11songmid/id");
  const res = await httpGet(SUYIN_163_API, { id });
  if ((res == null ? void 0 : res.code) === 0 && (res == null ? void 0 : res.data)) {
    const item = Array.isArray(res.data) ? res.data[0] : res.data;
    if (item == null ? void 0 : item.url) return item.url;
  }
  throw new Error("\u6EAF\u97F3163\u83B7\u53D6\u5931\u8D25");
}
__name(suyin163GetUrl, "suyin163GetUrl");
async function suyinKuwoSearch(keyword, br, songInfo = null) {
  var _a;
  const res = await httpGet(SUYIN_KUWO_API, { msg: keyword, n: 1, br });
  if ((_a = res == null ? void 0 : res.data) == null ? void 0 : _a.url) {
    if (songInfo && !songInfoMatch(res, songInfo)) throw new Error("\u6EAF\u97F3\u9177\u6211\u6B4C\u66F2\u4FE1\u606F\u4E0D\u5339\u914D");
    return res.data.url;
  }
  if (res == null ? void 0 : res.message) {
    const match = String(res.message).match(/音乐链接[：:](\S+)/);
    if (match && match[1]) {
      if (songInfo) {
        const parsed = parseMessageSongInfo(res.message);
        if (parsed && !songInfoMatch(parsed, songInfo)) throw new Error("\u6EAF\u97F3\u9177\u6211\u6B4C\u66F2\u4FE1\u606F\u4E0D\u5339\u914D");
      }
      return match[1];
    }
  }
  throw new Error("\u6EAF\u97F3\u9177\u6211\u672A\u627E\u5230\u94FE\u63A5");
}
__name(suyinKuwoSearch, "suyinKuwoSearch");
async function suyinKuwoGetUrl(songInfo, quality) {
  if (!(songInfo == null ? void 0 : songInfo.name)) throw new Error("\u6EAF\u97F3\u9177\u6211\u9700\u8981\u6B4C\u66F2\u540D");
  const cacheKey = buildCacheKey("kw", songInfo, quality);
  const cached = getCachedUrl(cacheKey);
  if (cached) return cached;
  const selectedQuality = selectQuality(quality, ["flac", "320k", "128k"]);
  const br = QUALITY_TO_KUWO_BR[selectedQuality] || 1;
  const keywords = buildSearchKeywords(songInfo);
  let lastError = null;
  for (const item of keywords) {
    try {
      const url = await suyinKuwoSearch(item.keyword, br, item.strict ? songInfo : null);
      if (url) {
        setCachedUrl(cacheKey, url);
        return url;
      }
    } catch (e) {
      lastError = e;
    }
  }
  throw new Error(`\u6EAF\u97F3\u9177\u6211\u5931\u8D25: ${(lastError == null ? void 0 : lastError.message) || "unknown"}`);
}
__name(suyinKuwoGetUrl, "suyinKuwoGetUrl");
async function suyinMiguGetUrl(songInfo) {
  if (!(songInfo == null ? void 0 : songInfo.name)) throw new Error("\u6EAF\u97F3\u54AA\u5495\u9700\u8981\u6B4C\u66F2\u540D");
  const cacheKey = buildCacheKey("mg", songInfo);
  const cached = getCachedUrl(cacheKey);
  if (cached) return cached;
  const keywords = buildSearchKeywords(songInfo);
  let lastError = null;
  for (const item of keywords) {
    try {
      const res = await httpGet(SUYIN_MIGU_API, { gm: item.keyword, n: 1, num: 1, type: "json" });
      if ((res == null ? void 0 : res.code) === 200 && (res == null ? void 0 : res.musicInfo)) {
        if (item.strict && !songTitleMatch(res, songInfo)) throw new Error("\u6EAF\u97F3\u54AA\u5495\u6B4C\u66F2\u4FE1\u606F\u4E0D\u5339\u914D");
        setCachedUrl(cacheKey, res.musicInfo);
        return res.musicInfo;
      }
    } catch (e) {
      lastError = e;
    }
  }
  throw new Error(`\u6EAF\u97F3\u54AA\u5495\u5931\u8D25: ${(lastError == null ? void 0 : lastError.message) || "unknown"}`);
}
__name(suyinMiguGetUrl, "suyinMiguGetUrl");
async function suyinGetUrl(platform, songId, quality, songInfo) {
  switch (platform) {
    case "tx":
      return suyinQQGetUrl(songInfo, quality);
    case "wy":
      return suyin163GetUrl(songInfo);
    case "kw":
      return suyinKuwoGetUrl(songInfo, quality);
    case "mg":
      return suyinMiguGetUrl(songInfo);
    default:
      throw new Error("\u6EAF\u97F3\u4E0D\u652F\u6301\u8BE5\u5E73\u53F0");
  }
}
__name(suyinGetUrl, "suyinGetUrl");
async function changqingGetUrl(platform, songId, quality, songInfo) {
  const template = CHANGQING_URL_TEMPLATES[platform];
  if (!template) throw new Error("\u957F\u9752SVIP\u4E0D\u652F\u6301\u8BE5\u5E73\u53F0");
  const id = getPlatformSongId(platform, songInfo);
  if (!id) throw new Error("\u957F\u9752SVIP\u7F3A\u5C11songId");
  const level = qualityToNetease(quality);
  return template.replace("{id}", encodeURIComponent(String(id))).replace("{level}", encodeURIComponent(level));
}
__name(changqingGetUrl, "changqingGetUrl");
async function nianxinGetUrl(platform, songId, quality, songInfo) {
  const template = NIANXIN_URL_TEMPLATES[platform];
  if (!template) throw new Error("\u5FF5\u5FC3SVIP\u4E0D\u652F\u6301\u8BE5\u5E73\u53F0");
  const id = getPlatformSongId(platform, songInfo);
  if (!id) throw new Error("\u5FF5\u5FC3SVIP\u7F3A\u5C11songId");
  const level = qualityToNetease(quality);
  return template.replace("{id}", encodeURIComponent(String(id))).replace("{level}", encodeURIComponent(level));
}
__name(nianxinGetUrl, "nianxinGetUrl");
async function qishuiSearch(keyword, page = 1, pageSize = 30) {
  var _a, _b;
  if (!keyword) return { isEnd: true, list: [] };
  const res = await httpGetWithFallback(QISHUI_API_HTTPS, {
    act: "search",
    keywords: keyword,
    page,
    pagesize: pageSize,
    type: "music"
  }, 15e3);
  const list = Array.isArray((_a = res == null ? void 0 : res.data) == null ? void 0 : _a.lists) ? res.data.lists : [];
  const total = ((_b = res == null ? void 0 : res.data) == null ? void 0 : _b.total) ? Number(res.data.total) : list.length;
  return {
    isEnd: list.length < pageSize,
    list: list.map(normalizeSongInfo),
    total
  };
}
__name(qishuiSearch, "qishuiSearch");
async function qishuiGetUrl(songInfo, quality) {
  const songId = getSongId(songInfo);
  if (!songId) throw new Error("\u6C7D\u6C34VIP\u7F3A\u5C11\u6B4C\u66F2ID");
  const res = await httpGetWithFallback(QISHUI_API_HTTPS, {
    act: "song",
    id: songId,
    quality: normalizeQuality(quality)
  }, 2e4);
  const data = getFirstData(res);
  if (!(data == null ? void 0 : data.url)) throw new Error("\u6C7D\u6C34VIP\u672A\u8FD4\u56DE\u53EF\u7528URL");
  if (data.ekey) {
    const proxyRes = await httpPost(QISHUI_PROXY_API, {
      url: data.url,
      key: data.ekey,
      filename: data.filename || "KMusic",
      ext: data.fileExtension || "aac"
    }, 6e4);
    if (Number(proxyRes == null ? void 0 : proxyRes.code) === 200 && (proxyRes == null ? void 0 : proxyRes.url)) return String(proxyRes.url);
    throw new Error("\u6C7D\u6C34VIP\u4EE3\u7406\u89E3\u5BC6\u5931\u8D25");
  }
  return String(data.url);
}
__name(qishuiGetUrl, "qishuiGetUrl");
async function qishuiGetLyric(songInfo) {
  const songId = getSongId(songInfo);
  if (!songId) return { lyric: "" };
  const res = await httpGetWithFallback(QISHUI_API_HTTPS, { act: "song", id: songId }, 15e3);
  const data = getFirstData(res);
  return { lyric: (data == null ? void 0 : data.lyric) ? String(data.lyric) : "" };
}
__name(qishuiGetLyric, "qishuiGetLyric");
async function qishuiHandler(action, params = {}) {
  if (action === "musicSearch" || action === "search") {
    const keyword = (params == null ? void 0 : params.keyword) ? String(params.keyword) : "";
    const page = (params == null ? void 0 : params.page) ? Number(params.page) : 1;
    const pageSize = (params == null ? void 0 : params.pagesize) ? Number(params.pagesize) : 30;
    return qishuiSearch(keyword, page, pageSize);
  }
  if (action === "musicUrl") {
    if (!(params == null ? void 0 : params.musicInfo)) throw new Error("\u8BF7\u6C42\u53C2\u6570\u4E0D\u5B8C\u6574");
    const url = await qishuiGetUrl(params.musicInfo, params.type);
    return validateUrl(url, "\u6C7D\u6C34VIP");
  }
  if (action === "lyric") return qishuiGetLyric((params == null ? void 0 : params.musicInfo) || {});
  throw new Error("action not support");
}
__name(qishuiHandler, "qishuiHandler");
function getPlatformSongId(platform, songInfo) {
  if (platform === "kg") return (songInfo == null ? void 0 : songInfo.hash) || (songInfo == null ? void 0 : songInfo.songmid) || (songInfo == null ? void 0 : songInfo.id) || (songInfo == null ? void 0 : songInfo.rid) || (songInfo == null ? void 0 : songInfo.mid) || null;
  if (platform === "tx") {
    const qqId = getQQSongId(songInfo);
    if (qqId == null ? void 0 : qqId.value) return qqId.value;
  }
  return (songInfo == null ? void 0 : songInfo.songmid) || (songInfo == null ? void 0 : songInfo.id) || (songInfo == null ? void 0 : songInfo.songId) || (songInfo == null ? void 0 : songInfo.rid) || (songInfo == null ? void 0 : songInfo.hash) || null;
}
__name(getPlatformSongId, "getPlatformSongId");
const SOURCE_HANDLERS = {
  xinghai: { name: "\u661F\u6D77\u4E3B", fn: xinghaiMainGetUrl },
  xinghaiBackup: { name: "\u661F\u6D77\u5907", fn: xinghaiBackupGetUrl },
  huibq: { name: "Huibq", fn: huibqGetUrl },
  lingchuan: { name: "\u8046\u5DDD", fn: lingchuanGetUrl },
  suyinQQ: { name: "\u6EAF\u97F3QQ", fn: /* @__PURE__ */ __name((platform, songId, quality, songInfo) => suyinGetUrl("tx", songId, quality, songInfo), "fn") },
  suyin163: { name: "\u6EAF\u97F3163", fn: /* @__PURE__ */ __name((platform, songId, quality, songInfo) => suyinGetUrl("wy", songId, quality, songInfo), "fn") },
  suyinSearch: { name: "\u6EAF\u97F3\u641C\u7D22", fn: /* @__PURE__ */ __name((platform, songId, quality, songInfo) => suyinGetUrl("kw", songId, quality, songInfo), "fn") },
  suyinMigu: { name: "\u6EAF\u97F3\u54AA\u5495", fn: /* @__PURE__ */ __name((platform, songId, quality, songInfo) => suyinGetUrl("mg", songId, quality, songInfo), "fn") },
  changqingVip: { name: "\u957F\u9752SVIP", fn: changqingGetUrl },
  nianxinVip: { name: "\u5FF5\u5FC3SVIP", fn: nianxinGetUrl }
};
function buildSourceChain(platform, isHires, quality) {
  const chain = [];
  if (SOURCE_HANDLERS.xinghai) chain.push(SOURCE_HANDLERS.xinghai);
  if (SOURCE_HANDLERS.huibq) chain.push(SOURCE_HANDLERS.huibq);
  if (platform === "wy" && SOURCE_HANDLERS.suyin163) chain.push(SOURCE_HANDLERS.suyin163);
  if (platform === "tx" && SOURCE_HANDLERS.suyinQQ) chain.push(SOURCE_HANDLERS.suyinQQ);
  if (platform === "kw" && SOURCE_HANDLERS.suyinSearch) chain.push(SOURCE_HANDLERS.suyinSearch);
  if (platform === "mg" && SOURCE_HANDLERS.suyinMigu) chain.push(SOURCE_HANDLERS.suyinMigu);
  if (SOURCE_HANDLERS.lingchuan) chain.push(SOURCE_HANDLERS.lingchuan);
  if (SOURCE_HANDLERS.changqingVip) chain.push(SOURCE_HANDLERS.changqingVip);
  if (SOURCE_HANDLERS.nianxinVip) chain.push(SOURCE_HANDLERS.nianxinVip);
  return chain;
}
__name(buildSourceChain, "buildSourceChain");
async function getUrlWithFallback(platform, songInfo, quality) {
  var _a;
  if (!platform || typeof platform !== "string" || !PLATFORM_QUALITIES[platform]) {
    throw new Error("\u65E0\u6548\u7684\u5E73\u53F0\u53C2\u6570");
  }
  if (!songInfo || typeof songInfo !== "object") {
    throw new Error("\u65E0\u6548\u7684\u6B4C\u66F2\u4FE1\u606F");
  }
  const resolvedQuality = quality || "128k";
  const selectedQuality = selectQuality(resolvedQuality, PLATFORM_QUALITIES[platform]);
  const songId = getHashOrMid(songInfo);
  const isHires = HIRES_QUALITY_SET.has(resolvedQuality.toLowerCase());
  const chain = buildSourceChain(platform, isHires, selectedQuality);
  if (!chain.length) throw new Error("\u672A\u627E\u5230\u53EF\u7528fallback\u94FE");
  const errors = [];
  const firstBatch = chain.slice(0, 3);
  if (firstBatch.length) {
    const results = await Promise.allSettled(firstBatch.map(
      (handler) => handler.fn(platform, songId, selectedQuality, songInfo).then((url) => validateUrl(url, handler.name))
    ));
    for (const result of results) {
      if (result.status === "fulfilled") return result.value;
      errors.push(((_a = result.reason) == null ? void 0 : _a.message) || "unknown");
    }
  }
  for (const handler of chain.slice(3)) {
    try {
      const url = await handler.fn(platform, songId, selectedQuality, songInfo);
      return validateUrl(url, handler.name);
    } catch (e) {
      errors.push(`${handler.name}: ${e.message}`);
    }
  }
  throw new Error(`\u6240\u6709\u6E90\u5747\u5931\u8D25: ${errors.join("; ")}`);
}
__name(getUrlWithFallback, "getUrlWithFallback");
const sourceConfig = {};
const PLATFORM_NAMES = {
  wy: "\u7F51\u6613\u4E91\u97F3\u4E50",
  tx: "QQ\u97F3\u4E50",
  kw: "\u9177\u6211\u97F3\u4E50",
  kg: "\u9177\u72D7\u97F3\u4E50",
  mg: "\u54AA\u5495\u97F3\u4E50"
};
Object.keys(PLATFORM_QUALITIES).forEach((platform) => {
  sourceConfig[platform] = {
    name: PLATFORM_NAMES[platform],
    type: "music",
    actions: ["musicUrl"],
    qualitys: PLATFORM_QUALITIES[platform]
  };
});
sourceConfig[QISHUI_SOURCE_ID] = {
  name: QISHUI_SOURCE_NAME,
  type: "music",
  actions: ["musicSearch", "musicUrl", "lyric"],
  qualitys: ["128k", "320k", "flac", "flac24bit"]
};
on(EVENT_NAMES.request, ({ action, source, info }) => {
  if (source === QISHUI_SOURCE_ID) {
    return qishuiHandler(action, info);
  }
  if (action !== "musicUrl") {
    return Promise.reject(new Error("action not support"));
  }
  if (!(info == null ? void 0 : info.musicInfo)) {
    return Promise.reject(new Error("\u8BF7\u6C42\u53C2\u6570\u4E0D\u5B8C\u6574"));
  }
  return getUrlWithFallback(source, info.musicInfo, info.type || "128k").then((url) => Promise.resolve(url)).catch((err) => Promise.reject(err));
});
send(EVENT_NAMES.inited, {
  openDevTools: false,
  sources: sourceConfig
});
console.log("\u5168\u8C46\u8981\u805A\u5408\u97F3\u6E90 v9.3 \u5DF2\u52A0\u8F7D");
