#!/usr/bin/env node
/*
 * 构建 index.html：把 样式（js/style.min.css + js/ql-sprite.css）和脚本（js/app.js）
 * 内联进 index.html，让首页首屏只需 1 个 HTML 请求。
 *
 * 用法：node tools/build-index.mjs
 * 改完 js/style.min.css、js/ql-sprite.css、js/app.js 或 js/ql-sprite.webp 后运行一次即可。
 * 脚本只替换 index.html 里两对标记之间的内容，标记之外的 HTML 可以随便手改。
 */
import { readFileSync, writeFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(path.join(root, rel), 'utf8');

const htmlPath = path.join(root, 'index.html');
const original = readFileSync(htmlPath, 'utf8');
const eol = original.includes('\r\n') ? '\r\n' : '\n';
let html = original;

// 雪碧图加内容哈希：换图后 URL 变化，绕开 GitHub Pages 的 10 分钟强缓存
const spriteHash = createHash('sha1')
  .update(readFileSync(path.join(root, 'js/ql-sprite.webp')))
  .digest('hex')
  .slice(0, 8);

const css = [read('js/style.min.css').trim(), read('js/ql-sprite.css').trim()]
  .join('\n')
  // 内联后相对路径基准从 /js/ 变成站点根目录，必须改成 /js/ql-sprite.webp
  .replace(/url\((['"]?)ql-sprite\.webp\1\)/g, `url("/js/ql-sprite.webp?v=${spriteHash}")`);

const js = read('js/app.js').trim();

if (/<\/style/i.test(css)) throw new Error('CSS 中出现 </style>，无法内联');
if (/<\/script/i.test(js)) throw new Error('app.js 中出现 </script>，无法内联');

const toEol = (text) => text.replace(/\r?\n/g, eol);

function inject(source, name, content) {
  const pattern = new RegExp(`<!-- build:${name}:start -->[\\s\\S]*?<!-- build:${name}:end -->`);
  if (!pattern.test(source)) {
    throw new Error(`index.html 缺少 <!-- build:${name}:start/end --> 标记`);
  }
  const block = [
    `<!-- build:${name}:start -->`,
    `<!-- 由 tools/build-index.mjs 生成，请勿手改；改源文件后运行 node tools/build-index.mjs -->`,
    content,
    `<!-- build:${name}:end -->`,
  ].join(eol);
  return source.replace(pattern, () => block);
}

html = inject(html, 'css', `<style>${eol}${toEol(css)}${eol}</style>`);
html = inject(html, 'js', `<script>${eol}${toEol(js)}${eol}</script>`);

if (html === original) {
  console.log('index.html 无变化');
} else {
  writeFileSync(htmlPath, html, 'utf8');
}

const kb = (n) => (n / 1024).toFixed(1) + ' KB';
console.log(`已生成 index.html（${kb(statSync(htmlPath).size)}）`);
console.log(`  内联 CSS ${kb(Buffer.byteLength(css))}（原始）`);
console.log(`  内联 JS  ${kb(Buffer.byteLength(js))}（原始）`);
console.log(`  雪碧图   js/ql-sprite.webp?v=${spriteHash}`);
