/**
 * 部署后检查：线上每一张图都要真的 load 得到（HTTP 200）。
 *
 * 点解要有呢个 gate：
 *   Lovable 嘅 asset pointer 原本指向 /__l5e/assets-v1/...（Lovable 自己嘅 asset proxy），
 *   Cloudflare Pages 唔会伺服 `_` 开头嘅路径 -> build 成功、HTML 都出咗、HTTP 全部 200，
 *   但每张图都 404，页面出现破图 + alt 文字重叠。
 *   之前嘅 live 验收只查 API / 飞书行为，捉唔到呢类问题；只有逐张图查先会。
 *
 * 用法: node verify/asset-live-check.mjs https://host [route ...]
 * 退出码: 0 = 全部 load 得到；1 = 有图 load 唔到。
 */
const BASE = (process.argv[2] || 'http://localhost:8899').replace(/\/+$/, '');
const ROUTES = process.argv.length > 3 ? process.argv.slice(3) : ['/', '/booking', '/staff', '/yellowwhite', '/status'];

const failures = [];
let checked = 0;

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function safeFetch(url, init, attempts = 3) {
  let lastError;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fetch(url, init);
    } catch (e) {
      lastError = e;
      await sleep(400 * (i + 1));
    }
  }
  throw lastError;
}

function collect(html) {
  const refs = new Set();
  for (const m of html.matchAll(/<img[^>]+src="([^"]+)"/g)) refs.add(m[1]);
  for (const m of html.matchAll(/<source[^>]+srcset="([^"]+)"/g)) {
    for (const part of m[1].split(',')) {
      const u = part.trim().split(/\s+/)[0];
      if (u) refs.add(u);
    }
  }
  for (const m of html.matchAll(/url\((['"]?)([^)'"]+)\1\)/g)) refs.add(m[2]);
  return [...refs];
}

function isExternalAsset(ref) {
  return /^https?:\/\/(fonts|images|cdn)\./i.test(ref);
}

for (const route of ROUTES) {
  const url = BASE + route;
  let html;
  try {
    const res = await safeFetch(url, { redirect: 'follow' });
    html = await res.text();
    if (!res.ok) {
      failures.push(`${route}  ->  HTTP ${res.status}`);
      continue;
    }
  } catch (e) {
    failures.push(`${route}  ->  ${e.message}`);
    continue;
  }

  for (const ref of collect(html)) {
    if (!ref || ref.startsWith('data:') || ref.startsWith('#') || isExternalAsset(ref)) continue;
    const abs = ref.startsWith('http') ? ref : new URL(ref, BASE).href;
    checked++;
    try {
      let res = await safeFetch(abs, { method: 'HEAD' });
      if (!res.ok) {
        res = await safeFetch(abs, {});
        if (!res.ok) failures.push(`${route}  ${ref}  ->  HTTP ${res.status}`);
      }
    } catch (e) {
      failures.push(`${route}  ${ref}  ->  ${e.message}`);
    }
  }
}

console.log(`Checked ${checked} asset reference(s) across ${ROUTES.length} route(s) on ${BASE}`);
if (failures.length) {
  console.log(`\n✘ ${failures.length} 个图片引用 load 唔到:`);
  for (const f of failures) console.log('  ' + f);
  process.exit(1);
}
console.log('✓ 所有图片引用都 load 得到');
