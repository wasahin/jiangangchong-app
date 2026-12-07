/**
 * 部署后检查：线上每一张图都要真的 load 得到（HTTP 200）。
 *
 * 点解要有呢个 gate：
 *   Lovable 嘅 asset pointer 原本指向 /__l5e/assets-v1/...（Lovable 自己嘅 asset proxy），
 *   Cloudflare Pages 唔会伺服 `_` 开头嘅路径 -> build 成功、HTML 都出咗、HTTP 全部 200，
 *   但每张图都 404，页面出现破图 + alt 文字重叠。
 *   之前嘅 live 验收只查 API / 飞书行为，捉唔到呢类问题；只有逐张图查先会。
 *
 * 另外要处理「alias 未切到新 deployment」：Pages 部署完，pages.dev 正式别名可能要几秒
 * 先指向新 build。直接查会验到旧 build（旧的 /__l5e/... 图当然 404），变成误报。
 * 所以这里会一直重试到 alias 稳定为止。
 *
 * 用法: node verify/asset-live-check.mjs https://host [--manifest asset-manifest.json] [route ...]
 * 退出码: 0 = 全部 load 得到；1 = 有图 load 唔到。
 */
const args = process.argv.slice(2);
const manifestFlag = args.indexOf('--manifest');
const manifestFile = manifestFlag >= 0 ? args[manifestFlag + 1] : null;
const positional = args.filter((a, i) => !a.startsWith('--') && !(manifestFlag >= 0 && i === manifestFlag + 1));

const BASE = (positional[0] || 'http://localhost:8899').replace(/\/+$/, '');
const ROUTES = positional.length > 1 ? positional.slice(1) : ['/', '/booking', '/staff', '/yellowwhite', '/status'];
const WAIT_MS = Number(process.env.ASSET_CHECK_WAIT_MS || 150000);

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
      await sleep(800 * (i + 1));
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

async function checkRef(route, ref) {
  if (!ref || ref.startsWith('data:') || ref.startsWith('#') || isExternalAsset(ref)) return null;
  const abs = ref.startsWith('http') ? ref : new URL(ref, BASE).href;
  checked++;
  try {
    let res = await safeFetch(abs, { method: 'HEAD' });
    if (!res.ok) {
      res = await safeFetch(abs, {});
      if (!res.ok) return `${route}  ${ref}  ->  HTTP ${res.status}`;
    }
  } catch (e) {
    return `${route}  ${ref}  ->  ${e.message}`;
  }
  return null;
}

// 每个 route：一直重试到该 route 嘅图全部 load 得到（等 alias 切到新 build）。
for (const route of ROUTES) {
  const deadline = Date.now() + WAIT_MS;
  let bad = [];
  for (;;) {
    bad = [];
    let html = '';
    try {
      const res = await safeFetch(BASE + route, { redirect: 'follow' });
      html = await res.text();
      if (!res.ok) bad.push(`${route}  ->  HTTP ${res.status}`);
    } catch (e) {
      bad.push(`${route}  ->  ${e.message}`);
    }
    if (!bad.length) {
      for (const ref of collect(html)) {
        const problem = await checkRef(route, ref);
        if (problem) bad.push(problem);
      }
    }
    if (!bad.length) break;
    if (Date.now() >= deadline) break;
    console.log(`  … ${route} 仲有 ${bad.length} 个图片未 load 到，等 alias 切新 build…`);
    await sleep(5000);
  }
  failures.push(...bad);
}

// manifest：连 client-side 先 render 嘅图（价目表分页）都查得到
if (manifestFile) {
  let manifest = [];
  try {
    manifest = JSON.parse(await (await import('node:fs/promises')).readFile(manifestFile, 'utf8'));
  } catch (e) {
    failures.push(`manifest 读唔到: ${manifestFile} (${e.message})`);
  }
  for (const entry of manifest) {
    const ref = typeof entry === 'string' ? entry : entry.url;
    const problem = await checkRef('manifest', ref);
    if (problem) failures.push(problem);
  }
}

console.log(`Checked ${checked} asset reference(s) across ${ROUTES.length} route(s) on ${BASE}`);
if (failures.length) {
  console.log(`\n✘ ${failures.length} 个图片引用 load 唔到:`);
  for (const f of failures) console.log('  ' + f);
  process.exit(1);
}
console.log('✓ 所有图片引用都 load 得到');
