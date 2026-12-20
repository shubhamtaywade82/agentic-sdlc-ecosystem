import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import { chromium, Browser, Page } from 'playwright';
import { createWorkspaceServer, WorkspaceServerInstance } from '../src/server';

const REPO_ROOT = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');

async function launchBrowser(): Promise<Browser> {
  try {
    return await chromium.launch({ channel: 'chrome', headless: true });
  } catch {
    return await chromium.launch({ headless: true });
  }
}

function portOf(srv: WorkspaceServerInstance): number {
  const addr = srv.server.address();
  if (!addr || typeof addr === 'string') throw new Error('unexpected server address');
  return (addr as net.AddressInfo).port;
}

async function testRepoUI(browser: Browser): Promise<void> {
  const externalUrl = process.env.TEST_BASE_URL;
  const srv = externalUrl ? null : createWorkspaceServer({ rootDir: REPO_ROOT, port: 0, watch: true });
  if (srv) await srv.ready;
  const baseUrl = externalUrl || `http://127.0.0.1:${portOf(srv as WorkspaceServerInstance)}`;

  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push('CONSOLE: ' + m.text());
  });
  page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));

  try {
    await page.goto(baseUrl + '/', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('#tree > ul > li', { timeout: 10000 });

    const topCount = await page.locator('#tree > ul > li').count();
    console.log('top-level items:', topCount);
    const expectedTopCount = fs
      .readdirSync(REPO_ROOT, { withFileTypes: true })
      .filter((e) => !e.name.startsWith('.') && !['node_modules', '__pycache__'].includes(e.name)).length;
    assert.equal(topCount, expectedTopCount, `Expected ${expectedTopCount} top-level non-hidden items`);

    // Verify skip link target integrity
    const skipTargetExists = await page.evaluate(() => {
      const skip = document.querySelector('a.skip');
      if (!skip) return false;
      const targetId = (skip.getAttribute('href') || '').replace(/^#/, '');
      return Boolean(targetId && document.getElementById(targetId));
    });
    assert.equal(skipTargetExists, true, 'Skip link must point to an existing target element');

    // Verify live status badge shows connected state
    await page.waitForFunction(
      () => {
        const el = document.getElementById('liveStatus');
        return el && /live|watching/i.test(el.textContent || '');
      },
      null,
      { timeout: 6000 }
    );

    // 4-level folder expansion & deep file selection
    const docsDir = page.locator('#tree li.dir[data-path="docs"]');
    await docsDir.click();
    await page.waitForSelector('#tree li.dir[data-path="docs"] > ul > li', { timeout: 5000 });
    const docsChildren = await docsDir.locator('> ul > li').count();
    console.log('docs children:', docsChildren);
    assert.equal(docsChildren, 5);

    const archDir = page.locator('#tree li.dir[data-path="docs/architecture"]');
    await archDir.click();
    await page.waitForSelector('#tree li.dir[data-path="docs/architecture"] > ul > li', { timeout: 5000 });

    const ueoDir = page.locator('#tree li.dir[data-path="docs/architecture/universal-engineering-orchestration"]');
    await ueoDir.click();
    await page.waitForSelector(
      '#tree li.dir[data-path="docs/architecture/universal-engineering-orchestration"] > ul > li',
      { timeout: 5000 }
    );
    const ueoChildren = await ueoDir.locator('> ul > li').count();
    console.log('ueo children:', ueoChildren);
    assert.equal(ueoChildren, 14);

    const target = page.locator(
      '#tree li.file[data-path="docs/architecture/universal-engineering-orchestration/README.md"]'
    );
    const targetCount = await target.count();
    console.log('target file count:', targetCount);
    assert.equal(targetCount, 1);

    await target.click();
    await page.waitForFunction(
      () => location.hash === '#/docs%2Farchitecture%2Funiversal-engineering-orchestration%2FREADME.md',
      null,
      { timeout: 5000 }
    );
    await page.waitForFunction(
      () => (document.getElementById('content')?.innerText || '').includes('Universal Engineering Orchestration'),
      null,
      { timeout: 5000 }
    );

    const selectedCount = await page.locator('#tree li.selected').count();
    console.log('selected count:', selectedCount);
    assert.equal(selectedCount, 1);

    // Deep Explorer tree filter check (finds nested file across unopened folders & clears cleanly)
    await page.fill('#treeFilterInput', 'CONFIGURATION_SCHEMA');
    await page.waitForSelector('#tree li.file[data-path="docs/specs/workspace-brain/CONFIGURATION_SCHEMA.json"]:not(.hidden)', {
      timeout: 5000
    });
    await page.locator('#clearTreeFilterBtn').click();
    await page.waitForFunction(
      (count: number) => document.querySelectorAll('#tree > ul > li:not(.hidden)').length === count,
      expectedTopCount,
      { timeout: 4000 }
    );

    // Explorer keyboard navigation check (ArrowDown moves focus to next visible row)
    await page.locator('#tree > ul > li').first().locator('> .tree-row').focus();
    await page.keyboard.press('ArrowDown');
    const secondFocused = await page.evaluate(() => document.activeElement?.closest('li')?.dataset.path || '');
    assert.ok(secondFocused.length > 0, 'ArrowDown in Explorer must move focus to next tree row');

    // Explorer sort toggle (Name -> Recent -> Name)
    await page.locator('#sortTreeBtn').click();
    await page.waitForFunction(() => document.getElementById('sortTreeBtn')?.textContent === 'Recent', null, {
      timeout: 4000
    });
    await page.locator('#sortTreeBtn').click();
    await page.waitForFunction(() => document.getElementById('sortTreeBtn')?.textContent === 'Name', null, {
      timeout: 4000
    });

    // Overview dashboard check
    await page.locator('[data-tab-id="__overview__"]').click();
    await page.waitForSelector('[data-overview-root]', { timeout: 5000 });
    const overviewText = await page.locator('#content').innerText();
    assert.ok(
      overviewText.includes('Workspace Brain') && overviewText.includes('Recent'),
      'Overview must render workspace stats and recent files'
    );

    // Command Palette (Ctrl+K) check
    await page.keyboard.press('Control+k');
    await page.waitForSelector('#cmdPalette[open], #cmdPalette.open', { timeout: 3000 });
    await page.fill('#cmdInput', 'CONFIGURATION_SCHEMA.json');
    await page.waitForSelector('#cmdList .cmd-item', { timeout: 4000 });
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => location.hash.includes('CONFIGURATION_SCHEMA.json'), null, { timeout: 5000 });
    // JSON interactive tree (expand all + check nested value)
    await page.waitForSelector('#jsonExpandAllBtn', { timeout: 5000 });
    await page.locator('#jsonExpandAllBtn').click();
    await page.waitForFunction(
      () => (document.getElementById('content')?.innerText || '').includes('agent-memory-kit'),
      null,
      { timeout: 5000 }
    );

    // Multi-tab check: should have Overview + at least 2 file tabs
    const tabCount = await page.locator('#tabBar .tab-item').count();
    assert.ok(tabCount >= 3, `Expected >= 3 tabs, got ${tabCount}`);

    // View mode toggle Raw -> Rendered
    await page.locator('#viewToggle button[data-view="raw"]').click();
    await page.waitForSelector('#content .numbered-code', { timeout: 3000 });
    await page.locator('#viewToggle button[data-view="rendered"]').click();

    // Content search tab check
    await page.locator('#sbTabs button[data-sb-tab="search"]').click();
    await page.fill('#contentSearchInput', 'universal');
    await page.waitForSelector('#contentSearchResults .sr-item', { timeout: 5000 });
    const srCount = await page.locator('#contentSearchResults .sr-item').count();
    assert.ok(srCount > 0, 'Content search should return matches');

    // Git sidebar tab check
    await page.locator('#sbTabs button[data-sb-tab="git"]').click();
    await page.waitForSelector('#gitPanel [data-git-branch]', { timeout: 5000 });
    const branchText = await page.locator('#gitPanel [data-git-branch]').innerText();
    assert.ok(branchText.trim().length > 0, 'Git branch should be rendered');

    // Inspector tabs check (Live feed)
    await page.locator('#inspectorTabs button[data-insp-tab="live"]').click();
    await page.waitForSelector('#liveFeedList', { timeout: 3000 });

    // Theme toggle check (dark -> light -> dark)
    const initialTheme = await page.evaluate(() => document.documentElement.dataset.theme || 'dark');
    await page.locator('#themeToggle').click();
    const toggledTheme = await page.evaluate(() => document.documentElement.dataset.theme);
    assert.notEqual(toggledTheme, initialTheme, 'Theme toggle must switch theme');
    await page.locator('#themeToggle').click();

    // Mobile responsive check (375x812) - zero horizontal overflow
    await page.setViewportSize({ width: 375, height: 812 });
    await page.waitForTimeout(200);
    const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert.equal(hasOverflow, false, 'Mobile viewport must have no horizontal overflow');

    await page.locator('#mobileToggle').click();
    await page.waitForSelector('#sidebar.open', { timeout: 3000 });
    await page.locator('#overlay').click();

    console.log('ERRORS:', JSON.stringify(errors));
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
    if (srv) await srv.close();
  }
}

