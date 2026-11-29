const L = require('../../tools/lib.cjs');
(async () => {
  const { browser, page, log } = await L.open({ acct: { code: 'BC-ITEM-U1', co: 'テスト商事株式会社', who: '大森' } });
  await L.enter(page);
  const r = await page.evaluate(() => {
    const V = V104ITEM, out = {};
    const T = (o) => Object.assign({ item: '', cat: '', compCols: ['項目', '内容', '備考'], compRows: [], strengths: [] }, o);
    // G パズル：UAT の形（項目が空・内容に年齢とピース数・材質が落ちた）＋本人の答えの控え
    const g = T({ item: '木製ジグソーパズル 24ピース 動物', cat: '文化・教育用品', compRows: [['', '対象年齢3歳以上。24ピース。', '']], v104compRaw: { v: '本体はブナ材、塗装は水性塗料です。対象年齢3歳以上。24ピース。' } });
    V.compSan(g); out.G = { rows: g.compRows, attrs: g.v68attrs, groups: v68pGroups(g) };
    // G2：振り分けで「材質」1行に全部入った形
    const g2 = T({ item: '木製ジグソーパズル 24ピース 動物', cat: '文化・教育用品', compRows: [['材質', '本体はブナ材、塗装は水性塗料です。対象年齢3歳以上。24ピース。', '']] });
    V.compSan(g2); out.G2 = { rows: g2.compRows, attrs: g2.v68attrs };
    // H 犬用おやつ：内容量が材質表へ
    const h = T({ item: '犬用おやつ 鶏ささみジャーキー 無添加 200g', cat: 'ペット用品', compTitle: '材質・素材表', compRows: [['原材料', '鶏ささみ（国産）', ''], ['内容量', '200g', '']] });
    V.compSan(h); out.H = { rows: h.compRows, attrs: h.v68attrs, title: h.compTitle };
    // F ブレーキ：セット内容が材質表へ
    const f = T({ item: 'ブレーキパッド フロント用 セット', cat: '自動車部品', compRows: [['摩擦材', 'ノンアスベスト（NAO）', ''], ['裏板', '鋼板', ''], ['', 'セット内容：パッド4枚・シム4枚', '']] });
    V.compSan(f); out.F = { rows: f.compRows, attrs: f.v68attrs, groups: v68pGroups(f) };
    // A 味噌：原材料名の行が重なる＋アレルゲン（No.543）
    const a = T({ item: '有機味噌 500g', cat: '食品', catKey: 'food', compRows: [['原材料名', '大豆（国産）、米（国産）、食塩', ''], ['原材料', '大豆（国産）、米（国産）、食塩', ''], ['アレルゲン', '大豆', '原材料の文から分けて登録'], ['内容量', '500g', '']] });
    V.compSan(a); out.A = a.compRows;
    // 強み（No.613）
    const s = T({ strengths: [['木桶で天然醸造', ''], ['有機JAS認証', ''], ['木桶天然醸造', ''], ['ブナ材を使用', 'doc'], ['ブナ材使用', ''], ['無添加', ''], ['無添加で安心', ''], ['高精度P5級', ''], ['高精度 P5 級', ''], ['国産', ''], ['国産鶏ささみ100%', ''], ['ノンアスベスト', ''], ['ノンアスベスト材', ''], ['低ダスト', ''], ['ブレーキ鳴きが少ない', '']] });
    V.strMerge(s); out.S = s.strengths.map((x) => x[0]);
    // 寸法（No.617）
    out.C = v54upldDims('単品 内径20mm×外径47mm×幅14mm（φ47×14mm）・0.11kg／外装 400×300×200mm・15kg・100個入', '6204ZZ');
    out.C2 = v54upldDims('単品 内径20mm・外径47mm・幅14mm・0.11kg／外装 400×300×200mm・15kg・100個入', '6204ZZ');
    out.E = v54upldDims('単品（1枚）175×95mm・3g／1箱（50枚入）190×95×90mm・250g／外装 400×300×250mm・6kg・20箱入', 'MK-50');
    out.N = v54upldDims('単品 120×120×80mm・520g／外装 400×300×200mm・13kg・24個入', 'MS');
    out.Ncm = v54upldDims('単品 12×12×8cm・520g／外装 40×30×20cm・13kg・24個入', 'MS');
    try { out.v101 = window.v101dims ? window.v101dims({ dimCols: out.C.cols, dimRows: out.C.rows }) : null; } catch (e) { out.v101 = String(e); }
    out.err = V.errs;
    return out;
  });
  for (const k of Object.keys(r)) console.log(k, JSON.stringify(r[k]));
  console.log('errors', JSON.stringify(log.errors).slice(0, 500));
  await browser.close();
})().catch((e) => { console.error(String((e && e.stack) || e).slice(0, 900)); process.exit(1); });
