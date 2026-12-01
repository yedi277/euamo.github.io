/* ================================================================
   书签管理后台 - 主逻辑
================================================================ */

const STORAGE_KEY = 'navBookmarks';
let bookmarks = [];
let currentCat = 'all';
let parsedBookmarks = null;

// 数据持久化
function loadData() {
  const saved = localStorage.getItem(STORAGE_KEY);
  bookmarks = saved ? JSON.parse(saved) : [{ cat: '默认分类', icon: '📁', items: [] }];
  if (!saved) saveData();
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
}

// 渲染分类标签
function renderTabs() {
  const total = bookmarks.reduce((s, b) => s + b.items.length, 0);
  let html = `<div class="tab tab-all ${currentCat === 'all' ? 'active' : ''}" data-cat="all">全部<span class="count">${total}</span></div>`;

  bookmarks.forEach((b, i) => {
    html += `<div class="tab ${currentCat === b.cat ? 'active' : ''}" data-cat="${b.cat}" data-idx="${i}" draggable="true" title="拖动可调整文件夹顺序">
      <span class="tab-grip" aria-hidden="true">⋮⋮</span><span>${b.icon} ${b.cat}<span class="count">${b.items.length}</span></span>
      <button class="tab-delete-btn" data-del-cat="${i}" title="删除该文件夹">×</button>
    </div>`;
  });

  document.getElementById('categoryTabs').innerHTML = html;
}

function filterByCat(cat) {
  currentCat = cat;
  renderTabs();
  renderList();
}

// 渲染书签列表
function openBookmark(url) { window.open(url, '_blank'); }

function renderList() {
  const list = document.getElementById('bookmarkList');
  const items = [];

  bookmarks.forEach((cat, catIndex) => {
    if (currentCat !== 'all' && currentCat !== cat.cat) return;
    cat.items.forEach((item, itemIndex) => {
      items.push({ cat: cat.cat, catIcon: cat.icon, catIndex, name: item[0], url: item[1], icon: item[2], itemIndex });
    });
  });

  if (items.length === 0) {
    list.innerHTML = `<div class="empty"><div class="empty-icon">📭</div><p>暂无书签</p></div>`;
    return;
  }

  list.innerHTML = items.map(item => `
    <div class="bookmark-item" data-cat="${item.catIndex}" data-item="${item.itemIndex}">
      <span class="drag-handle">⋮⋮</span>
      ${renderIcon(item.icon)}
      <div class="info">
        <div class="name" data-url="${escapeAttr(item.url)}">${item.name}</div>
        <div class="url" data-url="${escapeAttr(item.url)}">${item.url}</div>
      </div>
      <span class="cat-tag">${item.catIcon} ${item.cat}</span>
      <div class="actions">
        <button class="btn btn-primary" data-edit="${item.catIndex},${item.itemIndex}">编辑</button>
        <button class="btn btn-danger" data-delete="${item.catIndex},${item.itemIndex}">删除</button>
      </div>
    </div>
  `).join('');

  initDrag();
}

