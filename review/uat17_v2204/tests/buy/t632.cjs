const L = require('../../tools/lib.cjs');
(async () => {
  const { browser, page, log } = await L.open({ acct: { code: 'BUY-T4', co: 'テスト商事株式会社', who: '大森' } });
  await L.enter(page);
  await L.loadSample(page, 'food');
  const r = await page.evaluate(() => {
    const T = TEN; const D3 = V103DOC;
    const out = {};
    out.concOnly = D3.CONC.some(c => c.k === 'only');
    // 1) 根拠確認で英語の文を外した（「のみ」の限定）
    T.deck3 = T.deck3 || {}; T.deck3.plans = T.deck3.plans || {};
    T.deck3.plans.en = Object.assign({}, T.deck3.plans.en || {}, { dropped: [{ path: 'why.0', txt: 'Made only with Japanese soybeans, rice and salt.', why: '根拠に無い限定の言い切り（「のみ」）のため外しました' }] });
    const X = D3.exclOf(T); out.excl = X.map(x => x.txt + ' spec=' + x.spec.join(','));
    const C = D3.ctxOf(T, true);
    const t = (s) => { const r = D3.fixText(s, T, C); return (r.hits.length ? 'CUT ' : 'keep ') + JSON.stringify(r.t); };
    out.zhT = t('本產品僅使用日本產大豆、米和鹽，經過一年熟成。歡迎索取樣品。');
    out.zhS = t('只采用日本国产大豆酿造。');
    out.jaT = t('国産大豆と米、塩だけを使って仕込みました。');
    out.en1 = t('Our miso is made with only soybeans, rice and salt.');
    out.ok1 = t('We can ship within only 3 days after your order.');
    out.ok2 = t('Available only in 1kg packs for now.');
    out.ok3 = t('It takes only one minute to prepare.');
    // 2) 日本語で外した文も一覧に入る
    T.deck3.plans.zh = { dropped: [{ path: 'hero.badges.1', txt: '国産大豆のみ使用', why: '根拠に無い断定（のみ）' }] };
    out.exclJa = D3.exclOf(T).map(x => x.txt + ' spec=' + x.spec.join(','));
    // 3) 文面（Four Seas 向けの繁体中文）を当て直す
    const m = { subj: '日本有機抹茶粉 — 合作提案', body: '敬啟者：\n我們的產品僅使用日本產原料，品質穩定。\n可提供樣品。' };
    const ch = D3.fixMsg(m, '繁體中文'); out.msg = { ch, body: m.body, x: (m.v103x || []).map(z => z.k + '|' + z.m) };
    out.exclHit = JSON.stringify(V104BUY.exclHit('Made with only Japanese soybeans'));
    out.exclHit2 = JSON.stringify(V104BUY.exclHit('Stone-ground in Uji'));
    return out;
  });
  console.log(JSON.stringify(r, null, 1));
  console.log('errs', JSON.stringify(await page.evaluate(() => [V104BUY.errs, V103DOC.errs.slice(-3)])), JSON.stringify(log.errors.slice(0, 5)));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
