const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(5000);
  // navigate tree to docs/operations/universal-engineering-orchestration/workspace-brain
  for (const seg of ['docs', 'operations', 'universal-engineering-orchestration', 'workspace-brain']) {
    const li = page.locator(`#tree li.dir[data-path="${seg}"]`).first();
    // build incremental path
  }
  // expand step by step
  let cur = '';
  for (const part of ['docs', 'operations', 'universal-engineering-orchestration', 'workspace-brain']) {
    cur = cur ? cur + '/' + part : part;
    const li = page.locator(`#tree li.dir[data-path="${cur}"]`);
    if (await li.count()) { await li.click(); await page.waitForTimeout(500); }
  }
  // click app.html
  const target = page.locator('#tree li.file[data-path="docs/operations/universal-engineering-orchestration/workspace-brain/app.html"]');
  console.log('target count:', await target.count());
  if (await target.count()) {
    await target.click();
    await page.waitForTimeout(2500);
    const info = await page.evaluate(() => {
      const iframe = document.querySelector('.preview-frame');
      if (!iframe) return { err: 'no iframe' };
      const r = iframe.getBoundingClientRect();
      return { iframeW: Math.round(r.width), iframeH: Math.round(r.height), viewportH: window.innerHeight };
    });
    console.log('PREVIEW IFRAME:', JSON.stringify(info));
    await page.screenshot({ path: 'C:/Users/shubh/AppData/Local/Temp/opencode/scratchpad/html-preview.png' });
  }
  await browser.close();
})();