function escapeAttr(s) { return s.replace(/"/g, '&quot;'); }

function renderIcon(icon) {
  if (!icon) return '<span class="icon">🔗</span>';
  // 支持 data:、http(s)、相对/绝对路径及图片扩展名，统一按图片渲染
  if (/^(data:|https?:|\/|\.\/|js\/)/i.test(icon) || /\.(png|jpe?g|gif|webp|svg|bmp|ico)$/i.test(icon))
    return `<span class="icon"><img src="${icon}" alt="" style="width:20px;height:20px;object-fit:contain;vertical-align:middle;"></span>`;
  return `<span class="icon">${icon}</span>`;
}

// 拖拽排序
let draggedItem = null;

function initDrag() {
  document.querySelectorAll('.bookmark-item').forEach(item => {
    item.draggable = true;
    item.addEventListener('dragstart', () => { draggedItem = item; item.classList.add('dragging'); });
    item.addEventListener('dragover', e => e.preventDefault());
    item.addEventListener('dragend', () => item.classList.remove('dragging'));
    item.addEventListener('drop', e => {
      e.preventDefault();
      if (item === draggedItem) return;
      const fromCat = +draggedItem.dataset.cat, fromItem = +draggedItem.dataset.item;
      const toCat = +item.dataset.cat, toItem = +item.dataset.item;
      const [moved] = bookmarks[fromCat].items.splice(fromItem, 1);
      bookmarks[toCat].items.splice(toItem, 0, moved);
      saveData(); renderList();
    });
  });
}

/* ---------------- 分类文件夹拖拽排序 ----------------
   用事件委托绑在 #categoryTabs 上，renderTabs() 重建 DOM 后依然有效。
   落点判定：指针在目标标签左半边=插到它前面，右半边=插到它后面。
   「全部」是聚合视图、不可拖，但可以把它当"最前面"的落点。
----------------------------------------------------- */
let draggedTabIdx = null;
let tabDragBound = false;

function tabInsertIndex(tab, clientX) {
  if (!tab) return bookmarks.length;
  if (tab.classList.contains('tab-all')) return 0;
  const idx = +tab.dataset.idx;
  const rect = tab.getBoundingClientRect();
  return (clientX - rect.left) > rect.width / 2 ? idx + 1 : idx;
}

function markTabDrop(tab, at) {
  document.querySelectorAll('#categoryTabs .tab').forEach(t => t.classList.remove('drop-before', 'drop-after'));
  if (!tab) return;
  const base = tab.classList.contains('tab-all') ? 0 : +tab.dataset.idx;
  tab.classList.add(at <= base ? 'drop-before' : 'drop-after');
}

function clearTabDragState() {
  document.querySelectorAll('#categoryTabs .tab').forEach(t =>
    t.classList.remove('dragging', 'drop-before', 'drop-after'));
}

function moveCategory(from, insertAt) {
  if (!(from >= 0) || from >= bookmarks.length) return;
  let target = insertAt;
  if (from < target) target--;          // 先移除，后面的索引会左移一格
  if (target === from) return;          // 位置没变，不必重排
  if (target < 0) target = 0;
  const [moved] = bookmarks.splice(from, 1);
  bookmarks.splice(target, 0, moved);
  saveData();
  renderTabs();
  renderList();
}

function initTabDrag() {
  const bar = document.getElementById('categoryTabs');
  if (!bar || tabDragBound) return;
  tabDragBound = true;

  bar.addEventListener('dragstart', e => {
    const tab = e.target.closest('.tab[data-idx]');
    if (!tab) return;
    draggedTabIdx = +tab.dataset.idx;
    e.dataTransfer.effectAllowed = 'move';
    try { e.dataTransfer.setData('text/plain', tab.dataset.cat); } catch (_) {}
    tab.classList.add('dragging');
  });

  bar.addEventListener('dragover', e => {
    if (draggedTabIdx === null) return;
    const tab = e.target.closest('.tab');
    if (!tab) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    markTabDrop(tab, tabInsertIndex(tab, e.clientX));
  });

  bar.addEventListener('dragleave', e => {
    if (!bar.contains(e.relatedTarget)) clearTabDragState();
  });

  bar.addEventListener('drop', e => {
    if (draggedTabIdx === null) return;
    const tab = e.target.closest('.tab');
    if (!tab) return;
    e.preventDefault();
    const from = draggedTabIdx;
    draggedTabIdx = null;
    clearTabDragState();
    moveCategory(from, tabInsertIndex(tab, e.clientX));
  });

  bar.addEventListener('dragend', () => { draggedTabIdx = null; clearTabDragState(); });
}

// 添加/编辑书签弹窗
function fillCatSelect(selected) {
  document.getElementById('bookmarkCat').innerHTML = bookmarks.map(b =>
    `<option value="${b.cat}" ${b.cat === selected ? 'selected' : ''}>${b.icon} ${b.cat}</option>`
  ).join('');
}

function showAddModal() {
  document.getElementById('modalTitle').textContent = '添加书签';
  document.getElementById('editIndex').value = '';
  document.getElementById('bookmarkName').value = '';
  document.getElementById('bookmarkUrl').value = '';
  document.getElementById('bookmarkIcon').value = '🔗';
  fillCatSelect();
  document.getElementById('bookmarkModal').classList.add('show');
}

function editBookmark(catIndex, itemIndex) {
  const item = bookmarks[catIndex].items[itemIndex];
  document.getElementById('modalTitle').textContent = '编辑书签';
  document.getElementById('editIndex').value = `${catIndex},${itemIndex}`;
  document.getElementById('bookmarkName').value = item[0];
  document.getElementById('bookmarkUrl').value = item[1];
  document.getElementById('bookmarkIcon').value = item[2];
  fillCatSelect(bookmarks[catIndex].cat);
  document.getElementById('bookmarkModal').classList.add('show');
}

function saveBookmark(e) {
  e.preventDefault();
  const editIndex = document.getElementById('editIndex').value;
  const catName = document.getElementById('bookmarkCat').value;
  const name = document.getElementById('bookmarkName').value.trim();
  const url = document.getElementById('bookmarkUrl').value.trim();
  const icon = document.getElementById('bookmarkIcon').value.trim() || '🔗';
  const newItem = [name, url, icon];

  if (editIndex) {
    const [oldCatIdx, oldItemIdx] = editIndex.split(',').map(Number);
    if (bookmarks[oldCatIdx].cat === catName) {
      bookmarks[oldCatIdx].items[oldItemIdx] = newItem;
    } else {
      bookmarks[oldCatIdx].items.splice(oldItemIdx, 1);
      bookmarks.find(b => b.cat === catName).items.push(newItem);
    }
  } else {
    bookmarks.find(b => b.cat === catName).items.push(newItem);
  }

  saveData(); closeModal(); renderTabs(); renderList();
}

function deleteBookmark(catIndex, itemIndex) {
  if (!confirm('确定删除这个书签吗？')) return;
  bookmarks[catIndex].items.splice(itemIndex, 1);
  saveData(); renderTabs(); renderList();
}

function closeModal() { document.getElementById('bookmarkModal').classList.remove('show'); }

// 分类管理
function showAddCatModal() {
  document.getElementById('catName').value = '';
  document.getElementById('catIcon').value = '📁';
  document.getElementById('catModal').classList.add('show');
}

function closeCatModal() { document.getElementById('catModal').classList.remove('show'); }

function saveCategory(e) {
  e.preventDefault();
  const name = document.getElementById('catName').value.trim();
  const icon = document.getElementById('catIcon').value.trim() || '📁';
  if (bookmarks.some(b => b.cat === name)) { alert('分类已存在！'); return; }
  bookmarks.push({ cat: name, icon, items: [] });
  saveData(); closeCatModal(); renderTabs(); renderList();
}

function deleteCategory(catIndex) {
  const cat = bookmarks[catIndex];
  if (!confirm(`确定删除分类"${cat.cat}"吗？\n该分类下有 ${cat.items.length} 个书签，删除后无法恢复。`)) return;
  bookmarks.splice(catIndex, 1);
  if (currentCat === cat.cat) currentCat = 'all';
  saveData(); renderTabs(); renderList();
}

// 下载辅助
function triggerDownload(content, filename, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.appendChild(a); a.click();
  document.body.removeChild(a); URL.revokeObjectURL(url);
}

// 导出功能
function exportData() {
  document.getElementById('exportContent').textContent = `const bookmarks = ${JSON.stringify(bookmarks, null, 2)};`;
  document.getElementById('exportModal').classList.add('show');
}

function closeExportModal() { document.getElementById('exportModal').classList.remove('show'); }

function copyExport() {
  navigator.clipboard.writeText(document.getElementById('exportContent').textContent)
    .then(() => alert('已复制到剪贴板！'));
}

/* ----------------------------------------------------------------
   图标「路径 <-> base64」互转
   bookmarks.js 里的站内图标写作 js/icons/xxx.png（按页面 URL 解析）。
   两种导出各走一边：
     · 单文件 bookmarks.js → 路径全部内联成 base64（自带图，放哪都能用）
     · 优化包 zip         → 图拆成文件，路径型图标也一并打进 js/icons/
   两边产物都直接对应站点 js/bookmarks.js 的位置，互不依赖。
---------------------------------------------------------------- */

const ICON_PATH_RE = /^js\/icons\/[A-Za-z0-9._\-]+\.png$/i;

function bytesToBase64(bytes) {
  let s = '';
  const CH = 0x8000;
  for (let i = 0; i < bytes.length; i += CH) {
    s += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
  }
  return btoa(s);
}

async function fetchIconBytes(path) {
  const res = await fetch(path, { cache: 'force-cache' });
  if (!res.ok) throw new Error(path + ' → HTTP ' + res.status);
  const buf = new Uint8Array(await res.arrayBuffer());
  if (buf.length < 20) throw new Error(path + ' → 文件异常');
  return buf;
}

// 遍历所有图标位：分类 icon 与书签 it[2]
function eachIcon(data, fn) {
  data.forEach(cat => {
    if (typeof cat.icon === 'string') fn(() => cat.icon, v => { cat.icon = v; });
    (cat.items || []).forEach(it => {
      if (typeof it[2] === 'string') fn(() => it[2], v => { it[2] = v; });
    });
  });
}

// 把所有 js/icons/xxx.png 换成内联 base64；读不到的保留原路径
async function inlineIconPaths(data) {
  const paths = new Set();
  eachIcon(data, get => {
    const v = get();
    if (ICON_PATH_RE.test(v)) paths.add(v);
  });
  if (!paths.size) return { total: 0, ok: 0, fail: 0 };

  const map = new Map();
  let ok = 0, fail = 0;
  await Promise.all([...paths].map(async p => {
    try {
      map.set(p, 'data:image/png;base64,' + bytesToBase64(await fetchIconBytes(p)));
      ok++;
    } catch (e) {
      console.warn('[导出] 图标读取失败，保留路径：', p, e);
      fail++;
    }
  }));

  eachIcon(data, (get, set) => {
    const v = get();
    if (map.has(v)) set(map.get(v));
  });
  return { total: paths.size, ok, fail };
}

// 「下载 bookmarks.js」：自包含单文件（图标内联），可直接顶替站点 js/bookmarks.js
async function downloadBookmarksJS() {
  const data = JSON.parse(JSON.stringify(bookmarks));
  let r = { total: 0, ok: 0, fail: 0 };
  try {
    r = await inlineIconPaths(data);
  } catch (e) {
    r.fail = -1;
  }
  triggerDownload(`const bookmarks = ${JSON.stringify(data, null, 2)};`, 'bookmarks.js', 'text/javascript;charset=utf-8');

  // 静默下载：不弹窗。内联结果只写控制台，需要时自己看
  if (r.fail > 0 || r.fail < 0) {
    console.warn(`[导出] 单文件 bookmarks.js 已下载，但 ${r.fail > 0 ? r.fail : r.total} 个图标未能内联，仍保留 js/icons/ 路径`);
  } else if (r.total) {
    console.info(`[导出] 单文件 bookmarks.js 已下载，${r.ok}/${r.total} 个图标已内联为 base64`);
  }
}

/* ----------------------------------------------------------------
   优化导出：内联 base64 图标拆到 js/icons/，与 js/bookmarks.js 同级，
   打包成 zip：js/ + js/bookmarks.js + js/icons/*.png，
   解压到站点根目录即可直接生效（得到的就是 js/ 这一个文件夹）。
   图标路径写作 js/icons/xxx.png——因为路径是按「页面 URL」解析的，
   页面在根目录时正好命中站根的 js/icons/。

   两种导出产物互相顶替都能跑：
     · 单文件 bookmarks.js —— 图标内联 base64，不依赖 js/icons/
     · 优化包（本函数）    —— 图标独立成 js/icons/，体积小
   数据里本来就是 js/icons/ 路径的，会在这里被读成文件补进 zip，
   所以解压到「没有旧 js/icons」的干净环境也不会丢图。
---------------------------------------------------------------- */

// 轻量字符串哈希（用于图标去重命名，无外部依赖）
function cyrb53(str, seed = 0) {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0));
}

