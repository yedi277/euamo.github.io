/* PatchPlayer 轻量版 · 基础兼容层（pp-core.js）
 * 由原 pp-dom / pp-scroll / pp-ui / pp-data 四个文件合并，加载顺序与拆分前一致：
 * 必须在 api/lyric/ui/player 之前引入。
 */
/* ===== DOM 兼容层（替代 jQuery 1.11.3，暴露 window.$ / jQuery）（原 pp-dom.js） ===== */
/* PatchPlayer 自研轻量 DOM 兼容层（替代 jQuery 1.11.3）
 * 只实现播放器业务实际用到的 API：选择器/集合操作、属性样式、data 缓存、
 * 事件（含委托与 return false 语义）、显隐与简单动画、$.extend/$.map、$.ajax（JSON/JSONP，POST/GET）。
 * 由 index.html 在 light/app.js 之前引入，对外暴露 window.$ / window.jQuery。
 */
(function (window, document) {
'use strict';

var slice = Array.prototype.slice;
var animStateMap = new WeakMap();
var dataStore = new WeakMap();
var eventStore = new WeakMap();
var jsonpSeq = 0;

function isElement(o) { return !!o && o.nodeType === 1; }
function isWindow(o) { return !!o && o === o.window; }
function camelCase(name) { return String(name).replace(/-([a-z])/g, function (m, c) { return c.toUpperCase(); }); }
function kebabCase(name) { return String(name).replace(/[A-Z]/g, function (c) { return '-' + c.toLowerCase(); }); }

/* ------------------------------ 集合 ------------------------------ */

function Pp(elements) {
  var i = 0;
  if (elements) {
    if (Array.isArray(elements) || (typeof elements === 'object' && typeof elements.length === 'number' && !isElement(elements) && !isWindow(elements) && elements.nodeType !== 9)) {
      for (; i < elements.length; i++) this[i] = elements[i];
    } else {
      this[0] = elements; i = 1;
    }
  }
  this.length = i;
}

var fn = Pp.prototype;

fn.each = function (callback) {
  for (var i = 0; i < this.length; i++) {
    if (callback.call(this[i], i, this[i]) === false) break;
  }
  return this;
};
fn.get = function (i) { return i == null ? slice.call(this) : this[i < 0 ? i + this.length : i]; };
fn.eq = function (i) { return new Pp([this[i < 0 ? i + this.length : i] || null].filter(Boolean)); };
fn.first = function () { return this.eq(0); };
fn.last = function () { return this.eq(this.length - 1); };
fn.toArray = function () { return slice.call(this); };

fn.find = function (selector) {
  var out = [];
  if (selector instanceof Pp || isElement(selector)) {
    var targets = jQuery(selector).get();
    this.each(function () {
      for (var i = 0; i < targets.length; i++) {
        if (this !== targets[i] && this.contains(targets[i]) && out.indexOf(targets[i]) < 0) out.push(targets[i]);
      }
    });
    return new Pp(out);
  }
  if (typeof selector === 'string') {
    this.each(function () {
      var list;
      try { list = this.querySelectorAll(selector); } catch (e) { list = []; }
      for (var i = 0; i < list.length; i++) if (out.indexOf(list[i]) < 0) out.push(list[i]);
    });
  }
  return new Pp(out);
};

fn.children = function (selector) {
  var out = [];
  this.each(function () {
    for (var i = 0; i < this.children.length; i++) {
      var el = this.children[i];
      if (!selector || el.matches(selector)) out.push(el);
    }
  });
  return new Pp(out);
};

fn.parent = function (selector) {
  var out = [];
  this.each(function () {
    var p = this.parentElement;
    if (p && (!selector || p.matches(selector)) && out.indexOf(p) < 0) out.push(p);
  });
  return new Pp(out);
};

fn.parents = function (selector) {
  var out = [];
  this.each(function () {
    var p = this.parentElement;
    while (p && p !== document) {
      if ((!selector || p.matches(selector)) && out.indexOf(p) < 0) out.push(p);
      p = p.parentElement;
    }
  });
  return new Pp(out);
};

fn.closest = function (selector) {
  var out = [];
  this.each(function () {
    var m = this.closest ? this.closest(selector) : null;
    if (m && out.indexOf(m) < 0) out.push(m);
  });
  return new Pp(out);
};

fn.siblings = function (selector) {
  var out = [];
  this.each(function () {
    var p = this.parentElement;
    if (!p) return;
    for (var i = 0; i < p.children.length; i++) {
      var el = p.children[i];
      if (el !== this && (!selector || el.matches(selector))) out.push(el);
    }
  });
  return new Pp(out);
};

fn.next = function (selector) {
  var out = [];
  this.each(function () {
    var n = this.nextElementSibling;
    if (n && (!selector || n.matches(selector))) out.push(n);
  });
  return new Pp(out);
};
fn.prev = function (selector) {
  var out = [];
  this.each(function () {
    var n = this.previousElementSibling;
    if (n && (!selector || n.matches(selector))) out.push(n);
  });
  return new Pp(out);
};

fn.filter = function (selector) {
  var out = [];
  this.each(function (index) {
    var ok;
    if (typeof selector === 'function') ok = selector.call(this, index, this);
    else ok = this.matches && this.matches(selector);
    if (ok) out.push(this);
  });
  return new Pp(out);
};
fn.not = function (selector) {
  var out = [];
  this.each(function (index) {
    var hit = typeof selector === 'function' ? selector.call(this, index, this) : (this.matches && this.matches(selector));
    if (!hit) out.push(this);
  });
  return new Pp(out);
};
fn.is = function (selector) {
  if (typeof selector === 'string') {
    for (var i = 0; i < this.length; i++) {
      var el = this[i];
      if (el && el.nodeType === 1 && el.matches) {
        try { if (el.matches(selector)) return true; } catch (e) { /* 忽略非法选择器 */ }
      }
    }
    return false;
  }
  if (typeof selector === 'function') return this.filter(selector).length > 0;
  return false;
};
fn.hasClass = function (name) {
  for (var i = 0; i < this.length; i++) if (this[i].classList && this[i].classList.contains(name)) return true;
  return false;
};
fn.addClass = function (names) {
  if (!names) return this;
  var list = String(names).trim().split(/\s+/);
  this.each(function () {
    if (this.classList) for (var i = 0; i < list.length; i++) this.classList.add(list[i]);
  });
  return this;
};
fn.removeClass = function (names) {
  this.each(function () {
    if (!this.classList) return;
    if (names == null || names === '') { this.className = ''; return; }
    var list = String(names).trim().split(/\s+/);
    for (var i = 0; i < list.length; i++) this.classList.remove(list[i]);
  });
  return this;
};
fn.toggleClass = function (name) {
  var list = String(name || '').trim().split(/\s+/);
  this.each(function () {
    if (!this.classList) return;
    for (var i = 0; i < list.length; i++) {
      if (this.classList.contains(list[i])) this.classList.remove(list[i]); else this.classList.add(list[i]);
    }
  });
  return this;
};

/* --------------------------- 属性 / 内容 --------------------------- */

fn.attr = function (name, value) {
  if (arguments.length < 2 && typeof name === 'string') {
    return this[0] && this[0].getAttribute ? this[0].getAttribute(name) : undefined;
  }
  if (typeof name === 'object') {
    for (var k in name) this.attr(k, name[k]);
    return this;
  }
  return this.each(function () {
    if (!this.setAttribute) return;
    if (value == null) this.removeAttribute(name); else this.setAttribute(name, value);
  });
};

var BOOL_PROPS = { checked: 1, selected: 1, disabled: 1, readOnly: 1, multiple: 1 };
fn.prop = function (name, value) {
  if (arguments.length < 2) return this[0] ? this[0][name] : undefined;
  return this.each(function () {
    this[name] = BOOL_PROPS[name] ? !!value : value;
  });
};

fn.html = function (value) {
  if (value === undefined) return this[0] ? this[0].innerHTML : undefined;
  return this.each(function () {
    if (this.nodeType === 1) this.innerHTML = value == null ? '' : String(value);
  });
};
fn.text = function (value) {
  if (value === undefined) return this[0] ? (this[0].textContent || '') : undefined;
  return this.each(function () {
    if (this.nodeType === 1) this.textContent = value == null ? '' : String(value);
  });
};
fn.val = function (value) {
  if (arguments.length === 0) {
    var el = this[0];
    if (!el) return undefined;
    if (el.tagName === 'SELECT' && el.multiple) {
      return slice.call(el.options).filter(function (o) { return o.selected; }).map(function (o) { return o.value; });
    }
    return el.value;
  }
  return this.each(function () {
    if (!('value' in this)) return;
    if (value == null) this.value = ''; else this.value = String(value);
  });
};

fn.data = function (key, value) {
  var el = this[0];
  if (!el) return undefined;
  var store = dataStore.get(el);
  if (!store) { store = {}; dataStore.set(el, store); }
  if (arguments.length >= 2) {
    store[key] = value;
    return this;
  }
  if (key === undefined) {
    var all = {};
    for (var a in el.dataset || {}) all[a] = el.dataset[a];
    for (var k in store) all[k] = store[k];
    return all;
  }
  if (Object.prototype.hasOwnProperty.call(store, key)) return store[key];
  var attrName = 'data-' + kebabCase(key);
  if (el.getAttribute && el.hasAttribute(attrName)) return el.getAttribute(attrName);
  return undefined;
};

/* ------------------------------ 样式 ------------------------------ */

var UNITLESS = { opacity: 1, zIndex: 1, fontWeight: 1, lineHeight: 1, flex: 1, flexGrow: 1, flexShrink: 1, order: 1, zoom: 1, columnCount: 1, fillOpacity: 1, strokeOpacity: 1 };

function setCss(el, name, value) {
  var prop = kebabCase(name);
  if (value === '' || value == null) { el.style.removeProperty(prop); return; }
  if (typeof value === 'number' && !UNITLESS[camelCase(prop)]) value = value + 'px';
  el.style.setProperty(prop, String(value));
}

fn.css = function (name, value) {
  if (arguments.length === 1) {
    if (typeof name === 'object') {
      for (var k in name) this.css(k, name[k]);
      return this;
    }
    var el = this[0];
    if (!el || isWindow(el)) return undefined;
    return window.getComputedStyle(el).getPropertyValue(kebabCase(name));
  }
  return this.each(function () {
    if (this.style) setCss(this, name, value);
  });
};

fn.width = function (value) {
  if (value === undefined) {
    var el = this[0];
    if (!el) return undefined;
    if (isWindow(el)) return el.innerWidth;
    var cs = window.getComputedStyle(el);
    var w = el.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth);
    return Math.max(0, w);
  }
  return this.css('width', typeof value === 'number' ? value + 'px' : value);
};
fn.height = function (value) {
  if (value === undefined) {
    var el = this[0];
    if (!el) return undefined;
    if (isWindow(el)) return el.innerHeight;
    var cs = window.getComputedStyle(el);
    var h = el.getBoundingClientRect().height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - parseFloat(cs.borderTopWidth) - parseFloat(cs.borderBottomWidth);
    return Math.max(0, h);
  }
  return this.css('height', typeof value === 'number' ? value + 'px' : value);
};
fn.offset = function () {
  var el = this[0];
  if (!el || !el.getBoundingClientRect) return { top: 0, left: 0 };
  var r = el.getBoundingClientRect();
  return { top: r.top + (window.pageYOffset || 0), left: r.left + (window.pageXOffset || 0) };
};
fn.position = function () {
  var el = this[0];
  if (!el) return { top: 0, left: 0 };
  return { top: el.offsetTop, left: el.offsetLeft };
};
fn.scrollTop = function (value) {
  var el = this[0];
  if (!el) return undefined;
  if (value === undefined) return isWindow(el) ? (window.pageYOffset || 0) : el.scrollTop;
  return this.each(function () {
    if (isWindow(this)) window.scrollTo(window.pageXOffset || 0, value);
    else this.scrollTop = value;
  });
};
fn.scrollLeft = function (value) {
  var el = this[0];
  if (!el) return undefined;
  if (value === undefined) return isWindow(el) ? (window.pageXOffset || 0) : el.scrollLeft;
  return this.each(function () {
    if (isWindow(this)) window.scrollTo(value, window.pageYOffset || 0);
    else this.scrollLeft = value;
  });
};

/* --------------------------- 节点增删 --------------------------- */

function toNodes(content) {
  if (content == null) return [];
  if (content instanceof Pp) return content.get();
  if (isElement(content) || content.nodeType === 11) return [content];
  if (Array.isArray(content)) return content;
  var tpl = document.createElement('template');
  tpl.innerHTML = String(content);
  return slice.call(tpl.content.childNodes);
}

fn.append = function (content) {
  var nodes = toNodes(content);
  if (!nodes.length) return this;
  var multi = this.length > 1;
  this.each(function () {
    var target = this;
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      target.appendChild(multi ? node.cloneNode(true) : node);
    }
  });
  return this;
};
fn.appendTo = function (target) {
  var dest = jQuery(target);
  if (!dest.length) return this;
  for (var i = 0; i < this.length; i++) dest[0].appendChild(this[i]);
  return this;
};
fn.prepend = function (content) {
  var nodes = toNodes(content);
  if (!nodes.length) return this;
  var multi = this.length > 1;
  this.each(function () {
    var first = this.firstChild;
    for (var i = 0; i < nodes.length; i++) this.insertBefore(multi ? nodes[i].cloneNode(true) : nodes[i], first);
  });
  return this;
};
fn.remove = function () {
  return this.each(function () {
    if (this.parentNode) this.parentNode.removeChild(this);
  });
};
fn.empty = function () {
  return this.each(function () { if (this.nodeType === 1) this.innerHTML = ''; });
};

