/*
 * 个人网址导航 - 主脚本
 * 由 tools/build-index.mjs 内联进 index.html（改完本文件后运行一次 node tools/build-index.mjs）。
 *
 * 与原 js/app.min.js 功能一致，另有两处改动：
 * 1. 天气改成按需加载：页面打开时只显示上次缓存，用户点开天气才请求 wttr.in，
 *    缓存超过 30 分钟时在后台静默刷新，不再在页面加载 5 秒后自动发跨境请求。
 * 2. 引擎 tab 的 aria-selected 同步、role="button" 的键盘激活统一收进这里。
 */
(function () {
  'use strict';

  var ENGINE_URLS = {
    baidu: 'https://www.baidu.com/s?wd=',
    bing: 'https://www.bing.com/search?q=',
    so: 'https://www.so.com/s?q=',
    sogou: 'https://www.sogou.com/web?query=',
    google: 'https://www.google.com/search?q=',
    github: 'https://github.com/search?q='
  };

  var WEATHER_API = 'https://wttr.in/?format=j1';
  var WEATHER_TTL = 30 * 60 * 1000; // 30 分钟内不重复请求
  var WEATHER_TIMEOUT = 6000;

  var currentEngine = 'baidu';
  var bookmarksLoaded = false;
  var bookmarksPromise = null;
  var currentCat = 'all';

  var panel = document.getElementById('bookmarks');
  var searchInput = document.getElementById('search');
  var engineInput = document.getElementById('engine-input');
  var catWrapEl = document.getElementById('catWrap');
  var weatherWidget = document.getElementById('weatherWidget');
  var weatherPopup = document.getElementById('weatherPopup');
  var weatherTemp = document.getElementById('weatherTemp');
  var darkToggle = document.getElementById('darkToggle');

  /* ---------------- 全网搜索 ---------------- */

  function doSearch() {
    var keyword = engineInput.value.trim();
    if (!keyword) return;
    window.open(ENGINE_URLS[currentEngine] + encodeURIComponent(keyword), '_blank');
  }

  /* ---------------- 书签面板 ---------------- */

  function loadBookmarks() {
    if (bookmarksLoaded) return Promise.resolve();
    if (bookmarksPromise) return bookmarksPromise;

    panel.innerHTML = '<div style="padding:12px;color:var(--muted);">加载中...</div>';
    bookmarksPromise = new Promise(function (resolve) {
      var script = document.createElement('script');
      script.src = 'js/bookmarks.js';
      script.onload = function () {
        bookmarksLoaded = true;
        initCategoryBar();
        resolve();
      };
      script.onerror = function () {
        panel.innerHTML = '<div style="padding:12px;color:#dc3545;">加载失败</div>';
      };
      document.head.appendChild(script);
    });
    return bookmarksPromise;
  }

  function renderIcon(icon) {
    if (!icon) return '🔗';
    if (/^(data:|https?:|\/|\.\/)/i.test(icon) || /\.(png|jpe?g|gif|webp|svg|bmp|ico)$/i.test(icon)) {
      return '<img src="' + icon + '" style="width:16px;height:16px;object-fit:contain;" alt="" loading="lazy">';
    }
    return icon;
  }

  function renderBookmarks() {
    var items;
    if (currentCat === 'all') {
      items = bookmarks.flatMap(function (group) { return group.items; });
    } else {
      var group = bookmarks.find(function (g) { return g.cat === currentCat; });
      items = group ? group.items : [];
    }
    panel.innerHTML = items.map(function (item) {
      var name = item[0];
      var url = item[1];
      var icon = item[2];
      return '<a class="card" href="' + url + '" target="_blank" rel="noopener" data-name="' + name + '" data-url="' + url + '">\n' +
        '      <span class="icon">' + renderIcon(icon) + '</span>\n' +
        '      <span class="name">' + name + '</span>\n' +
        '    </a>';
    }).join('');
  }

  function initCategoryBar() {
    var bar = document.getElementById('categoryBar');
    if (!bar || typeof bookmarks === 'undefined') return;

    bar.innerHTML = '<div class="cat-tab active" data-cat="all">全部</div>' +
      bookmarks.map(function (group) {
        return '<div class="cat-tab" data-cat="' + group.cat + '">' + renderIcon(group.icon) + ' ' + group.cat + '</div>';
      }).join('');

    bar.addEventListener('click', function (event) {
      var tab = event.target.closest('.cat-tab');
      if (tab) filterByCat(tab.dataset.cat);
    });
    bar.addEventListener('keydown', function (event) {
      var tabs = Array.prototype.slice.call(bar.querySelectorAll('.cat-tab'));
      var index = tabs.indexOf(document.activeElement);
      if (index === -1) return;
      if (event.key === 'ArrowRight') {
        tabs[(index + 1) % tabs.length].focus();
      } else if (event.key === 'ArrowLeft') {
        tabs[(index - 1 + tabs.length) % tabs.length].focus();
      } else if (event.key === 'Enter') {
        tabs[index].click();
      } else if (event.key === 'Escape') {
        closePanel();
      }
    });
    initCategoryDragScroll();
  }

  function filterByCat(cat) {
    loadBookmarks().then(function () {
      // 再点一次当前分类 = 收起面板
      if (currentCat === cat && panel.classList.contains('show')) {
        closePanel();
        return;
      }
      currentCat = cat;
      document.querySelectorAll('.cat-tab').forEach(function (tab) {
        tab.classList.remove('active');
      });
      var active = document.querySelector('.cat-tab[data-cat="' + cat + '"]');
      if (active) active.classList.add('active');
      panel.classList.add('show');
      renderBookmarks();
    });
  }

  function closePanel() {
    panel.classList.remove('show');
  }

  function toggleBookmarks() {
    document.getElementById('quickLinks').classList.toggle('hidden');
    document.querySelector('.divider').classList.toggle('collapsed');
    if (panel.classList.contains('show')) closePanel();
  }

  /* ---------------- 引擎切换 ---------------- */

  document.querySelectorAll('.engine-tabs button').forEach(function (button) {
    button.addEventListener('click', function () {
      document.querySelectorAll('.engine-tabs button').forEach(function (btn) {
        btn.classList.remove('active');
        btn.setAttribute('aria-selected', 'false');
      });
      this.classList.add('active');
      this.setAttribute('aria-selected', 'true');
      currentEngine = this.dataset.engine;
    });
  });

  engineInput.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') doSearch();
  });

  /* ---------------- 站内书签搜索 ---------------- */

  searchInput.addEventListener('input', function () {
    var keyword = this.value.toLowerCase().trim();
    if (!keyword) {
      document.querySelectorAll('.card').forEach(function (card) {
        card.style.display = '';
      });
      return;
    }
    loadBookmarks().then(function () {
      currentCat = 'all';
      panel.classList.add('show');
      renderBookmarks();
      document.querySelectorAll('.card').forEach(function (card) {
        var name = (card.dataset.name || '').toLowerCase();
        var url = (card.dataset.url || '').toLowerCase();
        card.style.display = name.indexOf(keyword) !== -1 || url.indexOf(keyword) !== -1 ? '' : 'none';
      });
    });
  });

  searchInput.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    this.value = '';
    this.dispatchEvent(new Event('input'));
    this.blur();
  });

  /* ---------------- 暗色模式 ---------------- */

  function applyTheme(isDark) {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    darkToggle.textContent = isDark ? '☀️' : '🌙';
    var label = isDark ? '切换亮色模式' : '切换暗色模式';
    darkToggle.title = label;
    darkToggle.setAttribute('aria-label', label);
    try {
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    } catch (e) {}
  }

  darkToggle.addEventListener('click', function () {
    applyTheme(document.documentElement.getAttribute('data-theme') !== 'dark');
  });

  (function initTheme() {
    var saved = null;
    try {
      saved = localStorage.getItem('theme');
    } catch (e) {}
    var prefersDark = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    applyTheme(saved ? saved === 'dark' : prefersDark);
  })();

  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (event) {
      var saved = null;
      try {
        saved = localStorage.getItem('theme');
      } catch (e) {}
      if (!saved) applyTheme(event.matches);
    });
  }

  /* ---------------- 天气（按需加载） ---------------- */

  function getWeatherEmoji(desc) {
    var d = (desc || '').toLowerCase();
    if (d.indexOf('sun') !== -1 || d.indexOf('clear') !== -1) return '☀️';
    if (d.indexOf('partly') !== -1) return '⛅';
    if (d.indexOf('overcast') !== -1) return '☁️';
    if (d.indexOf('cloud') !== -1) return '🌥️';
    if (d.indexOf('drizzle') !== -1) return '🌦️';
    if (d.indexOf('rain') !== -1 || d.indexOf('shower') !== -1) return '🌧️';
    if (d.indexOf('thunder') !== -1 || d.indexOf('storm') !== -1) return '⛈️';
    if (d.indexOf('snow') !== -1 || d.indexOf('sleet') !== -1) return '🌨️';
    if (d.indexOf('fog') !== -1 || d.indexOf('mist') !== -1) return '🌫️';
    return '🌡️';
  }

  function parseWeather(json) {
    var current = json.current_condition[0];
    var desc = current.weatherDesc && current.weatherDesc[0] ? current.weatherDesc[0].value : '';
    var area = json.nearest_area && json.nearest_area[0] && json.nearest_area[0].areaName && json.nearest_area[0].areaName[0];
    var astronomy = json.weather && json.weather[0] && json.weather[0].astronomy && json.weather[0].astronomy[0];
    return {
      city: area ? area.value : '未知',
      temp: current.temp_C + '°C',
      desc: desc,
      icon: getWeatherEmoji(desc),
      feels: current.FeelsLikeC + '°C',
      humidity: current.humidity + '%',
      wind: current.windspeedKmph + ' km/h',
      uv: current.UVIndex,
      vis: current.visibility + ' km',
      sunrise: astronomy ? astronomy.sunrise : '',
      sunset: astronomy ? astronomy.sunset : ''
    };
  }

  function loadWeatherData() {
    try {
      var raw = localStorage.getItem('weatherData');
      if (!raw) return null;
      var data = JSON.parse(raw);
      return data && typeof data === 'object' && data.temp ? data : null;
    } catch (e) {
      return null;
    }
  }

  function renderWeatherTemp(data) {
    weatherTemp.textContent = data.icon + ' ' + data.temp;
  }

  function renderWeatherPopup(data) {
    return '<div class="w-city">' + data.city + '</div>\n' +
      '        <div style="font-size:2rem;margin:4px 0;">' + data.icon + '</div>\n' +
      '        <div style="font-size:1.2rem;font-weight:600;">' + data.temp + '</div>\n' +
      '        <div class="w-desc">' + data.desc + '</div>\n' +
      '        <div style="margin-top:8px;line-height:1.7;text-align:left;">\n' +
      '          体感温度&nbsp;&nbsp;' + data.feels + '<br>湿度&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;' + data.humidity + '<br>\n' +
      '          风速&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;' + data.wind + '<br>能见度&nbsp;&nbsp;&nbsp;' + data.vis + '<br>\n' +
      '          紫外线&nbsp;&nbsp;&nbsp;' + data.uv + '<br>日出&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;' + data.sunrise + '<br>\n' +
      '          日落&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;' + data.sunset + '\n' +
      '        </div>\n' +
      '        <a href="https://wttr.in/" target="_blank" rel="noopener">查看完整天气 →</a>';
  }

  function showWeatherPopup(html) {
    weatherPopup.innerHTML = html;
    weatherPopup.classList.add('show');
  }

  function hideWeatherPopup() {
    weatherPopup.classList.remove('show');
  }

  var weatherFetching = false;

  function fetchWeather() {
    if (weatherFetching) return;
    weatherFetching = true;
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, WEATHER_TIMEOUT);
    fetch(WEATHER_API, { signal: controller.signal })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (json) {
        clearTimeout(timer);
        weatherFetching = false;
        var data = parseWeather(json);
        data.ts = Date.now();
        try {
          localStorage.setItem('weatherData', JSON.stringify(data));
        } catch (e) {}
        renderWeatherTemp(data);
        if (weatherPopup.classList.contains('show')) weatherPopup.innerHTML = renderWeatherPopup(data);
      })
      .catch(function (error) {
        clearTimeout(timer);
        weatherFetching = false;
        if (!weatherPopup.classList.contains('show')) return;
        if (error && error.name === 'AbortError') {
          var cached = loadWeatherData();
          weatherPopup.innerHTML = cached
            ? '<div class="w-error">加载超时，显示上次缓存</div>' + renderWeatherPopup(cached)
            : '<div class="w-error">加载超时，请稍后重试</div>';
        } else {
          weatherPopup.innerHTML = '<div class="w-error">加载失败，请重试</div>';
        }
      });
  }

  weatherWidget.addEventListener('click', function (event) {
    event.stopPropagation();
    if (weatherPopup.classList.contains('show')) {
      hideWeatherPopup();
      return;
    }
    var cached = loadWeatherData();
    if (cached) {
      showWeatherPopup(renderWeatherPopup(cached));
      // 缓存过期就在后台刷新，刷新完自动替换弹窗内容
      if (!cached.ts || Date.now() - cached.ts > WEATHER_TTL) fetchWeather();
    } else {
      showWeatherPopup('<div class="w-loading">加载中…</div>');
      fetchWeather();
    }
  });

  // 页面打开只渲染上次缓存的温度，不发请求；旧版单字符串缓存顺手清理
  (function initWeather() {
    try {
      localStorage.removeItem('weatherCache');
    } catch (e) {}
    var cached = loadWeatherData();
    if (cached) renderWeatherTemp(cached);
  })();

  /* ---------------- 全局交互 ---------------- */

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      if (panel.classList.contains('show')) closePanel();
      if (weatherPopup.classList.contains('show')) hideWeatherPopup();
      return;
    }
    // 这些容器是 div/表头，补上 Enter/Space 激活
    if (event.key === 'Enter' || event.key === ' ') {
      var target = event.target.closest ? event.target.closest('[role="button"][tabindex="0"]') : null;
      if (target) {
        event.preventDefault();
        target.click();
      }
    }
  });

  document.addEventListener('click', function (event) {
    if (panel.classList.contains('show') && !panel.contains(event.target) && !catWrapEl.contains(event.target)) {
      closePanel();
    }
    if (weatherPopup.classList.contains('show') && !weatherPopup.contains(event.target) && !weatherWidget.contains(event.target)) {
      hideWeatherPopup();
    }
  });

  document.body.addEventListener('error', function (event) {
    if (event.target.tagName === 'IMG' && event.target.classList.contains('ql-icon')) {
      event.target.style.display = 'none';
    }
  }, true);

  /* ---------------- 分类栏拖动/滚轮横向滚动 ---------------- */

  function updateScrollFade() {
    var bar = document.getElementById('categoryBar');
    if (bar) catWrapEl.classList.toggle('has-overflow', bar.scrollWidth > bar.clientWidth + 2);
  }

  function initCategoryDragScroll() {
    var bar = document.getElementById('categoryBar');
    if (!bar) return;
    var dragging = false;
    var startX = 0;
    var startScroll = 0;

    bar.addEventListener('mousedown', function (event) {
      if (event.target.closest('.cat-tab')) return;
      dragging = true;
      bar.classList.add('dragging');
      startX = event.pageX - bar.offsetLeft;
      startScroll = bar.scrollLeft;
    });
    bar.addEventListener('mouseleave', function () {
      dragging = false;
      bar.classList.remove('dragging');
    });
    bar.addEventListener('mouseup', function () {
      dragging = false;
      bar.classList.remove('dragging');
    });
    bar.addEventListener('mousemove', function (event) {
      if (!dragging) return;
      event.preventDefault();
      bar.scrollLeft = startScroll - 1.2 * (event.pageX - bar.offsetLeft - startX);
    });
    bar.addEventListener('wheel', function (event) {
      if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
        bar.scrollLeft += event.deltaY;
        event.preventDefault();
      }
    }, { passive: false });
    bar.addEventListener('scroll', updateScrollFade, { passive: true });
    updateScrollFade();
  }

  // 供 HTML 内联事件 onclick="toggleBookmarks()" / onclick="doSearch()" 调用
  window.toggleBookmarks = toggleBookmarks;
  window.doSearch = doSearch;
})();
