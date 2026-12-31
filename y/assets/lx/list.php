<?php
/**
 * 自动生成 assets/lx/ 目录下的洛雪音源脚本清单
 * lx-source.js 优先读取本文件获取脚本列表，
 * 目录里增删改音源脚本后无需任何手动同步。
 */
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

$files = glob(__DIR__ . '/*.js');
$out = array();
foreach ($files as $f) {
    $n = basename($f);
    if ($n === 'lx-source.js') continue;   // 排除加载器自身
    $out[] = $n;
}

// 未发现任何脚本时用兜底清单（与 lx-source.js 内置一致）
if (empty($out)) {
    $out = array(
        'hello world 260925.js',
        '全豆要[聚合音源]v9.3.js',
        '大鱼吃小鱼v1.9.0.js',
        '惜缘惜梦v3.0.1.js',
        '星海音乐源v3.2.15.js',
        '惜缘惜梦v3.0.1.js',
        '杰翔聚合音源v2.3.0.js',
        '玉宁熙-Pro v1.2.2.js'
    );
}

echo json_encode($out, JSON_UNESCAPED_UNICODE);
