// 物流会社の画面の確かめ用：UAT（第17回）に近い状態を作る（テストの準備だけ。アプリの関数で依頼の見積を組む）
const fs = require('fs'); const path = require('path');
const L = require('../../tools/lib.cjs');
async function openFwd(opts = {}) {
  const acct = { code: 'FWD-2026', co: 'デモ物流株式会社', who: '大森', role: 'fwd' };
  const mock = { fwdBlob: JSON.parse(fs.readFileSync(path.join(L.SP, 'tools', 'fwd_fixture.json'), 'utf8')) };
  const o = await L.open(Object.assign({ acct, mock }, opts));
  const csp = [];
  o.page.on('console', (m) => { if (/Content Security Policy|Refused to/.test(m.text())) csp.push(m.text().slice(0, 200)); });
  o.csp = csp;
  await L.enter(o.page);
  if (opts.noSetup) return o;
  await o.page.evaluate(async () => {
    const sk = async (name) => { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('bc20-sk:' + String(name))); let s = ''; new Uint8Array(d).forEach((b) => { s += String.fromCharCode(b); }); return btoa(s).replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 4) || '0000'; };
    const R = FWDB.rates;
    const me = 'デモ物流株式会社';
    // 突出レート（自社・ポートケラン ¥300,000/m³・日数は既定値10日）と他社のふつうのレート
    R.push({ pol: '横浜港', pod: 'ポートケラン', mode: 'LCL', price: 300000, cur: '¥', unit: '/m³', tt: 10, valid: '2026-12-31', note: '手入力', co: me, at: Date.now() - 864e5 });
    R.push({ pol: '横浜港', pod: 'ポートケラン', mode: 'LCL', price: 10500, cur: '¥', unit: '/m³', tt: 9, valid: '2026-12-31', note: '週1便', co: 'サンプル海運（デモ）' });
    // 台湾：別の港の行（日数が違う）
    R.push({ pol: '横浜港', pod: '台北', mode: 'LCL', price: 9900, cur: '¥', unit: '/m³', tt: 7, valid: '2026-12-31', note: '台北（基隆経由）', co: 'エアシー・ロジ（デモ）' });
    try { V104FWD.noAuto = 1; } catch (e) {}
    const D = (d) => d;
    const mk = async (id, co, d, pol, term, mode, cbm, ctys, extra) => {
      const legs = ctys.map((c) => { const pod = FWD_POD[c] || c; return fwdLegBuild(c, pod, mode, cbm, '', ''); });
      return Object.assign({ id, d, co, item: extra && extra.item || '試験の貨物', cat: extra && extra.cat || '食品', cty: ctys.join('・'), pol, pod: legs[0] && legs[0].pod || '', mode, cbm, term, legs, status: '', cargo: '', docs: [], poNo: '', caseNo: extra && extra.caseNo || '', etd: '', weight: 0, cartons: 0, toCo: '', msgs: [], quote: null, note: '', parentId: '', requote: 0, kid: 'k' + id, sk: extra && extra.orph ? await sk(co) : 'ZZ' + id.slice(-2) }, extra && extra.more || {});
    };
    const add = [];
    // 1) RQ-ATK4O3：見本の依頼（持ち主の荷主アカウントが無い）・FOB・3か国。他社だけが答えた古い写し（貴社は未回答）
    add.push(await mk('RQ-ATK4O3', '株式会社見本食品', '2026-11-20', '横浜港', 'FOB 横浜', 'LCL', 2, ['香港', 'シンガポール', '台湾'], { orph: 1, caseNo: 'SMP-2611-01', item: '味噌 500g' }));
    // 2) RQ-BL1027：B/L のある案件（見積 2m³ → B/L 1.11m³）
    add.push(await mk('RQ-BL1027', '株式会社みどり製茶', '2026-11-18', '横浜港', 'CIF シンガポール', 'LCL', 2, ['シンガポール', '香港', '台湾'], { caseNo: 'MD-2610-02', item: '有機抹茶パウダー 100g' }));
    // 3) RQ-MYPK01：マレーシア（貴社の突出レート）
    window.V104_677 = false;
    add.push(await mk('RQ-MYPK01', '東邦精密工業株式会社', '2026-11-25', '横浜港', 'CIF ポートケラン', 'LCL', 2, ['マレーシア'], { item: '深溝玉軸受' }));
    // 4) 台湾だけの依頼（2件）
    window.V104_677 = true;
    add.push(await mk('RQ-TW0001', '株式会社ルミエール化研', '2026-11-26', '横浜港', 'CIF 基隆', 'LCL', 1.5, ['台湾'], { item: 'セラム 30mL', more: { cargo: '24カートン・180kg' } }));
    add.push(await mk('RQ-TW0002', '株式会社見本雑貨', '2026-11-27', '横浜港', 'CIF 基隆', 'LCL', 2, ['台湾'], { orph: 1, item: 'タオル' }));
    // 自社の見積を外す（他社だけが答えた依頼にする）
    const strip = (r) => r.legs.forEach((l) => { if (!l.ok) return; l.offers = l.offers.filter((o) => o.co !== me); if (!l.offers.length) { l.ok = 0; delete l.quote; return; } const top = l.offers[0]; l.rec = l.sel = l.co = top.co; l.quote = top.quote; l.n = l.offers.length; });
    strip(add[0]);
    // 組んだあとで期限が切れた見積（古い写し）：RQ-BL1027 の香港・サンプル海運、RQ-ATK4O3 の香港・サンプル海運
    [add[0], add[1]].forEach((r) => r.legs.forEach((l) => (l.offers || []).forEach((o) => { if (l.cty === '香港' && o.co === 'サンプル海運（デモ）') { o.rate.valid = '2026-11-20'; o.quote.valid = '2026-11-20'; o.vd = -9; } })));
    add.forEach((r) => { r.status = fwdReqStatus(r); FWDB.reqs.unshift(r); });
    // サンプル海運・エアシーの香港 LCL を期限切れに（見積を組んだあとで切れた＝古い写しの「最安」が期限切れ）
    R.forEach((x) => { if (x.pod === '香港' && x.mode === 'LCL' && x.co === 'サンプル海運（デモ）') x.valid = '2026-11-20'; if (x.pod === '香港' && x.mode === 'LCL' && x.co === 'エアシー・ロジ（デモ）') x.valid = '2026-11-15'; });
    FWDB.hist = (FWDB.hist || []).concat(add.map((r) => ({ t: Date.now(), d: `見積依頼を受信：${r.id}（${r.co}／${r.cty}／—）` })));
    fwdSave();
    // B/L（案件の出荷の情報）
    const key = v33CaseKey(add[1]);
    v33Put('cs', v33CsId(key), { cbm: '1.11m3', bl: 'DEMO-BL-1027-01', dest: 'シンガポール' }, 1);
    try { if (typeof v101fOrphScan === 'function') await v101fOrphScan(); } catch (e) {}
    try { V104FWD.noAuto = 0; } catch (e) {}
  });
  await o.page.waitForTimeout(800);
  return o;
}
module.exports = { openFwd, L };