// 纯 JS 生成 store 模式 zip（无压缩，零依赖，离线可用）
function buildZip(files) {
  const enc = new TextEncoder();
  const crcTable = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[n] = c >>> 0;
    }
    return t;
  })();
  const crc32 = buf => {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  };

  const chunks = [], central = [];
  let offset = 0;
  for (const f of files) {
    const nameBytes = enc.encode(f.name);
    const data = f.bytes;
    const crc = crc32(data);
    const size = data.length;

    // 本地文件头
    const lh = new Uint8Array(30 + nameBytes.length);
    const dv = new DataView(lh.buffer);
    dv.setUint32(0, 0x04034b50, true);
    dv.setUint16(4, 20, true); dv.setUint16(6, 0, true); dv.setUint16(8, 0, true);
    dv.setUint16(10, 0, true); dv.setUint16(12, 0, true);
    dv.setUint32(14, crc, true);
    dv.setUint32(18, size, true); dv.setUint32(22, size, true);
    dv.setUint16(26, nameBytes.length, true); dv.setUint16(28, 0, true);
    lh.set(nameBytes, 30);
    chunks.push(lh, data);

    // 中央目录记录
    const ch = new Uint8Array(46 + nameBytes.length);
    const cdv = new DataView(ch.buffer);
    cdv.setUint32(0, 0x02014b50, true);
    cdv.setUint16(4, 20, true); cdv.setUint16(6, 20, true);
    cdv.setUint16(8, 0, true); cdv.setUint16(10, 0, true);
    cdv.setUint16(12, 0, true); cdv.setUint16(14, 0, true);
    cdv.setUint32(16, crc, true);
    cdv.setUint32(20, size, true); cdv.setUint32(24, size, true);
    cdv.setUint16(28, nameBytes.length, true);
    cdv.setUint16(30, 0, true); cdv.setUint16(32, 0, true);
    cdv.setUint16(34, 0, true); cdv.setUint16(36, 0, true);
    cdv.setUint32(38, 0, true); cdv.setUint32(42, offset, true);
    ch.set(nameBytes, 46);
    central.push(ch);

    offset += lh.length + data.length;
  }

  // 中央目录结尾
  const centralSize = central.reduce((s, c) => s + c.length, 0);
  const eocd = new Uint8Array(22);
  const edv = new DataView(eocd.buffer);
  edv.setUint32(0, 0x06054b50, true);
  edv.setUint16(4, 0, true); edv.setUint16(6, 0, true);
  edv.setUint16(8, files.length, true); edv.setUint16(10, files.length, true);
  edv.setUint32(12, centralSize, true); edv.setUint32(16, offset, true);
  edv.setUint16(20, 0, true);

  const all = chunks.concat(central, [eocd]);
  const total = all.reduce((s, c) => s + c.length, 0);
  const out = new Uint8Array(total);
  let p = 0;
  for (const c of all) { out.set(c, p); p += c.length; }
  return new Blob([out], { type: 'application/zip' });
}

