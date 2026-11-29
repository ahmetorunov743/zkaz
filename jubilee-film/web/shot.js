// node shot.js page.html out.png
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => console.log('LOG', m.text()));
  await p.goto('file://' + require('path').resolve(process.argv[2])); await p.waitForTimeout(400);
  await p.screenshot({ path: process.argv[3] }); await b.close(); })();
