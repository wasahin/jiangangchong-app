import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { exportAssets } from '../scripts/export-assets.mjs';

async function fixture(run) {
  const root = await mkdtemp(path.join(tmpdir(), 'asset-export-'));
  const source = path.join(root, 'src');
  const output = path.join(root, 'dist');
  await mkdir(path.join(source, 'assets'), { recursive: true });
  await writeFile(path.join(source, 'card.tsx'), "import picture from '@/assets/pet.png.asset.json';");
  await writeFile(path.join(source, 'assets/pet.png.asset.json'), JSON.stringify({
    url: '/__l5e/assets-v1/pet/pet.png', content_type: 'image/png', size: 3,
  }));
  await writeFile(path.join(source, 'assets/unused.png.asset.json'), '{}');
  try { await run({ source, output, origin: 'https://example.test' }); }
  finally { await rm(root, { recursive: true, force: true }); }
}

test('exports referenced pictures at the exact URL path and ignores unused legacy pointers', async () => {
  await fixture(async options => {
    const urls = await exportAssets({ ...options, fetchAsset: async () => new Response(new Uint8Array([1, 2, 3]), { headers: { 'content-type': 'image/png' } }) });
    assert.deepEqual(urls, ['/__l5e/assets-v1/pet/pet.png']);
    assert.deepEqual([...await readFile(path.join(options.output, urls[0]))], [1, 2, 3]);
  });
});
test('stops deployment instead of shipping a missing image', async () => {
  await fixture(options => assert.rejects(exportAssets({ ...options, fetchAsset: async () => new Response('', { status: 404 }) }), /download failed/));
});
test('rejects HTML masquerading as a successful picture response', async () => {
  await fixture(options => assert.rejects(exportAssets({ ...options, fetchAsset: async () => new Response('404', { headers: { 'content-type': 'text/html' } }) }), /content type/));
});