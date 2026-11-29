const L = require('../../tools/lib.cjs');
const prof = process.argv[2] || 'prog_pet';
(async () => {
  const { browser, page, log } = await L.open({ profile: prof, acct: { code: 'BC-PROG-' + prof.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4) + '01', co: 'テスト' + prof, who: '大森' } });
  await L.enter(page);
  await L.go(page, 'db', 3500);
  console.log((await L.text(page, '.stage')).slice(0, 1500));
  console.log((await L.controls(page)).slice(0, 50).join('\n'));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
