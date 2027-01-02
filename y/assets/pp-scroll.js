/* PatchPlayer 自研滚动条（替代 jquery.mCustomScrollbar + jquery.mousewheel）
 * 复刻 mCustomScrollbar 的 DOM 结构与类名（mCustomScrollBox / mCSB_container /
 * mCSB_scrollTools / mCSB_dragger ...），直接复用 assets/app.css 里现有的滚动条样式；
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
