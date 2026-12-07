import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// 自建部署嘅图片路径：
//   1) Cloudflare Pages 唔会伺服 `_` 开头嘅路径（只有 _worker.js / _headers / _redirects 有特權），
//      所以唔可以用 Lovable 嘅 /__l5e/assets-v1/...。
//   2) Cloudflare Pages 嘅 worker 只会伺服 **build 当时存在嘅** 静态资源（asset manifest）。
//      图片一定要喺 build 之前放进 public/，唔係 build 之后先落去 dist/ —— 否则线上 404。
const LOVABLE_PREFIX = '/__l5e/assets-v1/';
const SELF_HOST_PREFIX = '/assets-v1/';

async function sourceFiles(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await sourceFiles(file));
    else if (/\.[cm]?[jt]sx?$/.test(entry.name)) files.push(file);
  }
  return files;
}

// 搵出 src/ 入面真正 import 咗嘅 .asset.json（未被 import 嘅旧指标唔理）。
async function referencedAssets({ source }) {
  const used = new Set();
  for (const file of await sourceFiles(source)) {
    const code = await readFile(file, 'utf8');
    for (const match of code.matchAll(/(?:from\s*|import\s*)['"]([^'"]+\.asset\.json)['"]/g)) {
      const specifier = match[1];
      used.add(specifier.startsWith('@/')
        ? path.resolve(source, specifier.slice(2))
        : path.resolve(path.dirname(file), specifier));
    }
  }
  return [...used].sort();
}

// 自建部署用嘅公开路径（HTML / JS 入面嘅 img src 就系佢）。
export function selfHostUrl(asset) {
  return `${SELF_HOST_PREFIX}${asset.asset_id}/${asset.original_filename}`;
}

// 由 Lovable origin 攞原图嘅 URL。asset.url 可能已经被改写成 self-host 路径，
// 咁就由 asset_id 重建 Lovable 嘅 proxy 路径。
export function lovableSourceUrl(asset, origin) {
  if (typeof asset.url === 'string' && asset.url.startsWith(LOVABLE_PREFIX)) {
    return new URL(asset.url, origin);
  }
  return new URL(`${LOVABLE_PREFIX}${asset.asset_id}/${asset.original_filename}`, origin);
}

// 部署前改写 src/**/*.asset.json 嘅 url，令 build 出嚟嘅 HTML / JS 指向自建路径。
// Lovable 自己嘅 sandbox build 唔会行呢一步，所以佢嘅 preview 照旧用 /__l5e/...。
export async function rewriteAssetUrls({ source }) {
  const rewritten = [];
  for (const file of await referencedAssets({ source })) {
    const asset = JSON.parse(await readFile(file, 'utf8'));
    const next = selfHostUrl(asset);
    if (asset.url === next) continue;
    asset.url = next;
    await writeFile(file, `${JSON.stringify(asset, null, 2)}\n`, 'utf8');
    rewritten.push({ file, url: next });
  }
  return rewritten;
}

// 把 Lovable CDN 嘅图片落成本地档（output 之下嘅 /assets-v1/...）。
// output 要系 build 之前嘅 public/，咁图片先会入 worker 嘅 asset manifest。
export async function exportAssets({ source, output, origin, fetchAsset = fetch }) {
  const exported = [];
  for (const file of await referencedAssets({ source })) {
    const asset = JSON.parse(await readFile(file, 'utf8'));
    if (!asset.asset_id || !asset.original_filename) {
      throw new Error(`Asset pointer missing asset_id/original_filename: ${file}`);
    }
    const url = lovableSourceUrl(asset, origin);
    const destination = path.resolve(output, `.${selfHostUrl(asset)}`);
    if (!destination.startsWith(`${path.resolve(output)}${path.sep}`)) throw new Error('Invalid asset destination');
    const response = await fetchAsset(url);
    if (!response.ok) throw new Error(`Asset download failed (${response.status}): ${file}`);
    const contentType = response.headers.get('content-type')?.split(';')[0];
    if (contentType !== asset.content_type) throw new Error(`Wrong asset content type: ${file}`);
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes.byteLength !== asset.size) throw new Error(`Incomplete asset download: ${file}`);
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(destination, bytes);
    exported.push({
      url: selfHostUrl(asset),
      asset_id: asset.asset_id,
      filename: asset.original_filename,
      size: asset.size,
      content_type: asset.content_type,
    });
  }
  return exported;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const [mode, target] = process.argv.slice(2);
  if (mode === 'rewrite') {
    const rewritten = await rewriteAssetUrls({ source: target || 'src' });
    console.log(`Rewrote ${rewritten.length} asset pointer(s) to ${SELF_HOST_PREFIX}`);
    for (const { file, url } of rewritten) console.log(`  ${file} -> ${url}`);
  } else if (mode === 'fetch' || mode === 'export') {
    const origin = process.env['LOVABLE_ASSET_ORIGIN'];
    if (!origin) throw new Error('LOVABLE_ASSET_ORIGIN must point to the public Lovable preview or published site');
    const output = target || (mode === 'fetch' ? 'public' : 'dist');
    const exported = await exportAssets({ source: 'src', output, origin });
    const manifestFile = process.env['ASSET_MANIFEST'] || 'asset-manifest.json';
    await writeFile(manifestFile, `${JSON.stringify(exported, null, 2)}\n`, 'utf8');
    console.log(`Exported ${exported.length} CDN assets for self-hosting into ${output}${SELF_HOST_PREFIX}`);
    console.log(`Manifest written to ${manifestFile}`);
  } else {
    throw new Error('Usage: export-assets.mjs <fetch|export|rewrite> [target]');
  }
}