async function testLiveUpdatesAndRecovery(browser: Browser): Promise<void> {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wb-ui-live-'));
  fs.writeFileSync(path.join(tmpDir, 'README.md'), '# Sandbox Root\nWelcome.\n', 'utf8');
  const srv = createWorkspaceServer({ rootDir: tmpDir, port: 0, watch: true });
  await srv.ready;
  const baseUrl = `http://127.0.0.1:${portOf(srv)}`;

  const page = await browser.newPage({ viewport: { width: 1280, height: 840 } });
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push('CONSOLE: ' + m.text());
  });
  page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));

  try {
    await page.goto(baseUrl + '/', { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForSelector('#tree > ul > li', { timeout: 5000 });
    await page.waitForFunction(
      () => /live|watching/i.test(document.getElementById('liveStatus')?.textContent || ''),
      null,
      { timeout: 5000 }
    );

    // 1. Create a file on disk -> tree updates live without reload
    const liveFile = path.join(tmpDir, 'live-doc.md');
    const filler = Array.from({ length: 45 }, (_, i) => `Line ${i + 1}: Workspace live telemetry check.`).join('\n\n');
    fs.writeFileSync(liveFile, `# Live Doc V1\n\n${filler}\n`, 'utf8');

    await page.waitForSelector('#tree li.file[data-path="live-doc.md"]', { timeout: 5000 });
    await page.locator('#tree li.file[data-path="live-doc.md"]').click();
    await page.waitForFunction(
      () => (document.getElementById('content')?.innerText || '').includes('Live Doc V1'),
      null,
      { timeout: 5000 }
    );

    // Scroll down and verify auto-reload on disk edit preserves approximate scroll and updates text
    await page.evaluate(() => {
      const c = document.getElementById('content');
      if (c) c.scrollTop = 320;
    });
    await new Promise((r) => setTimeout(r, 150));
    fs.writeFileSync(liveFile, `# Live Doc V2\n\nUpdated Live Marker XYZ\n\n${filler}\n`, 'utf8');

    await page.waitForFunction(
      () => (document.getElementById('content')?.innerText || '').includes('Updated Live Marker XYZ'),
      null,
      { timeout: 6000 }
    );
    const scrollAfter = await page.evaluate(() => document.getElementById('content')?.scrollTop || 0);
    assert.ok(scrollAfter > 100, `Expected scrollTop preserved (>100), got ${scrollAfter}`);

    // 2. Pause auto-reload -> external change shows banner instead of overwriting mid-read
    await page.locator('#autoReloadToggle').click();
    await new Promise((r) => setTimeout(r, 150));
    fs.writeFileSync(liveFile, `# Live Doc V3\n\nQueued Update Marker ABC\n\n${filler}\n`, 'utf8');
    await page.waitForSelector('#staleBanner:not([hidden])', { timeout: 5000 });
    const textBeforeReload = await page.locator('#content').innerText();
    assert.equal(textBeforeReload.includes('Queued Update Marker ABC'), false);
    await page.locator('#staleReloadBtn').click();
    await page.waitForFunction(
      () => (document.getElementById('content')?.innerText || '').includes('Queued Update Marker ABC'),
      null,
      { timeout: 5000 }
    );

    // 3. Delete open file -> tree removes it and UI shows graceful recovery state without error
    await page.locator('#autoReloadToggle').click(); // resume auto-reload
    await new Promise((r) => setTimeout(r, 150));
    fs.unlinkSync(liveFile);
    await page.waitForFunction(
      () => !document.querySelector('#tree li.file[data-path="live-doc.md"]'),
      null,
      { timeout: 5000 }
    );
    await page.waitForSelector('#deletedNotice, [data-deleted-recovery]', { timeout: 5000 });

    assert.deepEqual(errors, []);
  } finally {
    await page.close();
    await srv.close();
    await new Promise((r) => setTimeout(r, 100));
    fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 60 });
  }
}

(async () => {
  const browser = await launchBrowser();
  try {
    await testRepoUI(browser);
    await testLiveUpdatesAndRecovery(browser);
    console.log('ALL PLAYWRIGHT UI & LIVE TESTS PASSED');
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