/* --------------------------- 显隐与动画 --------------------------- */

function defaultDisplay(el) {
  var tag = (el.nodeName || '').toUpperCase();
  if (tag === 'SPAN' || tag === 'A' || tag === 'I' || tag === 'EM' || tag === 'B' || tag === 'STRONG' || tag === 'LABEL') return 'inline';
  if (tag === 'LI') return 'list-item';
  if (tag === 'TABLE') return 'table';
  if (tag === 'IMG' || tag === 'INPUT' || tag === 'BUTTON' || tag === 'SELECT' || tag === 'TEXTAREA') return 'inline-block';
  return 'block';
}
function stateOf(el) {
  var st = animStateMap.get(el);
  if (!st) { st = { raf: 0, cancel: null, display: null }; animStateMap.set(el, st); }
  return st;
}
function cancelAnim(el) {
  var st = animStateMap.get(el);
  if (st && st.cancel) { var c = st.cancel; st.cancel = null; c(); }
}
function applyValues(el, keys, ratio) {
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    var v = k.from + (k.to - k.from) * ratio;
    if (k.name === 'opacity') el.style.opacity = String(v);
    else if (k.name === 'scrollTop') el.scrollTop = v;
    else if (k.name === 'scrollLeft') el.scrollLeft = v;
    else el.style.setProperty(kebabCase(k.name), k.unit ? v + k.unit : String(v));
  }
}
function runAnim(el, keys, duration, done) {
  var st = stateOf(el);
  if (st.cancel) { var old = st.cancel; st.cancel = null; old(); }
  var raf = window.requestAnimationFrame || function (cb) { return window.setTimeout(cb, 16); };
  var caf = window.cancelAnimationFrame || window.clearTimeout;
  var start = null, finished = false;
  function finish(callDone) {
    if (finished) return;
    finished = true;
    st.cancel = null;
    if (callDone && typeof done === 'function') done.call(el);
  }
  st.cancel = function () { finished = true; st.cancel = null; caf(st.raf); };
  function step(now) {
    if (finished) return;
    if (start == null) start = now;
    var p = duration > 0 ? Math.min(1, (now - start) / duration) : 1;
    var t = 0.5 - Math.cos(p * Math.PI) / 2;
    applyValues(el, keys, t);
    if (p < 1) st.raf = raf(step);
    else finish(true);
  }
  st.raf = raf(step);
}

fn.stop = function () {
  return this.each(function () { cancelAnim(this); });
};

fn.animate = function (props, duration, complete) {
  if (typeof duration === 'function') { complete = duration; duration = undefined; }
  if (duration === undefined) duration = 400;
  duration = Number(duration) || 0;
  var keys = [];
  for (var name in props) {
    if (!Object.prototype.hasOwnProperty.call(props, name)) continue;
    var raw = props[name];
    if (name === 'scrollTop' || name === 'scrollLeft') {
      keys.push({ name: name, from: this[0] ? this[0][name] : 0, to: Number(raw) || 0, unit: '' });
    } else if (name === 'opacity') {
      var cur = this[0] ? parseFloat(window.getComputedStyle(this[0]).opacity) : 1;
      if (isNaN(cur)) cur = 1;
      keys.push({ name: 'opacity', from: cur, to: Math.max(0, Math.min(1, Number(raw))), unit: '' });
    } else {
      var numeric = parseFloat(raw);
      var unit = typeof raw === 'string' && /[a-z%]+$/i.test(raw) ? raw.replace(/^[-+\d.]+/, '') : 'px';
      var now = this[0] ? parseFloat(window.getComputedStyle(this[0])[camelCase(name)]) : 0;
      if (isNaN(now)) now = 0;
      keys.push({ name: name, from: now, to: isNaN(numeric) ? 0 : numeric, unit: unit });
    }
  }
  return this.each(function () {
    var el = this;
    if (!keys.length) { if (complete) complete.call(el); return; }
    if (duration <= 0) {
      applyValues(el, keys, 1);
      if (complete) complete.call(el);
      return;
    }
    runAnim(el, keys, duration, complete);
  });
};

fn.hide = function () {
  return this.each(function () {
    if (!isElement(this)) return;
    cancelAnim(this);
    var st = stateOf(this);
    var inline = this.style.display;
    if (inline && inline !== 'none') st.display = inline;
    this.style.display = 'none';
  });
};
fn.show = function () {
  return this.each(function () {
    if (!isElement(this)) return;
    cancelAnim(this);
    var st = stateOf(this);
    if (window.getComputedStyle(this).display === 'none') {
      this.style.display = st.display || defaultDisplay(this);
      st.display = null;
    }
  });
};
fn.fadeIn = function (duration, complete) {
  if (typeof duration === 'function') { complete = duration; duration = undefined; }
  duration = duration === undefined ? 400 : (Number(duration) || 0);
  return this.each(function () {
    if (!isElement(this)) return;
    cancelAnim(this);
    var el = this, st = stateOf(el);
    var cs = window.getComputedStyle(el);
    var curOpacity = parseFloat(cs.opacity);
    if (cs.display !== 'none' && curOpacity >= 0.999) {
      el.style.opacity = '';
      if (complete) complete.call(el);
      return;
    }
    if (cs.display === 'none') {
      el.style.display = st.display || defaultDisplay(el);
      st.display = null;
    }
    el.style.opacity = '0';
    if (!duration) { el.style.opacity = ''; if (complete) complete.call(el); return; }
    runAnim(el, [{ name: 'opacity', from: 0, to: 1, unit: '' }], duration, function () {
      el.style.opacity = '';
      if (complete) complete.call(el);
    });
  });
};
fn.fadeOut = function (duration, complete) {
  if (typeof duration === 'function') { complete = duration; duration = undefined; }
  duration = duration === undefined ? 400 : (Number(duration) || 0);
  return this.each(function () {
    if (!isElement(this)) return;
    cancelAnim(this);
    var el = this, st = stateOf(el);
    var cs = window.getComputedStyle(el);
    if (cs.display === 'none') { if (complete) complete.call(el); return; }
    if (el.style.display && el.style.display !== 'none') st.display = el.style.display;
    var from = parseFloat(cs.opacity);
    if (isNaN(from)) from = 1;
    if (!duration || from <= 0) {
      el.style.display = 'none';
      el.style.opacity = '';
      if (complete) complete.call(el);
      return;
    }
    runAnim(el, [{ name: 'opacity', from: from, to: 0, unit: '' }], duration, function () {
      el.style.display = 'none';
      el.style.opacity = '';
      if (complete) complete.call(el);
    });
  });
};
fn.fadeTo = function (duration, opacity, complete) {
  return this.animate({ opacity: opacity }, duration, complete);
};

/* ------------------------------ 事件 ------------------------------ */

