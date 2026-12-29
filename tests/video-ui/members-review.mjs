// Isolated headless checks: presence and push requests are fixtures, nobody is called.
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { chromium } from '@playwright/test';
const require = createRequire(import.meta.url);
const kitRequire = createRequire(require.resolve('@sveltejs/kit/package.json'));
const folder = dirname(fileURLToPath(import.meta.url));
const plugin = dirname(kitRequire.resolve('@sveltejs/vite-plugin-svelte/package.json'));
const { svelte, vitePreprocess } = await import(pathToFileURL(resolve(plugin, 'src/index.js')).href);
const fixtures = {
  name: 'member-fixtures',
  enforce: 'pre',
  resolveId(id, importer) {
    if (id === '$app/environment') return '\0kit-test';
    if (id.endsWith('/ChatNetworkService') && importer?.includes('ChatUserList.svelte')) return '\0presence';
  },
  load(id) {
    if (id === '\0kit-test')
      return 'export const browser=true;export const dev=true;export const building=false;export const version="test";';
    if (id === '\0presence')
      return `import {writable} from 'svelte/store';
        export const ChatNetworkService={applyUsersEvent:writable([
          {hash:'on1',nickname:'접속자 하나',icon:'',computer:true,mobile:false},
          {hash:'on2',nickname:'접속자 둘',icon:'',computer:false,mobile:true}])};`;
  }
};
const server = await createServer({
  configFile: false,
  root: folder,
  plugins: [fixtures, svelte({ configFile: false, preprocess: vitePreprocess() })],
  server: { host: '127.0.0.1', port: 0, fs: { allow: [resolve(folder, '../..')] } }
});
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ headless: true, channel: process.env.VIDEO_TEST_BROWSER || 'msedge' });
  const page = await browser.newPage({ viewport: { width: 300, height: 420 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  let dialogs = 0;
  page.on('dialog', (dialog) => { dialogs++; dialog.accept(); });
  const calls = [];
  const statuses = [429, 204];
  await page.route('https://mycast.xyz:8002/push/**', async (route) => {
    const request = route.request();
    const headers = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Authorization,Content-Type',
      'Access-Control-Allow-Methods': 'POST,OPTIONS'
    };
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    assert.equal(request.headers().authorization, 'Bearer fixture-owner');
    if (request.url().endsWith('/call')) {
      calls.push(request.postDataJSON().hash);
      return route.fulfill({ status: statuses.shift(), headers });
    }
    return route.fulfill({
      status: 200, headers, contentType: 'application/json',
      body: JSON.stringify([
        { hash: 'on1', nickname: '접속자 하나', callable: true },
        { hash: 'off1', nickname: '호출되는 사람', callable: true },
        { hash: 'off2', nickname: '아주 긴 닉네임을 사용하는 호출 안되는 사람', callable: false }
      ])
    });
  });
  await page.goto('http://127.0.0.1:' + server.httpServer.address().port + '/members.html');
  await page.getByText('호출되는 사람', { exact: true }).waitFor();
  const rows = page.locator('.chat-user-entry');
  assert.equal(await rows.count(), 4, 'Online members are not repeated under recent members');
  const boxes = await rows.evaluateAll((items) => items.map((x) => {
    const r = x.getBoundingClientRect(), a = x.querySelector('.user-icon').getBoundingClientRect();
    const n = x.querySelector('p').getBoundingClientRect();
    return { left: r.left, width: r.width, content: x.clientHeight, avatar: [a.left, a.width, a.height], name: [n.left, n.top - r.top] };
  }));
  for (const box of boxes) assert.deepEqual(box, boxes[0], 'Offline rows share the online row layout');
  await page.screenshot({ path: process.env.MEMBERS_SHOT || '../members-list.png' });
  await page.getByText('호출 안되는 사람').click();
  const modal = page.locator('.modal');
  assert.equal(await modal.count(), 0, 'Unavailable members cannot be called');
  await page.getByText('호출되는 사람', { exact: true }).click();
  await modal.getByText('오프라인 유저 호출').waitFor();
  assert.equal(await modal.locator('.name').innerText(), '호출되는 사람');
  assert.deepEqual(calls, [], 'Opening the modal does not call anyone');
  await page.setViewportSize({ width: 420, height: 420 });
  await page.screenshot({ path: process.env.CALL_SHOT || '../members-call.png' });
  await modal.locator('button').click();
  await modal.getByText('잠시 후 다시 시도해 주세요.').waitFor();
  await page.screenshot({ path: process.env.ERROR_SHOT || '../members-call-error.png' });
  assert.equal(await modal.count(), 1, 'A refused call keeps the modal open');
  await modal.press('Enter');
  await page.getByText('호출 요청을 보냈습니다.').waitFor();
  await modal.waitFor({ state: 'detached' });
  assert.deepEqual(calls, ['off1', 'off1']);
  await page.getByText('접속자 하나', { exact: true }).click();
  await modal.getByText('유저 호출', { exact: true }).waitFor();
  assert.equal(await modal.locator('.name').count(), 0, 'Online calls keep their existing modal');
  await page.screenshot({ path: process.env.ONLINE_SHOT || '../members-online-call.png' });
  assert.equal(dialogs, 0, 'No browser dialogs are used');
  assert.deepEqual(errors, []);
  console.log('PASS: recent members match online rows, are not duplicated, and only callable members can be called.');
} finally {
  await browser?.close();
  await server.close();
}