async function downloadOptimizedPackage() {
  // 深拷贝，避免污染内存中的书签数据
  const data = JSON.parse(JSON.stringify(bookmarks));
  const iconMap = {};       // base64 原文 或 站内路径 -> 路径
  const iconFiles = [];     // {name, bytes}
  const needFetch = [];     // 数据里已是 js/icons/xxx.png 的，也要把图打进包
  const enc = new TextEncoder();

  function takeIcon(icon) {
    if (typeof icon !== 'string') return icon;

    // 已经是站内路径：保留文件名，但确保文件进包（否则换个环境/清空后就丢图）
    if (ICON_PATH_RE.test(icon)) {
      if (!iconMap[icon]) {
        iconMap[icon] = icon;
        needFetch.push(icon);
      }
      return icon;
    }

    if (!icon.startsWith('data:image')) return icon;
    const comma = icon.indexOf(',');
    if (!/;base64/i.test(icon.slice(0, comma))) return icon;
    const b64 = icon.slice(comma + 1);
    if (iconMap[icon]) return iconMap[icon];
    const raw = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    if (raw.length < 20) return icon;   // 非真实图片，保留原样
    const name = 'js/icons/icon_' + cyrb53(b64).toString(16) + '.png';
    iconMap[icon] = name;
    iconFiles.push({ name, bytes: raw });
    return name;
  }

  data.forEach(cat => {
    cat.icon = takeIcon(cat.icon);
    cat.items.forEach(it => { if (it[2]) it[2] = takeIcon(it[2]); });
  });

  // 把路径型图标读进包里；读不到的跳过（站上原有的文件仍在，不影响）
  let pathOk = 0, pathFail = 0;
  await Promise.all(needFetch.map(async p => {
    try {
      iconFiles.push({ name: p, bytes: await fetchIconBytes(p) });
      pathOk++;
    } catch (e) {
      console.warn('[导出] 图标读取失败，未打包：', p, e);
      pathFail++;
    }
  }));

  const jsContent = `const bookmarks = ${JSON.stringify(data, null, 2)};`;
  const files = [
    { name: 'js/', bytes: new Uint8Array(0) },
    { name: 'js/icons/', bytes: new Uint8Array(0) },
    { name: 'js/bookmarks.js', bytes: enc.encode(jsContent) }
  ].concat(iconFiles);
  const zipBlob = buildZip(files);
  triggerDownload(zipBlob, 'bookmarks-optimized.zip', 'application/zip');
  // 静默下载：不再弹用法提示；万一有图标读取失败，只写到控制台，不打断操作
  if (pathFail) console.warn('[导出] ' + pathFail + ' 个路径图标读取失败，未进包（站点原有文件不受影响）');
}

