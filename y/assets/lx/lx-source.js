/*****************************************************************
 * 洛雪音源浏览器加载器 (lx-source.js)
 * ---------------------------------------------------------------
 * 作用：在浏览器中模拟洛雪音乐桌面版的 globalThis.lx 运行时，
 *       加载 assets/lx/ 目录下的洛雪音源脚本。
 *       当播放器默认 API 取歌链接失败时，自动依次尝试各音源脚本。
 *
 * 全局暴露：
 *   window.LXSource   —— 加载器实例（check.html 检测面板使用）
 *   lxFallback(music, callback) —— 供 ajax.js 调用的回退入口
 *
 * 动态优先级：成功取到链接的源排到最前（localStorage 持久化）；
 *             默认API一旦失败则降级垫底。
 * 失败记忆：失败的源随机 3~5 分钟内跳过（不同歌曲渠道不同）。
 *
 * 注意：浏览器受 CORS 限制，个别上游接口可能无法直连，
 *       可用 assets/lx/check.html 逐一检测各音源可用性。
 *****************************************************************/
(function () {
    'use strict';

    /* ================= 基础配置 ================= */

    // GitHub Pages 绑定自定义域名（如 527733.xyz）时填写：'用户名/仓库名'
    // 例：var GH_REPO_CONFIG = 'yedi277/music-player';
    // 注意：使用 xxx.github.io 域名时无需填写（自动从域名推导）
    var GH_REPO_CONFIG = 'yedi277/euamo.github.io';

    // 播放器平台名 -> 洛雪音源平台码 映射
    var PLATFORM_MAP = {
        netease: 'wy',
        wy: 'wy',
        tencent: 'tx',
        qq: 'tx',
        tx: 'tx',
        kugou: 'kg',
        kg: 'kg',
        kuwo: 'kw',
        kw: 'kw',
        migu: 'mg',
        mg: 'mg'
    };

    // 目录列表接口不可用时使用的兜底文件清单（与 assets/lx/ 目录保持一致，文件名随目录重命名同步）
    var FALLBACK_SCRIPTS = [
        'hello world 260925.js',
        '全豆要[聚合音源]v9.3.js',
        '大鱼吃小鱼v1.9.0.js',
        '惜缘惜梦v3.0.1.js',
        '星海音乐源v3.2.15.js',
        '杰翔聚合音源v2.3.0.js',
        '玉宁熙-Pro v1.2.2.js'
    ];

    var REQUEST_TIMEOUT = 12000;   // 单个音源取链接超时(毫秒)
    var SELF_FILE = 'lx-source.js';

    // 失败记忆时长：随机 3~5 分钟（不同歌曲可用渠道不同，失败不宜记太久）
    function failMemoryMs() {
        return 180000 + Math.floor(Math.random() * 120000);
    }

    // 加载器自身所在目录（依据当前 <script> 标签地址推导）
    var BASE = '';
    try {
        BASE = new URL('.', (document.currentScript && document.currentScript.src) || location.href).href;
    } catch (e) {
        BASE = location.href.replace(/[^\/]*$/, '');
    }

    /* ================= 洛雪运行时垫片 ================= */

    var EVENT_NAMES = {
        request: 'request',
        inited: 'inited',
        updateAlert: 'updateAlert',
        copyright: 'copyright'
    };

    // 当前正在执行的脚本注册表（on/send 写入此处）
    var current = null;
    var registries = [];

    // ---------- 精简 Buffer 实现（供 lx.utils.Buffer 使用） ----------
    function SimpleBuffer(arg, enc) {
        var u8;
        if (typeof arg === 'string') {
            enc = (enc || 'utf8').toLowerCase();
            if (enc === 'hex') {
                u8 = new Uint8Array(Math.floor(arg.length / 2));
                for (var i = 0; i < u8.length; i++) u8[i] = parseInt(arg.substr(i * 2, 2), 16);
            } else if (enc === 'base64') {
                var bin = atob(arg);
                u8 = new Uint8Array(bin.length);
                for (var j = 0; j < bin.length; j++) u8[j] = bin.charCodeAt(j);
            } else {
                u8 = new TextEncoder().encode(arg);
            }
        } else if (arg instanceof Uint8Array || Array.isArray(arg)) {
            u8 = new Uint8Array(arg);
        } else if (typeof arg === 'number') {
            u8 = new Uint8Array(arg);
        } else {
            u8 = new Uint8Array(0);
        }
        this._u8 = u8;
        this.length = u8.length;
    }
    SimpleBuffer.prototype.toString = function (enc) {
        enc = (enc || 'utf8').toLowerCase();
        var s = '';
        if (enc === 'hex') {
            for (var i = 0; i < this._u8.length; i++) s += ('0' + this._u8[i].toString(16)).slice(-2);
            return s;
        }
        if (enc === 'base64') {
            for (var j = 0; j < this._u8.length; j++) s += String.fromCharCode(this._u8[j]);
            return btoa(s);
        }
        return new TextDecoder().decode(this._u8);
    };
    SimpleBuffer.from = function (arg, enc) { return new SimpleBuffer(arg, enc); };
    SimpleBuffer.isBuffer = function (x) { return x instanceof SimpleBuffer; };
    SimpleBuffer.concat = function (list) {
        var total = 0, i;
        for (i = 0; i < list.length; i++) total += list[i].length || list[i]._u8.length;
        var out = new Uint8Array(total), off = 0;
        for (i = 0; i < list.length; i++) {
            var arr = list[i] instanceof SimpleBuffer ? list[i]._u8 : new Uint8Array(list[i]);
            out.set(arr, off); off += arr.length;
        }
        return new SimpleBuffer(out);
    };

    // ---------- 精简 md5 实现（供 lx.utils.md5 使用） ----------
    var md5 = (function () {
        function toUtf8(str) {
            return new TextEncoder().encode(str);
        }
        function rl(v, c) { return (v << c) | (v >>> (32 - c)); }
        function add(x, y) { var l = (x & 0xFFFF) + (y & 0xFFFF); return (((x >> 16) + (y >> 16) + (l >> 16)) << 16) | (l & 0xFFFF); }
        function cmn(q, a, b, x, s, t) { return add(rl(add(add(a, q), add(x, t)), s), b); }
        function ff(a, b, c, d, x, s, t) { return cmn((b & c) | (~b & d), a, b, x, s, t); }
        function gg(a, b, c, d, x, s, t) { return cmn((b & d) | (c & ~d), a, b, x, s, t); }
        function hh(a, b, c, d, x, s, t) { return cmn(b ^ c ^ d, a, b, x, s, t); }
        function ii(a, b, c, d, x, s, t) { return cmn(c ^ (b | ~d), a, b, x, s, t); }
        function toHexStr(n) {
            var s = '';
            for (var i = 0; i < 4; i++) s += ('0' + ((n >> (i * 8 + 4)) & 0x0F).toString(16)) + ('0' + ((n >> (i * 8)) & 0x0F).toString(16));
            return s;
        }
        return function (input) {
            var bytes = (input instanceof Uint8Array) ? input : toUtf8(String(input));
            var n = bytes.length;
            var withLen = (((n + 8) >> 6) + 1) * 16;
            var x = new Array(withLen).fill(0);
            for (var i = 0; i < n; i++) x[i >> 2] |= bytes[i] << ((i % 4) * 8);
            x[n >> 2] |= 0x80 << ((n % 4) * 8);
            x[withLen - 2] = n * 8;
            var a = 1732584193, b = -271733879, c = -1732584194, d = 271733878;
            for (var k = 0; k < x.length; k += 16) {
                var oa = a, ob = b, oc = c, od = d;
                a=ff(a,b,c,d,x[k],7,-680876936); d=ff(d,a,b,c,x[k+1],12,-389564586); c=ff(c,d,a,b,x[k+2],17,606105819); b=ff(b,c,d,a,x[k+3],22,-1044525330);
                a=ff(a,b,c,d,x[k+4],7,-176418897); d=ff(d,a,b,c,x[k+5],12,1200080426); c=ff(c,d,a,b,x[k+6],17,-1473231341); b=ff(b,c,d,a,x[k+7],22,-45705983);
                a=ff(a,b,c,d,x[k+8],7,1770035416); d=ff(d,a,b,c,x[k+9],12,-1958414417); c=ff(c,d,a,b,x[k+10],17,-42063); b=ff(b,c,d,a,x[k+11],22,-1990404162);
                a=ff(a,b,c,d,x[k+12],7,1804603682); d=ff(d,a,b,c,x[k+13],12,-40341101); c=ff(c,d,a,b,x[k+14],17,-1502002290); b=ff(b,c,d,a,x[k+15],22,1236535329);
                a=gg(a,b,c,d,x[k+1],5,-165796510); d=gg(d,a,b,c,x[k+6],9,-1069501632); c=gg(c,d,a,b,x[k+11],14,643717713); b=gg(b,c,d,a,x[k],20,-373897302);
                a=gg(a,b,c,d,x[k+5],5,-701558691); d=gg(d,a,b,c,x[k+10],9,38016083); c=gg(c,d,a,b,x[k+15],14,-660478335); b=gg(b,c,d,a,x[k+4],20,-405537848);
                a=gg(a,b,c,d,x[k+9],5,568446438); d=gg(d,a,b,c,x[k+14],9,-1019803690); c=gg(c,d,a,b,x[k+3],14,-187363961); b=gg(b,c,d,a,x[k+8],20,1163531501);
                a=gg(a,b,c,d,x[k+13],5,-1444681467); d=gg(d,a,b,c,x[k+2],9,-51403784); c=gg(c,d,a,b,x[k+7],14,1735328473); b=gg(b,c,d,a,x[k+12],20,-1926607734);
                a=hh(a,b,c,d,x[k+5],4,-378558); d=hh(d,a,b,c,x[k+8],11,-2022574463); c=hh(c,d,a,b,x[k+11],16,1839030562); b=hh(b,c,d,a,x[k+14],23,-35309556);
                a=hh(a,b,c,d,x[k+1],4,-1530992060); d=hh(d,a,b,c,x[k+4],11,1272893353); c=hh(c,d,a,b,x[k+7],16,-155497632); b=hh(b,c,d,a,x[k+10],23,-1094730640);
                a=hh(a,b,c,d,x[k+13],4,681279174); d=hh(d,a,b,c,x[k],11,-358537222); c=hh(c,d,a,b,x[k+3],16,-722521979); b=hh(b,c,d,a,x[k+6],23,76029189);
                a=hh(a,b,c,d,x[k+9],4,-640364487); d=hh(d,a,b,c,x[k+12],11,-421815835); c=hh(c,d,a,b,x[k+15],16,530742520); b=hh(b,c,d,a,x[k+2],23,-995338651);
                a=ii(a,b,c,d,x[k],6,-198630844); d=ii(d,a,b,c,x[k+7],10,1126891415); c=ii(c,d,a,b,x[k+14],15,-1416354905); b=ii(b,c,d,a,x[k+5],21,-57434055);
                a=ii(a,b,c,d,x[k+12],6,1700485571); d=ii(d,a,b,c,x[k+3],10,-1894986606); c=ii(c,d,a,b,x[k+10],15,-1051523); b=ii(b,c,d,a,x[k+1],21,-2054922799);
                a=ii(a,b,c,d,x[k+8],6,1873313359); d=ii(d,a,b,c,x[k+15],10,-30611744); c=ii(c,d,a,b,x[k+6],15,-1560198380); b=ii(b,c,d,a,x[k+13],21,1309151649);
                a=ii(a,b,c,d,x[k+4],6,-145523070); d=ii(d,a,b,c,x[k+11],10,-1120210379); c=ii(c,d,a,b,x[k+2],15,718787259); b=ii(b,c,d,a,x[k+9],21,-343485551);
                a=add(a,oa); b=add(b,ob); c=add(c,oc); d=add(d,od);
            }
            return toHexStr(a) + toHexStr(b) + toHexStr(c) + toHexStr(d);
        };
    })();

    // ---------- 洛雪 request -> fetch 桥接 ----------
    function lxRequest(url, options, callback) {
        options = options || {};
        callback = typeof callback === 'function' ? callback : function () {};
        var opt = { method: (options.method || 'GET').toUpperCase(), headers: {} };
        var h = options.headers || {};
        Object.keys(h).forEach(function (k) { opt.headers[k] = h[k]; });

        // body / form：洛雪允许直接传对象
        if (options.body !== undefined && options.body !== null) {
            if (typeof options.body === 'object' && !(options.body instanceof String) && typeof options.body !== 'string') {
                opt.body = JSON.stringify(options.body);
                if (!opt.headers['Content-Type']) opt.headers['Content-Type'] = 'application/json';
            } else {
                opt.body = options.body;
            }
        } else if (options.form !== undefined && options.form !== null) {
            if (typeof options.form === 'object') {
                var parts = [];
                Object.keys(options.form).forEach(function (k) {
                    parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(options.form[k]));
                });
                opt.body = parts.join('&');
            } else {
                opt.body = String(options.form);
            }
            if (!opt.headers['Content-Type']) opt.headers['Content-Type'] = 'application/x-www-form-urlencoded';
        }

        var timer = setTimeout(function () {
            callback(new Error('request timeout: ' + url), null);
        }, REQUEST_TIMEOUT);

        fetch(url, opt).then(function (resp) {
            return resp.text().then(function (text) {
                var parsed = text;
                var ct = resp.headers.get('content-type') || '';
                if (ct.indexOf('json') !== -1) {
                    try { parsed = JSON.parse(text); } catch (e) { /* 保持原文 */ }
                } else {
                    var t = text.replace(/^\s+/, '');
                    if (t.charAt(0) === '{' || t.charAt(0) === '[') {
                        try { parsed = JSON.parse(text); } catch (e) { /* 保持原文 */ }
                    }
                }
                clearTimeout(timer);
                callback(null, {
                    statusCode: resp.status,
                    status: resp.status,
                    headers: resp.headers,
                    body: parsed
                });
            });
        }).catch(function (err) {
            clearTimeout(timer);
            // 常见为 CORS 拦截 / 网络错误
            var msg = (err && err.message) ? err.message : String(err);
            if (msg.indexOf('Failed to fetch') !== -1) {
                msg += ' (可能是 CORS 跨域被拦截或网络不可达)';
            }
            callback(new Error(msg), null);
        });
    }

    // ---------- globalThis.lx ----------
    var lxApi = {
        EVENT_NAMES: EVENT_NAMES,
        version: '2.1.0',
        env: 'web',
        // 部分脚本会读取 lx.currentScriptInfo.version 等字段
        currentScriptInfo: {
            name: 'lx-source',
            version: '1.0.0',
            author: '',
            description: 'browser lx runtime shim'
        },
        on: function (name, handler) {
            if (name === EVENT_NAMES.request && current) {
                current.handler = handler;
            }
        },
        send: function (name, data) {
            if (name === EVENT_NAMES.inited && current) {
                current.inited = data;
            } else if (name === EVENT_NAMES.updateAlert) {
                console.log('[洛雪音源] 脚本更新提示:', data);
            }
        },
        request: lxRequest,
        utils: {
            Buffer: SimpleBuffer,
            md5: md5,
            randomBytes: function (n) {
                var a = new Uint8Array(n);
                (window.crypto || window.msCrypto).getRandomValues(a);
                return a;
            },
            aesEncrypt: function () { throw new Error('web 环境暂不支持 aesEncrypt（该音源依赖桌面端加密能力）'); },
            rsaEncrypt: function () { throw new Error('web 环境暂不支持 rsaEncrypt（该音源依赖桌面端加密能力）'); },
            zlib: undefined,
            // 部分混淆脚本通过 utils.crypto.md5 / utils.hash.md5 访问
            crypto: {
                md5: md5,
                aesEncrypt: function () { throw new Error('web 环境暂不支持 crypto.aesEncrypt'); },
                rsaEncrypt: function () { throw new Error('web 环境暂不支持 crypto.rsaEncrypt'); }
            },
            hash: { md5: md5 }
        }
    };
    window.lx = lxApi;
    window.globalThis = window.globalThis || window;
    window.globalThis.lx = lxApi;

    /* ================= 脚本发现与加载 ================= */

    function decodeHref(href) {
        try { return decodeURIComponent(href); } catch (e) { return href; }
    }

    // GitHub Pages 场景：通过 GitHub Contents API 实时列出仓库目录
    // （api.github.com 支持 CORS；未认证限额 60 次/小时/IP，超出则自动回退兜底清单）
    // github.io 域名自动推导 owner/repo；绑定自定义域名时读取 GH_REPO_CONFIG
    function githubApiList() {
        var host = location.hostname;
        var owner, repo, dirPath;
        var parts = location.pathname.split('/').filter(function (s) { return s; });
        // 去掉路径末尾的加载器自身文件名，得到目录路径
        if (parts.length && parts[parts.length - 1] === SELF_FILE) parts.pop();
        var isGhio = /\.github\.io$/i.test(host);
        var cfg = (GH_REPO_CONFIG || '').trim();
        if (!isGhio && !/^[^\/]+\/[^\/]+$/.test(cfg)) {
            return Promise.reject(new Error('not github.io and no GH_REPO_CONFIG'));
        }
        if (isGhio) {
            owner = host.replace(/\.github\.io$/i, '').split('.').pop();  // xxx.github.io -> xxx
            // 项目页: /<repo>/assets/lx/ ；用户页(<user>.github.io 且仓库同名): /assets/lx/
            if (parts.length >= 3 && parts[0].toLowerCase() !== owner.toLowerCase()) {
                repo = parts[0];
                dirPath = parts.slice(1).join('/');
            } else {
                repo = owner;
                dirPath = parts.join('/');
            }
        } else {
            // 自定义域名：GitHub Pages 固定从根路径服务
            var cfgParts = cfg.split('/');
            owner = cfgParts[0];
            repo = cfgParts[1];
            // 兼容万一仓库部署在子路径的情况
            if (parts.length >= 3 && parts[0].toLowerCase() === repo.toLowerCase()) {
                dirPath = parts.slice(1).join('/');
            } else {
                dirPath = parts.join('/');
            }
        }
        var url = 'https://api.github.com/repos/' + encodeURIComponent(owner) + '/' +
                  encodeURIComponent(repo) + '/contents' + (dirPath ? '/' + dirPath : '');
        return fetch(url, { headers: { 'Accept': 'application/vnd.github+json' } }).then(function (r) {
            if (!r.ok) throw new Error('github api http ' + r.status);
            return r.json();
        }).then(function (items) {
            if (!Array.isArray(items)) throw new Error('github api bad response');
            return items.filter(function (it) {
                return it && it.type === 'file' && /\.js$/i.test(it.name) && it.name !== SELF_FILE;
            }).map(function (it) { return it.name; });
        }).then(function (names) {
            if (!names.length) throw new Error('github api empty');
            return names;
        });
    }

    // 自动发现脚本：优先 list.php（PHP 自动生成的实时清单），
    // 其次目录列表，再 GitHub API（GitHub Pages 场景），最后内置兜底清单。
    // 增删改名源文件无需手动同步。
    function discoverScripts() {
        return fetch(BASE + 'list.php', { headers: { 'Accept': 'application/json' } })
            .then(function (resp) {
                if (!resp.ok) throw new Error('list.php http ' + resp.status);
                return resp.json();
            })
            .then(function (names) {
                if (!Array.isArray(names) || !names.length) throw new Error('list.php empty');
                return names.filter(function (n) {
                    return typeof n === 'string' && /\.js$/i.test(n) && n !== SELF_FILE && n.indexOf('/') === -1;
                });
            })
            .catch(function () {
                return fetch(BASE, { headers: { 'Accept': 'text/html' } }).then(function (resp) {
                    if (!resp.ok) throw new Error('dir list http ' + resp.status);
                    return resp.text();
                }).then(function (text) {
                    var names = [];
                    if (/<\s*(html|table|body)/i.test(text)) {
                        var doc = new DOMParser().parseFromString(text, 'text/html');
                        doc.querySelectorAll('a[href]').forEach(function (a) {
                            var h = decodeHref(a.getAttribute('href') || '');
                            if (/\.js$/i.test(h) && h.indexOf('/') === -1 && h !== SELF_FILE) {
                                names.push(h);
                            }
                        });
                    }
                    if (!names.length) throw new Error('no js found in dir listing');
                    return names;
                }).catch(function () {
                    return githubApiList().catch(function () {
                        return FALLBACK_SCRIPTS.slice();
                    });
                });
            });
    }

    // 执行单个音源脚本，收集其 request 处理器与音源声明
    function executeScript(name, code) {
        var reg = {
            name: name,
            handler: null,
            inited: null,
            error: null,
            loadedAt: null,
            failUntil: {}   // 平台码 -> 失败截止时间戳
        };
        current = reg;
        try {
            // eslint-disable-next-line no-new-func
            var fn = new Function(code);
            fn.call(window);
        } catch (e) {
            reg.error = e && e.message ? e.message : String(e);
        }
        current = null;
        reg.loadedAt = Date.now();
        if (!reg.handler) {
            reg.error = reg.error || '脚本未注册 request 处理器（可能初始化失败）';
        }
        return reg;
    }

    function loadScript(name) {
        var url = BASE + encodeURIComponent(name);
        return fetch(url).then(function (resp) {
            if (!resp.ok) throw new Error('加载失败 HTTP ' + resp.status);
            return resp.text();
        }).then(function (code) {
            return executeScript(name, code);
        }).catch(function (err) {
            return {
                name: name,
                handler: null,
                inited: null,
                error: (err && err.message) ? err.message : String(err),
                loadedAt: Date.now(),
                failUntil: {}
            };
        });
    }

    /* ================= 取链接调度 ================= */

    function withTimeout(promise, ms) {
        return new Promise(function (resolve, reject) {
            var timer = setTimeout(function () { reject(new Error('音源响应超时(' + ms + 'ms)')); }, ms);
            Promise.resolve(promise).then(function (v) {
                clearTimeout(timer); resolve(v);
            }, function (e) {
                clearTimeout(timer); reject(e);
            });
        });
    }

    function platformOf(source) {
        return PLATFORM_MAP[source] || source;
    }

    // 从某脚本的 inited 声明里取平台信息（支持声明缺失时宽松尝试）
    function scriptSupports(reg, code) {
        if (reg.inited && reg.inited.sources) {
            return !!reg.inited.sources[code];
        }
        return true; // 未声明则尝试（部分脚本 init 依赖远程配置）
    }

    function qualitiesOf(reg, code) {
        if (reg.inited && reg.inited.sources && reg.inited.sources[code]) {
            return reg.inited.sources[code].qualitys || [];
        }
        return [];
    }

    function isFailedRecently(reg, code) {
        var until = reg.failUntil[code];
        return until && Date.now() < until;
    }

    /* ================= 动态优先级管理 =================
     * 成功取到链接的源排到最前（localStorage 持久化）；
     * 默认API一旦失败/被音源取代，则降级垫底。 */

    var PRIORITY_KEY = 'lxSourcePriority_v1';
    var priority = { apiLast: false, order: [] };   // order: 脚本名数组，成功的排前面
    try {
        var savedPriority = window.localStorage ? JSON.parse(window.localStorage.getItem(PRIORITY_KEY)) : null;
        if (savedPriority && typeof savedPriority === 'object') {
            priority.apiLast = !!savedPriority.apiLast;
            priority.order = Array.isArray(savedPriority.order) ? savedPriority.order : [];
        }
    } catch (e) { /* localStorage 不可用则仅会话内生效 */ }

    function savePriority() {
        try { window.localStorage.setItem(PRIORITY_KEY, JSON.stringify(priority)); } catch (e) {}
    }

    function promoteScript(name) {
        priority.order = priority.order.filter(function (n) { return n !== name; });
        priority.order.unshift(name);
        savePriority();
    }

    // 优先级名次：在 order 里靠前的小；未记录的排最后
    function orderRank(name) {
        var i = priority.order.indexOf(name);
        return i >= 0 ? i : 1000;
    }

    function markFail(reg, code) {
        reg.failUntil[code] = Date.now() + failMemoryMs();
    }

    function clearFail(reg, code) {
        delete reg.failUntil[code];
    }

    // 依次尝试各音源脚本取播放链接
    // music: 播放器歌曲对象 {id, source, ...}
    // validateUrl: 可选直连试读回调 (url, scriptName) => Promise<boolean>，不通过则继续让下一个插件源顶上
    // 返回 Promise<{url, script, quality}> 或 null
    function getUrlReady(music, quality, validateUrl) {
        quality = quality || '128k';
        // 动态读取最新注册表（部分脚本异步注册处理器，晚于加载完成）
        var regs = state.results.filter(function (r) { return !!r.handler; });
        if (!regs.length) return Promise.resolve(null);
        var code = platformOf(music.source);
        var idStr = String(music.id !== undefined ? music.id : (music.songmid || ''));

        var candidates = regs.filter(function (reg) {
            return !!reg.handler && scriptSupports(reg, code) && !isFailedRecently(reg, code);
        });

        if (!candidates.length) return Promise.resolve(null);

        // 按动态优先级排序：成功过的源在前，未记录的按加载顺序殿后
        candidates.sort(function (a, b) {
            var ra = orderRank(a.name), rb = orderRank(b.name);
            if (ra !== rb) return ra - rb;
            return regs.indexOf(a) - regs.indexOf(b);
        });

        var idx = 0;
        function tryNext() {
            if (idx >= candidates.length) return Promise.resolve(null);
            var reg = candidates[idx++];
            var info = {
                musicInfo: {
                    songmid: idStr,
                    id: idStr,
                    hash: idStr,
                    name: music.name || '',
                    singer: music.artist || '',
                    source: code,
                    interval: '0.00'
                },
                type: quality
            };
            var p;
            try {
                p = reg.handler({ action: 'musicUrl', source: code, info: info });
            } catch (e) {
                p = Promise.reject(e);
            }
            return withTimeout(Promise.resolve(p), REQUEST_TIMEOUT).then(function (url) {
                if (typeof url !== 'string' || !/^https?:\/\//i.test(url)) {
                    throw new Error('音源返回的不是有效链接');
                }
                // 先同步试读插件直连；直链不行则记失败并让道给下一个插件源
                if (typeof validateUrl === 'function') {
                    return Promise.resolve(validateUrl(url, reg.name)).then(function (ok) {
                        if (!ok) throw new Error('直连试读失败');
                        return url;
                    });
                }
                return url;
            }).then(function (url) {
                clearFail(reg, code);
                promoteScript(reg.name);       // 成功的源升到第一位
                priority.apiLast = true;       // 音源成功过，默认API降级垫底
                savePriority();
                return { url: url, script: reg.name, quality: quality };
            }).catch(function (err) {
                markFail(reg, code);
                console.warn('[洛雪音源] ' + reg.name + ' (' + code + ') 获取失败: ' + (err && err.message ? err.message : err));
                return tryNext();
            });
        }
        return tryNext();
    }

    // 供检测面板使用：指定脚本、平台、歌曲ID直接测试
    function testUrl(scriptName, source, songId, quality) {
        quality = quality || '128k';
        var reg = null;
        for (var i = 0; i < state.results.length; i++) {
            if (state.results[i].name === scriptName) { reg = state.results[i]; break; }
        }
        if (!reg || !reg.handler) return Promise.reject(new Error('脚本未加载或不可用'));
        var code = platformOf(source);
        var idStr = String(songId);
        var p;
        try {
            p = reg.handler({
                action: 'musicUrl',
                source: code,
                info: {
                    musicInfo: { songmid: idStr, id: idStr, hash: idStr, source: code, interval: '0.00' },
                    type: quality
                }
            });
        } catch (e) {
            return Promise.reject(e);
        }
        return withTimeout(Promise.resolve(p), REQUEST_TIMEOUT);
    }

    /* ================= 初始化 ================= */

    var state = {
        ready: false,
        loading: false,
        scripts: [],      // 所有发现的脚本名
        results: [],      // 每个脚本的加载结果(reg)
        initPromise: null
    };

    function init() {
        if (state.initPromise) return state.initPromise;
        state.loading = true;
        state.initPromise = discoverScripts().then(function (names) {
            state.scripts = names;
            console.log('[洛雪音源] 发现 ' + names.length + ' 个脚本，开始加载...');
            return Promise.all(names.map(loadScript));
        }).then(function (regs) {
            state.results = regs;
            registries = regs.filter(function (r) { return !!r.handler; });
            state.ready = true;
            state.loading = false;
            var ok = registries.length;
            console.log('[洛雪音源] 加载完成: ' + ok + '/' + regs.length + ' 个脚本可用。' +
                '支持平台: ' + collectPlatforms().join(', '));
            return state;
        }).catch(function (err) {
            state.loading = false;
            console.error('[洛雪音源] 初始化失败:', err);
            return state;
        });
        return state.initPromise;
    }

    function collectPlatforms() {
        var set = {};
        state.results.forEach(function (reg) {
            if (reg.inited && reg.inited.sources) {
                Object.keys(reg.inited.sources).forEach(function (k) { set[k] = true; });
            }
        });
        return Object.keys(set);
    }

    function reload() {
        state.initPromise = null;
        state.ready = false;
        registries = [];
        return init();
    }

    // 对外取链接入口：页面加载时不预加载任何音源脚本，仅在播放失败首次调用时按需初始化
    function getUrl(music, quality, validateUrl) {
        if (state.ready) return getUrlReady(music, quality, validateUrl);
        return Promise.resolve(init()).then(function () {
            return getUrlReady(music, quality, validateUrl);
        });
    }

    window.LXSource = {
        init: init,
        reload: reload,
        getUrl: getUrl,
        testUrl: testUrl,
        state: state,
        getRegistries: function () {
            return state.results.filter(function (r) { return !!r.handler; });
        },
        getAllResults: function () { return state.results.slice(); },
        getBase: function () { return BASE; },
        collectPlatforms: collectPlatforms,
        platformOf: platformOf,
        qualitiesOf: qualitiesOf,
        isReady: function () { return state.ready; },
        // 默认API优先级控制
        reportApiFail: function () { priority.apiLast = true; savePriority(); },
        apiIsLast: function () { return priority.apiLast; },
        getPriority: function () { return { apiLast: priority.apiLast, order: priority.order.slice() }; },
        resetPriority: function () {
            priority = { apiLast: false, order: [] };
            savePriority();
        }
    };

    /* ================= 播放器回退入口 ================= */

    /**
     * 默认 API 失败时的回退入口（供 ajax.js 调用）
     * @param music  播放器歌曲对象
     * @param callback 播放器回调（接收 music，url 已写回）
     * @param validateUrl 可选直连试读回调，直链不行则继续让下一个插件源顶上
     */
    window.lxFallback = function (music, callback, validateUrl) {
        music.lxTried = true;   // 标记已尝试换源，避免 audioErr 重复回退
        if (!window.LXSource) {
            music.url = 'err';
            updateMinfo(music);
            callback(music);
            return;
        }
        LXSource.getUrl(music, undefined, validateUrl).then(function (res) {
            if (res) {
                music.url = res.url;
                music.lxSource = res.script;
                if (mkPlayer && mkPlayer.debug) {
                    console.debug('[洛雪音源] 命中 ' + res.script + ' -> ' + res.url);
                }
            } else {
                music.url = 'err';
            }
            updateMinfo(music);
            callback(music);
        }).catch(function () {
            music.url = 'err';
            updateMinfo(music);
            callback(music);
        });
    };

    // 默认不预加载音源；仅当播放失败调用 lxFallback / LXSource.getUrl 时按需初始化
})();
