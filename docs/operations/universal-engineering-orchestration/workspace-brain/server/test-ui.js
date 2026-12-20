const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(3000);
  console.log('top-level items:', await page.locator('#tree > ul > li').count());
  // expand docs folder
  const docsDir = page.locator('#tree li.dir[data-path="docs"]');
  await docsDir.click();
  await page.waitForTimeout(800);
  console.log('docs children:', await docsDir.locator('> ul > li').count());
  // expand nested
  const archDir = page.locator('#tree li.dir[data-path="docs/architecture"]');
  await archDir.click();
  await page.waitForTimeout(800);
  const ueoDir = page.locator('#tree li.dir[data-path="docs/architecture/universal-engineering-orchestration"]');
  await ueoDir.click();
  await page.waitForTimeout(800);
  console.log('ueo children:', await ueoDir.locator('> ul > li').count());
  // click a file deep inside
  const target = page.locator('#tree li.file[data-path="docs/architecture/universal-engineering-orchestration/README.md"]');
  console.log('target file count:', await target.count());
  await target.click();
  await page.waitForTimeout(2000);
  console.log('selected count:', await page.locator('#tree li.selected').count());
  console.log('hash:', await page.evaluate(() => location.hash));
  console.log('content rendered:', (await page.locator('#content').innerText()).length > 100);
  console.log('ERRORS:', JSON.stringify(errors));
  await browser.close();
  if (errors.length > 0) process.exit(1);
})();