function exportHTML() {
  const withIcon = confirm('导出 HTML 书签时是否包含图标？\n\n确定 = 包含图标\n取消 = 不包含图标');
  const date = new Date().toISOString().split('T')[0];
  triggerDownload(generateBookmarkHTML(withIcon), `bookmarks_${date}.html`, 'text/html;charset=utf-8');
}

function generateBookmarkHTML(withIcon) {
  const now = new Date().toLocaleString('zh-CN');
  const ts = Math.floor(Date.now() / 1000);
  let html = `<!DOCTYPE NETSCAPE-Bookmark-file-1>
<!-- This is an automatically generated file. -->
<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">
<TITLE>书签</TITLE><H1>书签</H1>
<DL><p>
<DT><H3 ADD_DATE="${ts}">个人网址导航</H3>
<DL><p>
`;

  bookmarks.forEach(cat => {
    html += ` <DT><H3 ADD_DATE="${ts}">${cat.cat}</H3>\n <DL><p>\n`;
    cat.items.forEach(([name, url, icon]) => {
      let iconAttr = '';
      if (withIcon && icon) {
        if (icon.startsWith('http://') || icon.startsWith('https://') || icon.startsWith('data:image')) {
          iconAttr = ` ICON="${icon}"`;
        } else if (icon.length <= 2) {
          iconAttr = ` ICON="data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text x="50" y="50" font-size="80" text-anchor="middle" dominant-baseline="middle">${encodeURIComponent(icon)}</text></svg>"`;
        }
      }
      html += ` <DT><A HREF="${url}" ADD_DATE="${ts}"${iconAttr}>${name}</A>\n`;
    });
    html += ` </DL><p>\n`;
  });

  return html + ` </DL><p>\n</DL><p>\n<!-- 导出时间: ${now} -->\n</html>`;
}

