const L = require('../../tools/lib.cjs');
(async () => {
  const { browser, page, log } = await L.open({ profile: 'deal_c', acct: { code: 'BC-DEAL-D001', co: '株式会社テスト軸受', who: '大森' } });
  await L.enter(page);
  const has = await page.evaluate(() => !!(TEN && TEN.item));
  if (!has) await L.registerByUpload(page, '商品情報_食品_food_honey.xlsx');
  const s0 = await page.evaluate(() => {
    TEN.cat = '工業部品'; TEN.catKey = 'parts'; TEN.hs = '8482.10'; TEN.item = '深溝玉軸受 6204ZZ'; TEN.itemEn = 'Deep groove ball bearing 6204ZZ'; TEN.sku = '6204ZZ';
    delete TEN.v56docec; try { V100FLOW.setRec('_all', 'xc', false); } catch (e) {}
    saveTen(); syncTenant();
    const r = V100FLOW.step3(); return { conf: r.it.some((x) => x.k === 'conf'), chosen: r.chosen, xc: r.it.find((x) => x.k === 'xc'), n: r.n, m: r.m, ctySel: JSON.stringify(TEN.ctySel || null).slice(0, 200) };
  });
  console.log('s0', JSON.stringify(s0));
  if (s0.conf) {
    // 販売先国を確定（画面の「確定」の代わりに、選定の記録を入れる）
    console.log('conf', JSON.stringify(await page.evaluate(() => { TEN.ctySel = Object.assign({}, TEN.ctySel, { chosen: ['香港', '台湾', 'シンガポール'], chosenAt: Date.now() }); TEN.targets = ['香港', '台湾', 'シンガポール']; saveTen(); syncTenant(); const r = V100FLOW.step3(); return { chosen: r.chosen, xc: r.it.find((x) => x.k === 'xc'), n: r.n, m: r.m, conf: r.it.some((x) => x.k === 'conf') }; })));
  }
  await L.go(page, 'ops:reg', 3500);
  const box = async () => page.evaluate(() => { const b = document.getElementById('v100fReg'); return b ? b.innerText.slice(0, 900) : 'NO BOX'; });
  console.log('BOX1', await box());
  const btn = await page.$('#v100fReg [data-v100f="xc"]');
  if (btn) {
    await btn.click(); await page.waitForTimeout(500);
    console.log('BOX2', await box());
    await page.click('#v100fReg [data-v104-deal-xcset="non"]'); await page.waitForTimeout(1500);
    console.log('BOX3', await box());
    console.log('rec', JSON.stringify(await page.evaluate(() => ({ ec: TEN.v56docec, xc: V100FLOW.rec('_all').xc, step: (V100FLOW.step3().it.find((x) => x.k === 'xc') || {}).ok, ecOk: v56docEcOk(D.ship) }))));
    // 前の版の状態（日付だけ）を作る
    await page.evaluate(() => { delete TEN.v56docec; saveTen(); V100FLOW.paintReg(); });
    await page.waitForTimeout(1500);
    console.log('BOX4(legacy did)', await box());
    await L.shot(page, __dirname + '/r5.png');
  }
  console.log('errs', JSON.stringify(await page.evaluate(() => V104DEAL.errs)), JSON.stringify(log.errors.slice(0, 5)));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