function makeEvent(e) {
  if (e.__ppEvent) return e.__ppEvent;
  return {
    originalEvent: e,
    type: e.type,
    target: e.target,
    currentTarget: e.currentTarget,
    delegateTarget: null,
    clientX: e.clientX, clientY: e.clientY, pageX: e.pageX, pageY: e.pageY,
    keyCode: e.keyCode, which: e.which, charCode: e.charCode,
    ctrlKey: !!e.ctrlKey, metaKey: !!e.metaKey, shiftKey: !!e.shiftKey, altKey: !!e.altKey,
    button: e.button, deltaX: e.deltaX, deltaY: e.deltaY, deltaMode: e.deltaMode,
    preventDefault: function () { e.preventDefault(); },
    stopPropagation: function () { e.stopPropagation(); e.cancelBubble = true; },
    stopImmediatePropagation: function () { e.stopImmediatePropagation(); e.__ppImmediate = true; },
    isDefaultPrevented: function () { return !!e.defaultPrevented; },
    isPropagationStopped: function () { return !!e.cancelBubble; }
  };
}

function addEvent(el, types, selector, handler) {
  if (typeof selector === 'function') { handler = selector; selector = null; }
  var store = eventStore.get(el);
  if (!store) { store = []; eventStore.set(el, store); }
  var list = String(types).trim().split(/\s+/);
  for (var i = 0; i < list.length; i++) {
    (function (type) {
      if (!type) return;
      var wrapper = function (e) {
        if (e.__ppImmediate) return;
        var ev = makeEvent(e);
        var ctx = el;
        if (selector) {
          var m = e.target && e.target.closest ? e.target.closest(selector) : null;
          if (!m || !(el === m || el.contains(m))) return;
          ctx = m;
          ev.delegateTarget = el;
        }
        ev.currentTarget = ctx;
        var ret = handler.call(ctx, ev);
        if (ret === false) {
          e.preventDefault();
          e.stopPropagation();
          e.cancelBubble = true;
        }
      };
      store.push({ type: type, selector: selector || null, handler: handler, wrapper: wrapper });
      el.addEventListener(type, wrapper, false);
    })(list[i]);
  }
}

function removeEvent(el, types, selector, handler) {
  var store = eventStore.get(el);
  if (!store) return;
  var list = types ? String(types).trim().split(/\s+/) : null;
  for (var i = store.length - 1; i >= 0; i--) {
    var rec = store[i];
    var okType = !list || list.indexOf(rec.type) >= 0;
    var okSel = typeof selector === 'function' ? true : (selector == null || rec.selector === selector);
    var okFn = typeof selector === 'function' ? rec.handler === selector : (handler == null || rec.handler === handler);
    if (okType && okSel && okFn) {
      el.removeEventListener(rec.type, rec.wrapper, false);
      store.splice(i, 1);
    }
  }
}

fn.on = function (types, selector, handler) { return this.each(function () { addEvent(this, types, selector, handler); }); };
fn.off = function (types, selector, handler) { return this.each(function () { removeEvent(this, types, selector, handler); }); };
fn.one = function (types, selector, handler) {
  if (typeof selector === 'function') { handler = selector; selector = null; }
  var self = this;
  var wrapped = function (ev) {
    self.off(types, selector, wrapped);
    return handler.call(this, ev);
  };
  return this.on(types, selector, wrapped);
};
fn.trigger = function (type) {
  return this.each(function () {
    var el = this;
    if (type === 'click' && typeof el.click === 'function') { el.click(); return; }
    if (type === 'focus' && typeof el.focus === 'function') { el.focus(); return; }
    if (type === 'blur' && typeof el.blur === 'function') { el.blur(); return; }
    var ev;
    try { ev = new Event(type, { bubbles: true, cancelable: true }); } catch (e) { ev = document.createEvent('Event'); ev.initEvent(type, true, true); }
    el.dispatchEvent(ev);
  });
};

var SHORTHANDS = ['click', 'dblclick', 'mousedown', 'mouseup', 'mousemove', 'mouseenter', 'mouseleave', 'mouseover', 'mouseout', 'resize', 'scroll', 'focus', 'blur', 'change', 'input', 'keydown', 'keyup', 'keypress', 'submit', 'contextmenu', 'load', 'error'];
for (var s = 0; s < SHORTHANDS.length; s++) {
  (function (type) {
    fn[type] = function (handler) {
      if (typeof handler === 'function') return this.on(type, handler);
      return this.trigger(type);
    };
  })(SHORTHANDS[s]);
}

/* ------------------------------ 工 具 ------------------------------ */

function ready(callback) {
  if (document.readyState === 'loading') {
    var onReady = function () { document.removeEventListener('DOMContentLoaded', onReady); callback.call(document); };
    document.addEventListener('DOMContentLoaded', onReady, false);
  } else {
    callback.call(document);
  }
}

function extend() {
  var deep = false, i = 0;
  if (typeof arguments[0] === 'boolean') { deep = arguments[0]; i = 1; }
  var target = arguments[i] || {};
  i++;
  for (; i < arguments.length; i++) {
    var src = arguments[i];
    if (src == null) continue;
    for (var name in src) {
      var copy = src[name];
      if (copy === undefined || copy === target) continue;
      if (deep && copy && typeof copy === 'object' && !Array.isArray(copy) && !isElement(copy)) {
        var base = target[name];
        if (!base || typeof base !== 'object') base = {};
        target[name] = extend(true, base, copy);
      } else {
        target[name] = copy;
      }
    }
  }
  return target;
}

function serialize(data) {
  if (data == null) return '';
  if (typeof data === 'string') return data;
  var out = [];
  for (var k in data) {
    if (!Object.prototype.hasOwnProperty.call(data, k)) continue;
    var v = data[k];
    if (v == null) continue;
    if (Array.isArray(v)) {
      for (var i = 0; i < v.length; i++) out.push(encodeURIComponent(k) + '=' + encodeURIComponent(v[i] == null ? '' : v[i]));
    } else {
      out.push(encodeURIComponent(k) + '=' + encodeURIComponent(v));
    }
  }
  return out.join('&').replace(/%20/g, '+');
}

function Deferred() {
  var state = 'pending', args = [], queue = [];
  function invoke(rec) {
    try {
      if (state === 'resolved' && rec.done) rec.done.apply(null, args);
      else if (state === 'rejected' && rec.fail) rec.fail.apply(null, args);
      if (rec.always) rec.always.apply(null, args);
    } catch (e) { window.setTimeout(function () { throw e; }, 0); }
  }
  function fire(kind, a) {
    if (state !== 'pending') return;
    state = kind; args = a;
    var q = queue; queue = [];
    for (var i = 0; i < q.length; i++) invoke(q[i]);
  }
  var d = {
    resolve: function () { fire('resolved', slice.call(arguments)); return d; },
    reject: function () { fire('rejected', slice.call(arguments)); return d; },
    done: function (cb) { if (cb) { if (state === 'pending') queue.push({ done: cb }); else if (state === 'resolved') invoke({ done: cb }); } return d; },
    fail: function (cb) { if (cb) { if (state === 'pending') queue.push({ fail: cb }); else if (state === 'rejected') invoke({ fail: cb }); } return d; },
    always: function (cb) { if (cb) { if (state === 'pending') queue.push({ always: cb }); else invoke({ always: cb }); } return d; },
    then: function (onOk, onErr) {
      var next = Deferred();
      d.done(function () { var r = onOk && onOk.apply(null, arguments); next.resolve(r); });
      d.fail(function () { var r = onErr && onErr.apply(null, arguments); next.resolve(r); });
      return next;
    }
  };
  return d;
}

function ajax(opts) {
  opts = opts || {};
  var url = opts.url || window.location.href;
  var method = String(opts.method || opts.type || 'GET').toUpperCase();
  var data = opts.data;
  if (data != null && typeof data !== 'string') data = serialize(data);
  var dataType = String(opts.dataType || '').toLowerCase();
  var dfd = Deferred();
  var native = new XMLHttpRequest();
  var xhr = {
    readyState: 0, status: 0, statusText: '', responseText: '', response: null,
    abort: function () { try { native.abort(); } catch (e) {} },
    setRequestHeader: function (k, v) { try { native.setRequestHeader(k, v); } catch (e) {} },
    getResponseHeader: function (k) { try { return native.getResponseHeader(k); } catch (e) { return null; } }
  };
  ['done', 'fail', 'always', 'then'].forEach(function (m) { xhr[m] = function () { return dfd[m].apply(null, arguments); }; });

  var finished = false;
  function setXhrState() {
    try {
      xhr.status = native.status;
      xhr.statusText = native.statusText;
      xhr.readyState = native.readyState;
      xhr.responseText = native.responseText;
    } catch (e) { /* ignore */ }
  }
  function succeed(result) {
    if (finished) return;
    finished = true;
    setXhrState();
    xhr.response = result;
    if (typeof opts.success === 'function') {
      try { opts.success(result, 'success', xhr); } catch (e) { window.setTimeout(function () { throw e; }, 0); }
    }
    if (typeof opts.complete === 'function') {
      try { opts.complete(xhr, 'success'); } catch (e) { window.setTimeout(function () { throw e; }, 0); }
    }
    dfd.resolve(result, 'success', xhr);
  }
  function fail(textStatus, errorThrown) {
    if (finished) return;
    finished = true;
    setXhrState();
    var err = errorThrown || textStatus || 'error';
    if (typeof opts.error === 'function') {
      try { opts.error(xhr, textStatus, err); } catch (e) { window.setTimeout(function () { throw e; }, 0); }
    }
    if (typeof opts.complete === 'function') {
      try { opts.complete(xhr, textStatus); } catch (e) { window.setTimeout(function () { throw e; }, 0); }
    }
    dfd.reject(xhr, textStatus, err);
  }

  var isJsonp = dataType === 'jsonp' || /[?&][^=&]+=\?(&|$)/.test(url);
  if (opts.timeout) {
    native.timeout = opts.timeout;
    native.ontimeout = function () { setXhrState(); fail('timeout', 'timeout'); };
  }
  native.onerror = function () { setXhrState(); fail('error', 'error'); };

  if (isJsonp) {
    var cbName = typeof opts.jsonpCallback === 'function' ? opts.jsonpCallback() : (opts.jsonpCallback || ('ppJsonp' + (++jsonpSeq) + '_' + Date.now().toString(36)));
    var param = opts.jsonp || 'callback';
    var full = url + (url.indexOf('?') >= 0 ? '&' : '?') + encodeURIComponent(param) + '=' + encodeURIComponent(cbName);
    if (method === 'GET' && data) full += '&' + data;
    var received = false;
    window[cbName] = function (result) { received = true; succeed(result); };
    native.onload = function () {
      if (received) return;
      setXhrState();
      if (native.status && (native.status < 200 || native.status >= 300)) {
        fail('error', 'error'); return;
      }
      var text = native.responseText || '';
      if (!text) { fail('parsererror', 'parsererror'); return; }
      try { (0, eval)(text); } catch (e) {
        if (!received) { fail('parsererror', e); return; }
      }
      if (!received) fail('parsererror', 'parsererror');
    };
    native.open(method, full, true);
    if (method !== 'GET') native.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded; charset=UTF-8');
    native.send(method === 'GET' ? null : (data || null));
    return xhr;
  }

  // 普通 XHR（json / text）
  if (method === 'GET' && data) {
    url += (url.indexOf('?') >= 0 ? '&' : '?') + data;
    data = null;
  }
  native.onload = function () {
    setXhrState();
    if ((native.status >= 200 && native.status < 300) || native.status === 304) {
      var result;
      if (dataType === 'json') {
        try { result = JSON.parse(native.responseText); } catch (e) { fail('parsererror', e); return; }
      } else {
        result = native.responseText;
      }
      succeed(result);
    } else {
      fail('error', 'error');
    }
  };
  native.open(method, url, true);
  if (method !== 'GET' && !opts.contentType) native.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded; charset=UTF-8');
  native.send(method === 'GET' ? null : (data || null));
  return xhr;
}

