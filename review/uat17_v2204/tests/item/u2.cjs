const L = require('../../tools/lib.cjs');
(async () => {
  const { browser, page, log } = await L.open({ acct: { code: 'BC-ITEM-U2', co: 'テスト商事株式会社', who: '大森' } });
  await L.enter(page);
  await L.registerByUpload(page, '商品情報_UAT_F_brake.xlsx', 6000);
  const r = await page.evaluate(async () => {
    const V = V104ITEM, out = {};
    // ── 612：気づき3件・AI の問い3問（気づきと言葉が似ていない）・3問とも「分からない」
    const notes = ['摩擦材の銅含有量が北米の規制（Better Brakes Law）に関わる可能性', '適合車種の一覧が資料に無い', 'ECE R90 の認証の有無が欧州向けで問われる'];
    const qs = [{ q: 'レベル表示（A〜N）の区分を教えてください', why: '表示の確認' }, { q: 'FP-201 はどの車に付けられますか？', why: '買い手の確認' }, { q: '欧州の型式の承認はお持ちですか？', why: '輸出の確認' }];
    TEN.aiNotes = notes.slice();
    // 直す前の数え方（印なしで記録）
    V.on.notes = false;
    TEN.extraQA = qs.map((x) => ({ q: x.q, a: '不明' }));
    out.before = v73prodNoteSum(TEN);
    V.on.notes = true;
    out.afterOld = v73prodNoteSum(TEN); // 前に記録した答え（印なし）にも効く
    // 新しい流れ：問いを受け取る（fixQs）→ 記録（llmExtraRecord）で印
    const res = V.fixQs({ insights: notes, questions: qs });
    out.order = res.questions.map((x) => [x.q.slice(0, 18), x.nk ? x.nk.slice(0, 14) : '', x.v104nk || 'sim']);
    TEN.extraQA = [];
    FILL.xq = res.questions;
    res.questions.forEach((x, i) => { FILL.xi = i; llmExtraRecord(x.q, '不明'); });
    out.qa = TEN.extraQA.map((x) => !!x.nk);
    out.afterNew = v73prodNoteSum(TEN);
    out.sumTxt = v73prodSumTxt(out.afterNew);
    // 同じ問いの順：入れ替えて渡しても同じ順
    const res2 = V.fixQs({ insights: notes, questions: qs.slice().reverse() });
    out.sameOrder = JSON.stringify(res2.questions.map((x) => x.q)) === JSON.stringify(res.questions.map((x) => x.q));
    // 問いの中の見本の例を外す（H 犬用おやつで「（猫用の爪とぎベッドなど）」）
    const h = { item: '犬用おやつ 鶏ささみジャーキー 無添加 200g', cat: 'ペット用品' };
    out.foreign = [V.foreignIn('例：猫用 爪とぎベッド 段ボール製', h), V.foreignIn('例：鶏ささみ', h)];
    // ── 635：仮の画像（単色の背景＋文字）と、写真らしい画像
    const mk = (fnc) => { const c = document.createElement('canvas'); c.width = 800; c.height = 600; const x = c.getContext('2d'); fnc(x); return c.toDataURL('image/png').split(',')[1]; };
    const ph1 = mk((x) => { x.fillStyle = '#4a90d9'; x.fillRect(0, 0, 800, 600); x.fillStyle = '#fff'; x.font = 'bold 64px sans-serif'; x.fillText('商品写真 A 味噌', 120, 320); });
    const ph2 = mk((x) => { x.fillStyle = '#f3e3c3'; x.fillRect(0, 0, 800, 600); x.fillStyle = '#333'; x.font = '40px sans-serif'; x.fillText('PRODUCT PHOTO (placeholder)', 80, 300); x.fillText('800 x 600', 300, 360); });
    const real = mk((x) => { const g = x.createLinearGradient(0, 0, 800, 600); g.addColorStop(0, '#f8f8f8'); g.addColorStop(1, '#d9d4cc'); x.fillStyle = g; x.fillRect(0, 0, 800, 600); for (let i = 0; i < 9000; i++) { x.fillStyle = `rgb(${120 + (i * 37) % 120},${60 + (i * 53) % 140},${30 + (i * 29) % 90})`; const r = 2 + (i % 5); x.beginPath(); x.arc(250 + ((i * 97) % 300), 150 + ((i * 61) % 300), r, 0, 7); x.fill(); } });
    const packshot = mk((x) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, 800, 600); const g = x.createRadialGradient(400, 300, 20, 400, 300, 200); g.addColorStop(0, '#c98a3a'); g.addColorStop(0.6, '#8a4f1c'); g.addColorStop(1, '#3d2410'); x.fillStyle = g; x.beginPath(); x.ellipse(400, 300, 190, 150, 0, 0, 7); x.fill(); for (let i = 0; i < 4000; i++) { x.fillStyle = `rgba(${200 - i % 90},${140 - i % 70},${60 + i % 40},0.5)`; x.fillRect(260 + (i * 13) % 280, 190 + (i * 7) % 220, 2, 2); } });
    out.an = {};
    for (const [k, b] of Object.entries({ ph1, ph2, real, packshot })) out.an[k] = await V.analyze({ b64: b, mime: 'image/png' });
    // whyKeys への反映（大きさは十分・AI の判定なし）
    const o = { b64: ph1, w: 800, h: 600, mime: 'image/png' };
    out.k0 = v97dkWhyKeys(o);
    await new Promise((r) => setTimeout(r, 600));
    out.k1 = v97dkWhyKeys(o);
    out.st = typeof v96dkPhSt === 'function' ? v96dkPhSt(o) : '';
    out.good = dkPhGood(o);
    out.tx = v97dkWhyTx(o, 'info');
    const o2 = { b64: real, w: 800, h: 600, mime: 'image/png' };
    v97dkWhyKeys(o2); await new Promise((r) => setTimeout(r, 600));
    out.realKeys = v97dkWhyKeys(o2); out.realGood = dkPhGood(o2);
    out.err = V.errs;
    return out;
  });
  for (const k of Object.keys(r)) console.log(k, JSON.stringify(r[k]));
  console.log('errors', JSON.stringify(log.errors).slice(0, 500));
  await browser.close();
})().catch((e) => { console.error(String((e && e.stack) || e).slice(0, 900)); process.exit(1); });
