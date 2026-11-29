const L = require('../../tools/lib.cjs');
const prof = process.argv[2] || 'prog_pet';
(async () => {
  const { browser, context, page, log } = await L.open({ profile: prof, acct: { code: 'BC-PROG-' + prof.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4) + '01', co: 'テスト' + prof, who: '大森' } });
  await context.addInitScript(() => {
    window.__p8 = [];
    const iv = setInterval(() => {
      try {
        if (!window.V100FLOW || !V100FLOW.sepReq || typeof TEN === 'undefined' || !TEN || !TEN.item) return;
        const d = (typeof D !== 'undefined' && D) || {};
        let fa = null; try { fa = Object.keys(v85docFlagsAuto(d, v85docHsDigits(d.hs || TEN.hs)) || {}); } catch (e) { fa = 'E:' + e.message; }
        window.__p8.push({ t: Math.round(performance.now()), ditem: d.item, dhs: d.hs, dcat: d.cat, fa, sr: V100FLOW.sepReq('アメリカ').map(x => x.k), reg: !!(d.regs && d.regs['アメリカ']) });
        if (window.__p8.length > 6) clearInterval(iv);
      } catch (e) { window.__p8.push({ e: String(e) }); }
    }, 30);
  });
  await L.enter(page);
  console.log(JSON.stringify(await page.evaluate(() => window.__p8), null, 0));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