/* ------------------------------ 入口与导出 ------------------------------ */

function jQuery(arg, context) {
  if (arg instanceof Pp) return arg;
  if (!arg) return new Pp(null);
  if (typeof arg === 'function') { ready(arg); return new Pp([document]); }
  if (typeof arg === 'string') {
    var s = arg.trim();
    if (s.charAt(0) === '<') {
      var tpl = document.createElement('template');
      tpl.innerHTML = s;
      return new Pp(slice.call(tpl.content.children));
    }
    var root = context ? jQuery(context)[0] || document : document;
    var found;
    try { found = slice.call(root.querySelectorAll(s)); } catch (e) { found = []; }
    return new Pp(found);
  }
  if (isElement(arg) || isWindow(arg) || arg.nodeType === 9) return new Pp([arg]);
  if (typeof arg.length === 'number') return new Pp(slice.call(arg));
  return new Pp([arg]);
}

jQuery.fn = Pp.prototype;
jQuery.prototype = Pp.prototype;
jQuery.extend = extend;
jQuery.each = function (collection, callback) {
  if (collection == null) return collection;
  if (typeof collection.length === 'number') {
    for (var i = 0; i < collection.length; i++) if (callback.call(collection[i], i, collection[i]) === false) break;
  } else {
    for (var k in collection) if (callback.call(collection[k], k, collection[k]) === false) break;
  }
  return collection;
};
jQuery.map = function (items, callback) {
  var out = [];
  if (items == null) return out;
  for (var i = 0; i < items.length; i++) {
    var v = callback(items[i], i);
    if (v == null) continue;
    if (Array.isArray(v)) out.push.apply(out, v); else out.push(v);
  }
  return out;
};
jQuery.grep = function (items, callback, invert) {
  var out = [];
  for (var i = 0; i < items.length; i++) {
    if (!!callback(items[i], i) !== !!invert) out.push(items[i]);
  }
  return out;
};
jQuery.trim = function (str) { return str == null ? '' : String(str).trim(); };
jQuery.isArray = Array.isArray;
jQuery.isFunction = function (o) { return typeof o === 'function'; };
jQuery.isNumeric = function (o) { return !isNaN(parseFloat(o)) && isFinite(o); };
jQuery.parseJSON = function (str) { return JSON.parse(str); };
jQuery.ajax = ajax;
jQuery.get = function (url, data, success, dataType) {
  if (typeof data === 'function') { dataType = success; success = data; data = null; }
  return ajax({ url: url, type: 'GET', data: data, success: success, dataType: dataType });
};
jQuery.post = function (url, data, success, dataType) {
  return ajax({ url: url, type: 'POST', data: data, success: success, dataType: dataType });
};
jQuery.Deferred = Deferred;
jQuery.noConflict = function () { return jQuery; };

window.jQuery = window.$ = jQuery;

})(window, document);

/* ===== 滚动条（替代 jquery.mCustomScrollbar + mousewheel）（原 pp-scroll.js） ===== */
/* PatchPlayer 自研滚动条（替代 jquery.mCustomScrollbar + jquery.mousewheel）
 * 复刻 mCustomScrollbar 的 DOM 结构与类名（mCustomScrollBox / mCSB_container /
 * mCSB_scrollTools / mCSB_dragger ...），直接复用 light/app.css 里现有的滚动条样式；
 * 滚轮改用浏览器原生 wheel 事件，不再需要 mousewheel 插件。
 * 对外 API 与业务调用一致：$(sel).mCustomScrollbar(options) / ('update') / ('scrollTo', y)
 */