// 导入功能
function showImportModal() {
  document.getElementById('importModal').classList.add('show');
  document.getElementById('importPreview').classList.add('hidden');
  document.getElementById('importFile').value = '';
  parsedBookmarks = null;
}

function closeImportModal() {
  document.getElementById('importModal').classList.remove('show');
  parsedBookmarks = null;
}

function readFile(file) {
  return new Promise(resolve => {
    const r = new FileReader();
    r.onload = e => resolve(e.target.result);
    r.readAsText(file, 'UTF-8');
  });
}

function handleFileSelect(e) {
  const file = e.target.files[0];
  if (file) readFile(file).then(parseBookmarkHTML);
}

function parseBookmarkHTML(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  parsedBookmarks = [];

  function parseDL(dl, folderName = '未分类') {
    dl.querySelectorAll(':scope > dt').forEach(dt => {
      const h3 = dt.querySelector(':scope > h3');
      const a  = dt.querySelector(':scope > a');
      const subDL = dt.querySelector(':scope > dl');
      if (h3) {
        const folder = h3.textContent.trim() || '未分类';
        if (subDL) parseDL(subDL, folder);
      } else if (a) {
        const name = truncateName(a.textContent.trim());
        const url  = a.href;
        const icon = extractIcon(a.getAttribute('icon'), url);
        if (name && url && url !== 'about:blank') {
          let cat = parsedBookmarks.find(c => c.cat === folderName);
          if (!cat) { cat = { cat: folderName, icon: '📁', items: [] }; parsedBookmarks.push(cat); }
          cat.items.push([name, url, icon]);
        }
      }
    });
  }

  parseDL(doc.querySelector('dl') || doc.body, '导入的书签');

  if (parsedBookmarks.length === 0) {
    const cat = { cat: '导入的书签', icon: '📁', items: [] };
    doc.querySelectorAll('a').forEach(a => {
      const name = truncateName(a.textContent.trim());
      const url  = a.href;
      const icon = extractIcon(a.getAttribute('icon'), url);
      if (name && url && url !== 'about:blank') cat.items.push([name, url, icon]);
    });
    if (cat.items.length > 0) parsedBookmarks.push(cat);
  }

  showImportPreview();
}

