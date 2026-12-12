// 伯乐优选池测试 (2.1.0): 内置种子下发、colo 过滤、远程种子生效。
// 离线运行: mock 镜像与上游数据源。
import { test } from 'node:test';
import assert from 'node:assert/strict';

let mirrorSeed = null;
globalThis.fetch = async (input) => {
    const url = typeof input === 'string' ? input : input.url;
    if (url.includes('bole-seed.json')) {
        if (mirrorSeed) return new Response(JSON.stringify(mirrorSeed), { status: 200 });
        return new Response('not found', { status: 404 });
    }
    if (url === 'https://zip.cm.edu.kg/all.txt') {
        return new Response('1.1.1.1:443#JP\n', { status: 200 });
    }
    return new Response('dummy', { status: 200 });
};

const worker = (await import(new URL('../_worker.js', import.meta.url))).default;
const ctx = { waitUntil() {} };

test('内置种子: /bole 下发排序名单, limit 生效', async () => {
    const res = await worker.fetch(new Request('https://x.test/bole?limit=3'), {}, ctx);
    assert.equal(res.status, 200);
    const lines = (await res.text()).trim().split('\n');
    assert.equal(lines.length, 3);
    assert.match(lines[0], /^\d+\.\d+\.\d+\.\d+:443#.+伯乐优选-HKG-01$/);
});

test('colo 过滤: /bole/HKG 只出 HKG, 不存在的机房为空', async () => {
    const res = await worker.fetch(new Request('https://x.test/bole/HKG'), {}, ctx);
    const lines = (await res.text()).trim().split('\n');
    assert.ok(lines.length >= 10);
    assert.ok(lines.every(l => l.includes('伯乐优选-HKG-')));
    const empty = await worker.fetch(new Request('https://x.test/bole/ZZZ'), {}, ctx);
    assert.equal((await empty.text()).trim(), '');
});

test('API 来源: ?api&source=bole 与地区来源并存', async () => {
    const res = await worker.fetch(new Request('https://x.test/?api=1&source=bole&limit=2'), {}, ctx);
    const lines = (await res.text()).trim().split('\n');
    assert.equal(lines.length, 2);
    const region = await worker.fetch(new Request('https://x.test/?api=1&region=JP'), {}, ctx);
    assert.match(await region.text(), /1\.1\.1\.1:443#/);
});

test('种子接口与远程更新: 镜像新名单生效', async () => {
    const before = await (await worker.fetch(new Request('https://x.test/bole-seed.json'), {}, ctx)).json();
    assert.ok(before.entries.length >= 10);
    mirrorSeed = {
        name: 'bole-seed', version: '2099-01-01.1', generated_at: '2099-01-01T00:00:00Z',
        vantage: '境内家宽凌晨', ttl_hours: 48, source: 'self-measured',
        entries: [{ ip: '203.0.113.9', colo: 'NRT', tcp_ms: 55, tls_ms: 65, success_rate: 1, download_mbps: 3 }],
    };
    const waits = [];
    await worker.fetch(new Request('https://x.test/bole-seed.json'), {}, { waitUntil(p) { waits.push(p); } });
    await Promise.all(waits);
    const after = await (await worker.fetch(new Request('https://x.test/bole-seed.json'), {}, ctx)).json();
    assert.equal(after.version, '2099-01-01.1');
    const lines = (await (await worker.fetch(new Request('https://x.test/bole'), {}, ctx)).text()).trim().split('\n');
    assert.match(lines[0], /^203\.0\.113\.9:443#.+伯乐优选-NRT-01$/);
});