(function (window, document) {
'use strict';

var $ = window.jQuery;
if (!$) return;

var slice = Array.prototype.slice;
var seq = 0;
var instances = new WeakMap();

function clamp(v, min, max) { return v < min ? min : (v > max ? max : v); }

function PPScroll(target, options) {
  this.el = target;
  this.opts = options || {};
  this.axis = this.opts.axis === 'x' ? 'x' : 'y';
  this.theme = this.opts.theme || 'minimal';
  this.pos = 0;
  this.max = 0;
  this.raf = 0;
  this.id = ++seq;
  this.build();
}

PPScroll.prototype.build = function () {
  var el = this.el;
  var isX = this.axis === 'x';
  var theme = this.theme;
  var id = this.id;

  el.classList.add('mCustomScrollbar', '_mCS_' + id, 'mCS-autoHide');
  if (window.getComputedStyle(el).position === 'static') el.style.position = 'relative';
  el.style.overflow = 'visible';

  // 竖向：先按容器实际高度定 box 的 max-height（隐藏状态下临时测量）
  var boxH = 0;
  if (!isX) {
    boxH = el.clientHeight;
    if (!boxH) {
      var prevDisplay = el.style.display;
      el.style.display = 'block';
      boxH = el.clientHeight;
      el.style.display = prevDisplay;
    }
  }

  var box = document.createElement('div');
  box.id = 'mCSB_' + id;
  box.className = 'mCustomScrollBox mCS-' + theme + ' mCSB_' + (isX ? 'horizontal' : 'vertical') + ' mCSB_outside';
  box.tabIndex = 0;
  box.style.maxHeight = isX ? 'none' : (boxH ? boxH + 'px' : 'none');

  var container = document.createElement('div');
  container.id = 'mCSB_' + id + '_container';
  container.className = 'mCSB_container';
  container.dir = 'ltr';
  container.style.position = 'relative';
  container.style.top = '0px';
  container.style.left = '0px';
  if (isX) container.style.width = '100%';

  while (el.firstChild) container.appendChild(el.firstChild);
  box.appendChild(container);
  el.appendChild(box);

  var tools = document.createElement('div');
  tools.id = 'mCSB_' + id + '_scrollbar_' + (isX ? 'horizontal' : 'vertical');
  tools.className = 'mCSB_scrollTools mCSB_' + id + '_scrollbar mCS-' + theme + ' mCSB_scrollTools_' + (isX ? 'horizontal' : 'vertical');
  tools.style.display = 'none';
  tools.innerHTML =
    '<div class="mCSB_draggerContainer">' +
      '<div id="mCSB_' + id + '_dragger_' + (isX ? 'horizontal' : 'vertical') + '" class="mCSB_dragger" style="position: absolute;">' +
        '<div class="mCSB_dragger_bar"></div>' +
      '</div>' +
      '<div class="mCSB_draggerRail"></div>' +
    '</div>';
  el.appendChild(tools);

  this.box = box;
  this.container = container;
  this.tools = tools;
  this.dragger = tools.querySelector('.mCSB_dragger');
  if (isX) {
    this.dragger.style.minWidth = '30px';
    this.dragger.style.width = '0px';
    this.dragger.style.left = '0px';
  } else {
    this.dragger.style.minHeight = '30px';
    this.dragger.style.top = '0px';
  }

  this.bind();
  this.update();
  this.apply();
};

PPScroll.prototype.trackSize = function () {
  if (this.axis === 'x') return this.tools.clientWidth || this.box.clientWidth;
  return this.tools.clientHeight || this.el.clientHeight;
};

PPScroll.prototype.measure = function () {
  var isX = this.axis === 'x';
  var view = isX ? (this.box.clientWidth || this.el.clientWidth) : (this.box.clientHeight || this.el.clientHeight);
  var content = isX ? this.container.scrollWidth : this.container.offsetHeight;
  return { view: view, content: content, max: Math.max(0, content - view) };
};

PPScroll.prototype.update = function () {
  var m = this.measure();
  var has = m.max > 1;
  this.max = m.max;
  var isX = this.axis === 'x';

  this.el.classList.toggle('mCS_no_scrollbar', !has);
  this.container.classList.toggle(isX ? 'mCS_x_hidden' : 'mCS_y_hidden', !has);
  this.container.classList.toggle(isX ? 'mCS_no_scrollbar_x' : 'mCS_no_scrollbar_y', !has);
  this.tools.style.display = has ? 'block' : 'none';

  if (has) {
    var track = this.trackSize();
    if (track > 0) {
      var ratio = m.view / m.content;
      var len = Math.max(30, Math.round(track * ratio));
      if (len > track) len = track;
      var lenKey = isX ? 'width' : 'height';
      this.dragger.style[lenKey] = len + 'px';
      this.draggerLen = len;
      this.trackLen = track;
    }
  }
  this.pos = clamp(this.pos, 0, this.max);
  this.apply();
};

PPScroll.prototype.apply = function () {
  var isX = this.axis === 'x';
  this.container.style[isX ? 'left' : 'top'] = (-this.pos) + 'px';
  if (this.tools.style.display !== 'none' && this.trackLen > this.draggerLen) {
    var ratio = this.max > 0 ? this.pos / this.max : 0;
    this.dragger.style[isX ? 'left' : 'top'] = Math.round(ratio * (this.trackLen - this.draggerLen)) + 'px';
  }
};

PPScroll.prototype.scrollTo = function (value) {
  var next = clamp(value, 0, this.max);
  if (next === this.pos) return false;
  this.pos = next;
  this.apply();
  return true;
};

PPScroll.prototype.scrollBy = function (delta) {
  return this.scrollTo(this.pos + delta);
};

PPScroll.prototype.scrollToArg = function (args) {
  var a = args[0], opt = args[args.length - 1];
  var isX = this.axis === 'x';
  if (typeof a === 'number') {
    // ('scrollTo', 0, 'top') 或 ('scrollTo', y, {scrollInertia:...})
    if (typeof opt === 'string') {
      if (opt === 'top' || opt === 'left') { this.scrollTo(0); return; }
      if (opt === 'bottom' || opt === 'right') { this.scrollTo(this.max); return; }
    }
    this.scrollTo(a);
    return;
  }
  if (typeof a === 'string') {
    var s = a.toLowerCase();
    if (s === 'top' || s === 'left') { this.scrollTo(0); return; }
    if (s === 'bottom' || s === 'right') { this.scrollTo(this.max); return; }
    if (s === 'first') { this.scrollTo(0); return; }
    if (s === 'last') { this.scrollTo(this.max); return; }
    var n = parseFloat(a);
    if (!isNaN(n)) this.scrollTo(n);
    return;
  }
  if (a && typeof a === 'object') {
    if (typeof a.y === 'number') this.scrollTo(a.y);
    else if (typeof a.top === 'number') this.scrollTo(a.top);
    if (typeof a.x === 'number' && isX) this.scrollTo(a.x);
    if (typeof a.left === 'number' && isX) this.scrollTo(a.left);
  }
};

PPScroll.prototype.bind = function () {
  var self = this;
  var el = this.el;
  var isX = this.axis === 'x';

  el.addEventListener('wheel', function (e) {
    if (self.max <= 0) return;
    var delta;
    if (isX) {
      var dx = e.deltaX, dy = e.deltaY;
      if (e.deltaMode === 1) { dx *= 40; dy *= 40; }
      else if (e.deltaMode === 2) { dx *= self.box.clientWidth; dy *= self.box.clientWidth; }
      delta = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
      if (!delta) return;
      if (self.scrollBy(delta)) { e.preventDefault(); e.stopPropagation(); }
    } else {
      var d = e.deltaY;
      if (e.deltaMode === 1) d *= 20; else if (e.deltaMode === 2) d *= self.box.clientHeight;
      if (!d) return;
      if (self.scrollBy(d)) e.preventDefault();
    }
  }, { passive: false });

  // 拖动滑块
  this.dragger.addEventListener('mousedown', function (e) {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    var startPos = isX ? e.clientX : e.clientY;
    var startScroll = self.pos;
    var key = isX ? 'left' : 'top';
    var cssKey = isX ? 'pageXOffset' : 'pageYOffset';
    self.dragger.classList.add('mCSB_dragger_onDrag');
    function move(ev) {
      var delta = (isX ? ev.clientX : ev.clientY) - startPos;
      var track = Math.max(1, self.trackLen - self.draggerLen);
      self.scrollTo(startScroll + delta * (self.max / track));
      ev.preventDefault();
    }
    function up() {
      self.dragger.classList.remove('mCSB_dragger_onDrag');
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseup', up);
    }
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
    void key; void cssKey;
  });

  // 点击轨道跳转
  this.tools.addEventListener('mousedown', function (e) {
    if (e.target === self.dragger || self.dragger.contains(e.target)) return;
    if (e.button !== 0 || self.max <= 0) return;
    var rect = self.dragger.parentNode.getBoundingClientRect();
    var offset = isX ? (e.clientX - rect.left - self.draggerLen / 2) : (e.clientY - rect.top - self.draggerLen / 2);
    var track = Math.max(1, self.trackLen - self.draggerLen);
    self.scrollTo(offset * (self.max / track));
    e.preventDefault();
    e.stopPropagation();
  });

  // 触屏拖动内容
  var touchAxis = null, touchStart = 0, touchScroll = 0;
  el.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1 || self.max <= 0) { touchAxis = null; return; }
    touchAxis = 1;
    touchStart = isX ? e.touches[0].clientX : e.touches[0].clientY;
    touchScroll = self.pos;
  }, { passive: true });
  el.addEventListener('touchmove', function (e) {
    if (touchAxis == null || e.touches.length !== 1) return;
    var current = isX ? e.touches[0].clientX : e.touches[0].clientY;
    var next = touchScroll + (touchStart - current);
    if (self.scrollTo(next)) e.preventDefault();
  }, { passive: false });
  el.addEventListener('touchend', function () { touchAxis = null; }, { passive: true });
  el.addEventListener('touchcancel', function () { touchAxis = null; }, { passive: true });

  // 内容/尺寸变化自动刷新
  var schedule = function () {
    if (self.raf) return;
    self.raf = window.requestAnimationFrame(function () {
      self.raf = 0;
      if (self.destroyed) return;
      self.update();
    });
  };
  this.scheduleUpdate = schedule;
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(schedule);
    ro.observe(this.box);
    if (this.axis === 'y') ro.observe(this.container);
    this._ro = ro;
  }
  if (window.MutationObserver) {
    var mo = new MutationObserver(schedule);
    mo.observe(this.container, { childList: true, subtree: true, characterData: true });
    this._mo = mo;
  }
};

PPScroll.prototype.destroy = function () {
  this.destroyed = true;
  if (this._ro) this._ro.disconnect();
  if (this._mo) this._mo.disconnect();
};

$.fn.mCustomScrollbar = function (a) {
  if (typeof a === 'string') {
    var args = slice.call(arguments, 1);
    return this.each(function () {
      var inst = instances.get(this);
      if (!inst) return;
      if (a === 'scrollTo') inst.scrollToArg(args);
      else if (a === 'update') inst.update();
      else if (a === 'destroy') { inst.destroy(); instances.delete(this); }
    });
  }
  var opts = a || {};
  return this.each(function () {
    if (instances.get(this)) return;
    var inst = new PPScroll(this, opts);
    instances.set(this, inst);
  });
};

})(window, document);

/* ===== UI 层（替代 layer.js + background-blur）（原 pp-ui.js） ===== */
/* PatchPlayer 自研 UI 层（替代 layer.js + background-blur）
 * 1) window.layer：只实现播放器用到的 msg / open(type 0|1) / prompt / close / closeAll，
 *    DOM 结构、类名与 z-index 规则与原 layer 保持一致，直接复用 app.css 里的 layer 皮肤。
 * 2) $.fn.backgroundBlur：封面模糊背景（SVG feGaussianBlur），支持初始化与替换图片。
 * 依赖：pp-dom.js（提供 $ / jQuery 与动画）。
 */
