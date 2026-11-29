const { openFwd, L } = require('./fx.cjs');
const fs = require('fs');
(async () => {
  const { browser, page, log, csp } = await openFwd();
  const keys = (process.argv[2] || 'finbox').split(',');
  for (const k of keys) {
    await L.go(page, k, 2500);
    fs.writeFileSync(__dirname + '/o_' + k + '.txt', await L.text(page, '.stage'));
    if (process.argv[3]) await L.shots(page, __dirname + '/s_' + k, +process.argv[3]);
  }
  console.log('errors', JSON.stringify(log.errors.slice(0, 5)), 'csp', csp.length);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
