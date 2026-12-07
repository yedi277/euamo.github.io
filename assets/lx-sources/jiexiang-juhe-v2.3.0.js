var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
var _a;
const { EVENT_NAMES, request, on, send, utils, env, version, currentScriptInfo } = globalThis.lx;
const currentScript = currentScriptInfo ? currentScriptInfo.rawScript : typeof document !== "undefined" ? ((_a = document.currentScript) == null ? void 0 : _a.textContent) || "" : "";
const parseHeader = /* @__PURE__ */ __name((str) => {
  var _a2, _b;
  const comment = (_a2 = /^\/\*!(?:.|\n)+?\*\//.exec(str)) == null ? void 0 : _a2[0];
  if (!comment) return {};
  const result = {};
  const pairs = [
    { key: "tx_cookie", regex: /\*\s*@tx_cookie\s+(.+)/ },
    { key: "wy_cookie", regex: /\*\s*@wy_cookie\s+(.+)/ }
  ];
  for (const { key, regex } of pairs) {
    const match = regex.exec(comment);
    const val = (_b = match == null ? void 0 : match[1]) == null ? void 0 : _b.trim();
    result[key] = !val || val === "null" ? "" : val;
  }
  return result;
}, "parseHeader");
const config = parseHeader(currentScript);
const TX_COOKIE = config.tx_cookie;
const WY_COOKIE = config.wy_cookie;
const HAS_TX_COOKIE = !!TX_COOKIE;
const HAS_WY_COOKIE = !!WY_COOKIE;
const MUSIC_QUALITY = JSON.parse(
  HAS_TX_COOKIE && HAS_WY_COOKIE ? '{"tx":["128k","320k","flac","flac24bit","hires","atmos","atmos_plus","master"],"wy":["128k","320k","flac","flac24bit","hires","atmos","master"],"kw":["128k","192k","320k","flac","flac24bit"],"kg":["128k","320k","flac","hires","atmos","master"],"mg":["128k","320k","flac"]}' : HAS_TX_COOKIE ? '{"tx":["128k","320k","flac","flac24bit","hires","atmos","atmos_plus","master"],"wy":["128k","320k","flac"],"kw":["128k","192k","320k","flac","flac24bit"],"kg":["128k","320k","flac","hires","atmos","master"],"mg":["128k","320k","flac"]}' : HAS_WY_COOKIE ? '{"tx":["128k","320k","flac"],"wy":["128k","320k","flac","flac24bit","hires","atmos","master"],"kw":["128k","192k","320k","flac","flac24bit"],"kg":["128k","320k","flac","hires","atmos","master"],"mg":["128k","320k","flac"]}' : '{"tx":["128k","320k","flac"],"wy":["128k","320k","flac"],"kw":["128k","192k","320k","flac","flac24bit"],"kg":["128k","320k","flac","hires","atmos","master"],"mg":["128k","320k","flac"]}'
);
const MUSIC_SOURCE = Object.keys(MUSIC_QUALITY);
const httpFetch = /* @__PURE__ */ __name((url, options = { method: "GET" }) => new Promise((resolve, reject) => {
  request(url, options, (err, resp) => {
    if (err) return reject(err);
    let body = resp.body;
    if (typeof body === "string") {
      const trimmed = body.trim();
      if (trimmed.startsWith("{") || trimmed.startsWith("[") || trimmed.startsWith('"')) {
        try {
          body = JSON.parse(trimmed);
        } catch (e) {
        }
      }
    }
    resolve({ body, statusCode: resp.statusCode, headers: resp.headers || {} });
  });
}), "httpFetch");
const md5 = /* @__PURE__ */ __name((str) => utils.crypto.md5(str), "md5");
const randomGuid = /* @__PURE__ */ __name(() => {
  const hex = "0123456789abcdef";
  let guid = "";
  for (let i = 0; i < 32; i++) guid += hex[Math.floor(Math.random() * 16)];
  return guid;
}, "randomGuid");
const aesEncrypt = /* @__PURE__ */ __name((data, key, iv, mode) => {
  if (!version) mode = mode.split("-").pop();
  return utils.crypto.aesEncrypt(data, mode, key, iv);
}, "aesEncrypt");
const buf2hex = /* @__PURE__ */ __name((buffer) => {
  return version ? utils.buffer.bufToString(buffer, "hex") : [...new Uint8Array(buffer)].map((x) => x.toString(16).padStart(2, "0")).join("");
}, "buf2hex");
const wyEapi = /* @__PURE__ */ __name((url, object) => {
  const eapiKey = "e82ckenh8dichen8";
  const text = typeof object === "object" ? JSON.stringify(object) : object;
  const digest = md5("nobody" + url + "use" + text + "md5forencrypt");
  const data = url + "-36cd479b6b5-" + text + "-36cd479b6b5-" + digest;
  return { params: buf2hex(aesEncrypt(data, eapiKey, "", "aes-128-ecb")).toUpperCase() };
}, "wyEapi");
const objToForm = /* @__PURE__ */ __name((obj) => Object.keys(obj).map((k) => encodeURIComponent(k) + "=" + encodeURIComponent(obj[k])).join("&"), "objToForm");
const extractUrl = /* @__PURE__ */ __name((obj, paths) => {
  for (const path of paths) {
    let val = obj;
    for (const key of path) {
      if (val == null) {
        val = void 0;
        break;
      }
      val = val[key];
    }
    if (Array.isArray(val)) val = val[0];
    if (typeof val === "string" && (val.startsWith("http://") || val.startsWith("https://"))) return val;
    if (typeof val === "string" && val.startsWith("//")) return "https:" + val;
  }
  return "";
}, "extractUrl");
const cleanUrl = /* @__PURE__ */ __name((url) => {
  if (!url) return "";
  const s = String(url).replace(/\\?u0026/gi, "&").replace(/\\&/g, "&").replace(/\$/g, "&");
  const idx = s.indexOf("?");
  return idx > 0 ? s.substring(0, idx) : s;
}, "cleanUrl");
const qualityToLevel = /* @__PURE__ */ __name((quality) => {
  const map = {
    "128k": "standard",
    "192k": "standard",
    "320k": "exhigh",
    "flac": "lossless",
    "flac24bit": "lossless",
    "hires": "lossless",
    "atmos": "lossless",
    "atmos_plus": "lossless",
    "master": "lossless"
  };
  return map[quality] || "standard";
}, "qualityToLevel");
const sha256 = (function() {
  var HEX_CHARS = "0123456789abcdef".split("");
  function Sha256() {
    this.blocks = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    this.h0 = 1779033703;
    this.h1 = 3144134277;
    this.h2 = 1013904242;
    this.h3 = 2773480762;
    this.h4 = 1359893119;
    this.h5 = 2600822924;
    this.h6 = 528734635;
    this.h7 = 1541459225;
    this.block = this.start = this.bytes = this.hBytes = 0;
    this.finalized = this.hashed = false;
    this.first = true;
  }
  __name(Sha256, "Sha256");
  Sha256.prototype.update = function(message) {
    if (this.finalized) return;
    var notString = typeof message !== "string";
    var blocks = this.blocks;
    for (var i = 0; i < message.length; i++) {
      if (this.hashed) {
        this.hashed = false;
        blocks[0] = this.block;
        blocks[16] = blocks[1] = blocks[2] = blocks[3] = blocks[4] = blocks[5] = blocks[6] = blocks[7] = blocks[8] = blocks[9] = blocks[10] = blocks[11] = blocks[12] = blocks[13] = blocks[14] = blocks[15] = 0;
      }
      var code = notString ? message[i] : message.charCodeAt(i);
      blocks[this.start >> 2] |= code << 24 - this.start % 4 * 8;
      this.start++;
      if (this.start === 64) {
        this.block = blocks[16];
        this.start = 0;
        this.hash();
        this.hashed = true;
      }
    }
    this.bytes += message.length;
    if (this.bytes > 4294967295) {
      this.hBytes += this.bytes / 4294967296 << 0;
      this.bytes = this.bytes % 4294967296;
    }
    return this;
  };
  Sha256.prototype.finalize = function() {
    if (this.finalized) return;
    this.finalized = true;
    var blocks = this.blocks;
    var i = this.start;
    blocks[16] = this.block;
    blocks[i >> 2] |= 128 << 24 - i % 4 * 8;
    this.block = blocks[16];
    if (i >= 56) {
      if (!this.hashed) this.hash();
      blocks[0] = this.block;
      blocks[16] = blocks[1] = blocks[2] = blocks[3] = blocks[4] = blocks[5] = blocks[6] = blocks[7] = blocks[8] = blocks[9] = blocks[10] = blocks[11] = blocks[12] = blocks[13] = blocks[14] = blocks[15] = 0;
    }
    blocks[14] = this.hBytes << 3 | this.bytes >>> 29;
    blocks[15] = this.bytes << 3;
    this.hash();
  };
  Sha256.prototype.hash = function() {
    var K = [1116352408, 1899447441, 3049323471, 3921009573, 961987163, 1508970993, 2453635748, 2870763221, 3624381080, 310598401, 607225278, 1426881987, 1925078388, 2162078206, 2614888103, 3248222580, 3835390401, 4022224774, 264347078, 604807628, 770255983, 1249150122, 1555081692, 1996064986, 2554220882, 2821834349, 2952996808, 3210313671, 3336571891, 3584528711, 113926993, 338241895, 666307205, 773529912, 1294757372, 1396182291, 1695183700, 1986661051, 2177026350, 2456956037, 2730485921, 2820302411, 3259730800, 3345764771, 3516065817, 3600352804, 4094571909, 275423344, 430227734, 506948616, 659060556, 883997877, 958139571, 1322822218, 1537002063, 1747873779, 1955562222, 2024104815, 2227730452, 2361852424, 2428436474, 2756734187, 3204031479, 3329325298];
    var a = this.h0, b = this.h1, c = this.h2, d = this.h3, e = this.h4, f = this.h5, g = this.h6, h = this.h7, blocks = this.blocks;
    for (var j = 0; j < 64; j++) {
      if (j >= 16) {
        var w0 = blocks[j - 15];
        var w1 = blocks[j - 2];
        var s0 = (w0 >>> 7 | w0 << 25) ^ (w0 >>> 18 | w0 << 14) ^ w0 >>> 3;
        var s1 = (w1 >>> 17 | w1 << 15) ^ (w1 >>> 19 | w1 << 13) ^ w1 >>> 10;
        blocks[j] = blocks[j - 16] + s0 + blocks[j - 7] + s1;
      }
      var S1 = (e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7);
      var ch = e & f ^ ~e & g;
      var temp1 = h + S1 + ch + K[j] + (blocks[j] >>> 0);
      var S0 = (a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10);
      var maj = a & b ^ a & c ^ b & c;
      var temp2 = S0 + maj;
      h = g;
      g = f;
      f = e;
      e = d + temp1 >>> 0;
      d = c;
      c = b;
      b = a;
      a = temp1 + temp2 >>> 0;
    }
    this.h0 = this.h0 + a >>> 0;
    this.h1 = this.h1 + b >>> 0;
    this.h2 = this.h2 + c >>> 0;
    this.h3 = this.h3 + d >>> 0;
    this.h4 = this.h4 + e >>> 0;
    this.h5 = this.h5 + f >>> 0;
    this.h6 = this.h6 + g >>> 0;
    this.h7 = this.h7 + h >>> 0;
  };
  Sha256.prototype.hex = function() {
    this.finalize();
    var h0 = this.h0, h1 = this.h1, h2 = this.h2, h3 = this.h3, h4 = this.h4, h5 = this.h5, h6 = this.h6, h7 = this.h7;
    return HEX_CHARS[h0 >> 28 & 15] + HEX_CHARS[h0 >> 24 & 15] + HEX_CHARS[h0 >> 20 & 15] + HEX_CHARS[h0 >> 16 & 15] + HEX_CHARS[h0 >> 12 & 15] + HEX_CHARS[h0 >> 8 & 15] + HEX_CHARS[h0 >> 4 & 15] + HEX_CHARS[h0 & 15] + HEX_CHARS[h1 >> 28 & 15] + HEX_CHARS[h1 >> 24 & 15] + HEX_CHARS[h1 >> 20 & 15] + HEX_CHARS[h1 >> 16 & 15] + HEX_CHARS[h1 >> 12 & 15] + HEX_CHARS[h1 >> 8 & 15] + HEX_CHARS[h1 >> 4 & 15] + HEX_CHARS[h1 & 15] + HEX_CHARS[h2 >> 28 & 15] + HEX_CHARS[h2 >> 24 & 15] + HEX_CHARS[h2 >> 20 & 15] + HEX_CHARS[h2 >> 16 & 15] + HEX_CHARS[h2 >> 12 & 15] + HEX_CHARS[h2 >> 8 & 15] + HEX_CHARS[h2 >> 4 & 15] + HEX_CHARS[h2 & 15] + HEX_CHARS[h3 >> 28 & 15] + HEX_CHARS[h3 >> 24 & 15] + HEX_CHARS[h3 >> 20 & 15] + HEX_CHARS[h3 >> 16 & 15] + HEX_CHARS[h3 >> 12 & 15] + HEX_CHARS[h3 >> 8 & 15] + HEX_CHARS[h3 >> 4 & 15] + HEX_CHARS[h3 & 15] + HEX_CHARS[h4 >> 28 & 15] + HEX_CHARS[h4 >> 24 & 15] + HEX_CHARS[h4 >> 20 & 15] + HEX_CHARS[h4 >> 16 & 15] + HEX_CHARS[h4 >> 12 & 15] + HEX_CHARS[h4 >> 8 & 15] + HEX_CHARS[h4 >> 4 & 15] + HEX_CHARS[h4 & 15] + HEX_CHARS[h5 >> 28 & 15] + HEX_CHARS[h5 >> 24 & 15] + HEX_CHARS[h5 >> 20 & 15] + HEX_CHARS[h5 >> 16 & 15] + HEX_CHARS[h5 >> 12 & 15] + HEX_CHARS[h5 >> 8 & 15] + HEX_CHARS[h5 >> 4 & 15] + HEX_CHARS[h5 & 15] + HEX_CHARS[h6 >> 28 & 15] + HEX_CHARS[h6 >> 24 & 15] + HEX_CHARS[h6 >> 20 & 15] + HEX_CHARS[h6 >> 16 & 15] + HEX_CHARS[h6 >> 12 & 15] + HEX_CHARS[h6 >> 8 & 15] + HEX_CHARS[h6 >> 4 & 15] + HEX_CHARS[h6 & 15] + HEX_CHARS[h7 >> 28 & 15] + HEX_CHARS[h7 >> 24 & 15] + HEX_CHARS[h7 >> 20 & 15] + HEX_CHARS[h7 >> 16 & 15] + HEX_CHARS[h7 >> 12 & 15] + HEX_CHARS[h7 >> 8 & 15] + HEX_CHARS[h7 >> 4 & 15] + HEX_CHARS[h7 & 15];
  };
  return function(message) {
    return new Sha256().update(message).hex();
  };
})();
const HELLO_WORLD_API_KEY = "lxmusic";
const HELLO_WORLD_SECRET_KEY = "JaJ?a7Nwk_Fgj?2o:znAkst";
const HELLO_WORLD_SCRIPT_MD5 = "1888f9865338afe6d5534b35171c61a4";
const HELLO_WORLD_API_URL = "https://88.lxmusic.xn--fiqs8s";
const helloWorldSign = /* @__PURE__ */ __name((requestPath) => sha256(requestPath + HELLO_WORLD_SCRIPT_MD5 + HELLO_WORLD_SECRET_KEY), "helloWorldSign");
const HYW_API_BASE = "http://103.79.184.97";
const HYW_CARD_KEY = "MOLAN-BAIJI";
const TX_FILE_CONFIG = {
  "128k": { s: "M500", e: ".mp3", br: "128k" },
  "320k": { s: "M800", e: ".mp3", br: "320k" },
  flac: { s: "F000", e: ".flac", br: "flac" },
  flac24bit: { s: "AI00", e: ".flac", br: "flac24bit" },
  hires: { s: "AI00", e: ".flac", br: "hires" },
  atmos: { s: "AI00", e: ".flac", br: "atmos" },
  atmos_plus: { s: "AI00", e: ".flac", br: "atmos" },
  master: { s: "AI00", e: ".flac", br: "master" }
};
const WY_LEVEL_MAP = {
  "128k": "standard",
  "320k": "exhigh",
  flac: "lossless",
  flac24bit: "hires",
  hires: "hires",
  atmos: "sky",
  master: "jymaster"
};
const WY_BR_MAP = {
  "128k": 128e3,
  "320k": 32e4,
  flac: 999e3,
  flac24bit: 999e3,
  hires: 999001,
  atmos: 999002,
  master: 999003
};
const KW_LEVEL_MAP = {
  "128k": "128k",
  "192k": "128k",
  "320k": "320k",
  flac: "lossless",
  flac24bit: "lossless"
};
const KG_LEVEL_MAP = {
  "128k": "standard",
  "192k": "standard",
  "320k": "exhigh",
  flac: "lossless",
  flac24bit: "hires",
  hires: "hires",
  atmos: "atmos",
  atmos_plus: "atmos",
  master: "clear"
};
const KW_STREAM_LEVEL_MAP = {
  "128k": "128k",
  "192k": "128k",
  "320k": "320k",
  flac: "flac",
  flac24bit: "flac",
  hires: "hires",
  atmos: "atmos",
  atmos_plus: "atmos_plus",
  master: "master"
};
const FISH_DOMAIN = "music.gdstudio.xyz";
const FISH_VERSION = "20260510";
const fishSign = /* @__PURE__ */ __name(async (secret) => {
  const timeRes = await httpFetch("https://" + FISH_DOMAIN + "/time", { method: "GET", timeout: 1e4 });
  const timeStr = String(Number(timeRes.body) || Date.now()).slice(0, 9);
  const signInput = FISH_DOMAIN + "|" + FISH_VERSION + "|" + timeStr + "|" + secret;
  return md5(signInput).slice(-8).toUpperCase();
}, "fishSign");
const fishPost = /* @__PURE__ */ __name(async (params, secret) => {
  const sign = await fishSign(secret);
  params.s = sign;
  const body = objToForm(params);
  const res = await httpFetch("https://" + FISH_DOMAIN + "/api.php", {
    method: "POST",
    timeout: 15e3,
    headers: {
      "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
      Origin: "https://" + FISH_DOMAIN,
      Referer: "https://" + FISH_DOMAIN + "/",
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      "X-Requested-With": "XMLHttpRequest"
    },
    body
  });
  return res.body;
}, "fishPost");
const getQQExploit = /* @__PURE__ */ __name(async (songId, quality, musicInfo) => {
  var _a2, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m;
  const songmid = songId || (musicInfo == null ? void 0 : musicInfo.songmid) || (musicInfo == null ? void 0 : musicInfo.id);
  if (!songmid) throw new Error("QQ\u8D8A\u6743: \u7F3A\u5C11 songmid");
  const mediaMid = (musicInfo == null ? void 0 : musicInfo.mediaMid) || (musicInfo == null ? void 0 : musicInfo.strMediaMid) || (musicInfo == null ? void 0 : musicInfo.media_mid) || "";
  const prefixMap = { "128k": "M500", "192k": "M800", "320k": "M800", "flac": "F000", "flac24bit": "RS01", "hires": "RS01", "atmos": "atmosphere", "atmos_plus": "atmosphere", "master": "AIM00" };
  const prefix = prefixMap[quality] || "M800";
  const extMap = { "M500": "mp3", "M800": "mp3", "F000": "flac", "RS01": "flac", "AIM00": "mflac", "atmosphere": "flac" };
  const ext = extMap[prefix] || "mp3";
  const midForFile = mediaMid || songmid;
  const qqKey = "1984LZXvCR";
  const qqUin = "1234567890";
  const pgv_pvid = Math.floor(Math.random() * 1e10).toString();
  const qqCookie = `qm_keyst=${qqKey}; uin=o${qqUin}; pgv_pvid=${pgv_pvid}; qqmusic_key=${qqKey}; qqmusic_uin=o${qqUin}; psrf_qqaccess_token=${qqKey}; ts_uid=${pgv_pvid}; psi=${pgv_pvid}`;
  const filename = `${prefix}${midForFile}.${ext}`;
  const bodyA = {
    comm: { ct: 19, cv: 0, guid: pgv_pvid, tmeAppID: "qqmusic", qq: qqUin },
    hot: { method: "CgiGetHotVkey", module: "music.vkey.GetEVkey", param: { filename: [filename], songmid: [songmid] } },
    ekey: { method: "GetEkey", module: "music.vkey.GetEVkey", param: { finfo: [{ filename, mid: midForFile || "0" }] } }
  };
  try {
    const resp = await httpFetch("https://ut.y.qq.com/cgi-bin/musicu.fcg", {
      method: "POST",
      timeout: 8e3,
      headers: { "Content-Type": "application/json", "Referer": "https://y.qq.com/", "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36", "Cookie": qqCookie },
      body: JSON.stringify(bodyA)
    });
    const d = resp.body;
    if ((_d = (_c = (_b = (_a2 = d == null ? void 0 : d.hot) == null ? void 0 : _a2.data) == null ? void 0 : _b.urls) == null ? void 0 : _c[0]) == null ? void 0 : _d.purl) {
      return "https://dl.stream.qqmusic.qq.com/" + d.hot.data.urls[0].purl;
    }
  } catch (e) {
  }
  const variants = [
    { name: "\u53CCsongmid", filename: `${prefix}${songmid}${songmid}.${ext}`, uin: qqUin, loginflag: 1 },
    { name: "\u5355songmid", filename: `${prefix}${songmid}.${ext}`, uin: qqUin, loginflag: 1 },
    { name: "\u53CC\u7A7Auin", filename: `${prefix}${songmid}${songmid}.${ext}`, uin: "", loginflag: 1 },
    { name: "\u5355\u7A7Auin", filename: `${prefix}${songmid}.${ext}`, uin: "", loginflag: 1 }
  ];
  for (const v of variants) {
    try {
      const param = { filename: [v.filename], songmid: [songmid], songtype: [0], uin: v.uin, loginflag: v.loginflag, platform: "23", firstlogin: 1, newver: 1, nohash: 0, cms: 0 };
      const apiData = JSON.stringify({
        comm: { uin: v.uin ? parseInt(v.uin) : 0, format: "json", ct: 23, cv: 0, ...v.uin ? { qq: v.uin } : {} },
        req_0: { module: "vkey.GetVkeyServer", method: "CgiGetVkey", param }
      });
      const url = `https://u.y.qq.com/cgi-bin/musicu.fcg?format=json&data=${encodeURIComponent(apiData)}`;
      const resp = await httpFetch(url, {
        method: "GET",
        timeout: 8e3,
        headers: { "Referer": "https://y.qq.com/", "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36", "Cookie": qqCookie }
      });
      const d = resp.body;
      if ((d == null ? void 0 : d.code) === 0 && ((_h = (_g = (_f = (_e = d == null ? void 0 : d.req_0) == null ? void 0 : _e.data) == null ? void 0 : _f.midurlinfo) == null ? void 0 : _g[0]) == null ? void 0 : _h.purl)) {
        const sip = ((_i = d.req_0.data.sip) == null ? void 0 : _i[0]) || "https://dl.stream.qqmusic.qq.com/";
        return sip + d.req_0.data.midurlinfo[0].purl;
      }
    } catch (e) {
    }
  }
  try {
    const bodyC = {
      comm: { ct: 19, cv: 0, guid: pgv_pvid, tmeAppID: "qqmusic", qq: qqUin },
      hot: { method: "CgiGetHotVkey", module: "music.vkey.GetEVkey", param: { filename: [filename], songmid: [songmid] } }
    };
    const resp = await httpFetch("https://ut.y.qq.com/cgi-bin/musicu.fcg", {
      method: "POST",
      timeout: 8e3,
      headers: { "Content-Type": "application/json", "Referer": "https://y.qq.com/", "User-Agent": "Mozilla/5.0 QQMusic/2201", "Cookie": qqCookie },
      body: JSON.stringify(bodyC)
    });
    const d = resp.body;
    if ((_m = (_l = (_k = (_j = d == null ? void 0 : d.hot) == null ? void 0 : _j.data) == null ? void 0 : _k.urls) == null ? void 0 : _l[0]) == null ? void 0 : _m.purl) {
      return "https://dl.stream.qqmusic.qq.com/" + d.hot.data.urls[0].purl;
    }
  } catch (e) {
  }
  throw new Error("QQ\u8D8A\u6743\u5168\u90E8\u5931\u8D25");
}, "getQQExploit");
const getYgkingTx = /* @__PURE__ */ __name(async (songId, quality, musicInfo) => {
  var _a2;
  const mid = (musicInfo == null ? void 0 : musicInfo.songmid) || (musicInfo == null ? void 0 : musicInfo.strMediaMid) || (musicInfo == null ? void 0 : musicInfo.mediaMid) || songId;
  if (!mid) throw new Error("ygking: \u7F3A\u5C11 mid");
  const qMap = { "128k": "128", "192k": "320", "320k": "320", "flac": "flac", "flac24bit": "hires", "hires": "hires", "master": "master", "atmos": "master", "atmos_plus": "master" };
  const q = qMap[quality] || "320";
  const url = `https://api.ygking.cn/api/song/url?mid=${encodeURIComponent(mid)}&quality=${q}`;
  const resp = await httpFetch(url, { method: "GET", timeout: 8e3 });
  const d = resp.body;
  if ((d == null ? void 0 : d.code) === 0 && ((_a2 = d == null ? void 0 : d.data) == null ? void 0 : _a2[mid])) {
    return d.data[mid];
  }
  throw new Error("ygking \u5931\u8D25");
}, "getYgkingTx");
const getCanxiang = /* @__PURE__ */ __name(async (songId, quality, musicInfo) => {
  var _a2;
  const id = (musicInfo == null ? void 0 : musicInfo.songId) || (musicInfo == null ? void 0 : musicInfo.id) || songId;
  const name = (musicInfo == null ? void 0 : musicInfo.songName) || (musicInfo == null ? void 0 : musicInfo.name) || "";
  const singer = (musicInfo == null ? void 0 : musicInfo.singer) || "";
  const qMap = { "128k": "128k", "192k": "320k", "320k": "320k", "flac": "flac", "flac24bit": "hires", "hires": "hires", "master": "jymaster", "atmos": "jymaster", "atmos_plus": "jymaster" };
  const type = qMap[quality] || "320k";
  const token = "canxiang_token_2026";
  let params = { token, type };
  if (id) params.id = String(id);
  else if (name) {
    params.msg = name + (singer ? " " + singer : "");
    params.n = 1;
  } else throw new Error("\u6B8B\u50CF: \u7F3A\u5C11 id \u6216\u6B4C\u540D");
  const query = Object.keys(params).map((k) => k + "=" + encodeURIComponent(params[k])).join("&");
  const url = `https://api.canxiang.cn/api/wyymusic?${query}`;
  const resp = await httpFetch(url, { method: "GET", timeout: 8e3 });
  const d = resp.body;
  if ((d == null ? void 0 : d.code) === 200 && ((_a2 = d == null ? void 0 : d.data) == null ? void 0 : _a2.url)) {
    return d.data.url;
  }
  throw new Error("\u6B8B\u50CF \u5931\u8D25");
}, "getCanxiang");
const getXinghai = /* @__PURE__ */ __name(async (platform, songId, quality, musicInfo) => {
  const sourceMap = { kw: "kw", kg: "kg", mg: "migu" };
  const source = sourceMap[platform];
  if (!source) throw new Error("\u661F\u6D77\u805A\u5408: \u4E0D\u652F\u6301\u5E73\u53F0 " + platform);
  const id = platform === "kg" ? (musicInfo == null ? void 0 : musicInfo.hash) || songId : (musicInfo == null ? void 0 : musicInfo.songmid) || (musicInfo == null ? void 0 : musicInfo.rid) || songId;
  if (!id) throw new Error("\u661F\u6D77\u805A\u5408: \u7F3A\u5C11 id");
  const name = (musicInfo == null ? void 0 : musicInfo.name) || (musicInfo == null ? void 0 : musicInfo.songName) || "";
  const singer = (musicInfo == null ? void 0 : musicInfo.singer) || "";
  const qMap = { "128k": "128kmp3", "192k": "320kmp3", "320k": "320kmp3", "flac": "flac", "flac24bit": "hires", "hires": "hires", "master": "flac", "atmos": "flac", "atmos_plus": "flac" };
  const qualityParam = qMap[quality] || "320kmp3";
  const url = `https://api.xinghai.com/lx/api/?source=${source}&name=${encodeURIComponent(name + " " + singer)}&songmid=${encodeURIComponent(id)}&quality=${qualityParam}`;
  const resp = await httpFetch(url, { method: "GET", timeout: 8e3 });
  const d = resp.body;
  if ((d == null ? void 0 : d.code) === 200 && (d == null ? void 0 : d.url)) return d.url;
  throw new Error("\u661F\u6D77\u805A\u5408 \u5931\u8D25");
}, "getXinghai");
const getXinghaiKw = /* @__PURE__ */ __name((songId, quality, musicInfo) => getXinghai("kw", songId, quality, musicInfo), "getXinghaiKw");
const getXinghaiKg = /* @__PURE__ */ __name((songId, quality, musicInfo) => getXinghai("kg", songId, quality, musicInfo), "getXinghaiKg");
const getXinghaiMg = /* @__PURE__ */ __name((songId, quality, musicInfo) => getXinghai("mg", songId, quality, musicInfo), "getXinghaiMg");
const getYunmgeKw = /* @__PURE__ */ __name(async (songId, quality, musicInfo) => {
  var _a2;
  const id = (musicInfo == null ? void 0 : musicInfo.rid) || (musicInfo == null ? void 0 : musicInfo.songmid) || songId;
  if (!id) throw new Error("yunmge: \u7F3A\u5C11 id");
  const brMap = { "128k": 128, "192k": 192, "320k": 320, "flac": 2e3, "flac24bit": 2e3, "hires": 4e3, "master": 4e3 };
  const wantBr = brMap[quality] || 320;
  const url = `https://api.yunmge.com/kuwo?key=yunmge_key&token=yunmge_token&id=${encodeURIComponent(id)}`;
  const resp = await httpFetch(url, { method: "GET", timeout: 8e3 });
  const d = resp.body;
  if ((d == null ? void 0 : d.code) === 200 && ((_a2 = d == null ? void 0 : d.data) == null ? void 0 : _a2.all_bitrates)) {
    const list = d.data.all_bitrates;
    const brOrder = [4e3, 2e3, 320, 192, 128];
    for (const br of brOrder) {
      if (br < wantBr) continue;
      const item = list.find((b) => b.bitrate === br || String(b.bitrate) === String(br));
      if (item && item.play_url) return item.play_url;
    }
    const fallback = list.find((b) => b.play_url);
    if (fallback) return fallback.play_url;
  }
  throw new Error("yunmge \u5931\u8D25");
}, "getYunmgeKw");
const getNianxinKg = /* @__PURE__ */ __name(async (songId, quality, musicInfo) => {
  const hash = (musicInfo == null ? void 0 : musicInfo.hash) || (musicInfo == null ? void 0 : musicInfo.songmid) || songId;
  if (!hash) throw new Error("\u5FF5\u5FC3: \u7F3A\u5C11 hash");
  const levelMap = { "128k": "128kmp3", "192k": "320kmp3", "320k": "320kmp3", "flac": "2000kflac", "flac24bit": "4000kflac", "hires": "hires", "master": "4000kflac", "atmos": "4000kflac", "atmos_plus": "4000kflac" };
  const level = levelMap[quality] || "320kmp3";
  const url = `https://mcp.nianxinxz.com/kgqq/kg.php?id=${encodeURIComponent(hash)}&level=${level}&type=mp3`;
  const resp = await httpFetch(url, { method: "GET", timeout: 8e3 });
  const d = resp.body;
  if ((d == null ? void 0 : d.code) === 200 && (d == null ? void 0 : d.url)) return d.url;
  if (typeof d === "string" && d.startsWith("http")) return d;
  throw new Error("\u5FF5\u5FC3 \u5931\u8D25");
}, "getNianxinKg");
const TX_BACKENDS = [
  // === 后端1: QQ官方接口（带Cookie可解锁VIP） ===
  {
    name: "QQ\u5B98\u65B9",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const fileInfo = TX_FILE_CONFIG[quality];
      if (!fileInfo) throw new Error("\u4E0D\u652F\u6301\u7684\u97F3\u8D28");
      const guid = randomGuid();
      const file = fileInfo.s + songmid + fileInfo.e;
      const reqData = {
        req_0: {
          module: "vkey.GetVkeyServer",
          method: "CgiGetVkey",
          param: { filename: [file], guid, songmid: [songmid], songtype: [0], uin: "0", loginflag: HAS_TX_COOKIE ? 1 : 0, platform: "20" }
        },
        loginUin: "0",
        comm: { uin: "0", format: "json", ct: 24, cv: 0 }
      };
      const headers = { "Content-Type": "application/json", "User-Agent": "Mozilla/5.0", Referer: "https://y.qq.com/" };
      if (HAS_TX_COOKIE) headers.Cookie = TX_COOKIE;
      const res = await httpFetch("https://u.y.qq.com/cgi-bin/musicu.fcg", { method: "POST", headers, body: JSON.stringify(reqData) });
      const d = res.body;
      if (d && d.req_0 && d.req_0.data && d.req_0.data.midurlinfo && d.req_0.data.midurlinfo[0] && d.req_0.data.midurlinfo[0].purl) {
        const sip = d.req_0.data.sip || ["https://isure.stream.qqmusic.qq.com/"];
        return sip[Math.floor(Math.random() * sip.length)] + d.req_0.data.midurlinfo[0].purl;
      }
      throw new Error("QQ\u5B98\u65B9: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端2: 星海音乐源主后端（yy.zddyr.top） ===
  {
    name: "\u661F\u6D77\u4E3B\u540E\u7AEF",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("https://yy.zddyr.top/lx/api/?source=qq&songmid=" + songmid + "&quality=" + quality, {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0" }
      });
      const d = res.body;
      if (d && d.code === 200 && d.url) return d.url;
      throw new Error("\u661F\u6D77\u4E3B\u540E\u7AEF: " + ((d == null ? void 0 : d.msg) || "\u65E0\u6570\u636E"));
    }, "fetch")
  },
  // === 后端3: 星海音乐源备用后端（zrcdy） ===
  {
    name: "\u661F\u6D77\u5907\u540E\u7AEF",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("https://zrcdy.dpdns.org/lx/api/api.php?source=qq&songmid=" + songmid + "&quality=" + quality, {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0" }
      });
      const d = res.body;
      if (d && d.code === 200 && d.url) return d.url;
      throw new Error("\u661F\u6D77\u5907\u540E\u7AEF: " + ((d == null ? void 0 : d.msg) || "\u65E0\u6570\u636E"));
    }, "fetch")
  },
  // === 后端4: 溯音API（oiapi.net） ===
  {
    name: "\u6EAF\u97F3QQ",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const brMap = { "128k": "7", "320k": "5", flac: "4", flac24bit: "1", hires: "1", atmos: "1", master: "1" };
      const br = brMap[quality] || "7";
      const res = await httpFetch("https://oiapi.net/api/QQ_Music?key=oiapi-ef6133b7-ac2f-dc7d-878c-d3e207a82575&type=json&br=" + br + "&n=1&mid=" + songmid, {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      });
      const d = res.body;
      const url = extractUrl(d, [["data", "music"], ["data", "url"], ["url"]]);
      if (url) return url;
      throw new Error("\u6EAF\u97F3QQ: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端5: xcvts API（fish源主用） ===
  {
    name: "xcvts",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const apiKeys = ["78993344b9bf1105655599009cdba3d2", "ce778eb0d1858edfb4b2071a115f1edf"];
      const qualityMap = { "128k": "standard", "320k": "exhigh", flac: "lossless", flac24bit: "hires" };
      const q = qualityMap[quality] || "standard";
      const errors = [];
      for (const key of apiKeys) {
        try {
          const res = await httpFetch("https://api.xcvts.cn/api/music/qq?apiKey=" + key + "&mid=" + songmid + "&type=" + q, {
            method: "GET",
            timeout: 1e4,
            headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
          });
          const d = res.body;
          const url = extractUrl(d, [["data", "music"], ["data", "url"], ["url"]]);
          if (url) return url;
        } catch (e) {
          errors.push(e.message);
        }
      }
      throw new Error("xcvts: " + errors.join(" | "));
    }, "fetch")
  },
  // === 后端6: vkeys API ===
  {
    name: "vkeys",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const qualityMap = { "128k": "8", "320k": "9", flac: "10", flac24bit: "16", hires: "14", atmos: "13", atmos_plus: "12", master: "11" };
      const q = qualityMap[quality];
      if (!q) throw new Error("vkeys \u4E0D\u652F\u6301\u7684\u97F3\u8D28");
      const res = await httpFetch("https://api.vkeys.cn/v2/music/tencent/geturl?mid=" + songmid + "&quality=" + q, {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      });
      const d = res.body;
      if (d && d.data && d.data.url) return d.data.url;
      if (d && d.url) return d.url;
      throw new Error("vkeys: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端7: vkeys 旧版API ===
  {
    name: "vkeys\u65E7\u7248",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const qualityMap = { "128k": "8", "320k": "9", flac: "10", flac24bit: "16", hires: "14", atmos: "13", atmos_plus: "12", master: "11" };
      const q = qualityMap[quality];
      if (!q) throw new Error("vkeys\u65E7\u7248 \u4E0D\u652F\u6301\u7684\u97F3\u8D28");
      const res = await httpFetch("https://api.vkeys.cn/music/tencent/song/link?mid=" + songmid + "&quality=" + q, {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      });
      const d = res.body;
      const url = extractUrl(d, [["data", "url"], ["url"]]);
      if (url) return url;
      throw new Error("vkeys\u65E7\u7248: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端8: 柳云API（liuyunidc） ===
  {
    name: "\u67F3\u4E91API",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const qualityMap = { "128k": "128k", "320k": "320k", flac: "flac", flac24bit: "master", hires: "atmos", atmos: "atmos", atmos_plus: "atmos", master: "master" };
      const q = qualityMap[quality] || "128k";
      let card = "";
      try {
        const cardRes = await httpFetch("https://github.com/CharlesPikachu/musicdl/releases/download/keys/baimusic.txt", { method: "GET", timeout: 5e3 });
        card = String(cardRes.body || "").trim();
      } catch (e) {
      }
      const res = await httpFetch("https://api.liuyunidc.cn/baimusic/musicurl.php?source=tx&musicId=" + songmid + "&quality=" + q + (card ? "&card=" + encodeURIComponent(card) : ""), {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json", Referer: "http://api.liuyunidc.cn/baimusic/" }
      });
      const d = res.body;
      const url = extractUrl(d, [["url"], ["data", "url"]]);
      if (url) return url;
      throw new Error("\u67F3\u4E91API: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端9: 317ak API ===
  {
    name: "317ak",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const brMap = { "128k": "5", "320k": "6", flac: "8", flac24bit: "7", hires: "9", atmos: "10", atmos_plus: "10", master: "10" };
      const br = brMap[quality] || "5";
      const res = await httpFetch("https://api.317ak.cn/api/yinyue/qqyinyue?ckey=ZK76QJCIH5PPICJOOXUH&i=" + songmid + "&br=" + br + "&type=json&lrc=1", {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      });
      const d = res.body;
      const url = extractUrl(d, [["url"], ["data", "url"]]);
      if (url) return url;
      throw new Error("317ak: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端10: nki.pw API（flac用） ===
  {
    name: "nki",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      if (quality !== "flac") throw new Error("nki\u4EC5\u652F\u6301flac");
      const apiKeys = ["28fece925439b052792a97989c870ced3803a71c6b534f71e5a5338b2d31ef8", "c4c4f5fc36bad4cacb98839e14fea40277b35ea2eb1babdad7bbde128400f3b1"];
      const errors = [];
      for (const key of apiKeys) {
        try {
          const res = await httpFetch("https://api.nki.pw/API/music_open_api.php?mid=" + songmid + "&apikey=" + key, {
            method: "GET",
            timeout: 1e4,
            headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
          });
          const d = res.body;
          const url = extractUrl(d, [["song_play_url_sq"], ["song_play_url_pq"], ["song_play_url_hq"], ["song_play_url"], ["song_play_url_standard"]]);
          if (url) return url;
        } catch (e) {
          errors.push(e.message);
        }
      }
      throw new Error("nki: " + errors.join(" | "));
    }, "fetch")
  },
  // === 后端11: tang.api.s01s.cn（flac用） ===
  {
    name: "tang",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      if (quality !== "flac") throw new Error("tang\u4EC5\u652F\u6301flac");
      const res = await httpFetch("https://tang.api.s01s.cn/music_open_api.php?mid=" + songmid, {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      });
      const d = res.body;
      const url = extractUrl(d, [["song_play_url_sq"], ["song_play_url_pq"], ["song_play_url_hq"], ["song_play_url"], ["song_play_url_standard"]]);
      if (url) return url;
      throw new Error("tang: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端12: 玉宁熙API ===
  {
    name: "\u7389\u5B81\u7199",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const qualityMap = { "128k": "\u6807\u51C6", "320k": "HQ", flac: "SQ", flac24bit: "\u6BCD\u5E26", hires: "\u6BCD\u5E26", atmos: "\u6BCD\u5E26", master: "\u6BCD\u5E26" };
      const q = qualityMap[quality] || "\u6807\u51C6";
      const res = await httpFetch("https://api-v2.yuafeng.cn/API/qqmusic.php?type=" + encodeURIComponent(q) + "&mid=" + songmid + "&apikey=3ff23523e47465224a3f48579acf41f241540ce04b6cc0b94164f37a5b6299d5", {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      });
      const d = res.body;
      if (d && d.data && d.data.music) return d.data.music;
      throw new Error("\u7389\u5B81\u7199: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端13: 收集の聚合接口（cyapi） ===
  {
    name: "\u6536\u96C6\u805A\u5408",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("https://cyapi.top/API/qq_music.php?apikey=1ffdf5733f5d538760e63d7e46ba17438d9f7b9dfc18c51be1109386fd74c3a1&type=json&mid=" + songmid, {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      });
      const d = res.body;
      if (d && d.url) return d.url;
      throw new Error("\u6536\u96C6\u805A\u5408: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端14: 88.lxmusic（独家音源v3/v4） ===
  {
    name: "lxmusic88",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      try {
        const res2 = await httpFetch("https://88.lxmusic.xn--fiqs8s/lxmusicv4/url/tx/" + songmid + "/" + quality, {
          method: "GET",
          timeout: 8e3,
          headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json", "x-request-key": "lxmusic" }
        });
        const d2 = res2.body;
        if (d2 && (d2.code === 0 || d2.code === 200) && d2.data) return d2.data;
        if (d2 && d2.url) return d2.url;
      } catch (e) {
      }
      const res = await httpFetch("https://88.lxmusic.xn--fiqs8s/lxmusicv3/url/tx/" + songmid + "/" + quality, {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      });
      const d = res.body;
      if (d && d.data) return d.data;
      throw new Error("lxmusic88: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端15: 长青SVIP 海棠直链 ===
  {
    name: "\u957F\u9752\u76F4\u94FE",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("http://175.27.166.236/kgqq1/qq.php?type=mp3&id=" + songmid + "&level=" + quality, {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0" }
      });
      const d = res.body;
      if (typeof d === "string" && (d.startsWith("http://") || d.startsWith("https://"))) return d;
      if (d && d.url) return d.url;
      throw new Error("\u957F\u9752\u76F4\u94FE: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端16: nxinxz 念心直链 ===
  {
    name: "\u5FF5\u5FC3\u76F4\u94FE",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("https://music.nxinxz.com/kgqq/tx.php?id=" + songmid + "&level=" + quality + "&type=mp3", {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0" }
      });
      const d = res.body;
      if (typeof d === "string" && (d.startsWith("http://") || d.startsWith("https://"))) return d;
      if (d && d.url) return d.url;
      throw new Error("\u5FF5\u5FC3\u76F4\u94FE: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端17: 妖狐API ===
  {
    name: "\u5996\u72D0",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("https://api.yaohud.cn/api/music/qq_plus?id=" + songmid + "&level=" + quality, {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      });
      const d = res.body;
      const url = extractUrl(d, [["url"], ["data", "url"]]);
      if (url) return url;
      throw new Error("\u5996\u72D0: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端18: GD Studio API ===
  {
    name: "GDStudio",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const brMap = { "128k": "128", "320k": "320", flac: "740", flac24bit: "999", hires: "999" };
      const br = brMap[quality] || "128";
      const res = await httpFetch("https://music-api.gdstudio.xyz/api.php?types=url&source=qq&id=" + songmid + "&br=" + br, {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      });
      const d = res.body;
      if (d && d.url) return d.url;
      throw new Error("GDStudio: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端19: ChKsZ 聚合API ===
  {
    name: "ChKsZ",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("https://api.chksz.top/api", {
        method: "POST",
        timeout: 8e3,
        headers: { "Content-Type": "application/json", "User-Agent": "Mozilla/5.0" },
        body: JSON.stringify({ source: "qq", songmid, quality })
      });
      const d = res.body;
      if (d && d.code === 200 && d.data && d.data.url) return d.data.url;
      throw new Error("ChKsZ: " + ((d == null ? void 0 : d.msg) || "\u65E0\u6570\u636E"));
    }, "fetch")
  },
  // === 后端20: Huibq API ===
  {
    name: "Huibq",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("https://lxmusicapi.onrender.com/url/tx/" + songmid + "/" + quality, {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json", "X-Request-Key": "share-v3" }
      });
      const d = res.body;
      if (d && d.code === 0) {
        if (d.url) return d.url;
        if (d.data && d.data.url) return d.data.url;
      }
      throw new Error("Huibq: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端21: 聚合API（lerd.dpdns.org） ===
  {
    name: "\u805A\u5408API",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("https://api.music.lerd.dpdns.org/tx", {
        method: "POST",
        timeout: 1e4,
        headers: { "Content-Type": "application/json", "User-Agent": "Mozilla/5.0" },
        body: JSON.stringify({ musicInfo: { songmid }, type: quality })
      });
      const d = res.body;
      if (d && d.code === 200 && d.data && d.data.url) return d.data.url;
      throw new Error("\u805A\u5408API: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端22: Fish API（gdstudio POST） ===
  {
    name: "FishAPI",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const brMap = { "128k": 128, "320k": 320, flac: 740, flac24bit: 999 };
      const br = brMap[quality];
      if (!br) throw new Error("FishAPI \u4E0D\u652F\u6301\u7684\u97F3\u8D28");
      const result = await fishPost({ types: "url", id: songmid, source: "qq", br }, encodeURIComponent(songmid));
      const url = result && result.url ? cleanUrl(String(result.url)) : "";
      if (url.startsWith("http")) return url;
      throw new Error("FishAPI: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端23: 汽水VIP API ===
  {
    name: "\u6C7D\u6C34VIP",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const levelMap = { "128k": "standard", "320k": "exhigh", flac: "lossless", flac24bit: "hires" };
      const level = levelMap[quality] || "standard";
      const res = await httpFetch("https://api.vsaa.cn/api/music.qishui.vip?act=song&id=" + songmid + "&quality=" + level, {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      });
      const d = res.body;
      const url = extractUrl(d, [["data", "data", 0, "url"], ["data", "data", "url"], ["data", "url"], ["url"]]);
      if (url) return url;
      throw new Error("\u6C7D\u6C34VIP: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端24: HYWmusic API（白姬专用，103.79.184.97） ===
  {
    name: "HYWmusic",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch(HYW_API_BASE + "/api/music/url?source=tx&songId=" + songmid + "&quality=" + quality + "&key=" + HYW_CARD_KEY, {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json", "X-Card-Key": HYW_CARD_KEY }
      });
      const d = res.body;
      if (d && d.code === 200) {
        if (d.url) return d.url;
        if (d.data && d.data.url) return d.data.url;
      }
      throw new Error("HYWmusic: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端xx: QQ越权（3重策略，取自星澜） ===
  { name: "QQ\u8D8A\u6743", fetch: getQQExploit },
  // === 后端xx: ygking QQ（全音质，取自星澜） ===
  { name: "ygking QQ", fetch: getYgkingTx }
];
const WY_BACKENDS = [
  // === 前端1: ikun音源API（c.wwwweb.top，取自ikun音源v26） ===
  {
    name: "ikun\u7F51\u6613\u4E91",
    fetch: /* @__PURE__ */ __name(async (songmid, quality, musicInfo) => {
      var _a2;
      const songId = (_a2 = musicInfo == null ? void 0 : musicInfo.hash) != null ? _a2 : songmid;
      const res = await httpFetch("https://c.wwwweb.top/music/url", {
        method: "POST",
        timeout: 1e4,
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "lx-music-request/2.9.0",
          "X-Api-Key": ""
        },
        body: { source: "wy", musicId: songId, quality },
        follow_max: 5
      });
      const d = res.body;
      if (!d || isNaN(Number(d.code))) throw new Error("ikun\u7F51\u6613\u4E91: \u672A\u77E5\u9519\u8BEF");
      if (d.code === 200 && d.url) return d.url;
      if (d.code === 403) throw new Error("ikun\u7F51\u6613\u4E91: \u9274\u6743\u5931\u8D25");
      if (d.code === 429) throw new Error("ikun\u7F51\u6613\u4E91: \u8BF7\u6C42\u8FC7\u901F");
      throw new Error("ikun\u7F51\u6613\u4E91: " + (d.message || "\u83B7\u53D6URL\u5931\u8D25"));
    }, "fetch")
  },
  // === 后端1: 网易云eapi官方接口（带Cookie可解锁VIP） ===
  {
    name: "\u7F51\u6613\u4E91\u5B98\u65B9",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const level = WY_LEVEL_MAP[quality] || "standard";
      const targetUrl = "https://interface3.music.163.com/eapi/song/enhance/player/url/v1";
      const eapiUrl = "/api/song/enhance/player/url/v1";
      const payload = { ids: [Number(songmid)], level, encodeType: "flac", immerseType: "c51" };
      const encrypted = wyEapi(eapiUrl, payload);
      let cookieValue = "os=pc; appver=; osver=; deviceId=pyncm!";
      if (HAS_WY_COOKIE) cookieValue = WY_COOKIE + "; " + cookieValue;
      const res = await httpFetch(targetUrl, {
        method: "POST",
        timeout: 1e4,
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; WOW64) AppleWebKit/537.36 (KHTML, like Gecko) Safari/537.36 Chrome/91.0.4472.164 NeteaseMusicDesktop/2.10.2.200154",
          Referer: "https://music.163.com/",
          Cookie: cookieValue
        },
        form: encrypted
      });
      const d = res.body;
      if (d && d.data && d.data[0] && d.data[0].url && !d.data[0].freeTrialInfo) return d.data[0].url;
      if (d && d.data && d.data[0] && d.data[0].freeTrialInfo) throw new Error("VIP\u6B4C\u66F2\u4EC5\u8BD5\u542C\uFF08\u914D\u7F6ECookie\u540E\u53EF\u7528\u5B8C\u6574\u7248\uFF09");
      throw new Error("\u7F51\u6613\u4E91\u5B98\u65B9: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端2: 星海音乐源VIP接口（ChKsZ） ===
  {
    name: "ChKsZ-VIP",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const level = WY_LEVEL_MAP[quality] || "standard";
      const res = await httpFetch("https://api.chksz.top/api/163_music?id=" + songmid + "&level=" + level, {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json", Referer: "https://cp.chksz.top/" }
      });
      const d = res.body;
      if (d && d.code === 200 && d.data && d.data.url) return d.data.url;
      throw new Error("ChKsZ-VIP: " + ((d == null ? void 0 : d.msg) || "\u65E0\u6570\u636E"));
    }, "fetch")
  },
  // === 后端3: 笒鬼鬼API（cenguigui） ===
  {
    name: "\u7B12\u9B3C\u9B3C",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const level = WY_LEVEL_MAP[quality] || "standard";
      const res = await httpFetch("https://api.cenguigui.cn/api/netease/music_v1.php?id=" + songmid + "&type=json&level=" + level, {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      });
      const d = res.body;
      if (d && d.data && d.data.url) return d.data.url;
      if (d && d.url) return d.url;
      throw new Error("\u7B12\u9B3C\u9B3C: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端4: 溯音API（oiapi） ===
  {
    name: "\u6EAF\u97F3163",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("https://oiapi.net/api/Music_163?id=" + songmid + "&type=json", {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      });
      const d = res.body;
      if (d && d.url) return d.url;
      if (d && d.data && d.data[0] && d.data[0].url) return d.data[0].url;
      if (d && d.data && d.data.url) return d.data.url;
      throw new Error("\u6EAF\u97F3163: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端5: wyapi.toubiec.cn（洛雪音乐源用） ===
  {
    name: "toubiec",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const level = WY_LEVEL_MAP[quality] || "standard";
      const res = await httpFetch("https://wyapi.toubiec.cn/api/music/url", {
        method: "POST",
        timeout: 1e4,
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
          Origin: "https://wyapi.toubiec.cn",
          Referer: "https://wyapi.toubiec.cn/"
        },
        body: JSON.stringify({ id: songmid, level })
      });
      const d = res.body;
      if (d && d.data && d.data[0] && d.data[0].url) return d.data[0].url;
      if (d && d.url) return d.url;
      throw new Error("toubiec: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端6: GD Studio API ===
  {
    name: "GDStudio",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const brMap = { "128k": "128", "320k": "320", flac: "740", flac24bit: "999", hires: "999" };
      const br = brMap[quality] || "128";
      const res = await httpFetch("https://music-api.gdstudio.xyz/api.php?use_xbridge3=true&loader_name=forest&need_sec_link=1&sec_link_scene=im&theme=light&types=url&source=netease&id=" + songmid + "&br=" + br, {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      });
      const d = res.body;
      if (d && d.url) return d.url;
      throw new Error("GDStudio: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端7: 星海音乐源主后端（yy.zddyr.top） ===
  {
    name: "\u661F\u6D77\u4E3B\u540E\u7AEF",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("https://yy.zddyr.top/lx/api/?source=netease&songmid=" + songmid + "&quality=" + quality, {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0" }
      });
      const d = res.body;
      if (d && d.code === 200 && d.url) return d.url;
      throw new Error("\u661F\u6D77\u4E3B\u540E\u7AEF: " + ((d == null ? void 0 : d.msg) || "\u65E0\u6570\u636E"));
    }, "fetch")
  },
  // === 后端8: 星海音乐源备用后端（zrcdy） ===
  {
    name: "\u661F\u6D77\u5907\u540E\u7AEF",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("https://zrcdy.dpdns.org/lx/api/api.php?source=netease&songmid=" + songmid + "&quality=" + quality, {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0" }
      });
      const d = res.body;
      if (d && d.code === 200 && d.url) return d.url;
      throw new Error("\u661F\u6D77\u5907\u540E\u7AEF: " + ((d == null ? void 0 : d.msg) || "\u65E0\u6570\u636E"));
    }, "fetch")
  },
  // === 后端9: api.bugpk.com（多平台聚合音源） ===
  {
    name: "bugpk",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const level = WY_LEVEL_MAP[quality] || "standard";
      const res = await httpFetch("https://api.bugpk.com/api/163_music?type=json&ids=" + songmid + "&level=" + level, {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      });
      const d = res.body;
      const url = extractUrl(d, [["url"], ["data", "url"], ["data", 0, "url"]]);
      if (url) return url;
      throw new Error("bugpk: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端10: nxinxz 念心直链 ===
  {
    name: "\u5FF5\u5FC3\u76F4\u94FE",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("http://music.nxinxz.com/wy.php?id=" + songmid + "&level=" + quality + "&type=mp3", {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0" }
      });
      const d = res.body;
      if (typeof d === "string" && (d.startsWith("http://") || d.startsWith("https://"))) return d;
      if (d && d.url) return d.url;
      throw new Error("\u5FF5\u5FC3\u76F4\u94FE: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端11: 长青SVIP 直链 ===
  {
    name: "\u957F\u9752\u76F4\u94FE",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("http://175.27.166.236/wy1/wy.php?type=mp3&id=" + songmid + "&level=" + quality, {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0" }
      });
      const d = res.body;
      if (typeof d === "string" && (d.startsWith("http://") || d.startsWith("https://"))) return d;
      if (d && d.url) return d.url;
      throw new Error("\u957F\u9752\u76F4\u94FE: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端12: 妖狐API ===
  {
    name: "\u5996\u72D0",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("https://api.yaohud.cn/api/music/wyvip?id=" + songmid + "&level=" + quality, {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      });
      const d = res.body;
      const url = extractUrl(d, [["url"], ["data", "url"]]);
      if (url) return url;
      throw new Error("\u5996\u72D0: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端13: 88.lxmusic（独家音源v4） ===
  {
    name: "lxmusic88",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const level = WY_LEVEL_MAP[quality] || "standard";
      const res = await httpFetch("https://88.lxmusic.xn--fiqs8s/lxmusicv4/url/wy/" + songmid + "/" + level, {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json", "x-request-key": "lxmusic" }
      });
      const d = res.body;
      if (d && (d.code === 0 || d.code === 200)) {
        if (d.data) return d.data;
        if (d.url) return d.url;
      }
      throw new Error("lxmusic88: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端14: Fish API（gdstudio POST） ===
  {
    name: "FishAPI",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const brMap = { "128k": 128, "320k": 320, flac: 740, flac24bit: 999 };
      const br = brMap[quality];
      if (!br) throw new Error("FishAPI \u4E0D\u652F\u6301\u7684\u97F3\u8D28");
      const result = await fishPost({ types: "url", id: songmid, source: "netease", br }, encodeURIComponent(songmid));
      const url = result && result.url ? cleanUrl(String(result.url)) : "";
      if (url.startsWith("http")) return url;
      throw new Error("FishAPI: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端15: Huibq API ===
  {
    name: "Huibq",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("https://lxmusicapi.onrender.com/url/wy/" + songmid + "/" + quality, {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json", "X-Request-Key": "share-v3" }
      });
      const d = res.body;
      if (d && d.code === 0) {
        if (d.url) return d.url;
        if (d.data && d.data.url) return d.data.url;
      }
      throw new Error("Huibq: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端16: 聚合API（lerd.dpdns.org） ===
  {
    name: "\u805A\u5408API",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("https://api.music.lerd.dpdns.org/wy", {
        method: "POST",
        timeout: 1e4,
        headers: { "Content-Type": "application/json", "User-Agent": "Mozilla/5.0" },
        body: JSON.stringify({ musicInfo: { songmid }, type: quality })
      });
      const d = res.body;
      if (d && d.code === 200 && d.data && d.data.url) return d.data.url;
      throw new Error("\u805A\u5408API: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端17: 汽水VIP API ===
  {
    name: "\u6C7D\u6C34VIP",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const levelMap = { "128k": "standard", "320k": "exhigh", flac: "lossless", flac24bit: "hires" };
      const level = levelMap[quality] || "standard";
      const res = await httpFetch("https://api.vsaa.cn/api/music.qishui.vip?act=song&id=" + songmid + "&quality=" + level, {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      });
      const d = res.body;
      const url = extractUrl(d, [["data", "data", 0, "url"], ["data", "data", "url"], ["data", "url"], ["url"]]);
      if (url) return url;
      throw new Error("\u6C7D\u6C34VIP: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端18: HYWmusic API（白姬专用，103.79.184.97） ===
  {
    name: "HYWmusic",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch(HYW_API_BASE + "/api/music/url?source=wy&songId=" + songmid + "&quality=" + quality + "&key=" + HYW_CARD_KEY, {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json", "X-Card-Key": HYW_CARD_KEY }
      });
      const d = res.body;
      if (d && d.code === 200) {
        if (d.url) return d.url;
        if (d.data && d.data.url) return d.data.url;
      }
      throw new Error("HYWmusic: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端xx: 残像 WY（母带支持，取自星澜） ===
  {
    name: "\u6B8B\u50CF WY",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const info = { songId: songmid, songName: "", singer: "" };
      return getCanxiang(songmid, quality, info);
    }, "fetch")
  }
];
const KW_BACKENDS = [
  // === 后端1: 酷我流媒体直链（175.27.166.236:8928，返回二进制音频流，取自酷我流媒体音源） ===
  // 注：该服务器atmos/atmos_plus/master返回200，其他音质返回400，但URL本身即为可播放地址，无需验证
  {
    name: "\u9177\u6211\u6D41\u5A92\u4F53",
    fetch: /* @__PURE__ */ __name(async (songmid, quality, musicInfo) => {
      const level = KW_STREAM_LEVEL_MAP[quality] || "master";
      const songIdTmp = (musicInfo == null ? void 0 : musicInfo.songmid) || (musicInfo == null ? void 0 : musicInfo.id) || (musicInfo == null ? void 0 : musicInfo.hash) || (musicInfo == null ? void 0 : musicInfo.songId) || (musicInfo == null ? void 0 : musicInfo.musicId) || songmid;
      if (!songIdTmp) throw new Error("\u9177\u6211\u6D41\u5A92\u4F53: \u627E\u4E0D\u5230\u6B4C\u66F2ID");
      const songId = String(songIdTmp).trim();
      return "http://175.27.166.236:8928/kwstream?id=" + encodeURIComponent(songId) + "&level=" + level + "&stream=1";
    }, "fetch")
  },
  // === 后端2: 星海音乐源主后端（yy.zddyr.top，带完整歌曲信息） ===
  {
    name: "\u661F\u6D77\u4E3B\u540E\u7AEF",
    fetch: /* @__PURE__ */ __name(async (songmid, quality, musicInfo) => {
      const name = (musicInfo == null ? void 0 : musicInfo.name) || "";
      const singer = (musicInfo == null ? void 0 : musicInfo.singer) || "";
      const interval = (musicInfo == null ? void 0 : musicInfo.interval) || "";
      const albumName = (musicInfo == null ? void 0 : musicInfo.albumName) || (musicInfo == null ? void 0 : musicInfo.album) || "";
      const res = await httpFetch("https://yy.zddyr.top/lx/api/?source=kw&name=" + encodeURIComponent(name) + "&singer=" + encodeURIComponent(singer) + "&songmid=" + encodeURIComponent(songmid) + "&interval=" + encodeURIComponent(interval) + "&albumName=" + encodeURIComponent(albumName) + "&quality=" + quality, {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0" }
      });
      const d = res.body;
      if (d && d.code === 200 && d.url) return d.url;
      throw new Error("\u661F\u6D77\u4E3B\u540E\u7AEF: " + ((d == null ? void 0 : d.msg) || "\u65E0\u6570\u636E"));
    }, "fetch")
  },
  // === 后端2: 星海音乐源备用后端（zrcdy，带完整歌曲信息） ===
  {
    name: "\u661F\u6D77\u5907\u540E\u7AEF",
    fetch: /* @__PURE__ */ __name(async (songmid, quality, musicInfo) => {
      const name = (musicInfo == null ? void 0 : musicInfo.name) || "";
      const singer = (musicInfo == null ? void 0 : musicInfo.singer) || "";
      const interval = (musicInfo == null ? void 0 : musicInfo.interval) || "";
      const albumName = (musicInfo == null ? void 0 : musicInfo.albumName) || (musicInfo == null ? void 0 : musicInfo.album) || "";
      const res = await httpFetch("https://zrcdy.dpdns.org/lx/api/api.php?source=kw&name=" + encodeURIComponent(name) + "&singer=" + encodeURIComponent(singer) + "&songmid=" + encodeURIComponent(songmid) + "&interval=" + encodeURIComponent(interval) + "&albumName=" + encodeURIComponent(albumName) + "&quality=" + quality, {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0" }
      });
      const d = res.body;
      if (d && d.code === 200 && d.url) return d.url;
      throw new Error("\u661F\u6D77\u5907\u540E\u7AEF: " + ((d == null ? void 0 : d.msg) || "\u65E0\u6570\u636E"));
    }, "fetch")
  },
  // === 后端3: 笒鬼鬼API（cenguigui） ===
  {
    name: "\u7B12\u9B3C\u9B3C",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const level = KW_LEVEL_MAP[quality] || "128k";
      const res = await httpFetch("https://api.cenguigui.cn/api/kuwo/music_v1.php?id=" + songmid + "&type=song&format=json&level=" + level, {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      });
      const d = res.body;
      const url = extractUrl(d, [["data", "url"], ["url"]]);
      if (url) return url;
      throw new Error("\u7B12\u9B3C\u9B3C: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端4: 聚合API（lerd.dpdns.org） ===
  {
    name: "\u805A\u5408API",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("https://api.music.lerd.dpdns.org/kw", {
        method: "POST",
        timeout: 1e4,
        headers: { "Content-Type": "application/json", "User-Agent": "Mozilla/5.0" },
        body: JSON.stringify({ musicInfo: { songmid }, type: quality })
      });
      const d = res.body;
      if (d && d.code === 200 && d.data && d.data.url) return d.data.url;
      throw new Error("\u805A\u5408API: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端5: 妖狐API ===
  {
    name: "\u5996\u72D0",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("https://api.yaohud.cn/api/music/kwvip?id=" + songmid + "&level=" + quality, {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      });
      const d = res.body;
      const url = extractUrl(d, [["url"], ["data", "url"]]);
      if (url) return url;
      throw new Error("\u5996\u72D0: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端6: 长青直链 ===
  {
    name: "\u957F\u9752\u76F4\u94FE",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const level = qualityToLevel(quality);
      const res = await httpFetch("http://175.27.166.236/kgqq1/kw.php?type=mp3&id=" + songmid + "&level=" + level, {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0" }
      });
      const d = res.body;
      if (typeof d === "string" && (d.startsWith("http://") || d.startsWith("https://"))) return d;
      if (d && d.url) return d.url;
      throw new Error("\u957F\u9752\u76F4\u94FE: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端7: 念心直链 ===
  {
    name: "\u5FF5\u5FC3\u76F4\u94FE",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const level = qualityToLevel(quality);
      const res = await httpFetch("https://music.nxinxz.com/kgqq/kw.php?id=" + songmid + "&level=" + level + "&type=mp3", {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0" }
      });
      const d = res.body;
      if (typeof d === "string" && (d.startsWith("http://") || d.startsWith("https://"))) return d;
      if (d && d.url) return d.url;
      throw new Error("\u5FF5\u5FC3\u76F4\u94FE: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端8: 酷我官方接口（KuwoDES格式，surl=1） ===
  {
    name: "\u9177\u6211\u5B98\u65B9",
    fetch: /* @__PURE__ */ __name(async (songmid, quality, musicInfo) => {
      const brMap = { "128k": "128kmp3", "192k": "128kmp3", "320k": "320kmp3", flac: "2000kflac", flac24bit: "4000kflac" };
      const br = brMap[quality];
      if (!br) throw new Error("\u9177\u6211\u5B98\u65B9 \u4E0D\u652F\u6301\u7684\u97F3\u8D28");
      let rid = (musicInfo == null ? void 0 : musicInfo.rid) || "";
      if (!rid && (musicInfo == null ? void 0 : musicInfo.musicrid)) rid = String(musicInfo.musicrid).replace(/^MUSIC_/, "");
      if (!rid) rid = songmid;
      const res = await httpFetch("https://mobi.kuwo.cn/mobi.s?f=web&rid=" + rid + "&br=" + br + "&source=jiakong&type=convert_url_with_sign&surl=1", {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.114 Mobile Safari/537.36" }
      });
      const d = res.body;
      if (d && d.code === 200 && d.data && d.data.surl) return d.data.surl;
      if (d && d.code === 200 && d.data && d.data.url) return d.data.url;
      throw new Error("\u9177\u6211\u5B98\u65B9: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端9: 酷我手机版（不同source标识） ===
  {
    name: "\u9177\u6211\u624B\u673A\u7248",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const brMap = { "128k": "128kmp3", "192k": "128kmp3", "320k": "320kmp3", flac: "2000kflac", flac24bit: "4000kflac" };
      const br = brMap[quality];
      if (!br) throw new Error("\u9177\u6211\u624B\u673A\u7248 \u4E0D\u652F\u6301\u7684\u97F3\u8D28");
      const res = await httpFetch("https://nmobi.kuwo.cn/mobi.s?f=web&user=0&source=kwplayerhd_ar_4.3.0.8_tianbao_T1A_qirui.apk&type=convert_url_with_sign&rid=" + songmid + "&br=" + br, {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36" }
      });
      const d = res.body;
      if (d && d.code === 200 && d.data && d.data.url) return d.data.url;
      if (d && d.code === 200 && d.data && d.data.surl) return d.data.surl;
      throw new Error("\u9177\u6211\u624B\u673A\u7248: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端10: 酷我车机版（不同source标识） ===
  {
    name: "\u9177\u6211\u8F66\u673A\u7248",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const brMap = { "128k": "128kmp3", "192k": "128kmp3", "320k": "320kmp3", flac: "2000kflac", flac24bit: "4000kflac" };
      const br = brMap[quality];
      if (!br) throw new Error("\u9177\u6211\u8F66\u673A\u7248 \u4E0D\u652F\u6301\u7684\u97F3\u8D28");
      const res = await httpFetch("https://mobi.kuwo.cn/mobi.s?f=web&user=0&source=kwplayercar_ar_6.0.0.9_B_jiakong_vh.apk&type=convert_url_with_sign&br=" + br + "&sig=0&rid=" + songmid, {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36" }
      });
      const d = res.body;
      if (d && d.code === 200 && d.data && d.data.url) return d.data.url;
      if (d && d.code === 200 && d.data && d.data.surl) return d.data.surl;
      throw new Error("\u9177\u6211\u8F66\u673A\u7248: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端11: 聆澜API ===
  {
    name: "\u8046\u6F9C",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("https://source.shiqianjiang.cn/api/music/url?source=kw&songId=" + songmid + "&quality=" + quality, {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      });
      const d = res.body;
      if (d && d.code === 200 && d.url) return d.url;
      if (d && d.data && d.data.url) return d.data.url;
      throw new Error("\u8046\u6F9C: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端12: HYWmusic API（白姬专用，103.79.184.97） ===
  {
    name: "HYWmusic",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch(HYW_API_BASE + "/api/music/url?source=kw&songId=" + songmid + "&quality=" + quality + "&key=" + HYW_CARD_KEY, {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json", "X-Card-Key": HYW_CARD_KEY }
      });
      const d = res.body;
      if (d && d.code === 200) {
        if (d.url) return d.url;
        if (d.data && d.data.url) return d.data.url;
      }
      throw new Error("HYWmusic: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端13: 溯音酷我（oiapi.net，搜索式API，不依赖songmid） ===
  {
    name: "\u6EAF\u97F3\u9177\u6211",
    fetch: /* @__PURE__ */ __name(async (songmid, quality, musicInfo) => {
      const brMap = { "128k": "7", "192k": "5", "320k": "5", flac: "1", flac24bit: "1" };
      const br = brMap[quality] || "7";
      const name = (musicInfo == null ? void 0 : musicInfo.name) || "";
      const singer = (musicInfo == null ? void 0 : musicInfo.singer) || "";
      const keyword = name + (singer ? " " + singer : "");
      if (!keyword) throw new Error("\u6EAF\u97F3\u9177\u6211: \u7F3A\u5C11\u6B4C\u66F2\u540D");
      const res = await httpFetch("https://oiapi.net/api/Kuwo?msg=" + encodeURIComponent(keyword) + "&n=1&br=" + br, {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      });
      const d = res.body;
      if (d && d.data && d.data.url) return d.data.url;
      if (d && d.url) return d.url;
      throw new Error("\u6EAF\u97F3\u9177\u6211: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端14: Hello World KW API（lxmusic.xn--fiqs8s，带SHA256签名） ===
  {
    name: "HelloWorld",
    fetch: /* @__PURE__ */ __name(async (songmid, quality, musicInfo) => {
      const songId = (musicInfo == null ? void 0 : musicInfo.rid) || (musicInfo == null ? void 0 : musicInfo.hash) || (musicInfo == null ? void 0 : musicInfo.songmid) || (musicInfo == null ? void 0 : musicInfo.id) || songmid;
      if (!songId) throw new Error("HelloWorld: \u627E\u4E0D\u5230\u6B4C\u66F2ID");
      const requestPath = "/lxmusicv4/url/kw/" + songId + "/" + quality;
      const sign = helloWorldSign(requestPath);
      const url = HELLO_WORLD_API_URL + requestPath + "?sign=" + sign;
      const res = await httpFetch(url, {
        method: "GET",
        timeout: 1e4,
        headers: {
          "accept": "application/json",
          "x-request-key": HELLO_WORLD_API_KEY,
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        }
      });
      const d = res.body;
      if (d && (d.code === 0 || d.code === 200)) {
        const musicUrl = d.data || d.url;
        if (musicUrl) return musicUrl;
      }
      throw new Error("HelloWorld: " + ((d == null ? void 0 : d.msg) || "\u65E0\u6570\u636E"));
    }, "fetch")
  },
  // === 后端xx: yunmge酷我（多码率选择，取自星澜） ===
  { name: "yunmge\u9177\u6211", fetch: getYunmgeKw },
  // === 后端xx: 星海酷我（通用聚合，取自星澜） ===
  { name: "\u661F\u6D77\u9177\u6211", fetch: getXinghaiKw }
];
const KG_BACKENDS = [
  // === 后端1: 长青海棠主后端（musicserver.haitangw.cc，取自长青SVIP音源二改版主API） ===
  {
    name: "\u957F\u9752\u6D77\u68E0",
    fetch: /* @__PURE__ */ __name(async (songmid, quality, musicInfo) => {
      const level = KG_LEVEL_MAP[quality] || "standard";
      const hash = (musicInfo == null ? void 0 : musicInfo.hash) || (musicInfo == null ? void 0 : musicInfo.songmid) || songmid;
      const res = await httpFetch("https://musicserver.haitangw.cc/v1/music/resolve-url", {
        method: "POST",
        timeout: 1e4,
        headers: { "Content-Type": "application/json", "User-Agent": "Mozilla/5.0" },
        body: JSON.stringify({ source: "kg", rid: hash, level })
      });
      const d = res.body;
      if (d && d.code === 0 && d.data && d.data.url) return d.data.url;
      throw new Error("\u957F\u9752\u6D77\u68E0: " + ((d == null ? void 0 : d.msg) || "\u65E0\u6570\u636E"));
    }, "fetch")
  },
  // === 后端2: 长青SVIP直链（取自Hei Music，直接构造URL，不发起HTTP请求） ===
  {
    name: "\u957F\u9752SVIP\u76F4\u94FE",
    fetch: /* @__PURE__ */ __name(async (songmid, quality, musicInfo) => {
      const level = KG_LEVEL_MAP[quality] || "standard";
      const hash = (musicInfo == null ? void 0 : musicInfo.hash) || (musicInfo == null ? void 0 : musicInfo.songmid) || songmid;
      const url = "https://music.haitangw.cc/kgqq1/kg.php?type=mp3&id=" + hash + "&level=" + level;
      const res = await httpFetch(url, {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0" }
      });
      const d = res.body;
      if (typeof d === "string" && (d.startsWith("http://") || d.startsWith("https://"))) return d;
      if (d && d.url) return d.url;
      throw new Error("\u957F\u9752SVIP\u76F4\u94FE: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端3: 长青直链（175.27.166.236，备用） ===
  {
    name: "\u957F\u9752\u76F4\u94FE",
    fetch: /* @__PURE__ */ __name(async (songmid, quality, musicInfo) => {
      const level = KG_LEVEL_MAP[quality] || "standard";
      const hash = (musicInfo == null ? void 0 : musicInfo.hash) || songmid;
      const res = await httpFetch("http://175.27.166.236/kgqq1/kg.php?type=mp3&id=" + hash + "&level=" + level, {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0" }
      });
      const d = res.body;
      if (typeof d === "string" && (d.startsWith("http://") || d.startsWith("https://"))) return d;
      if (d && d.url) return d.url;
      throw new Error("\u957F\u9752\u76F4\u94FE: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端4: 长青POST（175.27.166.236 POST接口） ===
  {
    name: "\u957F\u9752POST",
    fetch: /* @__PURE__ */ __name(async (songmid, quality, musicInfo) => {
      const level = KG_LEVEL_MAP[quality] || "standard";
      const hash = (musicInfo == null ? void 0 : musicInfo.hash) || songmid;
      const res = await httpFetch("http://175.27.166.236/kgqq1/kg.php", {
        method: "POST",
        timeout: 1e4,
        headers: { "Content-Type": "application/json", "User-Agent": "Mozilla/5.0" },
        body: JSON.stringify({ source: "kg", id: hash, level })
      });
      const d = res.body;
      if (typeof d === "string" && (d.startsWith("http://") || d.startsWith("https://"))) return d;
      if (d && d.url) return d.url;
      if (d && d.code === 200 && d.data && d.data.url) return d.data.url;
      throw new Error("\u957F\u9752POST: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端5: 星海音乐源主后端（yy.zddyr.top） ===
  {
    name: "\u661F\u6D77\u4E3B\u540E\u7AEF",
    fetch: /* @__PURE__ */ __name(async (songmid, quality, musicInfo) => {
      var _a2, _b;
      const hash = (musicInfo == null ? void 0 : musicInfo.hash) || ((_b = (_a2 = musicInfo == null ? void 0 : musicInfo._types) == null ? void 0 : _a2[quality]) == null ? void 0 : _b.hash) || songmid;
      const albumId = (musicInfo == null ? void 0 : musicInfo.albumId) || "";
      const mainHash = hash;
      const res = await httpFetch("https://yy.zddyr.top/lx/api/?source=kg&quality=" + quality + "&songmid=" + ((musicInfo == null ? void 0 : musicInfo.songmid) || songmid) + "&albumId=" + albumId + "&mainHash=" + mainHash + "&hash=" + hash, {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0" }
      });
      const d = res.body;
      if (d && d.code === 200 && d.url) return d.url;
      throw new Error("\u661F\u6D77\u4E3B\u540E\u7AEF: " + ((d == null ? void 0 : d.msg) || "\u65E0\u6570\u636E"));
    }, "fetch")
  },
  // === 后端6: 星海音乐源备用后端（zrcdy） ===
  {
    name: "\u661F\u6D77\u5907\u540E\u7AEF",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("https://zrcdy.dpdns.org/lx/api/api.php?source=kg&songmid=" + songmid + "&quality=" + quality, {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0" }
      });
      const d = res.body;
      if (d && d.code === 200 && d.url) return d.url;
      throw new Error("\u661F\u6D77\u5907\u540E\u7AEF: " + ((d == null ? void 0 : d.msg) || "\u65E0\u6570\u636E"));
    }, "fetch")
  },
  // === 后端7: 聚合API（lerd.dpdns.org） ===
  {
    name: "\u805A\u5408API",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("https://api.music.lerd.dpdns.org/kg", {
        method: "POST",
        timeout: 1e4,
        headers: { "Content-Type": "application/json", "User-Agent": "Mozilla/5.0" },
        body: JSON.stringify({ musicInfo: { songmid }, type: quality })
      });
      const d = res.body;
      if (d && d.code === 200 && d.data && d.data.url) return d.data.url;
      throw new Error("\u805A\u5408API: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端8: Hello World KG API（lxmusic.xn--fiqs8s，带SHA256签名） ===
  {
    name: "HelloWorld",
    fetch: /* @__PURE__ */ __name(async (songmid, quality, musicInfo) => {
      const songId = (musicInfo == null ? void 0 : musicInfo.hash) || (musicInfo == null ? void 0 : musicInfo.songmid) || (musicInfo == null ? void 0 : musicInfo.id) || songmid;
      if (!songId) throw new Error("HelloWorld: \u627E\u4E0D\u5230\u6B4C\u66F2ID");
      const requestPath = "/lxmusicv4/url/kg/" + songId + "/" + quality;
      const sign = helloWorldSign(requestPath);
      const url = HELLO_WORLD_API_URL + requestPath + "?sign=" + sign;
      const res = await httpFetch(url, {
        method: "GET",
        timeout: 1e4,
        headers: {
          "accept": "application/json",
          "x-request-key": HELLO_WORLD_API_KEY,
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        }
      });
      const d = res.body;
      if (d && (d.code === 0 || d.code === 200)) {
        const musicUrl = d.data || d.url;
        if (musicUrl) return musicUrl;
      }
      throw new Error("HelloWorld: " + ((d == null ? void 0 : d.msg) || "\u65E0\u6570\u636E"));
    }, "fetch")
  },
  // === 后端9: 妖狐API ===
  {
    name: "\u5996\u72D0",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("https://api.yaohud.cn/api/music/kgvip?id=" + songmid + "&level=" + quality, {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      });
      const d = res.body;
      const url = extractUrl(d, [["url"], ["data", "url"]]);
      if (url) return url;
      throw new Error("\u5996\u72D0: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端10: 念心KG ===
  {
    name: "\u5FF5\u5FC3KG",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const level = KG_LEVEL_MAP[quality] || "standard";
      const res = await httpFetch("https://music.nxinxz.com/kgqq/kg.php?id=" + songmid + "&level=" + level + "&type=mp3", {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0" }
      });
      const d = res.body;
      if (d && d.code === 200 && d.url) return d.url;
      if (typeof d === "string" && (d.startsWith("http://") || d.startsWith("https://"))) return d;
      throw new Error("\u5FF5\u5FC3KG: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端11: ChKsZ 聚合API ===
  {
    name: "ChKsZ",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("https://api.chksz.top/api", {
        method: "POST",
        timeout: 8e3,
        headers: { "Content-Type": "application/json", "User-Agent": "Mozilla/5.0" },
        body: JSON.stringify({ source: "kg", songmid, quality })
      });
      const d = res.body;
      if (d && d.code === 200 && d.data && d.data.url) return d.data.url;
      throw new Error("ChKsZ: " + ((d == null ? void 0 : d.msg) || "\u65E0\u6570\u636E"));
    }, "fetch")
  },
  // === 后端12: 海棠API（使用KG_LEVEL_MAP修正master音质） ===
  {
    name: "\u6D77\u68E0API",
    fetch: /* @__PURE__ */ __name(async (songmid, quality, musicInfo) => {
      var _a2, _b;
      const level = KG_LEVEL_MAP[quality] || "standard";
      const hash = (musicInfo == null ? void 0 : musicInfo.hash) || ((_b = (_a2 = musicInfo == null ? void 0 : musicInfo._types) == null ? void 0 : _a2[quality]) == null ? void 0 : _b.hash) || songmid;
      const res = await httpFetch("https://musicapi.haitangw.net/kgqq/kg.php?type=json&id=" + hash + "&level=" + level, {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      });
      const d = res.body;
      const url = extractUrl(d, [["url"], ["data", "url"]]);
      if (url) return url;
      throw new Error("\u6D77\u68E0API: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端13: 酷狗官方API（直接调用酷狗官方接口） ===
  {
    name: "\u9177\u72D7\u5B98\u65B9",
    fetch: /* @__PURE__ */ __name(async (songmid, quality, musicInfo) => {
      const hash = (musicInfo == null ? void 0 : musicInfo.hash) || songmid;
      const albumId = (musicInfo == null ? void 0 : musicInfo.albumId) || "";
      const res = await httpFetch("https://wwwapi.kugou.com/yy/index.php?r=play/getdata&hash=" + hash + "&platid=4&album_id=" + albumId + "&mid=00000000000000000000000000000000", {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0", Referer: "https://www.kugou.com/" }
      });
      const d = res.body;
      if (d && d.status === 1 && d.data && d.data.play_backup_url) return d.data.play_backup_url;
      if (d && d.status === 1 && d.data && d.data.play_url) return d.data.play_url;
      throw new Error("\u9177\u72D7\u5B98\u65B9: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端14: 聆澜API ===
  {
    name: "\u8046\u6F9C",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("https://source.shiqianjiang.cn/api/music/url?source=kg&songId=" + songmid + "&quality=" + quality, {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      });
      const d = res.body;
      if (d && d.code === 200 && d.url) return d.url;
      if (d && d.data && d.data.url) return d.data.url;
      throw new Error("\u8046\u6F9C: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端15: HYWmusic API（白姬专用，103.79.184.97） ===
  {
    name: "HYWmusic",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch(HYW_API_BASE + "/api/music/url?source=kg&songId=" + songmid + "&quality=" + quality + "&key=" + HYW_CARD_KEY, {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json", "X-Card-Key": HYW_CARD_KEY }
      });
      const d = res.body;
      if (d && d.code === 200) {
        if (d.url) return d.url;
        if (d.data && d.data.url) return d.data.url;
      }
      throw new Error("HYWmusic: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端16: GD Studio API ===
  {
    name: "GDStudio",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const brMap = { "128k": "128", "320k": "320", flac: "740", flac24bit: "999", hires: "999" };
      const br = brMap[quality] || "128";
      const res = await httpFetch("https://music-api.gdstudio.xyz/api.php?types=url&source=kg&id=" + songmid + "&br=" + br, {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      });
      const d = res.body;
      if (d && d.url) return d.url;
      throw new Error("GDStudio: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端xx: 星海酷狗（通用聚合，取自星澜） ===
  { name: "\u661F\u6D77\u9177\u72D7", fetch: getXinghaiKg },
  // === 后端xx: 念心酷狗（多码率，取自星澜） ===
  { name: "\u5FF5\u5FC3\u9177\u72D7", fetch: getNianxinKg }
];
const MG_BACKENDS = [
  // === 后端1: 星海音乐源主后端（yy.zddyr.top） ===
  {
    name: "\u661F\u6D77\u4E3B\u540E\u7AEF",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("https://yy.zddyr.top/lx/api/?source=migu&songmid=" + songmid + "&quality=" + quality, {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0" }
      });
      const d = res.body;
      if (d && d.code === 200 && d.url) return d.url;
      throw new Error("\u661F\u6D77\u4E3B\u540E\u7AEF: " + ((d == null ? void 0 : d.msg) || "\u65E0\u6570\u636E"));
    }, "fetch")
  },
  // === 后端2: 星海音乐源备用后端（zrcdy） ===
  {
    name: "\u661F\u6D77\u5907\u540E\u7AEF",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("https://zrcdy.dpdns.org/lx/api/api.php?source=migu&songmid=" + songmid + "&quality=" + quality, {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0" }
      });
      const d = res.body;
      if (d && d.code === 200 && d.url) return d.url;
      throw new Error("\u661F\u6D77\u5907\u540E\u7AEF: " + ((d == null ? void 0 : d.msg) || "\u65E0\u6570\u636E"));
    }, "fetch")
  },
  // === 后端3: 聚合API（lerd.dpdns.org） ===
  {
    name: "\u805A\u5408API",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("https://api.music.lerd.dpdns.org/mg", {
        method: "POST",
        timeout: 1e4,
        headers: { "Content-Type": "application/json", "User-Agent": "Mozilla/5.0" },
        body: JSON.stringify({ musicInfo: { songmid }, type: quality })
      });
      const d = res.body;
      if (d && d.code === 200 && d.data && d.data.url) return d.data.url;
      throw new Error("\u805A\u5408API: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端4: GD Studio API ===
  {
    name: "GDStudio",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const brMap = { "128k": "128", "320k": "320", flac: "1000" };
      const br = brMap[quality] || "128";
      const res = await httpFetch("https://music-api.gdstudio.xyz/api.php?types=url&source=migu&id=" + songmid + "&br=" + br, {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      });
      const d = res.body;
      if (d && d.url) return d.url;
      throw new Error("GDStudio: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端5: Migu直接源（Hei Music） ===
  {
    name: "Migu\u76F4\u63A5\u6E90",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const level = qualityToLevel(quality);
      const res = await httpFetch("https://music.migu.cn/v3/api/music/audioPlayer/getPlayInfo?copyrightId=" + encodeURIComponent(String(songmid)) + "&level=" + level, {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36", Referer: "https://music.migu.cn/" }
      });
      const d = res.body;
      if (d && d.data && d.data.playUrl) return d.data.playUrl;
      if (d && d.url) return d.url;
      if (d && d.playUrl) return d.playUrl;
      throw new Error("Migu\u76F4\u63A5\u6E90: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端6: Migu API（Hei Music） ===
  {
    name: "Migu API",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const levelMap = { "128k": "PQ", "320k": "HQ", flac: "SQ", flac24bit: "ZQ" };
      const level = levelMap[quality] || "HQ";
      const res = await httpFetch("https://app.c.nf.migu.cn/MIGUM2.0/strategy/listen-url/v2.2?copyrightId=" + encodeURIComponent(String(songmid)) + "&quality=" + level, {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36", Referer: "https://app.c.nf.migu.cn/" }
      });
      const d = res.body;
      if (d && d.data && d.data.url) return d.data.url;
      if (d && d.url) return d.url;
      if (d && d.data && d.data.playUrl) return d.data.playUrl;
      throw new Error("Migu API: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端7: 星海后端（Hei Music xhbackend） ===
  {
    name: "\u661F\u6D77\u540E\u7AEF",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const level = qualityToLevel(quality);
      const res = await httpFetch("https://api.xinghai-backend.cn/migu?id=" + encodeURIComponent(String(songmid)) + "&quality=" + level, {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      });
      const d = res.body;
      if (d && d.code === 200 && d.url) return d.url;
      if (d && d.data && d.data.url) return d.data.url;
      throw new Error("\u661F\u6D77\u540E\u7AEF: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端8: 长青直链（haitangw） ===
  {
    name: "\u957F\u9752\u76F4\u94FE",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const level = qualityToLevel(quality);
      const res = await httpFetch("https://music.haitangw.cc/musicapi/mg.php?type=mp3&id=" + encodeURIComponent(String(songmid)) + "&level=" + level, {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0" }
      });
      const d = res.body;
      if (typeof d === "string" && (d.startsWith("http://") || d.startsWith("https://"))) return d;
      if (d && d.url) return d.url;
      throw new Error("\u957F\u9752\u76F4\u94FE: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端9: 念心直链 ===
  {
    name: "\u5FF5\u5FC3\u76F4\u94FE",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const level = qualityToLevel(quality);
      const res = await httpFetch("http://music.nxinxz.com/mg.php?id=" + encodeURIComponent(String(songmid)) + "&level=" + level + "&type=mp3", {
        method: "GET",
        timeout: 8e3,
        headers: { "User-Agent": "Mozilla/5.0" }
      });
      const d = res.body;
      if (typeof d === "string" && (d.startsWith("http://") || d.startsWith("https://"))) return d;
      if (d && d.url) return d.url;
      throw new Error("\u5FF5\u5FC3\u76F4\u94FE: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端10: 聆澜API ===
  {
    name: "\u8046\u6F9C",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch("https://source.shiqianjiang.cn/api/music/url?source=mg&songId=" + songmid + "&quality=" + quality, {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" }
      });
      const d = res.body;
      if (d && d.code === 200 && d.url) return d.url;
      if (d && d.data && d.data.url) return d.data.url;
      throw new Error("\u8046\u6F9C: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端11: HYWmusic API（白姬专用，103.79.184.97） ===
  {
    name: "HYWmusic",
    fetch: /* @__PURE__ */ __name(async (songmid, quality) => {
      const res = await httpFetch(HYW_API_BASE + "/api/music/url?source=mg&songId=" + songmid + "&quality=" + quality + "&key=" + HYW_CARD_KEY, {
        method: "GET",
        timeout: 1e4,
        headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json", "X-Card-Key": HYW_CARD_KEY }
      });
      const d = res.body;
      if (d && d.code === 200) {
        if (d.url) return d.url;
        if (d.data && d.data.url) return d.data.url;
      }
      throw new Error("HYWmusic: \u65E0\u6570\u636E");
    }, "fetch")
  },
  // === 后端xx: 星海咪咕（通用聚合，取自星澜） ===
  { name: "\u661F\u6D77\u54AA\u5495", fetch: getXinghaiMg }
];
const CONCURRENCY = 4;
const isPlayableUrl = /* @__PURE__ */ __name((u) => typeof u === "string" && /^https?:\/\//i.test(u.trim()), "isPlayableUrl");
const handleGetMusicUrl = /* @__PURE__ */ __name(async (source, musicInfo, quality) => {
  var _a2, _b;
  const songId = (_b = (_a2 = musicInfo.hash) != null ? _a2 : musicInfo.songmid) != null ? _b : musicInfo.id;
  if (!songId) throw new Error("\u65E0\u6CD5\u83B7\u53D6\u6B4C\u66F2ID");
  let backends = {
    tx: TX_BACKENDS,
    wy: WY_BACKENDS,
    kw: KW_BACKENDS,
    kg: KG_BACKENDS,
    mg: MG_BACKENDS
  }[source];
  if (!backends) throw new Error("\u672A\u77E5\u97F3\u6E90: " + source);
  if (source === "kw") {
    const highQuality = ["atmos", "atmos_plus", "master"];
    if (highQuality.includes(quality)) {
      backends = [backends[0]];
    } else {
      backends = backends.filter((_, i) => i !== 0);
    }
  }
  const errors = [];
  const B = backends.length;
  const raceWindow = /* @__PURE__ */ __name((indices) => new Promise((resolve) => {
    const outcomes = {};
    const decide = /* @__PURE__ */ __name(() => {
      for (const i of indices) {
        if (!(i in outcomes)) return;
        if (outcomes[i]) {
          console.log("[" + source + "] " + backends[i].name + " \u6210\u529F");
          resolve(outcomes[i]);
          return;
        }
      }
      resolve(null);
    }, "decide");
    indices.forEach((i) => {
      backends[i].fetch(songId, quality, musicInfo).then(
        (url) => {
          const u = isPlayableUrl(url) ? url : null;
          if (!u) {
            errors.push(backends[i].name + ": \u8FD4\u56DE\u975E\u76F4\u94FE");
            console.log("[" + source + "] " + backends[i].name + " \u8FD4\u56DE\u975E\u76F4\u94FE");
          }
          outcomes[i] = u;
          decide();
        },
        (e) => {
          const msg = e && e.message ? e.message : String(e);
          errors.push(backends[i].name + ": " + msg);
          console.log("[" + source + "] " + backends[i].name + " \u5931\u8D25: " + msg);
          outcomes[i] = null;
          decide();
        }
      );
    });
  }), "raceWindow");
  for (let start = 0; start < B; start += CONCURRENCY) {
    const end = Math.min(start + CONCURRENCY, B);
    const indices = [];
    for (let i = start; i < end; i++) indices.push(i);
    const win = await raceWindow(indices);
    if (win) return win;
  }
  throw new Error("\u6240\u6709\u540E\u7AEF\u5747\u5931\u8D25\uFF08\u5171" + B + "\u4E2A\uFF09\n" + errors.join("\n"));
}, "handleGetMusicUrl");
on(EVENT_NAMES.request, ({ action, source, info }) => {
  switch (action) {
    case "musicUrl":
      return handleGetMusicUrl(source, info.musicInfo, info.type).then((data) => Promise.resolve(data)).catch((err) => Promise.reject(err));
    default:
      return Promise.reject("action not support: " + action);
  }
});
const musicSources = {};
MUSIC_SOURCE.forEach((item) => {
  const nameMap = {
    tx: "QQ\u97F3\u4E50",
    wy: "\u7F51\u6613\u4E91\u97F3\u4E50",
    kw: "\u9177\u6211\u97F3\u4E50",
    kg: "\u9177\u72D7\u97F3\u4E50",
    mg: "\u54AA\u5495\u97F3\u4E50"
  };
  musicSources[item] = {
    name: nameMap[item] || item,
    type: "music",
    actions: ["musicUrl"],
    qualitys: MUSIC_QUALITY[item]
  };
});
send(EVENT_NAMES.inited, {
  status: true,
  openDevTools: false,
  sources: musicSources
});
console.log("[QQ\u97F3\u4E50+\u7F51\u6613\u4E91\u97F3\u4E50+\u9177\u6211+\u9177\u72D7+\u54AA\u5495\u805A\u5408\u97F3\u6E90 v4.4.1] \u5DF2\u52A0\u8F7D\u5B8C\u6210");
console.log("[QQ\u97F3\u4E50] \u540E\u7AEF\u6570: " + TX_BACKENDS.length + " Cookie: " + (HAS_TX_COOKIE ? "\u5DF2\u914D\u7F6E" : "\u672A\u914D\u7F6E"));
console.log("[\u7F51\u6613\u4E91\u97F3\u4E50] \u540E\u7AEF\u6570: " + WY_BACKENDS.length + " Cookie: " + (HAS_WY_COOKIE ? "\u5DF2\u914D\u7F6E" : "\u672A\u914D\u7F6E"));
console.log("[\u9177\u6211\u97F3\u4E50] \u540E\u7AEF\u6570: " + KW_BACKENDS.length);
console.log("[\u9177\u72D7\u97F3\u4E50] \u540E\u7AEF\u6570: " + KG_BACKENDS.length + " \u4E3BAPI: \u957F\u9752\u6D77\u68E0");
console.log("[\u54AA\u5495\u97F3\u4E50] \u540E\u7AEF\u6570: " + MG_BACKENDS.length);
