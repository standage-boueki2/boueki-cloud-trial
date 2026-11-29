const { openFwd, L } = require('./fx.cjs');
const fs = require('fs');
(async () => {
  const { browser, page } = await openFwd();
  await L.go(page, 'finbox', 2500);
  for (const id of (process.argv[2] || 'RQ-ATK4O3').split(',')) {
    await page.click(`button.v99frid[data-v99rid="${id}"]`);
    await page.waitForTimeout(1800);
    const t = await page.evaluate(() => { const d = document.getElementById('dw'); return d ? d.innerText : 'none'; });
    fs.writeFileSync(__dirname + '/d_' + id + '.txt', t);
    await page.keyboard.press('Escape'); await page.waitForTimeout(600);
  }
  // ベル
  const bell = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /通知|ベル|bell/i.test((x.getAttribute('aria-label') || '') + (x.title || '') + x.id)); if (b) b.click(); return b ? (b.id + '|' + b.getAttribute('aria-label')) : 'nobell'; });
  await page.waitForTimeout(1200);
  const bt = await page.evaluate(() => { const p = [...document.querySelectorAll('[role="dialog"],[role="menu"],.rd-pop,.rd-bellpop,#rdbellp,.k-pop')].filter((x) => x.offsetParent); return p.map((x) => x.innerText.slice(0, 1500)).join('\n====\n'); });
  console.log('BELL', bell, '\n', bt);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
