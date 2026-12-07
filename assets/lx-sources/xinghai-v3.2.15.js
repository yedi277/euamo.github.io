var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
const { EVENT_NAMES, request, on, send, env } = globalThis.lx;
const KW_DECRYPT_PROXY = {
  url: "",
  allowEncryptedLossless: false,
  urlParamName: "url",
  ekeyParamName: "ekey"
};
const CHKSZ_CONFIG = {
  apikey: "",
  enableNetease: true,
  enableQQ: true
};
const KW_LOCAL_CONFIG = {
  enabled: true,
  strictHighEnd: true,
  fallbackToBackend: true
};
const URL_CONFIG = {
  domains: {
    primary: "yy.zddyr.top",
    fallback: "zrcdy.dpdns.org",
    gdStudio: "music-api.gdstudio.xyz",
    chkszNew: "api.chksz.com"
  },
  paths: {
    backend: "/lx/api/",
    version: "/lx/versionh2.php",
    update: "/lx/vers.php",
    ip: "/ip.php",
    gdApi: "/api.php",
    chkszNetease: "/api/163_music",
    chkszQQ: "/api/qq_music"
  },
  gdParams: "use_xbridge3=true&loader_name=forest&need_sec_link=1&sec_link_scene=im&theme=light"
};
const buildUrl = /* @__PURE__ */ __name((domainKey, pathKey, extraQuery = "") => {
  const domain = URL_CONFIG.domains[domainKey];
  const path = URL_CONFIG.paths[pathKey];
  if (!domain || !path) throw new Error(`URL\u914D\u7F6E\u9519\u8BEF: ${domainKey} / ${pathKey}`);
  let url = `https://${domain}${path}`;
  if (extraQuery) {
    if (extraQuery.startsWith("&") && !path.includes("?")) {
      url += "?" + extraQuery.substring(1);
    } else {
      url += extraQuery;
    }
  }
  return url;
}, "buildUrl");
const SCRIPT_VERSION = "v3.2.15";
const SCRIPT_NAME = "XingHaiMusicSource";
const SOURCE_MAP = { tx: "qq", mg: "migu", kw: "kw", kg: "kg", qs: "qs" };
const PLATFORM_NAMES = { wy: "\u7F51\u6613\u4E91\u97F3\u4E50", tx: "QQ\u97F3\u4E50", kw: "\u9177\u6211\u97F3\u4E50", kg: "\u9177\u72D7\u97F3\u4E50", mg: "\u54AA\u5495\u97F3\u4E50", qs: "\u6C7D\u6C34\u97F3\u4E50" };
const MUSIC_QUALITIES = {
  wy: ["128k", "320k", "flac", "hires", "atmos", "master"],
  tx: ["128k", "192k", "320k", "flac", "hires", "atmos", "atmos_plus", "master"],
  kw: ["128k", "320k", "flac", "hires", "atmos", "master"],
  kg: ["128k", "320k", "flac", "hires", "atmos", "master"],
  mg: ["128k", "320k", "flac"],
  qs: ["128k", "320k", "flac", "spatial", "hires"]
};
const CHKSZ_NETEASE_LEVEL_MAP = {
  "128k": "standard",
  "320k": "exhigh",
  "flac": "lossless",
  "hires": "hires",
  "atmos": "jymaster",
  "master": "jymaster"
};
const CHKSZ_QQ_SIZE_MAP = {
  "128k": "128k",
  "192k": "320k",
  "320k": "320k",
  "flac": "flac",
  "hires": "hires",
  "atmos": "master",
  "atmos_plus": "master",
  "master": "master"
};
const GD_BR_MAP = { "128k": "128", "320k": "320", "flac": "740", "hires": "999" };
const GD_SUPPORTED_QUALITIES = /* @__PURE__ */ new Set(["128k", "320k", "flac", "hires"]);
const TOKEN_TTL = 5 * 60 * 1e3;
let userIp = null;
let userToken = "";
let tokenTimestamp = 0;
let clientHeader = "";
let deviceId = "";
let availablePlatforms = [];
let backendAggBlocked = false;
const extraCache = /* @__PURE__ */ new Map();
const KW_UA_MOBI = "okhttp/3.10.0";
const KW_UA_WEB = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";
const KW_TIMEOUT = 15e3;
const KW_QUALITIES = {
  "128k": { br: "128kmp3", format: "mp3", desc: "\u6807\u51C6 128k", min_kbps: 96, max_kbps: 192, target_kbps: 128 },
  "192k": { br: "192kmp3", format: "mp3", desc: "\u4E2D\u54C1 192k", min_kbps: 161, max_kbps: 255, target_kbps: 192 },
  "320k": { br: "320kmp3", format: "mp3", desc: "\u9AD8\u54C1 320k", min_kbps: 256, max_kbps: 360, target_kbps: 320 },
  "flac": { br: "2000kflac", format: "flac", desc: "\u65E0\u635F FLAC", min_kbps: 800, max_kbps: 3e3, target_kbps: 2e3 },
  "hires": { br: "4000kflac", format: "flac", desc: "Hi-Res \u6BCD\u5E26", min_kbps: 3e3, max_kbps: 2e4, target_kbps: 4e3 },
  "hifi": { br: "6000kflac", format: "mflac", desc: "\u8D85\u9AD8\u97F3\u8D28(\u52A0\u5BC6)", min_kbps: 4e3, max_kbps: 2e4, target_kbps: 6e3 },
  "master": { br: "4000kflac", format: "flac", desc: "\u6BCD\u5E26(Hi-Res)", min_kbps: 3e3, max_kbps: 2e4, target_kbps: 4e3 },
  "atmos": { br: "20501kzpga", format: "mflac", desc: "\u81FB\u54C1\u5168\u666F\u58F0(\u52A0\u5BC6)", min_kbps: 3e3, max_kbps: 23e3, target_kbps: 20501 },
  "zpga": { br: "20501kzpga", format: "mflac", desc: "\u81FB\u54C1\u5168\u666F\u58F0(\u52A0\u5BC6)", min_kbps: 3e3, max_kbps: 23e3, target_kbps: 20501 },
  "sur": { br: "20501kzpga", format: "mflac", desc: "\u81FB\u54C1\u5168\u666F\u97F3(\u52A0\u5BC6)", min_kbps: 3e3, max_kbps: 23e3, target_kbps: 20501 },
  "atmos_plus": { br: "24900kszpga", format: "mflac", desc: "\u81FB\u54C1\u5168\u666F\u58F0Atmos+(\u52A0\u5BC6)", min_kbps: 22e3, max_kbps: 26e3, target_kbps: 24900 },
  "zp": { br: "20900kzply", format: "mflac", desc: "\u81FB\u54C1\u6BCD\u5E26(\u52A0\u5BC6mgg)", min_kbps: 3e3, max_kbps: 25e3, target_kbps: 20900 },
  "jymaster": { br: "28000kzlmaster", format: "mgg", desc: "\u81FB\u54C1\u6BCD\u5E26\u6781\u81F4(\u52A0\u5BC6mgg)", min_kbps: 24e3, max_kbps: 32e3, target_kbps: 28e3 }
};
const KW_QUALITIES_ALIAS = {
  "atmos+": "atmos_plus",
  "atmosplus": "atmos_plus",
  "atmos2": "atmos_plus",
  "sur+": "atmos_plus",
  "zp+": "jymaster",
  "zpplus": "jymaster",
  "zp2": "jymaster"
};
const KW_PLUGIN_TO_LOCAL = {
  "128k": "128k",
  "320k": "320k",
  "flac": "flac",
  "hires": "hires",
  "atmos": "atmos",
  "master": "master"
};
const KW_BR_CHAIN = {
  "128k": ["128kmp3"],
  "192k": ["192kmp3", "128kmp3"],
  "320k": ["320kmp3", "192kmp3", "128kmp3"],
  "flac": ["2000kflac", "320kmp3", "192kmp3"],
  "hires": ["4000kflac", "2000kflac", "320kmp3"],
  "hifi": ["6000kflac", "4000kflac", "2000kflac", "320kmp3"],
  "atmos": ["20501kzpga", "2000kflac", "320kmp3"],
  "master": ["4000kflac", "2000kflac", "320kmp3"],
  "zpga": ["20501kzpga", "2000kflac", "320kmp3"],
  "sur": ["20501kzpga", "2000kflac", "320kmp3"],
  "atmos_plus": ["24900kszpga", "20501kzpga", "2000kflac", "320kmp3"],
  "zp": ["20900kzply", "2000kflac", "320kmp3"],
  "jymaster": ["28000kzlmaster", "20900kzply", "2000kflac", "320kmp3"]
};
const KW_LOSSLESS_PLUS = /* @__PURE__ */ new Set(["flac", "hires", "hifi", "atmos", "master", "zp", "zpga", "sur", "atmos_plus", "jymaster"]);
const KW_LOSSLESS_FMTS = /* @__PURE__ */ new Set(["flac", "mgg", "mflac"]);
const KW_ENCRYPTED_FMTS = /* @__PURE__ */ new Set(["mgg", "mflac"]);
const KW_HIGH_END = /* @__PURE__ */ new Set(["hires", "hifi", "master", "atmos", "zp", "zpga", "sur", "atmos_plus", "jymaster"]);
const KW_CHANNELS_PREMIUM = [
  { name: "car_conv2", url: "http://anymatch.kuwo.cn/mobi.s", type: "convert_url2", source: "kwplayercar_ar_6.0.0.9_B_jiakong_vh.apk" },
  { name: "mobi_conv2", url: "http://mobi.kuwo.cn/mobi.s", type: "convert_url2", source: "kwplayer_ar_8.5.5.0_apk_keluze.apk" }
];
const KW_CHANNELS_STABLE = [
  { name: "mobi_with_sign", url: "https://mobi.kuwo.cn/mobi.s", type: "convert_url_with_sign", source: "kwplayer_ar_8.5.5.0_apk_keluze.apk" },
  { name: "car_sign_6005", url: "http://nmobi.kuwo.cn/mobi.s", type: "convert_url_with_sign", source: "kwplayercar_ar_6.0.0.5_B_jiakong_vh.apk" },
  { name: "car_sign_6100", url: "http://nmobi.kuwo.cn/mobi.s", type: "convert_url_with_sign", source: "kwplayercar_ar_6.1.0.0_B_jiakong_vh.apk" }
];
const KW_CHANNELS_FALLBACK = [
  { name: "sign_mobi_http", url: "http://mobi.kuwo.cn/mobi.s", type: "convert_url_with_sign", source: "kwplayer_ar_8.5.5.0_apk_keluze.apk" }
];
const kwUrlCache = /* @__PURE__ */ new Map();
const KW_CACHE_TTL = 30 * 60 * 1e3;
function isBuffer(obj) {
  return obj && typeof obj === "object" && (typeof Buffer !== "undefined" && Buffer.isBuffer(obj) || typeof obj.constructor === "function" && obj.constructor.name === "Buffer");
}
__name(isBuffer, "isBuffer");
function safeParseBody(body) {
  var _a, _b, _c;
  if (typeof body === "string") {
    const trimmed = body.trim();
    if (/^[{["]/.test(trimmed)) {
      try {
        return JSON.parse(trimmed);
      } catch (e) {
      }
    }
    return body;
  }
  if (typeof body === "object" && body !== null) {
    try {
      if (typeof body.toString === "function" && body.toString() !== "[object Object]") body = body.toString("utf-8");
    } catch (e) {
    }
    if (typeof body === "object" && !isBuffer(body)) return body;
  }
  try {
    if (isBuffer(body)) {
      if ((_c = (_b = (_a = globalThis.lx) == null ? void 0 : _a.utils) == null ? void 0 : _b.buffer) == null ? void 0 : _c.bufToString) body = globalThis.lx.utils.buffer.bufToString(body, "utf-8");
      else if (typeof Buffer !== "undefined") body = Buffer.from(body).toString("utf-8");
      else body = String(body);
    }
  } catch (e) {
  }
  if (typeof body === "string") {
    const trimmed = body.trim();
    if (/^[{["]/.test(trimmed)) {
      try {
        return JSON.parse(trimmed);
      } catch (e) {
      }
    }
  }
  return body;
}
__name(safeParseBody, "safeParseBody");
function safeBase64Encode(str) {
  var _a, _b, _c;
  try {
    if ((_c = (_b = (_a = globalThis.lx) == null ? void 0 : _a.utils) == null ? void 0 : _b.buffer) == null ? void 0 : _c.from) {
      const buf = globalThis.lx.utils.buffer.from(str, "utf-8");
      return globalThis.lx.utils.buffer.bufToString(buf, "base64");
    }
    if (typeof Buffer !== "undefined") return Buffer.from(str, "utf-8").toString("base64");
    return btoa(unescape(encodeURIComponent(str)));
  } catch (e) {
    return str;
  }
}
__name(safeBase64Encode, "safeBase64Encode");
function simpleGetQueryParam(url, key) {
  if (typeof url !== "string" || !url) return null;
  const qIdx = url.indexOf("?");
  if (qIdx < 0) return null;
  let query = url.substring(qIdx + 1);
  const hashIdx = query.indexOf("#");
  if (hashIdx >= 0) query = query.substring(0, hashIdx);
  const pairs = query.split("&");
  for (const p of pairs) {
    const eq = p.indexOf("=");
    if (eq < 0) continue;
    if (p.substring(0, eq) === key) {
      try {
        return decodeURIComponent(p.substring(eq + 1));
      } catch (e) {
        return p.substring(eq + 1);
      }
    }
  }
  return null;
}
__name(simpleGetQueryParam, "simpleGetQueryParam");
function generateDeviceId() {
  return "lx-online-" + Math.random().toString(36).substring(2, 8) + Date.now().toString(36).slice(-4);
}
__name(generateDeviceId, "generateDeviceId");
function buildClientHeader() {
  let deviceType = "unknown";
  try {
    const p = ((env == null ? void 0 : env.platform) || "").toLowerCase();
    if (p.includes("android")) deviceType = "Android";
    else if (p.includes("ios")) deviceType = "iOS";
    else if (p.includes("win")) deviceType = "Windows";
    else if (p.includes("mac")) deviceType = "macOS";
    else if (p.includes("linux")) deviceType = "Linux";
  } catch (e) {
  }
  return `${SCRIPT_NAME}/${SCRIPT_VERSION} (${deviceType})`;
}
__name(buildClientHeader, "buildClientHeader");
function generateToken(ip) {
  if (!deviceId) deviceId = generateDeviceId();
  const payload = {
    device_id: deviceId,
    ip: ip || "0.0.0.0",
    timestamp: Math.floor(Date.now() / 1e3),
    random: Math.random().toString(36).substring(2, 12)
  };
  tokenTimestamp = Date.now();
  return safeBase64Encode(JSON.stringify(payload));
}
__name(generateToken, "generateToken");
function ensureTokenFresh() {
  if (!userToken || Date.now() - tokenTimestamp > TOKEN_TTL) {
    userToken = generateToken(userIp);
  }
}
__name(ensureTokenFresh, "ensureTokenFresh");
const httpFetch = /* @__PURE__ */ __name((url, options = {}) => new Promise((resolve, reject) => {
  if (!options.noAuth) ensureTokenFresh();
  const headers = { ...options.headers || {} };
  if (!options.noAuth) {
    if (userToken) headers["X-Token"] = userToken;
    if (clientHeader) headers["X-Client"] = clientHeader;
  }
  if (!headers["User-Agent"]) headers["User-Agent"] = "lx-music";
  request(url, { ...options, headers }, (err, resp) => {
    if (err) return reject(err);
    resolve({ body: safeParseBody(resp.body), statusCode: resp.statusCode, headers: resp.headers || {} });
  });
}), "httpFetch");
function mapQuality(target, avail) {
  const pm = {
    "\u81FB\u54C1\u6BCD\u5E26": "jymaster",
    "\u81FB\u54C1\u97F3\u8D282.0": "sky",
    "\u81FB\u54C1\u97F3\u8D28AI": "jyeffect",
    "\u81FB\u54C1\u97F3\u8D28": "jyeffect",
    "Hires \u65E0\u635F24-Bit": "hires",
    "Hi-Res": "hires",
    "FLAC": "flac",
    "320k": "320k",
    "192k": "192k",
    "128k": "128k",
    "\u7A7A\u95F4\u97F3\u9891": "spatial",
    "Spatial": "spatial"
  };
  if (avail.includes(target)) return target;
  const m = pm[target];
  if (m && avail.includes(m)) return m;
  const order = ["jymaster", "sky", "jyeffect", "hires", "flac24bit", "spatial", "master", "flac", "320k", "192k", "128k"];
  for (const q of order) if (avail.includes(q)) return q;
  return avail[0] || "128k";
}
__name(mapQuality, "mapQuality");
function processKwEncryptedUrl(data, source) {
  if (source !== "kw" || !KW_DECRYPT_PROXY.allowEncryptedLossless) {
    return (data == null ? void 0 : data.url) || "";
  }
  let ekey = null;
  if (data == null ? void 0 : data.ekey) {
    ekey = typeof data.ekey === "string" ? data.ekey.trim() : String(data.ekey).trim();
  }
  if (!ekey && (data == null ? void 0 : data.url) && typeof data.url === "string") {
    ekey = simpleGetQueryParam(data.url, "ekey");
  }
  if (!ekey || !KW_DECRYPT_PROXY.url) {
    return (data == null ? void 0 : data.url) || "";
  }
  const rawUrl = typeof data.url === "string" ? data.url : String(data.url);
  try {
    return `${KW_DECRYPT_PROXY.url}?${KW_DECRYPT_PROXY.urlParamName}=${encodeURIComponent(rawUrl)}&${KW_DECRYPT_PROXY.ekeyParamName}=${encodeURIComponent(ekey)}`;
  } catch (e) {
    return rawUrl;
  }
}
__name(processKwEncryptedUrl, "processKwEncryptedUrl");
function kwResolveQuality(q) {
  if (!q) return q;
  q = String(q).trim().toLowerCase();
  if (KW_QUALITIES_ALIAS[q]) return KW_QUALITIES_ALIAS[q];
  if (KW_QUALITIES[q]) return q;
  const raw = q.replace(/\+/g, "plus").replace(/[-_]/g, "");
  for (const k of Object.keys(KW_QUALITIES_ALIAS)) {
    const kk = k.replace(/\+/g, "plus").replace(/[-_]/g, "");
    if (kk === raw) return KW_QUALITIES_ALIAS[k];
  }
  return q;
}
__name(kwResolveQuality, "kwResolveQuality");
function kwNormalizeFmt(fmt) {
  fmt = String(fmt || "").toLowerCase().trim();
  fmt = fmt.replace(/^\d+k/, "");
  return fmt;
}
__name(kwNormalizeFmt, "kwNormalizeFmt");
function kwExtractEkeyFromUrl(url) {
  const result = {};
  if (!url) return result;
  try {
    const qIdx = url.indexOf("?");
    if (qIdx < 0) return result;
    const query = url.substring(qIdx + 1).split("#")[0];
    const pairs = query.split("&");
    for (const p of pairs) {
      const eq = p.indexOf("=");
      if (eq < 0) continue;
      const k = p.substring(0, eq);
      const v = decodeURIComponent(p.substring(eq + 1));
      if (["ekey", "album_id", "encrypt", "sign", "key"].includes(k) && v.length > 3) {
        result[k] = v;
      }
    }
  } catch (e) {
  }
  return result;
}
__name(kwExtractEkeyFromUrl, "kwExtractEkeyFromUrl");
function kwExtractEkeyDeep(data, depth = 0, maxDepth = 5) {
  const found = {};
  if (depth > maxDepth || data == null) return found;
  const EKEY_KEYS = ["ekey", "album_id", "albumid", "secret", "seckey", "decrypt_key", "decryptkey", "mkey", "music_key", "k", "key"];
  if (typeof data === "object" && !Array.isArray(data)) {
    for (const [k, v] of Object.entries(data)) {
      const lk = String(k).toLowerCase();
      if (EKEY_KEYS.includes(lk) && typeof v === "string" && v.length >= 8) {
        found[lk] = v;
      }
      if (typeof v === "string" && v.length >= 16 && v.length <= 512 && ["data", "info", "extra", "msg", "message", "result"].includes(lk)) {
        try {
          const sub = JSON.parse(v);
          Object.assign(found, kwExtractEkeyDeep(sub, depth + 1, maxDepth));
        } catch (e) {
        }
      }
      if (typeof v === "object" && v !== null) {
        Object.assign(found, kwExtractEkeyDeep(v, depth + 1, maxDepth));
      }
    }
  } else if (Array.isArray(data)) {
    for (const item of data) {
      Object.assign(found, kwExtractEkeyDeep(item, depth + 1, maxDepth));
    }
  }
  return found;
}
__name(kwExtractEkeyDeep, "kwExtractEkeyDeep");
function kwParseBrEntry(brStr, defaultFmt) {
  brStr = String(brStr);
  const kIdx = brStr.toLowerCase().lastIndexOf("k");
  if (kIdx < 0) return { br: brStr, format: defaultFmt };
  let fmt = brStr.substring(kIdx + 1);
  if (!fmt) return { br: brStr, format: defaultFmt };
  const fmtL = fmt.toLowerCase();
  if (["zply", "mgg"].includes(fmtL)) fmt = "mgg";
  else if (["zpga", "szpga", "mflac", "zlmaster"].includes(fmtL)) fmt = "mflac";
  else if (fmtL === "flac") fmt = "flac";
  else if (fmtL === "mp3") fmt = "mp3";
  return { br: brStr, format: fmt };
}
__name(kwParseBrEntry, "kwParseBrEntry");
const kwHttpFetch = /* @__PURE__ */ __name((url, options = {}) => new Promise((resolve, reject) => {
  const headers = { "User-Agent": KW_UA_MOBI, ...options.headers || {} };
  request(url, { ...options, headers, timeout: options.timeout || KW_TIMEOUT }, (err, resp) => {
    if (err) return reject(err);
    resolve({ body: safeParseBody(resp.body), statusCode: resp.statusCode, headers: resp.headers || {}, rawBody: resp.body });
  });
}), "kwHttpFetch");
async function kwTryChannel(ch, rid, qCfg) {
  let info = null;
  let rawResp = null;
  if (ch.type === "convert_url_with_sign") {
    const params = new URLSearchParams();
    params.set("user", "0");
    params.set("source", ch.source);
    params.set("type", ch.type);
    params.set("br", qCfg.br);
    params.set("format", qCfg.format);
    params.set("sig", "0");
    params.set("rid", rid);
    params.set("network", "WIFI");
    params.set("f", "web");
    const url = `${ch.url}?${params.toString()}`;
    const resp = await kwHttpFetch(url);
    const d = resp.body;
    if (d && d.code === 200 && d.data && d.data.url) {
      info = {
        br: d.data.bitrate,
        format: d.data.format,
        url: d.data.url,
        ekey: d.data.ekey || ""
      };
      rawResp = d;
    }
  } else if (ch.type === "convert_url2") {
    const params = new URLSearchParams();
    params.set("user", "0");
    params.set("source", ch.source);
    params.set("type", ch.type);
    params.set("br", qCfg.br);
    params.set("format", qCfg.format);
    params.set("rid", rid);
    params.set("network", "WIFI");
    params.set("f", "web");
    params.set("mode", "download");
    const url = `${ch.url}?${params.toString()}`;
    const resp = await kwHttpFetch(url);
    const text = typeof resp.body === "string" ? resp.body : String(resp.body || "");
    const d = {};
    for (const line of text.split(/\r?\n/)) {
      const eq = line.indexOf("=");
      if (eq > 0) d[line.substring(0, eq).trim()] = line.substring(eq + 1).trim();
    }
    if (d.url && !d.url.startsWith("None")) {
      info = {
        br: d.bitrate,
        format: d.format,
        url: d.url,
        ekey: d.ekey || ""
      };
      rawResp = d;
    }
  }
  if (!info) return null;
  let ekeyFinal = info.ekey || "";
  if (!ekeyFinal) {
    const urlEk = kwExtractEkeyFromUrl(info.url);
    if (urlEk.ekey) ekeyFinal = urlEk.ekey;
  }
  if (!ekeyFinal && rawResp) {
    const extraEk = kwExtractEkeyDeep(rawResp);
    if (extraEk.ekey) ekeyFinal = extraEk.ekey;
    else if (extraEk.album_id) ekeyFinal = extraEk.album_id;
  }
  info.ekey = ekeyFinal;
  return info;
}
__name(kwTryChannel, "kwTryChannel");
async function kwGetContentLength(url) {
  try {
    const resp = await kwHttpFetch(url, { method: "HEAD", timeout: 8e3 });
    const cl = resp.headers["Content-Length"] || resp.headers["content-length"];
    if (cl) return parseInt(cl, 10);
  } catch (e) {
  }
  return null;
}
__name(kwGetContentLength, "kwGetContentLength");
async function kwGetExtra(rid) {
  const result = {
    lrc: "",
    lrc_line: [],
    album: "",
    album_id: "",
    artist: "",
    song_name: "",
    album_pic: "",
    artist_pic: ""
  };
  if (!rid) return result;
  const ridS = String(rid);
  const h5Url = `http://m.kuwo.cn/newh5/singles/songinfoandlrc?musicId=${ridS}&httpsStatus=1`;
  try {
    const resp = await kwHttpFetch(h5Url, { headers: { "User-Agent": KW_UA_WEB }, timeout: 8e3 });
    const d = resp.body;
    const data = d && d.data ? d.data : {};
    const songinfo = data.songinfo || {};
    const lrclist = data.lrclist || [];
    if (songinfo) {
      result.album = String(songinfo.album || "");
      result.album_id = String(songinfo.albumId || "");
      result.artist = String(songinfo.artist || "");
      result.song_name = String(songinfo.songName || "");
    }
    if (Array.isArray(lrclist) && lrclist.length) {
      result.lrc_line = lrclist;
      const lines = [];
      for (const row of lrclist) {
        if (typeof row !== "object") continue;
        const tm = parseFloat(row.time || "0") || 0;
        const mm = Math.floor(tm / 60);
        const ss = tm - mm * 60;
        const lyric = row.lineLyric || row.lyric || "";
        lines.push(`[${String(mm).padStart(2, "0")}:${ss.toFixed(2).padStart(5, "0")}]${lyric}`);
      }
      result.lrc = lines.join("\n");
    }
    const picRaw = String(songinfo.pic || "").trim();
    if (picRaw) {
      let u = picRaw;
      if (u.startsWith("//")) u = "https:" + u;
      if (!u.startsWith("http")) u = "https://img1.kwcdn.kuwo.cn" + (u.startsWith("/") ? "" : "/") + u;
      result.album_pic = u;
    }
    const artistId = String(songinfo.artistId || "0");
    if (artistId && artistId !== "0") {
      const a = artistId.length >= 2 ? artistId[artistId.length - 2] : "0";
      const b = artistId.length >= 1 ? artistId[artistId.length - 1] : "0";
      result.artist_pic = `https://img1.kwcdn.kuwo.cn/star/starheads/500/${a}/${b}/${artistId}.jpg`;
    } else if (picRaw) {
      result.artist_pic = result.album_pic;
    }
  } catch (e) {
  }
  return result;
}
__name(kwGetExtra, "kwGetExtra");
async function kwGetUrlLocal(rid, quality, durationSec) {
  const localQ = KW_PLUGIN_TO_LOCAL[quality] || kwResolveQuality(quality);
  if (!KW_QUALITIES[localQ]) throw new Error(`\u9177\u6211\u4E0D\u652F\u6301\u97F3\u8D28: ${quality}`);
  const cacheKey = `${rid}:${localQ}`;
  const cached = kwUrlCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < KW_CACHE_TTL) {
    return cached.value;
  }
  const cfg = KW_QUALITIES[localQ];
  const isHighEnd = KW_HIGH_END.has(localQ);
  const wantLossless = KW_LOSSLESS_PLUS.has(localQ);
  const strictHighEnd = KW_LOCAL_CONFIG.strictHighEnd;
  let bestResult = null;
  let bestEkeyResult = null;
  let extraLoaded = null;
  const loadExtraOnce = /* @__PURE__ */ __name(async () => {
    if (extraLoaded === null) {
      try {
        extraLoaded = await kwGetExtra(rid);
      } catch (e) {
        extraLoaded = {};
      }
    }
    return extraLoaded;
  }, "loadExtraOnce");
  const finalize = /* @__PURE__ */ __name(async (resCh) => {
    if (!resCh) return null;
    const [res, chName] = resCh;
    const extra = await loadExtraOnce();
    if (extra) {
      for (const [k, v] of Object.entries(extra)) {
        if (res[k] === void 0) res[k] = v;
      }
    }
    res.channel = chName;
    kwUrlCache.set(cacheKey, { value: res, ts: Date.now() });
    return res;
  }, "finalize");
  let chain = KW_BR_CHAIN[localQ];
  if (!chain) {
    if (["atmos_plus", "sur"].includes(localQ)) chain = KW_BR_CHAIN.zpga || [];
    else if (localQ === "jymaster") chain = KW_BR_CHAIN.zp || [];
    else if (localQ === "hifi") chain = KW_BR_CHAIN.hires || [];
    else chain = [cfg.br];
  }
  const stagePlan = /* @__PURE__ */ __name((brIdx) => {
    if (isHighEnd && brIdx === 0) {
      return [
        ["premium", KW_CHANNELS_PREMIUM, true],
        ["stable", KW_CHANNELS_STABLE, false],
        ["fallback", KW_CHANNELS_FALLBACK, false]
      ];
    }
    return [
      ["stable", KW_CHANNELS_STABLE, false],
      ["fallback", KW_CHANNELS_FALLBACK, false]
    ];
  }, "stagePlan");
  for (let idx = 0; idx < chain.length; idx++) {
    const brEntry = chain[idx];
    const { br: brStr, format: brFmt } = kwParseBrEntry(brEntry, cfg.format);
    const qCfg = { ...cfg, br: brStr, format: brFmt };
    const baseStrict = strictHighEnd && isHighEnd && idx === 0;
    for (const [stageName, stageChannels, stageIsPremium] of stagePlan(idx)) {
      const doStrict = baseStrict && stageIsPremium;
      for (const ch of stageChannels) {
        let info;
        try {
          info = await kwTryChannel(ch, rid, qCfg);
        } catch (e) {
          info = null;
        }
        if (!info) continue;
        if (String(info.br) === "6") continue;
        const fmt = kwNormalizeFmt(info.format);
        if (wantLossless && !KW_LOSSLESS_FMTS.has(fmt)) continue;
        const result = {
          url: info.url,
          format: fmt,
          br: info.br,
          br_req: brStr,
          ekey: info.ekey || "",
          stage: stageName
        };
        if (doStrict) {
          const wantFmt = kwNormalizeFmt(qCfg.format);
          if (KW_ENCRYPTED_FMTS.has(wantFmt) && !KW_ENCRYPTED_FMTS.has(fmt)) {
            if (!bestResult) bestResult = [result, ch.name];
            continue;
          }
          let brVal = null;
          try {
            const brRaw = info.br;
            if (typeof brRaw === "string" && brRaw.toLowerCase().endsWith("k")) {
              brVal = parseFloat(brRaw.slice(0, -1));
            } else if (brRaw != null) {
              brVal = parseFloat(String(brRaw).replace(/[kK]/g, ""));
            }
          } catch (e) {
          }
          if (brVal != null && brVal < (qCfg.min_kbps || 0)) {
            if (!bestResult) bestResult = [result, ch.name];
            continue;
          }
          if (durationSec && durationSec > 0) {
            const cl = await kwGetContentLength(info.url);
            if (cl) {
              result.content_length = cl;
              const estKbps = cl * 8 / 1e3 / durationSec;
              result.estimated_kbps_by_head = Math.round(estKbps * 10) / 10;
              if (estKbps < (qCfg.min_kbps || 0)) {
                if (!bestResult) bestResult = [result, ch.name];
                continue;
              }
            }
          }
        }
        if (result.ekey) {
          if (!bestEkeyResult) {
            bestEkeyResult = [result, ch.name];
            if (stageIsPremium && KW_ENCRYPTED_FMTS.has(fmt)) {
              return finalize([result, ch.name]);
            }
          }
        }
        if (!bestResult) bestResult = [result, ch.name];
      }
    }
    if (bestEkeyResult) return finalize(bestEkeyResult);
    if (bestResult) return finalize(bestResult);
  }
  if (bestResult) return finalize(bestResult);
  return null;
}
__name(kwGetUrlLocal, "kwGetUrlLocal");
async function fetchIp() {
  var _a;
  try {
    const r = await httpFetch(buildUrl("primary", "ip"), { timeout: 3e3 });
    if ((_a = r.body) == null ? void 0 : _a.ip) {
      userIp = r.body.ip;
      userToken = generateToken(userIp);
    }
  } catch (e) {
  }
}
__name(fetchIp, "fetchIp");
async function getWyChkszUrl(id, quality) {
  var _a, _b;
  const level = CHKSZ_NETEASE_LEVEL_MAP[quality];
  if (!level) throw new Error("chksz\u4E0D\u652F\u6301\u8BE5\u54C1\u8D28");
  const url = `https://${URL_CONFIG.domains.chkszNew}${URL_CONFIG.paths.chkszNetease}?id=${id}&level=${level}&apikey=${encodeURIComponent(CHKSZ_CONFIG.apikey)}`;
  const resp = await httpFetch(url, { headers: { "User-Agent": "LX-Music-Mobile" }, timeout: 8e3, noAuth: true });
  if (resp.statusCode !== 200 || resp.body.code !== 200 || !((_a = resp.body.data) == null ? void 0 : _a.url)) {
    throw new Error(`chksz\u7F51\u6613\u5931\u8D25(${resp.statusCode}): ${((_b = resp.body) == null ? void 0 : _b.msg) || "\u672A\u8FD4\u56DEurl"}`);
  }
  return { url: resp.body.data.url, lyric: null, cover: resp.body.data.picUrl || null };
}
__name(getWyChkszUrl, "getWyChkszUrl");
async function getTxChkszUrl(musicInfo, quality) {
  var _a;
  const size = CHKSZ_QQ_SIZE_MAP[quality];
  if (!size) throw new Error("chksz\u4E0D\u652F\u6301\u8BE5\u54C1\u8D28");
  const mid = musicInfo.songmid || musicInfo.id;
  if (!mid) throw new Error("\u7F3A\u5C11QQ mid");
  const url = `https://${URL_CONFIG.domains.chkszNew}${URL_CONFIG.paths.chkszQQ}?mid=${mid}&size=${size}&type=json&apikey=${encodeURIComponent(CHKSZ_CONFIG.apikey)}`;
  const resp = await httpFetch(url, { headers: { "User-Agent": "LX-Music-Mobile" }, timeout: 8e3, noAuth: true });
  if (resp.statusCode !== 200 || resp.body.code !== 200 || !resp.body.url) {
    throw new Error(`chksz QQ\u5931\u8D25(${resp.statusCode}): ${((_a = resp.body) == null ? void 0 : _a.msg) || "\u672A\u8FD4\u56DEurl"}`);
  }
  return { url: resp.body.url, lyric: resp.body.lrc || null, cover: resp.body.cover || null };
}
__name(getTxChkszUrl, "getTxChkszUrl");
async function getWyGDUrl(id, q) {
  const br = GD_BR_MAP[q] || "320";
  const url = buildUrl("gdStudio", "gdApi", `&${URL_CONFIG.gdParams}&types=url&source=netease&id=${id}&br=${br}`);
  let resp = await httpFetch(url, { headers: { "User-Agent": "LX-Music-Mobile" }, timeout: 8e3, noAuth: true });
  if (q === "hires" && (resp.statusCode !== 200 || !resp.body.url)) {
    const fallbackUrl = buildUrl("gdStudio", "gdApi", `&${URL_CONFIG.gdParams}&types=url&source=netease&id=${id}&br=740`);
    resp = await httpFetch(fallbackUrl, { headers: { "User-Agent": "LX-Music-Mobile" }, timeout: 8e3, noAuth: true });
  }
  if (resp.statusCode !== 200 || !resp.body.url) {
    throw new Error(`GD\u63A5\u53E3\u72B6\u6001${resp.statusCode}\uFF0C\u672A\u8FD4\u56DE\u97F3\u9891`);
  }
  return { url: resp.body.url, lyric: null, cover: null };
}
__name(getWyGDUrl, "getWyGDUrl");
async function getUrlFromBackend(source, musicInfo, quality) {
  var _a;
  const backendSource = SOURCE_MAP[source] || source;
  const baseUrl = buildUrl("primary", "backend");
  const params = {};
  if (backendSource === "kg") {
    const types = musicInfo._types || {};
    params.source = "kg";
    params.quality = quality || "";
    params.songmid = musicInfo.songmid || musicInfo.id || "";
    params.albumId = musicInfo.albumId || "";
    params.mainHash = musicInfo.hash || "";
    if ((_a = types[quality]) == null ? void 0 : _a.hash) params.hash = types[quality].hash;
  } else {
    params.source = backendSource;
    params.name = musicInfo.name || "";
    params.singer = musicInfo.singer || "";
    params.songmid = musicInfo.songmid || musicInfo.id || "";
    params.interval = musicInfo.interval || "";
    params.albumName = musicInfo.albumName || musicInfo.album || "";
    params.quality = quality || "";
  }
  const query = Object.keys(params).map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`).join("&");
  const url = `${baseUrl}?${query}`;
  const resp = await httpFetch(url, { method: "GET", timeout: 8e3 });
  if (resp.statusCode === 403) {
    backendAggBlocked = true;
    throw new Error("\u540E\u7AEF\u805A\u5408\u63A5\u53E3\u8FD4\u56DE403\uFF0C\u5DF2\u5C4F\u853D");
  }
  if (resp.statusCode !== 200) throw new Error(`\u540E\u7AEF\u63A5\u53E3\u72B6\u6001${resp.statusCode}`);
  const data = resp.body;
  if (data.code !== 200) throw new Error(data.msg || "\u540E\u7AEF\u65E0\u53EF\u7528\u94FE\u63A5");
  if (backendSource === "qs") {
    const d = data.data || {};
    let streamUrl = d.url || "";
    if (streamUrl && d.key && !/[?&]key=/.test(streamUrl)) {
      streamUrl += (streamUrl.includes("?") ? "&" : "?") + "key=" + encodeURIComponent(d.key);
    }
    if (!streamUrl) streamUrl = d.source_url || "";
    if (!streamUrl) throw new Error("\u6C7D\u6C34\u540E\u7AEF\u672A\u8FD4\u56DE\u6D41\u5A92\u4F53\u94FE\u63A5");
    return {
      url: streamUrl,
      lyric: d.lyric || d.lrc || null,
      cover: d.cover || d.picture || d.album_pic || null
    };
  }
  if (!data.url) throw new Error(data.msg || "\u540E\u7AEF\u65E0\u53EF\u7528\u94FE\u63A5");
  const finalUrl = processKwEncryptedUrl(data, backendSource);
  return { url: finalUrl, lyric: data.lrc || null, cover: data.picture || null };
}
__name(getUrlFromBackend, "getUrlFromBackend");
async function fetchMusicUrl(source, musicInfo, quality) {
  var _a, _b;
  const id = (_b = (_a = musicInfo.hash) != null ? _a : musicInfo.songmid) != null ? _b : musicInfo.id;
  if (!id) throw new Error("\u7F3A\u5C11 songId");
  let actualQuality = mapQuality(quality, MUSIC_QUALITIES[source] || ["128k", "320k", "flac"]);
  if (source === "kw" && !KW_DECRYPT_PROXY.allowEncryptedLossless) {
    actualQuality = mapQuality(quality, ["128k", "320k", "flac"]);
  }
  let result = { url: "", lyric: null, cover: null };
  let lastError = "";
  const chkszEnabled = !!(CHKSZ_CONFIG.apikey && CHKSZ_CONFIG.apikey.trim());
  if (source === "kw") {
    if (KW_LOCAL_CONFIG.enabled) {
      try {
        const durationSec = musicInfo.interval ? parseInt(musicInfo.interval, 10) : null;
        const kwResult = await kwGetUrlLocal(id, actualQuality, durationSec);
        if (kwResult && kwResult.url) {
          let finalUrl = kwResult.url;
          if (KW_DECRYPT_PROXY.allowEncryptedLossless && KW_ENCRYPTED_FMTS.has(kwResult.format)) {
            finalUrl = processKwEncryptedUrl({ url: kwResult.url, ekey: kwResult.ekey }, "kw");
          }
          result = { url: finalUrl, lyric: kwResult.lrc || null, cover: kwResult.album_pic || null };
        }
      } catch (e) {
        lastError = `\u9177\u6211\u672C\u5730\u76F4\u8FDE\u5931\u8D25: ${e.message}`;
      }
    }
    if (!result.url && KW_LOCAL_CONFIG.fallbackToBackend && !backendAggBlocked) {
      try {
        result = await getUrlFromBackend("kw", musicInfo, actualQuality);
      } catch (e) {
        lastError = `\u540E\u7AEF\u805A\u5408\u5931\u8D25: ${e.message}`;
      }
    }
  } else if (source === "wy") {
    if (chkszEnabled && CHKSZ_CONFIG.enableNetease) {
      try {
        result = await getWyChkszUrl(id, actualQuality);
      } catch (e) {
        lastError = `chksz\u7F51\u6613\u5931\u8D25: ${e.message}`;
      }
    }
    if (!result.url && !backendAggBlocked) {
      try {
        result = await getUrlFromBackend("wy", musicInfo, actualQuality);
      } catch (e) {
        lastError = `\u540E\u7AEF\u805A\u5408\u5931\u8D25: ${e.message}`;
      }
    }
    if (!result.url && GD_SUPPORTED_QUALITIES.has(actualQuality)) {
      try {
        result = await getWyGDUrl(id, actualQuality);
      } catch (e) {
        lastError = `GD\u63A5\u53E3\u5931\u8D25: ${e.message}`;
      }
    }
  } else if (source === "tx") {
    if (chkszEnabled && CHKSZ_CONFIG.enableQQ) {
      try {
        result = await getTxChkszUrl(musicInfo, actualQuality);
      } catch (e) {
        lastError = `chksz QQ\u5931\u8D25: ${e.message}`;
      }
    }
    if (!result.url) {
      try {
        result = await getUrlFromBackend(source, musicInfo, actualQuality);
      } catch (e) {
        lastError = `\u540E\u7AEF\u5931\u8D25: ${e.message}`;
      }
    }
  } else if (source === "qs") {
    try {
      result = await getUrlFromBackend("qs", musicInfo, actualQuality);
    } catch (e) {
      lastError = `\u6C7D\u6C34\u540E\u7AEF\u5931\u8D25: ${e.message}`;
    }
  } else {
    try {
      result = await getUrlFromBackend(source, musicInfo, actualQuality);
    } catch (e) {
      lastError = `\u540E\u7AEF\u5931\u8D25: ${e.message}`;
    }
  }
  extraCache.set(id, { lyric: result.lyric, cover: result.cover });
  const trimmedUrl = typeof result.url === "string" ? result.url.trim() : "";
  if (typeof result.url !== "string" || trimmedUrl.length < 1 || !trimmedUrl.match(/^https?:\/\//i)) {
    throw new Error(lastError || "\u83B7\u53D6\u64AD\u653E\u94FE\u63A5\u5931\u8D25");
  }
  return trimmedUrl;
}
__name(fetchMusicUrl, "fetchMusicUrl");
async function checkUpdate() {
  const versionUrls = [
    buildUrl("primary", "version") + "?ver=" + encodeURIComponent(SCRIPT_VERSION),
    buildUrl("fallback", "version") + "?ver=" + encodeURIComponent(SCRIPT_VERSION)
  ];
  try {
    const resp = await Promise.any(versionUrls.map((u) => httpFetch(u, { timeout: 5e3 })));
    if (resp.statusCode === 200 && resp.body && resp.body.update_url) {
      send(EVENT_NAMES.updateAlert, {
        log: resp.body.changelog || resp.body.message || `\u53D1\u73B0\u65B0\u7248\u672C ${resp.body.version || ""}`,
        updateUrl: resp.body.update_url
      });
    }
  } catch (e) {
  }
}
__name(checkUpdate, "checkUpdate");
on(EVENT_NAMES.request, async ({ action, source, info }) => {
  var _a, _b, _c, _d, _e;
  if (!source || !MUSIC_QUALITIES[source]) throw new Error(`\u4E0D\u652F\u6301\u7684\u97F3\u4E50\u6E90: ${source}`);
  if (action === "musicUrl") {
    if (!(info == null ? void 0 : info.musicInfo) || !info.type) throw new Error("\u53C2\u6570\u4E0D\u5B8C\u6574");
    return fetchMusicUrl(source, info.musicInfo, info.type);
  }
  const id = (_e = (_c = (_a = info == null ? void 0 : info.musicInfo) == null ? void 0 : _a.hash) != null ? _c : (_b = info == null ? void 0 : info.musicInfo) == null ? void 0 : _b.songmid) != null ? _e : (_d = info == null ? void 0 : info.musicInfo) == null ? void 0 : _d.id;
  const cached = extraCache.get(id);
  if (action === "lyric") return (cached == null ? void 0 : cached.lyric) ? { lyric: cached.lyric, tlyric: "" } : null;
  if (action === "pic") return (cached == null ? void 0 : cached.cover) || null;
  throw new Error(`\u4E0D\u652F\u6301\u7684\u64CD\u4F5C: ${action}`);
});
(async () => {
  deviceId = generateDeviceId();
  clientHeader = buildClientHeader();
  userToken = generateToken(null);
  availablePlatforms = ["wy", "tx", "kg", "kw", "mg", "qs"];
  const sources = {};
  availablePlatforms.forEach((p) => {
    sources[p] = { name: PLATFORM_NAMES[p], type: "music", actions: ["musicUrl", "lyric", "pic"], qualitys: MUSIC_QUALITIES[p] };
  });
  send(EVENT_NAMES.inited, { openDevMode: false, status: true, sources });
  fetchIp();
  checkUpdate();
})();