function truncateName(name, maxLen = 20) {
  if (!name) return '';
  name = name.trim();
  return name.length <= maxLen ? name : name.slice(0, maxLen) + '...';
}

const FAVICON_MAP = {
  'baidu.com':'🔍','google.com':'🌐','github.com':'🐙',
  'youtube.com':'▶️','bilibili.com':'📺','taobao.com':'🛍️',
  'jd.com':'📦','weibo.com':'🐦','zhihu.com':'💬',
  'qq.com':'🐧','163.com':'📧','aliyun.com':'☁️',
  'steam.com':'🎮','douyu.com':'🐠','acfun.cn':'📺'
};

function getFaviconFromUrl(url) {
  try {
    const domain = new URL(url).hostname;
    for (const [key, icon] of Object.entries(FAVICON_MAP)) {
      if (domain.includes(key)) return icon;
    }
  } catch {}
  return '🔗';
}

function extractIcon(iconAttr, url) {
  const icon = iconAttr?.trim();
  if (!icon) return getFaviconFromUrl(url);
  if (icon.startsWith('data:image') || icon.startsWith('http://') || icon.startsWith('https://')) return icon;
  if (/^[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]$/u.test(icon)) return icon;
  return getFaviconFromUrl(url);
}

function normalizeUrl(url) {
  try {
    const u = new URL(url);
    return u.hostname + u.pathname.replace(/\/$/, '');
  } catch {
    return url.toLowerCase().replace(/\/$/, '');
  }
}

function getExistingUrls() {
  return new Set(bookmarks.flatMap(cat => cat.items.map(item => normalizeUrl(item[1]))));
}

function showImportPreview() {
  const existingUrls = getExistingUrls();
  let totalCount = 0, newCount = 0, duplicateCount = 0, html = '';

  parsedBookmarks.forEach(cat => {
    const newItems = cat.items.filter(item => !existingUrls.has(normalizeUrl(item[1])));
    const dupItems = cat.items.filter(item =>  existingUrls.has(normalizeUrl(item[1])));
    totalCount += cat.items.length;
    newCount += newItems.length;
    duplicateCount += dupItems.length;

    const renderItems = (arr, cls = '') => arr.map(item => `
      <div class="preview-item ${cls}">
        ${renderIcon(item[2])}
        <span class="name">${item[0]}</span>
        <span class="url">${item[1]}</span>
      </div>`).join('');

    html += `<div class="preview-folder">
      <div class="preview-folder-name">📁 ${cat.cat} <span class="count">(${cat.items.length}个书签)</span></div>
      <div class="preview-items">${renderItems(newItems)}${renderItems(dupItems, 'existing')}</div>
    </div>`;
  });

  document.getElementById('previewContent').innerHTML = html;
  document.getElementById('importStats').innerHTML =
    `共 ${totalCount} 个书签 | ✅ 新增 ${newCount} 个 | 🟡 重复 ${duplicateCount} 个`;
  document.getElementById('importPreview').classList.remove('hidden');

  document.getElementById('targetCategory').innerHTML = bookmarks.map(b =>
    `<option value="${b.cat}">${b.icon} ${b.cat}</option>`
  ).join('');

  document.getElementById('importCategory').onchange = function() {
    document.getElementById('existingCatSelect').classList.toggle('hidden', this.value !== 'existing');
  };
}

