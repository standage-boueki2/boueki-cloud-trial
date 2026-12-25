/* 模擬の AI：頼みの札ではなく、本文の形（schema・sys・web の有無）で答えを作る。わざと間違いを混ぜる */
(function (root) {
  const PAGE = {};                       // url → 本文
  const put = (u, t, x) => { PAGE[u] = { t, x }; return u; };
  const M = { calls: [], log: [], bad: {}, PAGE, delay: 0, fail: null };
  const hostFor = (c) => ({ アメリカ: "www.fda.gov", 台湾: "www.fda.gov.tw", シンガポール: "www.sfa.gov.sg", タイ: "www.fda.moph.go.th" }[c] || "www.example.gov");
  const txtOf = (b) => b.messages.map((m) => (typeof m.content === "string" ? m.content : m.content.filter((x) => x.type === "text").map((x) => x.text).join("\n"))).join("\n");
  const res = (content, stop, use) => ({ content, stop_reason: stop || "end_turn", model: "mock-model", usage: Object.assign({ input_tokens: 5000, output_tokens: 1200 }, use || {}) });
  const search = (us) => ({ type: "web_search_tool_result", tool_use_id: "s", content: us.map((u) => ({ type: "web_search_result", url: u, title: PAGE[u].t })) });
  const fetchR = (u) => ({ type: "web_fetch_tool_result", tool_use_id: "f", content: { type: "web_fetch_result", url: u, content: { type: "document", title: PAGE[u].t, source: { type: "text", media_type: "text/plain", data: PAGE[u].x } } } });
  const line = (k, c, v, org, u, q) => "◆" + [k, c, v, org, PAGE[u] ? PAGE[u].t : "x", u, q].join("｜");
  function dig(t, sys) {
    const L = [], U = [], use = (u) => { if (U.indexOf(u) < 0) U.push(u); return u; };
    const ids = Array.from(t.matchAll(/^([a-f]\d) [^\n]*：/gm)).map((m) => m[1]);
    if (/規制の調べ方/.test(sys)) {
      const c = (/日本から(.+?)へ。/.exec(t) || [])[1] || "台湾", h = hostFor(c); const again = /前の調べで、結論を確かめられなかった項目/.test(t);
      ids.forEach((id) => {
        const u = put("https://" + h + "/rule/" + id, c + " official " + id, "Section " + id + ". Foods imported for sale must follow rule number " + id + " of the act. The fee for " + id + " is 100 dollars and the review takes 30 days. Products made only from listed ingredients are outside the scope of section " + id + " registration.");
        if (id === "c1") { const ing = Array.from(t.matchAll(/^・(.+)$/gm)).map((m) => m[1]).filter((x) => !/^c1/.test(x)); ing.forEach((n, i) => { if (M.bad.ing && i === 1) return; use(u); L.push(line("c1-" + n, c, "使える（リストに載っている）", "主管官庁", u, "Foods imported for sale must follow rule number c1 of the act.")); }); L.push(line("c1-結論", c, "登録の原料は使える", "主管官庁", use(u), "Foods imported for sale must follow rule number c1 of the act.")); return; }
        if (id === "f1") { L.push("◇f1-結論｜" + c + "｜決まっている変更は見つからなかった｜主管官庁の食品課"); return; }
        if (id === "b5" && !again) { L.push("◆b5-結論｜" + c + "｜認証が要る｜民間サイト｜まとめ｜https://nowhere.example.com/x｜certification is needed"); return; } // 見ていない URL
        const not = id === "b2" || id === "e2";
        L.push(line(id + "-結論", c, not ? "要らない（一覧の原料だけの商品は対象から外れる）" : "要る。費用は100ドル、30日", "主管官庁", use(u), not ? "Products made only from listed ingredients are outside the scope of section " + id + " registration." : "The fee for " + id + " is 100 dollars and the review takes 30 days."));
        if (id === "d1") L.push(line("d1-費用", c, "費用は250ドル", "主管官庁", u, "The fee for d1 is 100 dollars and the review takes 30 days.")); // 数の食い違い
      });
    } else {
      const c = (/調べる事（(.+?)）/.exec(t) || [])[1] || "共通", h = hostFor(c); const n = Array.from(t.matchAll(/^\d\. ([^（\n：]+)/gm)).map((m) => m[1].trim());
      n.forEach((k, i) => {
        const u = put("https://" + h + "/data/" + encodeURIComponent(k) , c + " " + k + " 2025", c + " の " + k + "。2025年の値は 1,254百万ドルでした。前の年から 6.2% 増えています。会社 ABC Foods Inc. は日本の調味料を扱う輸入会社です。1台湾ドルは 4.7円。店頭の値段は 180 から 320 の幅です。");
        if (/候補企業/.test(k)) { L.push(line("候補企業", c, "ABC Foods Inc.（日本の調味料を扱う輸入会社）", "ABC Foods", use(u), "会社 ABC Foods Inc. は日本の調味料を扱う輸入会社です。")); return; }
        L.push(line(k, c, /為替/.test(k) ? "1台湾ドル＝4.7円" : /売値/.test(k) ? "180〜320 台湾ドル" : "1,254百万ドル（2025年）・前の年から6.2%増", c + "統計局", use(u), /為替/.test(k) ? "1台湾ドルは 4.7円。" : /売値/.test(k) ? "店頭の値段は 180 から 320 の幅です。" : "2025年の値は 1,254百万ドルでした。前の年から 6.2% 増えています。"));
      });
      L.push("◇" + (n[0] || "市場") + "の細かい内訳｜" + c + "｜地域ごとの数字は見つからない｜業界団体");
    }
    return res([{ type: "text", text: "調べます。" }, search(U.length ? U : [put("https://www.jetro.go.jp/x", "jetro", "x")])].concat(U.slice(0, 5).map(fetchR), U.slice(5).map(fetchR), [{ type: "text", text: "\n" + L.join("\n") }]), "end_turn", { server_tool_use: { web_search_requests: 3, web_fetch_requests: U.length } });
  }
  function verify(t) {
    const R = Array.from(t.matchAll(/^(\d+)｜([^｜\n]*)｜([^｜\n]*)｜([^\n]*)｜(https?:\S+)$/gm)), U = [], o = [];
    R.forEach((m) => { const u = m[5]; if (PAGE[u] && U.indexOf(u) < 0) U.push(u); const q = PAGE[u] ? PAGE[u].x.split(/(?<=[。.])\s*/).find((s) => s.length > 14) || "" : ""; if (M.bad.ver && /売り先の形/.test(m[3])) o.push("◎" + m[1] + "｜違う｜この品目の話ではない｜" + u + "｜" + q); else o.push("◎" + m[1] + "｜" + (PAGE[u] ? "一致" : "開けない") + "｜｜" + u + "｜" + q); });
    return res([search(U.length ? U : [put("https://www.jetro.go.jp/x", "jetro", "x")])].concat(U.map(fetchR), [{ type: "text", text: o.join("\n") }]), "end_turn", { server_tool_use: { web_search_requests: 1, web_fetch_requests: U.length } });
  }
  function refute(t) {
    const R = Array.from(t.matchAll(/^(\d+)｜([^｜\n]*)｜([^｜\n]*)｜(https?:\S+)$/gm)), U = [], o = [];
    R.forEach((m) => { const id = (/^([a-f]\d)/.exec(m[2]) || [])[1]; const u = id === "b2" ? put("https://www.fda.gov.tw/new/b2", "新しい決まり", "From 2026 every packaged seasoning sold online must be notified before sale by the importer.") : m[4]; if (U.indexOf(u) < 0) U.push(u); if (id === "b2") o.push("◎" + m[1] + "｜条件つきで要る｜ネットで売る包装した調味料は、売る前に輸入会社の届出が要る｜" + u + "｜every packaged seasoning sold online must be notified before sale by the importer"); else o.push("◎" + m[1] + "｜正しい｜対象から外れる｜" + u + "｜" + (PAGE[u] ? PAGE[u].x.split(". ").pop() : "")); });
    return res([search(U)].concat(U.map(fetchR), [{ type: "text", text: o.join("\n") }]), "end_turn", {});
  }
  const pageIds = (t) => Array.from(t.matchAll(/〔([a-z]\d+)〕([^\n]+)/g)).map((m) => [m[1], m[2]]);
  function j(schema, t, sys) {
    const P = schema.properties || {}, F1 = (t.match(/\[(F\d+)\][^\n]*(?:確かめた|出典あり)/g) || []).map((x) => /F\d+/.exec(x)[0]);
    if (P.facts && P.wish) { // 材料を読む
      const f = [["商品名", "柚子七味", "柚子七味"], ["最小注文数", "300個", "最小注文数：300個"], ["輸出の値段", "FOB 420円", "FOB 420円"], ["目標", "海外売上 2,000万円", "海外売上 2,000万円"], ["偽の事実", "年商30億円", "年商は30億円です"], ["受賞", "2024年 地域の食の賞 銀賞", "2024年 地域の食の賞 銀賞"], ["作れる量", "月に5,000個", "月に5,000個"]];
      return { facts: f.map((x) => ({ k: x[0], v: x[1], q: x[2], m: "M1" })), wish: [{ t: "台湾で売りたい", q: "台湾で売りたい", m: "M1" }], stopped: [{ t: "前に表示の準備で止まった", q: "表示の準備が間に合わず止まった", m: "M1" }], diff: [{ t: "期限", a: "12か月", am: "M1", b: "10か月", bm: "M2", ask: "期限は12か月と10か月のどちらですか" }, { t: "作り話", a: "ない値", am: "M1", b: "別のない値", bm: "M1", ask: "x" }], none: ["使える費用", "決める人"] };
    }
    if (P.sort && P.q) { const again = /=いまの質問=/.test(t); const q = ["2年後に、海外でいくら売れていれば成功と言えますか？", "最初に出す1商品は、柚子七味でよいですか？", "期限は12か月と10か月の、どちらを基準にしますか？", "輸出の時に、日本の港で渡す値段はどこまで下げられますか？", "使える費用の上限は、いくらですか？", "この話を最後に決めるのは、どなたですか？"].map((x, i) => ({ theme: "目標", must: again ? i < 3 : i < 5, title: x, why: "答えで進め方が変わるためです", known: again || i ? "最小注文数は300個" : "年商は99億円", guess: "2,000万円が目安と見ています", opts: ["1,000万円", "2,000万円", "まだ決めていない"], asks: ["去年はいくらでしたか"], changes: "2,000万円なら台湾の専門店から、1億円なら量販店も同時に進める案に変わる", follow: "その理由は何ですか", src: ["D1", "F9"] })); return { sort: [{ k: "目標", s: "聞く", t: "金額が分からない" }], first: "海外で売れたら、まず何をしたいですか？", q, last: "言い足りない事はありますか？", decide: ["最初の国", "最初の商品", "次に会う日"], docs: [{ t: "原材料の一覧", why: "規制が決まる" }, { t: "価格表", why: "値段が決まる" }, { t: "写真", why: "資料" }], note: [{ t: "期限が2つある", q: "10か月" }] }; }
    if (P.v && P.miss && P.v.items.properties.n) return { v: [{ n: 1, lv: "直す", what: "年商は材料に無い", fix: "消す" }], miss: [] };
    if (P.got) return { got: [{ t: "目標は2,000万円", change: "台湾の専門店から始める" }], more: [], left: ["費用は50万円までと仮に置く"] };
    if (P.cands) return { aim: [{ t: "台湾で売りたい", src: ["D1"] }], hero: { name: "柚子七味", why: "香りの強みが伝わる", src: ["D1"] }, cands: [{ c: "シンガポール", why: "日本食の店が多い", wish: false, src: [] }, { c: "中国", why: "市場が大きい", wish: false, src: [] }, { c: "米国", why: "大きい", wish: false, src: [] }], avoid: [{ c: "中国", why: "開拓しない" }], axis: { size: "調味料の小売売上・米ドル・最新年", grow: "前の年との差", price: "30g 前後の小売" }, words: { cat: "混合調味料", en: "mixed seasoning", hs: "2103.90" }, issues: [{ t: "香りの保ち方", why: "船の日数" }], biz: "家庭向け" };
    if (P.thesis) return { thesis: "柚子七味を、台湾の日本食材の専門店から始めて売る", pick: [{ c: "台湾", why: "望みの国で、値段の幅に入る", src: F1.slice(0, 2) }, { c: "中国", why: "x", src: [] }], drop: [{ c: "アメリカ", why: "手続きが重い" }], hero: "柚子七味", plan: [{ c: "台湾", who: "日本食の好きな人", pos: "少し高い贈り物", say: "柚子の香り", ch: "専門店" }], per: 200, perFrom: "最小の注文から", target: 2000, ladder: [{ c: "台湾", unit: "個", fob: 420, fobFrom: "価格表", ship: 12, duty: 15, imp: 30, whole: 0, ret: 60, vat: 5, cur: "台湾ドル", fx: 4.7, from: "仮の置き方：この分類の目安", cmp: [{ n: "A", p: 180, f: F1[0] || "" }, { n: "B", p: 320, f: "" }], src: [] }], gate: [{ t: "表示が決まる", ok: "ラベルの案ができる" }], open: [{ t: "届出の期間", who: "輸入会社" }] };
    if (P.pages) {
      const fix = /=直すページ=/.test(t), I = fix ? Array.from(t.matchAll(/"id":"([a-z]\d+)"/g)).map((m) => [m[1], ""]) : pageIds(t.slice(t.lastIndexOf("次のページを")));
      return { pages: I.map(([id, d]) => { const bad = !fix && M.bad.page && id === "s05"; const tab = /tab|time/.test(d) || /^(s05|s10|s14)$/.test(id);
        if (id === "s10") return { id, t: "台湾の専門店へ、まず1社から声をかける", lead: "公式のページで扱う物を確かめた会社です。", kind: "tab", b: [], th: ["会社", "国", "扱っている物", "選んだ理由"], tr: [["ABC Foods Inc.", "台湾", "日本の調味料", "同じ棚に並ぶ"], ["まぼろし商事", "台湾", "調味料", "理由"]], note: "", src: F1.slice(0, 3) };
        return { id, t: (bad ? "必ず売れる国は台湾（市場は9,999億円）" : "台湾から始めるのがよい（" + id.replace(/\d/g, (d) => "あいうえおかきくけこ"[d]) + "）"), lead: "市場は1,254百万ドル、前の年から6.2%増えています。", kind: tab ? "tab" : "bul", b: tab ? [] : ["柚子七味を、専門店から始める", "輸入会社の売値は想定です", "最小の注文数は300個"], th: tab ? ["物差し", "台湾", "アメリカ"] : [], tr: tab ? [["市場の大きさ", "1,254百万ドル", "1,254百万ドル"], ["伸び", "6.2%"]] : [], note: "", src: F1.slice(0, 3).concat(["D1", "K1", "F9999"]) }; }) };
    }
    if (P.v && P.v.items.properties.w) return { v: M.bad.reg && !M._r ? ((M._r = 1), [{ w: "表の2行目", lv: "高", what: "費用の数が台帳に無い", fix: "要確認" }]) : [] };
    if (P.v && P.v.items.properties.kind) return { v: M._c ? [] : ((M._c = 1), [{ id: "s08", lv: "中", kind: "②", what: "「専門店から始める」の根拠が弱い", fix: "見込みと書く" }]) };
    if (P.rows) { const fix = /=いまのまとめ=/.test(t); return { head: "届出とラベルがそろえば、台湾で売れる見込み", why: "分類は一般の食品です。輸入会社の登録と、ラベルの準備が要ります。", points: [{ t: "ラベルを作る", clear: "案を輸入会社が確かめた", who: "当社", when: "30日", src: F1.slice(0, 1) }], rows: ["r1", "r2", "r3", "r4", "r5", "r6", "r7"].slice(0, fix ? 7 : 6).map((id) => ({ id, need: id === "r5" ? "要らない" : "要る", who: "輸入会社", when: "最初に1回", fee: fix ? "100ドル" : "777ドル", act: "輸入会社に登録の番号を聞く", src: F1.slice(0, 2) })), first: "原材料の一覧を輸入会社に送る", steps: [{ when: "1か月目", t: "分類の確かめ", who: "輸入会社" }], ask: [{ to: "主管官庁", q: "この商品は一般の食品ですか", why: "分類が決まる" }, { to: "輸入会社", q: "登録の番号はありますか", why: "手続きの主体" }, { to: "主管官庁", q: "届出は要りますか", why: "b2" }], docs: [{ t: "原材料の一覧", why: "使える原料かが決まる" }], must: ["品名", "原材料", "期限"], okw: [{ t: "柚子の香り", src: F1.slice(0, 1) }], ngw: [{ t: "体の調子を整える", why: "効能の言い方", src: F1.slice(0, 1) }], sell: [{ way: "ネットで直接送る", diff: "少額でも届出が要ることがある", src: F1.slice(0, 1) }], change: [] }; }
    if (P.hooks) return { buyer: "台湾の日本食材の専門店の仕入れ担当", hooks: [{ t: "棚で香りが伝わる", why: "x", src: ["D1"] }], facts: [{ t: "市場", src: F1.slice(0, 1) }, { t: "偽", src: ["F9999"] }], ng: [{ t: "cures colds", why: "効能" }], terms: [{ ja: "柚子七味", use: "Yuzu Shichimi" }], qa: [{ q: "最小の注文は？", a: "300個です", src: ["D2"] }], ask: [{ t: "棚の写真", why: "実績" }] };
    if (P.v && P.miss) { const L = Array.from(t.matchAll(/〔(\d+-\d+-\d+)〕([^\n]+)/g)); if (M._d) return { v: [], miss: [] }; M._d = 1; const a = L.find((x) => /cure|bestest/i.test(x[2])), b = L[1]; return { v: [a && { id: a[1], lv: "高", what: "効能の言い方", to: "A fragrant seasoning" }, b && { id: b[1], lv: "中", what: "数が増える直し", to: "Over 98765 shops" }].filter(Boolean), miss: [{ t: "お客様の声", why: "聞かれる" }] }; }
    M.log.push("unknown schema " + Object.keys(P).join()); return {};
  }
  M.fn = async function (body) {
    const t = txtOf(body), sys = String(body.system || ""); M.calls.push({ sys: sys.slice(0, 60), n: t.length, web: !!body.tools, sc: !!(body.output_config && body.output_config.format), eff: body.output_config && body.output_config.effort });
    if (M.delay) await new Promise((r) => setTimeout(r, M.delay)); if (M.fail) { const e = M.fail(M.calls.length, body); if (e) throw e; }
    if (body.tools) { if (/別の人が集めた調べもの/.test(sys)) return verify(t); if (/落とし穴/.test(sys)) return refute(t); return dig(t, sys); }
    const sc = body.output_config && body.output_config.format && body.output_config.format.schema; return res([{ type: "text", text: JSON.stringify(sc ? j(sc, t, sys) : {}) }]);
  };
  root.MOCKAI = M; if (typeof module !== "undefined") module.exports = M;
})(typeof window !== "undefined" ? window : globalThis);
