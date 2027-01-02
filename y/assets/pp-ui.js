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