function confirmImport() {
  if (!parsedBookmarks?.length) { alert('没有可导入的书签！'); return; }

  const importMode   = document.getElementById('importCategory').value;
  const skipDuplicate = document.getElementById('skipDuplicate').checked;
  const existingUrls = getExistingUrls();
  let imported = 0;

  if (importMode === 'new') {
    parsedBookmarks.forEach(parsedCat => {
      let target = bookmarks.find(b => b.cat === parsedCat.cat);
      if (!target) { target = { cat: parsedCat.cat, icon: parsedCat.icon, items: [] }; bookmarks.push(target); }
      parsedCat.items.forEach(item => {
        if (skipDuplicate && existingUrls.has(normalizeUrl(item[1]))) return;
        target.items.push(item); imported++;
      });
    });
  } else {
    const target = bookmarks.find(b => b.cat === document.getElementById('targetCategory').value);
    if (!target) { alert('请选择目标分类！'); return; }
    parsedBookmarks.forEach(parsedCat => {
      parsedCat.items.forEach(item => {
        if (skipDuplicate && existingUrls.has(normalizeUrl(item[1]))) return;
        target.items.push(item); imported++;
      });
    });
  }

  saveData(); closeImportModal(); renderTabs(); renderList();
  alert(`导入完成！成功导入 ${imported} 个书签。`);
}

// 清空数据
function clearAllData() {
  if (!confirm('⚠️ 确定要清空所有书签数据吗？\n\n此操作不可撤销！')) return;
  if (!confirm('再次确认：真的要删除所有书签吗？')) return;
  bookmarks = []; saveData(); renderTabs(); renderList();
  alert('已清空所有书签数据！');
}

// 事件委托：分类标签 click
document.getElementById('categoryTabs').addEventListener('click', e => {
  const tab = e.target.closest('.tab');
  const delBtn = e.target.closest('.tab-delete-btn');
  if (delBtn) { e.stopPropagation(); deleteCategory(+delBtn.dataset.delCat); return; }
  if (tab) filterByCat(tab.dataset.cat);
});

// 事件委托：书签列表 click
document.getElementById('bookmarkList').addEventListener('click', e => {
  const urlEl = e.target.closest('[data-url]');
  const editBtn = e.target.closest('[data-edit]');
  const delBtn  = e.target.closest('[data-delete]');
  if (urlEl)   { openBookmark(urlEl.dataset.url); return; }
  if (editBtn) { const [c, i] = editBtn.dataset.edit.split(',').map(Number); editBookmark(c, i); return; }
  if (delBtn)  { const [c, i] = delBtn.dataset.delete.split(',').map(Number); deleteBookmark(c, i); }
});

// 弹窗外部点击关闭
document.querySelectorAll('.modal').forEach(modal => {
  modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('show'); });
});

// 导入区域拖放
const importZone = document.getElementById('importZone');
importZone.addEventListener('dragover', e => { e.preventDefault(); importZone.classList.add('dragover'); });
importZone.addEventListener('dragleave', e => { e.preventDefault(); importZone.classList.remove('dragover'); });
importZone.addEventListener('drop', e => {
  e.preventDefault(); importZone.classList.remove('dragover');
  const file = e.dataTransfer.files[0];
  if (file && /\.html?$/i.test(file.name)) readFile(file).then(parseBookmarkHTML);
  else alert('请选择 HTML 格式的书签文件！');
});

// 初始化
loadData(); renderTabs(); renderList(); initTabDrag();
