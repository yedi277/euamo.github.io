var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
const DEV_ENABLE = false;
const UPDATE_ENABLE = true;
const API_URL = "https://animemusic.bzxhkj.com/v1/index.php";
const API_KEY = "";
const SCRIPT_MD5 = "f50246eabbc1a141f9e1c46bcc352010";
const MUSIC_QUALITY = JSON.parse('{"kg":["128k","320k","flac","flac24bit","hires","atmos","master"],"kw":["128k","320k","flac","flac24bit","hires"],"wy":["128k","320k","flac","flac24bit","hires","atmos","master"],"tx":["128k","320k","flac","flac24bit","hires","atmos","atmos_plus","master"],"bilibili":["128k","320k","flac"],"qishui":["128k","320k","flac"],"qmkg":["128k","320k"],"kuaishou":["128k","320k"],"youtube":["128k","320k"],"xmly":["128k","320k"]}');
const MUSIC_SOURCE = Object.keys(MUSIC_QUALITY);
const { EVENT_NAMES, request, on, send, utils, env, version } = globalThis.lx;
const httpFetch = /* @__PURE__ */ __name((url, options = { method: "GET" }) => {
  return new Promise((resolve, reject) => {
    request(url, options, (err, resp) => {
      if (err) return reject(err);
      resolve(resp);
    });
  });
}, "httpFetch");
const handleGetMusicUrl = /* @__PURE__ */ __name(async (source, musicInfo, quality) => {
  var _a, _b, _c, _d;
  const songId = (_b = (_a = musicInfo.hash) != null ? _a : musicInfo.songmid) != null ? _b : musicInfo.id;
  const request2 = await httpFetch(
    `${API_URL}/music/url?key=${encodeURIComponent(API_KEY)}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": `${env ? `lx-music-${env}/${version}` : `lx-music-request/${version}`}`,
        "X-Api-Key": API_KEY
      },
      body: {
        source,
        musicId: songId,
        quality
      },
      follow_max: 5
    }
  );
  const { body: rawBody } = request2;
  const body = typeof rawBody === "string" ? (() => {
    try {
      return JSON.parse(rawBody);
    } catch (e) {
      return null;
    }
  })() : rawBody;
  if (!body || isNaN(Number(body.code))) throw new Error("unknow error");
  if (env !== "mobile") console.groupEnd();
  switch (Number(body.code)) {
    case 200:
      return body.url;
    case 403:
      throw new Error("\u9274\u6743\u5931\u8D25");
    case 429:
      throw new Error("\u8BF7\u6C42\u8FC7\u901F");
    case 500:
      throw new Error(`\u83B7\u53D6URL\u5931\u8D25, ${(_c = body.message) != null ? _c : "\u672A\u77E5\u9519\u8BEF"}`);
    default:
      throw new Error((_d = body.message) != null ? _d : "\u672A\u77E5\u9519\u8BEF");
  }
}, "handleGetMusicUrl");
const checkUpdate = /* @__PURE__ */ __name(async () => {
  const request2 = await httpFetch(
    `${API_URL}/script/lxmusic?checkUpdate=${SCRIPT_MD5}&key=${API_KEY}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": `${env ? `lx-music-${env}/${version}` : `lx-music-request/${version}`}`
      }
    }
  );
  const { body } = request2;
  if (!body || body.code !== 200) console.log("checkUpdate failed");
  else {
    if (body.data != null) {
      globalThis.lx.send(lx.EVENT_NAMES.updateAlert, {
        log: body.data.updateMsg,
        updateUrl: body.data.updateUrl
      });
    }
  }
}, "checkUpdate");
const musicSources = {};
MUSIC_SOURCE.forEach((item) => {
  musicSources[item] = {
    name: item,
    type: "music",
    actions: ["musicUrl"],
    qualitys: MUSIC_QUALITY[item]
  };
});
on(EVENT_NAMES.request, ({ action, source, info }) => {
  switch (action) {
    case "musicUrl":
      return handleGetMusicUrl(source, info.musicInfo, info.type).then((data) => Promise.resolve(data)).catch((err) => Promise.reject(err));
    default:
      return Promise.reject("action not support");
  }
});
if (UPDATE_ENABLE) checkUpdate();
send(EVENT_NAMES.inited, {
  status: true,
  openDevTools: DEV_ENABLE,
  sources: musicSources
});
