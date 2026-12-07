import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { exportAssets, rewriteAssetUrls, selfHostUrl } from '../scripts/export-assets.mjs';

async function fixture(run) {
  const root = await mkdtemp(path.join(tmpdir(), 'asset-export-'));
  const source = path.join(root, 'src');
  const output = path.join(root, 'public');
  await mkdir(path.join(source, 'assets'), { recursive: true });
  await writeFile(path.join(source, 'card.tsx'), "import picture from '@/assets/pet.png.asset.json';");
  await writeFile(path.join(source, 'assets/pet.png.asset.json'), JSON.stringify({
    url: '/__l5e/assets-v1/pet/pet.png',
    asset_id: 'pet',
    original_filename: 'pet.png',
    content_type: 'image/png',
    size: 3,
  }, null, 2) + '\n');
  await writeFile(path.join(source, 'assets/unused.png.asset.json'), '{}');
  try { await run({ source, output, origin: 'https://example.test' }); }
  finally { await rm(root, { recursive: true, force: true }); }
}

const okFetch = async () => new Response(new Uint8Array([1, 2, 3]), { headers: { 'content-type': 'image/png' } });

test('exports referenced pictures under the Pages-servable path and ignores unused legacy pointers', async () => {
  await fixture(async options => {
    const exported = await exportAssets({ ...options, fetchAsset: okFetch });
    assert.equal(exported.length, 1);
    assert.equal(exported[0].url, '/assets-v1/pet/pet.png');
    assert.deepEqual([...await readFile(path.join(options.output, 'assets-v1/pet/pet.png'))], [1, 2, 3]);
  });
});

test('rewrites the asset pointer so the built page asks for the self-host path', async () => {
  await fixture(async options => {
    const rewritten = await rewriteAssetUrls({ source: options.source });
    assert.equal(rewritten.length, 1);
    assert.equal(rewritten[0].url, '/assets-v1/pet/pet.png');
    const pointer = JSON.parse(await readFile(path.join(options.source, 'assets/pet.png.asset.json'), 'utf8'));
    assert.equal(pointer.url, '/assets-v1/pet/pet.png');
    // 改写之后仍然要攞得到原图（download URL 由 asset_id 重建，唔靠 url 字段）
    const exported = await exportAssets({ ...options, fetchAsset: okFetch });
    assert.equal(exported[0].url, '/assets-v1/pet/pet.png');
  });
});

test('rewriting twice changes nothing the second time', async () => {
  await fixture(async options => {
    await rewriteAssetUrls({ source: options.source });
    const again = await rewriteAssetUrls({ source: options.source });
    assert.deepEqual(again, []);
  });
});

test('self-host path never starts with an underscore (Cloudflare Pages would not serve it)', () => {
  assert.equal(selfHostUrl({ asset_id: 'x', original_filename: 'y.png' }), '/assets-v1/x/y.png');
  assert.ok(!selfHostUrl({ asset_id: 'x', original_filename: 'y.png' }).split('/').some(part => part.startsWith('_')));
});

test('stops deployment instead of shipping a missing image', async () => {
  await fixture(options => assert.rejects(exportAssets({ ...options, fetchAsset: async () => new Response('', { status: 404 }) }), /download failed/));
});

test('rejects HTML masquerading as a successful picture response', async () => {
  await fixture(options => assert.rejects(exportAssets({ ...options, fetchAsset: async () => new Response('404', { headers: { 'content-type': 'text/html' } }) }), /content type/));
});