(function (window, document) {
'use strict';

var $ = window.jQuery;
if (!$ || !$.fn) return;

/* ============================== layer ============================== */

var layer = {};
var zBase = 19891014;
var seq = 0;
var ends = {};
var animClasses = ['layer-anim', 'layer-anim-01', 'layer-anim-02', 'layer-anim-03', 'layer-anim-04', 'layer-anim-05', 'layer-anim-06'];
var typeNames = { 0: 'dialog', 1: 'page', 2: 'iframe', 3: 'loading', 4: 'tips' };

function escapeHtml(str) {
  return String(str == null ? '' : str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function parseShade(shade) {
  var opacity = 0.3, color = '#000';
  if (Array.isArray(shade)) {
    opacity = shade[0] == null ? 0.3 : Number(shade[0]);
    color = shade[1] || '#000';
  } else if (typeof shade === 'number') {
    opacity = shade;
  }
  return { opacity: opacity, color: color };
}

function positionLayer(el, cfg) {
  var winW = document.documentElement.clientWidth || window.innerWidth;
  var winH = document.documentElement.clientHeight || window.innerHeight;
  var w = el.offsetWidth, h = el.offsetHeight;
  var left = Math.max(0, (winW - w) / 2);
  var top;
  var offset = cfg.offset;
  if (offset === 't' || offset === 'lt' || offset === 'rt') top = 0;
  else if (offset === 'b' || offset === 'lb' || offset === 'rb') top = Math.max(0, winH - h);
  else if (typeof offset === 'string' && /^-?\d+(\.\d+)?px$/.test(offset)) top = parseFloat(offset);
  else top = Math.max(0, (winH - h) / 2);
  el.style.left = left + 'px';
  el.style.top = top + 'px';
}

layer.open = function (options) {
  var cfg = $.extend({
    type: 0,
    shade: 0.3,
    fixed: true,
    title: '信息',
    offset: 'auto',
    area: 'auto',
    closeBtn: 1,
    time: 0,
    maxWidth: 360,
    anim: 0,
    icon: -1,
    resize: true,
    btnAlign: ''
  }, options || {});

  if (typeof cfg.area === 'string') cfg.area = cfg.area === 'auto' ? ['', ''] : [cfg.area, ''];
  var type = cfg.type;

  // 与原 layer 一致：打开对话框会先关闭已有对话框；默认带一个“确定”按钮
  if (type === 0) {
    if (!('btn' in (options || {}))) cfg.btn = ['确定'];
    layer.closeAll('dialog');
  }

  var idx = ++seq;
  var z = zBase + idx;
  var typeName = typeNames[type] || 'dialog';
  var skin = cfg.skin || '';

  // 标题
  var titleHtml = '';
  if (cfg.title) {
    var titleText = Array.isArray(cfg.title) ? cfg.title[0] : cfg.title;
    titleHtml = '<div class="layui-layer-title" style="cursor: move;">' + titleText + '</div>';
  }

  // 内容
  var hasIcon = (type === 0 && cfg.icon !== -1);
  var contentHtml = '<div id="' + (cfg.id || '') + '" class="layui-layer-content' + (hasIcon ? ' layui-layer-padding' : '') + '">' +
    (hasIcon ? '<i class="layui-layer-ico layui-layer-ico' + cfg.icon + '"></i>' : '') +
    (cfg.content == null ? '' : cfg.content) + '</div>';

  // 关闭按钮
  var closeHtml = '<span class="layui-layer-setwin">';
  if (cfg.closeBtn) {
    var closeType = cfg.title ? cfg.closeBtn : (type === 4 ? '1' : '2');
    closeHtml += '<a class="layui-layer-ico layui-layer-close layui-layer-close' + closeType + '" href="javascript:;"></a>';
  }
  closeHtml += '</span>';

  // 按钮区
  var btnHtml = '';
  if (cfg.btn) {
    var btns = typeof cfg.btn === 'string' ? [cfg.btn] : cfg.btn;
    var anchors = '';
    for (var b = 0; b < btns.length; b++) anchors += '<a class="layui-layer-btn' + b + '">' + btns[b] + '</a>';
    btnHtml = '<div class="layui-layer-btn layui-layer-btn-' + (cfg.btnAlign || '') + '">' + anchors + '</div>';
  }

  var resizeHtml = cfg.resize ? '<span class="layui-layer-resize"></span>' : '';

  var borderClass = ((type !== 0 && type !== 2) || cfg.shade) ? '' : ' layui-layer-border';
  var className = 'layui-layer' + ' layui-layer-' + typeName + borderClass + ' ' + skin;

  // 遮罩
  var shadeEl = null;
  if (cfg.shade) {
    var sh = parseShade(cfg.shade);
    shadeEl = document.createElement('div');
    shadeEl.className = 'layui-layer-shade';
    shadeEl.id = 'layui-layer-shade' + idx;
    shadeEl.setAttribute('times', idx);
    shadeEl.style.cssText = 'z-index:' + (z - 1) + '; background-color:' + sh.color + '; opacity:' + sh.opacity + '; filter:alpha(opacity=' + Math.round(100 * sh.opacity) + ');';
    document.body.appendChild(shadeEl);
  }

  // 弹窗本体
  var html =
    '<div class="' + className + '" id="layui-layer' + idx + '" type="' + typeName + '" times="' + idx + '" showtime="' + (cfg.time || 0) + '" conType="string" style="z-index: ' + z + '; width:' + cfg.area[0] + ';height:' + cfg.area[1] + '">' +
    titleHtml + contentHtml + closeHtml + btnHtml + resizeHtml +
    '</div>';
  var tpl = document.createElement('template');
  tpl.innerHTML = html;
  var el = tpl.content.firstElementChild;
  document.body.appendChild(el);

  var layero = $(el);

  // 动画类（沿用 class 属性原串追加，保持与原 layer 一致的类名文本）
  if (animClasses[cfg.anim]) {
    el.setAttribute('class', (el.getAttribute('class') || '') + ' ' + animClasses[cfg.anim]);
    el.setAttribute('data-anim', '1');
  }

  // 定位
  positionLayer(el, cfg);

  // 关闭按钮
  var closeBtnEl = el.querySelector('.layui-layer-close');
  if (closeBtnEl) {
    closeBtnEl.addEventListener('click', function () {
      var ret = typeof cfg.cancel === 'function' ? cfg.cancel(idx, layero) : undefined;
      if (ret !== false) layer.close(idx);
    });
  }

  // 按钮
  if (btnHtml) {
    var anchorsEl = el.querySelectorAll('.layui-layer-btn a');
    for (var i = 0; i < anchorsEl.length; i++) {
      (function (pos) {
        anchorsEl[pos].addEventListener('click', function () {
          if (pos === 0) {
            if (typeof cfg.yes === 'function') cfg.yes(idx, layero);
            else if (typeof cfg.btn1 === 'function') cfg.btn1(idx, layero);
            else layer.close(idx);
          } else {
            var cb = cfg['btn' + (pos + 1)];
            var ret = typeof cb === 'function' ? cb(idx, layero) : undefined;
            if (ret !== false) layer.close(idx);
          }
        });
      })(i);
    }
  }

  // 点击遮罩关闭
  if (cfg.shadeClose && shadeEl) {
    shadeEl.addEventListener('click', function () { layer.close(idx); });
  }

  // 自动关闭
  if (cfg.time > 0) {
    window.setTimeout(function () { layer.close(idx); }, cfg.time);
  }

  // 结束回调登记
  if (typeof cfg.end === 'function') ends[idx] = cfg.end;

  // 成功回调
  if (typeof cfg.success === 'function') cfg.success(layero, idx);

  return idx;
};

layer.msg = function (content, options, end) {
  var isFn = typeof options === 'function';
  if (isFn) { end = options; options = {}; }
  options = options || {};
  var o = $.extend({}, options);
  if (o.icon === -1 || (o.icon === undefined && !layer.config.skin)) {
    o.skin = 'layui-layer-msg' + ' ' + (o.skin || 'layui-layer-hui');
  }
  return layer.open($.extend({
    content: content,
    time: 3000,
    shade: false,
    skin: 'layui-layer-msg',
    title: false,
    closeBtn: false,
    btn: false,
    resize: false,
    end: end
  }, o));
};

layer.load = function (icon, options) {
  return layer.open($.extend({ type: 3, icon: icon || 0, resize: false, shade: 0.01 }, options || {}));
};

layer.alert = function (content, options, yes) {
  var isFn = typeof options === 'function';
  if (isFn) { yes = options; options = {}; }
  return layer.open($.extend({ content: content, yes: yes }, isFn ? {} : (options || {})));
};

layer.confirm = function (content, options, yes, cancel) {
  var isFn = typeof options === 'function';
  if (isFn) { cancel = yes; yes = options; options = {}; }
  return layer.open($.extend({ content: content, btn: ['确定', '取消'], yes: yes, btn2: cancel }, isFn ? {} : (options || {})));
};

layer.prompt = function (options, yes) {
  options = options || {};
  if (typeof options === 'function') { yes = options; options = {}; }
  var value = escapeHtml(options.value || '');
  var inputHtml = options.formType === 2
    ? '<textarea class="layui-layer-input">' + value + '</textarea>'
    : '<input type="' + (options.formType === 1 ? 'password' : 'text') + '" class="layui-layer-input" value="' + value + '">';
  var userSuccess = options.success;
  var cfg = $.extend({
    type: 1,
    btn: ['确定', '取消'],
    content: inputHtml,
    skin: 'layui-layer-prompt',
    resize: false,
    success: function (layero, idx) {
      var input = layero.find('.layui-layer-input');
      if (input.length) input[0].focus();
      if (typeof userSuccess === 'function') userSuccess(layero, idx);
    },
    yes: function (idx, layero) {
      var input = layero.find('.layui-layer-input');
      if (!input.length) return;
      var val = input.val();
      if (val === '') { input[0].focus(); return; }
      if (typeof yes === 'function') yes(val, idx, input);
    }
  }, options);
  return layer.open(cfg);
};

layer.close = function (index) {
  var key = String(index);
  var el = document.getElementById('layui-layer' + key);
  if (!el) return;
  var shade = document.getElementById('layui-layer-shade' + key);
  var finish = function () {
    if (el.parentNode) {
      el.innerHTML = '';
      el.parentNode.removeChild(el);
    }
    if (shade && shade.parentNode) shade.parentNode.removeChild(shade);
    if (typeof ends[key] === 'function') {
      try { ends[key](); } catch (e) { window.setTimeout(function () { throw e; }, 0); }
    }
    delete ends[key];
  };
  if (shade && shade.parentNode) shade.parentNode.removeChild(shade);
  if (el.getAttribute('data-anim') === '1') {
    el.classList.add('layer-anim-close');
    window.setTimeout(finish, 200);
  } else {
    finish();
  }
};

layer.closeAll = function (type) {
  var nodes = document.querySelectorAll('.layui-layer');
  for (var i = 0; i < nodes.length; i++) {
    var node = nodes[i];
    if (!type || node.getAttribute('type') === type) layer.close(node.getAttribute('times'));
  }
};

layer.config = { skin: null };

window.layer = layer;

/* ========================== backgroundBlur ========================== */

var SVG_NS = 'http://www.w3.org/2000/svg';
var XLINK_NS = 'http://www.w3.org/1999/xlink';
var blurStore = new WeakMap();

function BlurPlugin(el, opts) {
  this.element = el;
  this.$element = $(el);
  this.options = $.extend({ imageURL: '', blurAmount: 10, imageClass: '', overlayClass: '', duration: false, opacity: 1 }, opts || {});
  this.$width = Math.round(this.$element.width());
  this.$height = Math.round(this.$element.height());
  this.overlay = null;
  this.$blurredImage = $();
  this.initOverlay();
  this.generateBlurredImage(this.options.imageURL);
}

BlurPlugin.prototype.initOverlay = function () {
  if (this.options.overlayClass) {
    var overlay = document.createElement('div');
    overlay.className = this.options.overlayClass;
    this.element.insertBefore(overlay, this.element.firstChild);
    this.overlay = overlay;
  }
};

BlurPlugin.prototype.createSVG = function (url) {
  var self = this;
  var uid = '_' + Math.random().toString(36).slice(2, 11);
  var w = this.$width, h = this.$height;
  var svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('version', '1.1');
  svg.setAttribute('width', w);
  svg.setAttribute('height', h);
  svg.setAttribute('id', 'blurred' + uid);
  svg.setAttribute('class', this.options.imageClass || '');
  svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
  svg.setAttribute('preserveAspectRatio', 'none');
  var filterId = 'blur' + uid;
  var filter = document.createElementNS(SVG_NS, 'filter');
  filter.setAttribute('id', filterId);
  var blur = document.createElementNS(SVG_NS, 'feGaussianBlur');
  blur.setAttribute('in', 'SourceGraphic');
  blur.setAttribute('stdDeviation', this.options.blurAmount);
  filter.appendChild(blur);
  var image = document.createElementNS(SVG_NS, 'image');
  image.setAttribute('x', '0');
  image.setAttribute('y', '0');
  image.setAttribute('width', w);
  image.setAttribute('height', h);
  image.setAttribute('externalResourcesRequired', 'true');
  image.setAttributeNS(XLINK_NS, 'xlink:href', url);
  image.setAttribute('style', 'filter:url(#' + filterId + ')');
  image.setAttribute('preserveAspectRatio', 'none');
  image.addEventListener('load', function () { self.fadeIn(); }, true);
  svg.appendChild(filter);
  svg.appendChild(image);
  this.element.insertBefore(svg, this.element.firstChild);
  var node = $(svg);
  if (this.options.duration && this.options.duration > 0) node.css('opacity', 0);
  return node;
};

BlurPlugin.prototype.generateBlurredImage = function (url) {
  var prev = this.$blurredImage;
  var duration = this.options.duration;
  if (prev && prev.length) {
    if (duration && duration > 0) {
      prev.first().animate({ opacity: 0 }, duration, function () {
        if (this.parentNode) this.parentNode.removeChild(this);
      });
    } else {
      prev.remove();
    }
  }
  var node = this.createSVG(url || '');
  this.$blurredImage = node;
  if (duration && duration > 0) {
    var self = this;
    window.setTimeout(function () {
      var cur = self.$blurredImage;
      if (cur && cur.length && parseFloat(window.getComputedStyle(cur[0]).opacity) === 0) cur.css('opacity', 1);
    }, duration + 100);
  }
};

BlurPlugin.prototype.fadeIn = function () {
  var duration = this.options.duration;
  if (duration && duration > 0) this.$blurredImage.first().animate({ opacity: this.options.opacity }, duration);
};

BlurPlugin.prototype.fadeOut = function () {
  var duration = this.options.duration;
  if (duration && duration > 0) this.$blurredImage.first().animate({ opacity: 0 }, duration);
  else this.$blurredImage.css({ opacity: 0 });
};

$.fn.backgroundBlur = function (option) {
  return this.each(function () {
    var inst = blurStore.get(this);
    if (!inst) {
      var opts = $.extend({}, $(this).data(), typeof option === 'object' && option ? option : {});
      inst = new BlurPlugin(this, opts);
      blurStore.set(this, inst);
    }
    if (option === 'fadeIn') inst.fadeIn();
    else if (option === 'fadeOut') inst.fadeOut();
    else if (typeof option === 'string') inst.generateBlurredImage(option);
  });
};

})(window, document);

/* ===== 内置数据快照（推荐歌单 / 歌单分类，接口不可用或 file:// 兜底）（原 pp-data.js） ===== */
/* PatchPlayer 内置数据快照（推荐歌单 / 歌单分类）
 * 仅在接口不可用或 file:// 直接打开时兜底展示；由 index.html 在 light/app.js 之前引入。
 * 变量：PP_RECOMMEND_PLAYLISTS（本周最热）、PP_CATALOG_SNAPSHOT（歌单分类与列表）。
 */
/* ===================== 内置数据快照（file:// 直接打开时零请求展示） ===================== */
/* 本周最热音乐（项目首页 /personalized 推荐歌单内置快照，file:// 打开时零请求展示） */
var PP_RECOMMEND_PLAYLISTS = [
    {
        "id": 14068942964,
        "name": "oiia猫 - 猫梗/猫圈热曲大赏",
        "picUrl": "https://p3.music.126.net/m30TrfFiKGKU9J0GfO7Ojg==/109951171972062999.jpg",
        "playCount": 38836,
        "copywriter": ""
    },
    {
        "id": 14049111929,
        "name": "【低音】哈曼卡顿专属歌曲",
        "picUrl": "https://p3.music.126.net/B6f09Sc_USGgEOhfiIk5qw==/109951172037537772.jpg",
        "playCount": 1133694,
        "copywriter": ""
    },
    {
        "id": 14049111712,
        "name": "那些听不腻的民谣",
        "picUrl": "https://p4.music.126.net/xHS-KOR1iqxr72UJPYC6OQ==/109951171972206388.jpg",
        "playCount": 178637,
        "copywriter": ""
    },
    {
        "id": 14068522269,
        "name": "经典粤语|不是老歌好听了，而是都有故事了",
        "picUrl": "https://p4.music.126.net/GvpNc1vvoVJP-bOcEwc-Yw==/109951171972177570.jpg",
        "playCount": 30436,
        "copywriter": ""
    },
    {
        "id": 14063254342,
        "name": "爱一个人先爱她多变的天气",
        "picUrl": "https://p3.music.126.net/G22O1KZPZO9Urqc1BtJ9SA==/109951171972102040.jpg",
        "playCount": 1431119,
        "copywriter": ""
    },
    {
        "id": 14060893968,
        "name": "华语|开车路上必听经典歌曲",
        "picUrl": "https://p3.music.126.net/GeJ0rhwjdj9cGKfXdgNHqA==/109951171972190230.jpg",
        "playCount": 341832,
        "copywriter": ""
    },
    {
        "id": 8457651555,
        "name": "R&B·沉沦于蓝色梦乡 慵懒吐出夕阳",
        "picUrl": "https://p3.music.126.net/ZbusI83eht-TVtT6mY2mXw==/109951171971992404.jpg",
        "playCount": 1022042,
        "copywriter": ""
    },
    {
        "id": 9164024690,
        "name": "如果你也喜欢华晨宇",
        "picUrl": "https://p4.music.126.net/XUvIWipPR41G1SfVbLtAPA==/109951171971988275.jpg",
        "playCount": 35471,
        "copywriter": ""
    },
    {
        "id": 14068942822,
        "name": "【节奏控】独辟蹊径，勇攀高峰",
        "picUrl": "https://p3.music.126.net/Zm0z1EuQEZcFskfG8DcJpw==/109951171972202048.jpg",
        "playCount": 20225,
        "copywriter": ""
    },
    {
        "id": 10131445202,
        "name": "深度学习绝配：考前自习必备BGM",
        "picUrl": "https://p3.music.126.net/jSC4XCBPIl76AF9pGdxKww==/109951173295921024.jpg",
        "playCount": 126158,
        "copywriter": ""
    },
    {
        "id": 14060654164,
        "name": "黑怕/HipHop歌单（更新中）",
        "picUrl": "https://p4.music.126.net/FiKDFrTUrR8_8-vp5KCOvA==/109951171972046812.jpg",
        "playCount": 21658,
        "copywriter": ""
    },
    {
        "id": 14060780451,
        "name": "滚石唱片 | 传统唱片带来90年代的辉煌乐坛",
        "picUrl": "https://p4.music.126.net/d6rPfaWcRBlupVFMNdYrXw==/109951171972166261.jpg",
        "playCount": 76631,
        "copywriter": ""
    },
    {
        "id": 10085361140,
        "name": "步行回家的二十分钟全靠歌放松",
        "picUrl": "https://p3.music.126.net/HyIJgWEe9QDGsl-c343tbg==/109951174460763372.jpg",
        "playCount": 5210011,
        "copywriter": ""
    },
    {
        "id": 7487855040,
        "name": "键盘声此起彼伏，耳机藏着我的松弛",
        "picUrl": "https://p3.music.126.net/mvZKzEhuyJfNRRA555ECWA==/109951174399300088.jpg",
        "playCount": 739565,
        "copywriter": ""
    },
    {
        "id": 5019223500,
        "name": "百听不厌的歌曲集，moda nahxilar",
        "picUrl": "https://p3.music.126.net/PgKxJZFqxHlLgnOshi1hUw==/109951172522214123.jpg",
        "playCount": 1596688,
        "copywriter": ""
    },
    {
        "id": 8076193745,
        "name": "你不听DJ，你也不懂我的心",
        "picUrl": "https://p4.music.126.net/sYlHAP4VSewlWVeimJ4CPA==/109951168248719153.jpg",
        "playCount": 719332,
        "copywriter": ""
    },
    {
        "id": 6829713162,
        "name": "最好听的歌曲精选",
        "picUrl": "https://p3.music.126.net/HQ5BkMPSqVBgCzV29YSyqQ==/109951170621905659.jpg",
        "playCount": 2129375,
        "copywriter": ""
    },
    {
        "id": 8042818875,
        "name": "蛋仔派对---巅峰高玩必听音乐（持续更新）",
        "picUrl": "https://p4.music.126.net/mPoRcHFTR63sZOSKShaYAw==/109951168314514262.jpg",
        "playCount": 695993,
        "copywriter": ""
    }
];

/* 首页-歌单内置快照（file:// 直接打开时展示默认分类，http 下动态刷新并支持分类切换） */
var PP_CATALOG_SNAPSHOT = {
    "cats": [
        "每日推荐",
        "综艺",
        "流行",
        "怀旧",
        "清晨",
        "华语",
        "影视原声",
        "摇滚",
        "夜晚",
        "清新",
        "欧美",
        "ACG",
        "民谣",
        "学习",
        "浪漫",
        "儿童",
        "日语",
        "工作",
        "校园",
        "电子",
        "韩语",
        "游戏",
        "午休",
        "粤语",
        "伤感",
        "舞曲",
        "治愈",
        "下午茶",
        "说唱",
        "70后",
        "地铁",
        "轻音乐",
        "放松",
        "80后",
        "驾车",
        "爵士",
        "孤独",
        "90后",
        "乡村",
        "感动",
        "运动",
        "网络歌曲",
        "旅行",
        "兴奋",
        "R&B/Soul",
        "KTV",
        "古典",
        "快乐",
        "经典",
        "散步",
        "翻唱",
        "民族",
        "酒吧",
        "安静",
        "英伦",
        "思念",
        "吉他",
        "金属",
        "钢琴",
        "朋克",
        "器乐",
        "蓝调",
        "榜单",
        "雷鬼",
        "00后",
        "世界音乐",
        "拉丁",
        "New Age",
        "古风",
        "后摇",
        "Bossa Nova"
    ],
    "defaultCat": "每日推荐",
    "playlists": [
        {
            "id": 18559002730,
            "name": "小狗妹你到底还藏了多少好歌！许飞生日快乐",
            "picUrl": "https://p4.music.126.net/EP_x99MPhcsM3X0ywzGTDA==/109951174264417810.jpg",
            "playCount": 181665
        },
        {
            "id": 18512323217,
            "name": "欧美R&B | 随节奏缓缓沦陷旋律",
            "picUrl": "https://p3.music.126.net/lZBFki7ZDNRiHt67nzGiGg==/109951174149851224.jpg",
            "playCount": 20284
        },
        {
            "id": 18107455612,
            "name": "纯治愈音乐（含文字和灵感手书）",
            "picUrl": "https://p3.music.126.net/trER4n6vM5N7mHwS7daq3Q==/109951173486644862.jpg",
            "playCount": 41591
        },
        {
            "id": 18596011806,
            "name": "打游戏必备｜超燃沉浸式节奏Bgm",
            "picUrl": "https://p4.music.126.net/7qaziLr8I2wBFh6n2Wt4Ig==/109951174357557863.jpg",
            "playCount": 4064
        },
        {
            "id": 18480969427,
            "name": "秋日逃离 | 藏在街头的 Lo-fi 咖啡馆",
            "picUrl": "https://p3.music.126.net/GAfMpmsPAdZq-53WS6GqpA==/109951174100331187.jpg",
            "playCount": 44543
        },
        {
            "id": 18553058060,
            "name": "嘴上不在意，心里却画地为牢｜秋冬系慢歌",
            "picUrl": "https://p4.music.126.net/oG5IdfSzOqRaPO50YM9IQQ==/109951174225677359.jpg",
            "playCount": 240095
        },
        {
            "id": 18465420858,
            "name": "【vlog 剪辑】元气清晨/可爱/治愈/好心情",
            "picUrl": "https://p3.music.126.net/0zx5N3t6vOZ4ITBnu1vfmg==/109951174074069858.jpg",
            "playCount": 4736
        },
        {
            "id": 18633067465,
            "name": "CatSon ｜华语新女音乐人！2026大爆发！",
            "picUrl": "https://p4.music.126.net/6_2DTXbgcw10WDQ_oYuG-g==/109951174354822228.jpg",
            "playCount": 11439
        },
        {
            "id": 18584283362,
            "name": "【PHONK】强劲鼓点｜耳机里的听觉盛宴",
            "picUrl": "https://p3.music.126.net/kCM20QfQudVBWW45ZnBI_w==/109951174264957813.jpg",
            "playCount": 2774
        },
        {
            "id": 26467411,
            "name": "那些你熟悉却又不知道名字的轻音乐",
            "picUrl": "https://p3.music.126.net/8fQ9jzTJnMweLNm7VoyPSw==/6623458045881301.jpg",
            "playCount": 126605696
        },
        {
            "id": 18572463860,
            "name": "我们都没有错只是吹熄了承诺【忧郁】",
            "picUrl": "https://p3.music.126.net/LDXMbZKkix6unCJz_wbLow==/109951174245548157.jpg",
            "playCount": 12913
        },
        {
            "id": 18505644975,
            "name": "超燃节奏Phonk | 精神氮泵游戏 猛攻小曲",
            "picUrl": "https://p4.music.126.net/YiH7M-Hg17b1p3YHzTXagQ==/109951174139397727.jpg",
            "playCount": 43443
        },
        {
            "id": 18516805934,
            "name": "无尽夏｜一场明亮而恍惚的幻梦",
            "picUrl": "https://p3.music.126.net/9QYB1fbKtWA9WwZWNS8Qow==/109951174157605901.jpg",
            "playCount": 25753
        },
        {
            "id": 14371239826,
            "name": "Mili专属歌单(建议随机播放)",
            "picUrl": "https://p4.music.126.net/S9EB9WYtPbQjvyUvRWj0Pg==/109951172608481760.jpg",
            "playCount": 45245
        },
        {
            "id": 18610714444,
            "name": "Y2K欧美｜那年我们都在偷偷背英文歌词",
            "picUrl": "https://p4.music.126.net/Hzbb9wwLjTr6y93Ojv3zLg==/109951174306150798.jpg",
            "playCount": 30251
        },
        {
            "id": 18610886601,
            "name": "今晚不准提前散场｜霓虹Disco",
            "picUrl": "https://p4.music.126.net/dyoB0DZXTYxa2HZi4qJ19A==/109951174306423577.jpg",
            "playCount": 16815
        },
        {
            "id": 18536104228,
            "name": "劲歌夜狂热：踩在光影上的节拍",
            "picUrl": "https://p4.music.126.net/i-y4mIjbIimHLEV_9fSohw==/109951174190454658.jpg",
            "playCount": 14358
        },
        {
            "id": 18656659578,
            "name": "伤感沦陷｜总要跟握不住的东西说再见",
            "picUrl": "https://p4.music.126.net/KqxIqaKx3CB886td8TM2MQ==/109951174380139649.jpg",
            "playCount": 31267
        },
        {
            "id": 18455389310,
            "name": "连麻swimming | 用独特声线唱出破碎的情绪",
            "picUrl": "https://p3.music.126.net/u6frmV7ZsnF53Odw1LBB0A==/109951174081277182.jpg",
            "playCount": 159405
        },
        {
            "id": 17766041290,
            "name": "「鸣潮」优质游戏内外音乐人声",
            "picUrl": "https://p4.music.126.net/OejlLFuZNisQounjCCiwkg==/109951174385902146.jpg",
            "playCount": 10822
        },
        {
            "id": 17867540093,
            "name": "轻音乐/我生命里那磅礴的绿 终成哗然的春",
            "picUrl": "https://p4.music.126.net/Lc27gYzv2eaVlMJlYVoM0w==/109951172975407197.jpg",
            "playCount": 146881
        },
        {
            "id": 18315260077,
            "name": "韩系R&B——窗外的雨痕像你心里的泪",
            "picUrl": "https://p3.music.126.net/yHV3J-oYwolXhHVjTLT0kg==/109951174112654224.jpg",
            "playCount": 22741
        },
        {
            "id": 18496132856,
            "name": "Funk 飙车系列 | 请把驾驶座让给我",
            "picUrl": "https://p3.music.126.net/W8jE6rR3mjYXZrHw5MFxwA==/109951174124637897.jpg",
            "playCount": 16370
        },
        {
            "id": 18377920059,
            "name": "雨送斜影 我和影子对坐沉默",
            "picUrl": "https://p3.music.126.net/Zb7-Q7dtRbMc_h3BRHlxaA==/109951173933410393.jpg",
            "playCount": 39247
        },
        {
            "id": 14343553499,
            "name": "看小说/写小说可听纯音乐",
            "picUrl": "https://p3.music.126.net/7TKSUgDY87mtPUBCp7MFmw==/109951172607642948.jpg",
            "playCount": 441158
        },
        {
            "id": 17941198854,
            "name": "「蓝调」-蓝是永不褪色的诗",
            "picUrl": "https://p3.music.126.net/_Xp-3B55IKj1RfkxnsTVEQ==/109951174261778165.jpg",
            "playCount": 52834
        },
        {
            "id": 18352717083,
            "name": "低保真Lo-Fi｜我想回家睡觉做个长梦.",
            "picUrl": "https://p3.music.126.net/LREO9lGKltLH2i52FG8aRQ==/109951173892087518.jpg",
            "playCount": 29772
        },
        {
            "id": 18588355378,
            "name": "经典老歌｜回忆杀 陪伴90后青春的流行歌曲",
            "picUrl": "https://p4.music.126.net/tFPgeGvY4UhZWDg773bwfA==/109951174270681923.jpg",
            "playCount": 23556
        },
        {
            "id": 17919701802,
            "name": "情绪压缩包-ヰ（异）世界情绪（更新中",
            "picUrl": "https://p4.music.126.net/w-9DHQuM970xyGhQ_rXkgg==/109951173692453831.jpg",
            "playCount": 9570
        },
        {
            "id": 18434993996,
            "name": "『国风纯音』松风入弦，于古韵里静听山河",
            "picUrl": "https://p4.music.126.net/sGPS75sPmObnRu60R0-w-w==/109951174042251433.jpg",
            "playCount": 16202
        },
        {
            "id": 18310703163,
            "name": "纯音乐：治愈and“致郁”",
            "picUrl": "https://p3.music.126.net/JzeAl94t5mRChGuKmTVK8A==/109951174042059544.jpg",
            "playCount": 151841
        },
        {
            "id": 18695179216,
            "name": "增强磁场高能量显化好运歌单",
            "picUrl": "https://p4.music.126.net/03bfcHi6Bl2CK7msdBx8AQ==/109951172035865953.jpg",
            "playCount": 8041
        },
        {
            "id": 18469437677,
            "name": "『车载电音』驾驶慎入| 症状超速",
            "picUrl": "https://p3.music.126.net/TlYdp7I3GdOPEZnLtIN0uQ==/109951174232816883.jpg",
            "playCount": 14644
        },
        {
            "id": 18552643542,
            "name": "Phonk/Funk专属 | 深浩室律动·氛围深潜",
            "picUrl": "https://p3.music.126.net/wiTBKjXr1f-q3oke66rthg==/109951174214613497.jpg",
            "playCount": 6126
        },
        {
            "id": 7641135213,
            "name": "燃向『写作业/刷题/运动』可以听的歌曲",
            "picUrl": "https://p3.music.126.net/8HTf_JVE_Bw8AMS_-Wt1yw==/109951172467391583.jpg",
            "playCount": 236315
        },
        {
            "id": 18668184280,
            "name": "欧美电台 诉说人间浪漫私语",
            "picUrl": "https://p4.music.126.net/H8Sicw836TuetjIJyMS6-A==/109951174402141865.jpg",
            "playCount": 11410
        },
        {
            "id": 18216702624,
            "name": "古早韩流狂欢｜上古KPOP蹦迪曲",
            "picUrl": "https://p3.music.126.net/m0E-0idZaLWLdeL9DGB5FQ==/109951173692980138.jpg",
            "playCount": 175378
        },
        {
            "id": 18621225518,
            "name": "重低音| 强节奏嗨翻你的每个细胞【Phonk】",
            "picUrl": "https://p4.music.126.net/32vdmA5Sq804Wt3Pr8I8Yw==/109951174323534686.jpg",
            "playCount": 2443
        },
        {
            "id": 17382597107,
            "name": "中文痛苦说唱天才SASIOVERLXRD的滚烫挣扎",
            "picUrl": "https://p4.music.126.net/Vlig8PrvN5bLbnlLyCx6lw==/109951172559858014.jpg",
            "playCount": 379565
        },
        {
            "id": 18455395141,
            "name": "Top Barry 全收录 | 从街头发迹的少年腔调",
            "picUrl": "https://p4.music.126.net/EfGliWGb4sxcgKDx8XI3PQ==/109951174064446890.jpg",
            "playCount": 34069
        },
        {
            "id": 17399268201,
            "name": "戴上耳机『用日系旋律|逃离这个世界吧~』",
            "picUrl": "https://p3.music.126.net/WzK1DGOjKRphxROW9JAOJw==/109951172761610964.jpg",
            "playCount": 55035
        },
        {
            "id": 17488607911,
            "name": "二游歌曲收录【米哈游】【鸣潮】【舟】...",
            "picUrl": "https://p3.music.126.net/OawuM0WZuPf26HCBCkz1tg==/109951173831998516.jpg",
            "playCount": 23884
        }
    ]
};;
