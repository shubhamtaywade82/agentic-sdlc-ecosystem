const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(3000);
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
  // expand docs folder
  const docsDir = page.locator('#tree li.dir[data-path="docs"]');
  console.log('docs dir count:', await docsDir.count());
  await docsDir.click();
  await page.waitForTimeout(1000);
  console.log('after docs expand, children:', await page.locator('#tree li.dir[data-path="docs"] > ul > li').count());
  // expand nested
  const archDir = page.locator('#tree li.dir[data-path="docs/architecture"]');
  if (await archDir.count()) { await archDir.click(); await page.waitForTimeout(500); console.log('arch expanded, children:', await archDir.locator('> ul > li').count()); }
  // click a file deep inside
  const target = page.locator('#tree li.file[data-path="docs/architecture/universal-engineering-orchestration/README.md"]');
  console.log('target file count:', await target.count());
  if (await target.count()) { await target.click(); await page.waitForTimeout(2000); console.log('selected count:', await page.locator('#tree li.selected').count()); console.log('hash:', await page.evaluate(()=>location.hash)); }
  console.log('ERRORS:', JSON.stringify(errors));
  await browser.close();
})();