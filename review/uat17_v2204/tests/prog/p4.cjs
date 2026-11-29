const L = require('../../tools/lib.cjs');
const prof = process.argv[2] || 'prog_pet';
(async () => {
  const { browser, page, log } = await L.open({ profile: prof, acct: { code: 'BC-PROG-' + prof.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4) + '01', co: 'テスト' + prof, who: '大森' } });
  await L.enter(page);
  await L.go(page, 'ops:reg', 3500);
  const t = await L.text(page, '.stage');
  console.log(t.slice(0, 3000));
  const nums = await page.evaluate(() => { const out = []; document.querySelectorAll('#well *').forEach(e => { if (e.children.length === 0) { const s = (e.textContent || '').trim(); if (/\d+\s*\/\s*\d+|\d+%|項目/.test(s) && s.length < 160) out.push(e.tagName + '.' + (e.className || '') + ' :: ' + s); } }); return out.slice(0, 60); });
  console.log('=== numbers'); console.log(nums.join('\n'));
  const bar = await page.evaluate(() => { const b = document.getElementById('rdjny'); return b ? b.innerText.slice(0, 800) : ''; });
  console.log('=== bar'); console.log(bar);
  await L.shots(page, __dirname + '/reg', 3);
  console.log(JSON.stringify(log.errors.slice(0, 3)));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
