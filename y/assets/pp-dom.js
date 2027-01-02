/* PatchPlayer 自研轻量 DOM 兼容层（替代 jQuery 1.11.3）
 * 只实现播放器业务实际用到的 API：选择器/集合操作、属性样式、data 缓存、
 * 事件（含委托与 return false 语义）、显隐与简单动画、$.extend/$.map、$.ajax（JSON/JSONP，POST/GET）。
 * 由 index.html 在 assets/app.js 之前引入，对外暴露 window.$ / window.jQuery。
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
