const L = require('../../tools/lib.cjs');
(async () => {
  const { browser, page, log } = await L.open({ acct: { code: 'BUY-T1', co: 'テスト商事株式会社', who: '大森' } });
  await L.enter(page);
  await L.loadSample(page, 'cosme');
  await L.go(page, 'deck', 3000);
  const t = await L.text(page, '.stage');
  console.log(t.slice(0, 2500));
  console.log((await L.controls(page)).slice(0, 60).join('\n'));
  await L.shot(page, __dirname + '/deck1.png');
  console.log(JSON.stringify(log.errors.slice(0, 5)));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
