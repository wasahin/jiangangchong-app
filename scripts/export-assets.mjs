import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

async function sourceFiles(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await sourceFiles(file));
    else if (/\.[cm]?[jt]sx?$/.test(entry.name)) files.push(file);
  }
  return files;
}

// Deployment-only: keep CDN pointers in source; ship their exact public paths on Pages.
export async function exportAssets({ source, output, origin, fetchAsset = fetch }) {
  const exported = [];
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
  for (const file of used) {
    const asset = JSON.parse(await readFile(file, 'utf8'));
    const url = new URL(asset.url, origin);
    if (!url.pathname.startsWith('/__l5e/assets-v1/')) throw new Error(`Unexpected asset path: ${file}`);
    const destination = path.resolve(output, `.${url.pathname}`);
    if (!destination.startsWith(`${path.resolve(output)}${path.sep}`)) throw new Error('Invalid asset destination');
    const response = await fetchAsset(url);
    if (!response.ok) throw new Error(`Asset download failed (${response.status}): ${file}`);
    const contentType = response.headers.get('content-type')?.split(';')[0];
    if (contentType !== asset.content_type) throw new Error(`Wrong asset content type: ${file}`);
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes.byteLength !== asset.size) throw new Error(`Incomplete asset download: ${file}`);
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(destination, bytes);
    exported.push(asset.url);
  }
  return exported;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const origin = process.env['LOVABLE_ASSET_ORIGIN'];
  if (!origin) throw new Error('LOVABLE_ASSET_ORIGIN must point to the public Lovable preview or published site');
  const urls = await exportAssets({ source: 'src', output: process.argv[2] || 'dist', origin });
  console.log(`Exported ${urls.length} CDN assets for self-hosting`);
}