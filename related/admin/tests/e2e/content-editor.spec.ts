import {capturePublication,cleanupPublicationOwner} from '../support/publication-fixture';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';
import { mkdirSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import path from 'node:path';
const local = parseEnv(readFileSync(process.env.LUMIQ_TEST_ENV_FILE || path.resolve(__dirname, '../../../../.lumiq-local/test.env'), 'utf8'));
if (local.API_URL && local.API_URL !== 'http://127.0.0.1:54321') throw Error('Only synthetic local backend is allowed');

const backend = createClient(local.API_URL!, local.SERVICE_ROLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
const password = `Synthetic-${crypto.randomUUID()}!`;
const origin = 'http://127.0.0.1:4259';
const users: Record<string, { id: string; email: string }> = {};
let draftId: string;
test.describe.configure({ mode: 'serial' });
let originalPublication:ReturnType<typeof capturePublication>|undefined;
test.beforeAll(async () => {
  originalPublication=capturePublication('content');
  for (const role of ['admin', 'editor', 'operations']) {
    const email = `b2-${Date.now()}-${role}@example.test`;
    const { data, error } = await backend.auth.admin.createUser({ email, password, email_confirm: true });
    if (error || !data.user) throw new Error('synthetic account creation failed');
    users[role] = { id: data.user.id, email };
    const staff = await backend.from('staff_memberships').insert({ user_id: data.user.id, role, active: true });
    if (staff.error) throw new Error('synthetic staff setup failed');
  }
});
test.afterAll(async () => { await cleanupPublicationOwner(originalPublication,Object.values(users).map(user=>async()=>{const result=await backend.auth.admin.deleteUser(user.id);if(result.error)throw result.error;})); });
async function login(context: BrowserContext, role: string) {
  await context.setExtraHTTPHeaders({ 'x-real-ip': `2001:db8:${crypto.randomUUID().slice(0, 4)}::6` });
  expect((await context.request.post(`${origin}/api/auth/signin`, { headers: { origin }, data: { email: users[role].email, password } })).status()).toBe(200);
}
async function post(context: BrowserContext, url: string, data: Record<string, unknown>) {
  return context.request.post(`${origin}${url}`, { headers: { origin }, data: url === '/api/content/drafts' ? { name: 'Content browser fixture', summary: 'Exercise editing and publishing', ...data } : data });
}
async function holdDraftResponse(page: Page) {
  let release!: () => void; let arrive!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  const arrived = new Promise<void>(resolve => { arrive = resolve; });
  await page.route('**/api/content/drafts', async route => {
    if (route.request().method() !== 'POST') return route.continue();
    const response = await route.fetch(); arrive(); await gate; await route.fulfill({ response });
  });
  return { arrived, release, dispose: async () => { release(); await page.unrouteAll({ behavior: 'wait' }); } };
}
async function draft(context: BrowserContext) { return (await (await context.request.get(`${origin}/api/content/drafts?id=${draftId}`)).json()).data; }
test('sidebar account panel shows the current staff and protects unsaved drafts on sign-out', async ({page, context}) => {
  await login(context, 'admin');
  const created = await post(context, '/api/content/drafts', {action: 'create'});
  expect(created.status()).toBe(200);
  const draftPath = '/content/' + (await created.json()).data.id;
  await page.goto(draftPath);
  const account = page.getByRole('button', {name: '帳號選單', exact: true});
  const panel = page.getByRole('region', {name: '帳號資訊'});
  const signOut = panel.getByRole('button', {name: '退出登錄', exact: true});
  await page.setViewportSize({width: 1440, height: 820});
  await expect(panel).toBeHidden();
  await account.focus();
  await page.keyboard.press('Enter');
  await expect(panel.getByText(users.admin.email, {exact: true})).toBeVisible();
  await expect(panel.getByText('管理員', {exact: true})).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(signOut).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(account).toBeFocused();
  await page.getByRole('button', {name: '摺疊導航'}).click();
  await page.setViewportSize({width: 1024, height: 560});
  await account.click();
  await expect(signOut).toBeInViewport({ratio: 1});
  const panelBox = await panel.boundingBox();
  const triggerBox = await account.boundingBox();
  expect(panelBox!.y + panelBox!.height).toBeLessThanOrEqual(triggerBox!.y);
  await page.getByRole('banner').click();
  await expect(panel).toBeHidden();
  await page.setViewportSize({width: 390, height: 820});
  await expect(account).toBeHidden();
  await page.getByRole('button', {name: '展開導航'}).click();
  for (const width of [390, 320]) {
    await page.setViewportSize({width, height: 740});
    await account.click();
    await expect(signOut).toBeInViewport({ratio: 1});
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await account.click();
    await expect(panel).toBeHidden();
  }
  const name = page.getByLabel('草稿名稱', {exact: true});
  await name.fill('Unsaved draft name');
  await account.click();
  page.once('dialog', dialog => dialog.dismiss());
  await signOut.click();
  await expect(name).toHaveValue('Unsaved draft name');
  expect((await context.request.get('/api/session')).status()).toBe(200);
  page.once('dialog', dialog => dialog.accept());
  await signOut.click();
  await expect(page).toHaveURL(/\/login\?status=signed-out$/);
  await expect(page.getByRole('status')).toHaveText('已安全退出登錄。');
  expect((await context.request.get('/api/session')).status()).toBe(401);
  await page.getByLabel('工作郵箱').fill(users.editor.email);
  await page.getByLabel('密碼', {exact: true}).fill(password);
  await page.getByRole('button', {name: '登錄', exact: true}).click();
  await expect(page.getByRole('heading', {name: '管理總覽'})).toBeVisible();
  const session = await context.request.get('/api/session');
  expect((await session.json()).data).toMatchObject({userId: users.editor.id, role: 'editor'});
  await page.getByRole('button', {name: '展開導航'}).click();
  await account.click();
  await expect(panel.getByText(users.editor.email, {exact: true})).toBeVisible();
  await expect(panel.getByText('內容編輯', {exact: true})).toBeVisible();
  await expect(page.getByRole('link', {name: '團隊與權限'})).toHaveCount(0);
});
test('admin initializes workspace; field errors keep input and expose exact field location', async ({ page, context, browser }) => {
  const editor = await browser.newContext(); await login(editor, 'editor');
  const published = await createClient(local.API_URL!, local.ANON_KEY!, { auth: { persistSession: false } }).rpc('get_published_content');
  expect((await post(editor, '/api/content/drafts', { action: 'create' })).status()).toBe(published.data ? 200 : 403);
  await editor.close();
  expect((await context.request.get(`${origin}/api/content/drafts?id=${crypto.randomUUID()}`)).status()).toBe(401);
  await login(context, 'admin');
  await page.goto('/content');
  await page.getByLabel('草稿名稱', { exact: true }).fill('Content editor browser fixture');
  await page.getByLabel('建立摘要', { exact: true }).fill('Exercise field validation and publishing');
  await page.getByRole('button', { name: '新建草稿', exact: true }).click();
  await expect(page).toHaveURL(/\/content\/[0-9a-f-]+$/);
  draftId = new URL(page.url()).pathname.split('/').pop()!;
  await page.locator('.visual-all-fields > summary').click();
  await expect(page.getByLabel('頁面範圍')).toBeVisible({ timeout: 2000 });
  await page.getByLabel('頁面範圍').selectOption('/products/ola');
  await page.getByLabel('搜索字段').fill('products.ola.name');
  await page.getByLabel('字段分組').selectOption('products');
  const name = page.locator('[id="field-products.ola.name"]');
  await expect(page.getByText('產品名稱', { exact: true })).toBeVisible();
  await name.fill('<script>invalid</script>');
  await page.getByLabel('本次修改摘要', { exact: true }).fill('Verify edited fields and save behavior');
  await page.getByRole('button', { name: '保存草稿', exact: true }).click();
  await expect(page.locator('main').getByRole('alert')).toContainText('products.ola.name');
  await expect(name).toHaveValue('<script>invalid</script>');
  await page.getByRole('button', { name: '定位 products.ola.name', exact: true }).click();
  await expect(name).toBeFocused();
  await name.fill('B2 合成測試 Ola');
  await page.getByLabel('本次修改摘要', { exact: true }).fill('Verify edited fields and save behavior');
  await page.getByRole('button', { name: '保存草稿', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('草稿已保存');
  await page.getByLabel('搜索字段').fill('產品名稱');
  await expect(name).toBeVisible();
  await page.getByLabel('搜索字段').fill('B2 合成測試 Ola');
  await expect(name).toBeVisible();
  await page.getByLabel('頁面範圍').selectOption('/contact');
  await page.getByLabel('字段分組').selectOption('messages');
  await page.getByLabel('文案語言').selectOption('ja');
  await page.getByLabel('搜索字段').fill('');
  await expect(page.locator('.content-field').first()).toContainText('日文');
  await expect(page.locator('.content-field').first()).toContainText('聯繫');
  await page.getByLabel('頁面範圍').selectOption('all');
  await page.getByLabel('字段分組').selectOption('products');
  await page.getByLabel('搜索字段').fill('products.nest.price.kind');
  await page.locator('[id="field-products.nest.price.kind"]').selectOption('usd');
  const amount = page.getByLabel('參考金額（美元）', { exact: true });
  await amount.fill('not-a-number');
  await expect(amount).toHaveValue('not-a-number');
  await page.getByLabel('本次修改摘要', { exact: true }).fill('Verify edited fields and save behavior');
  await page.getByRole('button', { name: '保存草稿', exact: true }).click();
  await expect(page.locator('main').getByRole('alert')).toContainText('products.nest.price');
  await expect(amount).toHaveValue('not-a-number');
  await page.getByLabel('字段分組').selectOption('messages');
  await page.getByRole('button', { name: '定位 products.nest.price', exact: true }).click();
  await expect(page.getByLabel('字段分組')).toHaveValue('products');
  await expect(amount).toBeFocused();
  await expect(amount).toHaveAttribute('aria-invalid', 'true');
  await expect(amount).toHaveAttribute('id', 'field-products.nest.price.amount');
  await expect(amount).toHaveValue('not-a-number');
  await page.locator('[id="field-products.nest.price.kind"]').selectOption('pending');
  await page.getByLabel('本次修改摘要', { exact: true }).fill('Verify edited fields and save behavior');
  await page.getByRole('button', { name: '保存草稿', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('草稿已保存');
});

for (const action of ['save', 'submit'] as const) {
  test(`pending ${action} response prevents editing and cannot mark newer text saved`, async ({ page, context }) => {
    await login(context, 'admin');
    const created = await post(context, '/api/content/drafts', { action: 'create' });
    expect(created.status()).toBe(200); const ownId = (await created.json()).data.id;
    await page.goto(`/content/${ownId}`); await page.locator('.visual-all-fields > summary').click();
    await page.getByLabel('字段分組').selectOption('products');
    await page.getByLabel('搜索字段').fill('products.ola.name');
    const name = page.locator('[id="field-products.ola.name"]');
    const requestText = action === 'save' ? 'Delayed save request content' : await name.inputValue();
    if (action === 'save') {
      await name.fill(requestText);
      await page.getByLabel('本次修改摘要', { exact: true }).fill('Verify pending save behavior');
    }
    const held = await holdDraftResponse(page);
    try {
      await page.getByRole('button', { name: action === 'save' ? '保存草稿' : '提交審覈', exact: true }).click();
      await held.arrived;
      await expect(name).toBeDisabled();
      await page.getByRole('button', {name: '帳號選單'}).click();
      await page.getByRole('button', {name: '退出登錄'}).click();
      await expect(page.getByRole('status')).toContainText('草稿正在處理中，請稍後再退出登錄');
      await expect(name).toHaveValue(requestText);
      await expect(page.getByLabel('字段分組')).toBeDisabled();
      await expect(page.getByRole('button', { name: '發佈當前版本', exact: true })).toBeDisabled();
      held.release();
      await expect(page.getByRole('status')).toContainText(action === 'save' ? '草稿已保存' : '已提交審覈');
      await expect(name).toBeEnabled();
      await expect(name).toHaveValue(requestText);
      const stored = (await (await context.request.get(`${origin}/api/content/drafts?id=${ownId}`)).json()).data;
      expect(stored.snapshot.products.ola.name).toBe(requestText);
      await name.fill('New edit after pending operation finished');
      await expect(page.getByText('有未保存修改', { exact: true })).toBeVisible();
      await expect(page.getByRole('button', { name: '發佈當前版本', exact: true })).toBeDisabled();
    } finally { await held.dispose(); }
  });
}
test('concurrent_draft_save_conflicts and draft_never_changes_public_release', async ({ context }) => {
  await login(context, 'admin');
  expect((await context.request.post(`${origin}/api/content/drafts`, { data: { action: 'create' } })).status()).toBe(403);
  const current = await draft(context);
  const anonymous = createClient(local.API_URL!, local.ANON_KEY!, { auth: { persistSession: false } });
  const before = await anonymous.rpc('get_published_content');
  const results = await Promise.all(['A', 'B'].map(async name => {
    const snapshot = structuredClone(current.snapshot); snapshot.products.ola.name = `Concurrent ${name}`;
    return (await post(context, '/api/content/drafts', { id: draftId, expectedVersion: current.version, snapshot })).json();
  }));
  expect(results.filter(result => result.ok)).toHaveLength(1);
  expect(results.filter(result => !result.ok)).toEqual([expect.objectContaining({ error: 'CONFLICT' })]);
  expect((await anonymous.rpc('get_published_content')).data).toEqual(before.data);
});
test('stale browser retains input and offers a downloadable conflict copy', async ({ page, context }) => {
  await login(context, 'admin'); await page.goto(`/content/${draftId}`); await page.locator('.visual-all-fields > summary').click();
  await page.getByLabel('字段分組').selectOption('products'); await page.getByLabel('搜索字段').fill('products.ola.name');
  await page.locator('[id="field-products.ola.name"]').fill('My unsaved conflict copy');
  const current = await draft(context); current.snapshot.products.ola.name = 'Other window saved';
  expect((await post(context, '/api/content/drafts', { id: draftId, expectedVersion: current.version, snapshot: current.snapshot })).status()).toBe(200);
  const held = await holdDraftResponse(page);
  try {
    await page.getByLabel('本次修改摘要', { exact: true }).fill('Verify edited fields and save behavior');
    await page.getByRole('button', { name: '保存草稿', exact: true }).click();
    await held.arrived;
    await expect(page.locator('[id="field-products.ola.name"]')).toBeDisabled();
  } finally { await held.dispose(); }
  await expect(page.locator('main').getByRole('alert')).toContainText('衝突');
  await expect(page.locator('[id="field-products.ola.name"]')).toHaveValue('My unsaved conflict copy');
  await page.locator('[id="field-products.ola.name"]').fill('Corrected input after conflict response');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: '下載衝突副本', exact: true }).click();
  expect((await download).suggestedFilename()).toContain('conflict');
  await page.getByRole('button', { name: '載入最新草稿', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('已載入最新草稿');
  await page.locator('[id="field-products.ola.name"]').fill('Merge into latest draft without replacing backup');
  const retainedDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: '下載衝突副本', exact: true }).click();
  const retained = await retainedDownload;
  const copy = JSON.parse(readFileSync((await retained.path())!, 'utf8'));
  expect(copy.snapshot.products.ola.name).toBe('Corrected input after conflict response');
  expect(copy.expectedVersion).toBe(current.version);
});
test('editor settings bypass and operations drafts access are denied by server and direct RPC', async ({ browser }) => {
  const context = await browser.newContext(); await login(context, 'editor');
  const current = await draft(context);
  current.snapshot.settings.supportEmail = 'bypass@example.test';
  expect((await post(context, '/api/content/drafts', { id: draftId, expectedVersion: current.version, snapshot: current.snapshot })).status()).toBe(403);
  expect((await post(context, '/api/content/publish', { id: draftId, expectedVersion: current.version })).status()).toBe(403);
  const direct = createClient(local.API_URL!, local.ANON_KEY!, { auth: { persistSession: false } });
  await direct.auth.signInWithPassword({ email: users.editor.email, password });
  expect((await direct.rpc('publish_content_draft', { id: draftId, expected_version: current.version })).error?.code).toBe('42501');
  expect((await direct.rpc('save_content_draft', { id: draftId, expected_version: current.version, snapshot: current.snapshot })).error?.code).toBe('42501');
  const page = await context.newPage(); await page.goto(`/content/${draftId}`); await page.locator('.visual-all-fields > summary').click();
  expect(await page.getByRole('option', { name: '系統設置' }).count()).toBe(0);
  const valid = await draft(context); valid.snapshot.products.ola.name = 'Editor ordinary content';
  const saved = await post(context, '/api/content/drafts', { id: draftId, expectedVersion: valid.version, snapshot: valid.snapshot });
  expect(saved.status()).toBe(200);
  const submitted = await post(context, '/api/content/drafts', { action: 'submit', id: draftId, expectedVersion: (await saved.json()).data.version });
  expect(submitted.status()).toBe(200); expect((await draft(context)).status).toBe('submitted');
  await context.close();
  const ops = await browser.newContext(); await login(ops, 'operations');
  expect((await ops.request.get(`${origin}/api/content/drafts?id=${draftId}`)).status()).toBe(403);
  await ops.close();
});
test('bad ICU and missing locales saved by raw RPC cannot be published; valid publish and rollback create history', async ({ page, context }) => {
  await login(context, 'admin');
  const current = await draft(context);
  const direct = createClient(local.API_URL!, local.ANON_KEY!, { auth: { persistSession: false } });
  await direct.auth.signInWithPassword({ email: users.admin.email, password });
  const invalid = structuredClone(current.snapshot); invalid.settings.contactText.en = 'Broken {'; delete invalid.messages.ja;
  const raw = await direct.rpc('save_content_draft', { id: draftId, expected_version: current.version, snapshot: invalid });
  expect(raw.error).toBeNull();
  expect((await direct.rpc('publish_content_draft', { id: draftId, expected_version: raw.data.version })).error?.message).toBe('VALIDATION_REQUIRED');
  const rejected = await post(context, '/api/content/publish', { id: draftId, expectedVersion: raw.data.version });
  expect(rejected.status()).toBe(400); expect((await rejected.json()).issues.length).toBeGreaterThan(0);
  const restored = await post(context, '/api/content/drafts', { id: draftId, expectedVersion: raw.data.version, snapshot: current.snapshot });
  expect(restored.status()).toBe(200);
  await page.goto(`/content/${draftId}`); await page.locator('.visual-all-fields > summary').click();
  await page.getByRole('button', { name: '提交審覈', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('已提交審覈');
  await page.getByRole('button', { name: '發佈當前版本', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('60 秒');
  const first = (await direct.rpc('get_published_content')).data;
  expect(first.snapshot.products.ola.name).toBe(current.snapshot.products.ola.name);
  await page.getByLabel('字段分組').selectOption('settings');
  await page.getByLabel('搜索字段').fill('settings.supportEmail');
  await page.getByLabel('客服郵箱', { exact: true }).fill('admin-settings@example.test');
  await page.getByLabel('本次修改摘要', { exact: true }).fill('Verify edited fields and save behavior');
  await page.getByRole('button', { name: '保存草稿', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('草稿已保存');
  await page.getByRole('button', { name: '發佈當前版本', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('60 秒');
  expect((await direct.rpc('get_published_content')).data.snapshot.settings.supportEmail).toBe('admin-settings@example.test');
  await page.goto('/content');
  const row = page.getByRole('row').filter({ hasText: first.releaseId });
  await row.getByRole('button', { name: '回滾至此版本' }).click();
  await expect(page.getByRole('status')).toContainText('60 秒');
  const rolled = (await direct.rpc('get_published_content')).data;
  expect(rolled.releaseId).not.toBe(first.releaseId);
  expect(rolled.snapshot).toEqual(first.snapshot);
  const events = await direct.from('audit_events').select('action').eq('actor_id', users.admin.id);
  expect(events.data).toEqual(expect.arrayContaining([{ action: 'content.published' }, { action: 'content.rolled_back' }]));
  await page.goto(`/content/${draftId}`); await page.locator('.visual-all-fields > summary').click();
  await page.getByLabel('字段分組').selectOption('products');
  await page.getByLabel('頁面範圍').selectOption('/products/ola');
  await page.getByLabel('搜索字段').fill('');
  const evidence = path.resolve(__dirname, '../../../../.lumiq-local/evidence/task-6-evidence'); mkdirSync(evidence, { recursive: true });
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: width === 1440 ? 1000 : 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: path.join(evidence, width === 1440 ? 'content-editor-desktop.png' : `content-editor-mobile-${width}.png`) });
    if (width !== 1440) {
      await page.locator('.content-field').first().scrollIntoViewIfNeeded();
      await page.screenshot({ path: path.join(evidence, `content-editor-mobile-${width}-fields.png`) });
    }
  }
});

test('one staff login opens the live editor and the independently saved draft', async ({page, context}) => {
  test.setTimeout(120_000);
  await login(context, 'editor');
  const created = await post(context, '/api/content/drafts', {action:'create'});
  expect(created.status()).toBe(200);
  const id = (await created.json()).data.id;
  await page.goto(`/content/${id}`);
  await page.getByLabel('預覽頁面').selectOption('/about');
  const frame = page.frameLocator('iframe[title="官網內容實時預覽"]');
  const title = frame.locator('#about-title span').first();
  await expect(title).toBeVisible({timeout:60000});
  const storedTitle = await title.innerText();
  await title.click();
  const field = page.locator('.visual-selection textarea').first();
  await field.fill('An unsaved editor preview');
  await expect(title).toHaveText('An unsaved editor preview');
  const [saved] = await Promise.all([
    context.waitForEvent('page'),
    page.getByRole('link',{name:'預覽已保存草稿',exact:true}).click(),
  ]);
  await expect(saved.getByRole('heading',{name:'已保存的草稿預覽'})).toBeVisible();
  await expect(saved.frameLocator('iframe').locator('#about-title span').first()).toHaveText(storedTitle);
  expect(new URL(saved.url()).origin).toBe(origin);
  expect((await context.cookies()).some(cookie=>cookie.name.startsWith('lumiq-website-auth'))).toBe(false);
});

// A temporarily unavailable website must not discard the authenticated editor's changes.
test('blocked embedded preview keeps edits and offers a saved standalone preview', async ({page, context}) => {
  await login(context, 'admin');
  const created = await post(context, '/api/content/drafts', {action:'create'});
  expect(created.status()).toBe(200);
  const id = (await created.json()).data.id;
  await page.route('**/editor-canvas?**', async route => {
    if (route.request().frame().parentFrame()) return route.fulfill({status:503,contentType:'text/html',body:'<main>Temporarily unavailable</main>'});
    return route.continue();
  });
  await page.goto(`/content/${id}`);
  await page.locator('.visual-all-fields > summary').click();
  await page.getByLabel('字段分組').selectOption('products');
  await page.getByLabel('搜索字段').fill('products.ola.name');
  const input = page.locator('[id="field-products.ola.name"]');
  await input.fill('Unsaved edit retained');
  const fallback = page.getByRole('link',{name:'獨立窗口預覽已保存草稿',exact:true});
  await expect(fallback).toBeVisible({timeout:12000});
  const target = new URL((await fallback.getAttribute('href'))!, page.url());
  expect(target.origin).toBe(origin);
  expect(target.pathname).toBe(`/content/${id}`);
  expect(target.searchParams.get('view')).toBe('saved');
  await expect(fallback).toHaveAttribute('target','_blank');
  await expect(fallback).toHaveAttribute('rel',/noopener/);
  await expect(input).toHaveValue('Unsaved edit retained');
  await page.getByRole('button',{name:'重新載入預覽',exact:true}).click();
  await expect(input).toHaveValue('Unsaved edit retained');
  await expect(page.getByRole('button',{name:'保存草稿',exact:true})).toBeEnabled();
});
