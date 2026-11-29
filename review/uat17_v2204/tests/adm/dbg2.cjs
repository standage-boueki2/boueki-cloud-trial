const { openAdm } = require('./fx.cjs');
(async () => {
  const X = await openAdm({});
  const r = await X.page.evaluate(() => {
    let h = ''; try { h = v96admPwHtml(); } catch (e) { h = 'ERR ' + e.message; }
    const rows = v96admPwRows();
    const sp = admSparkHtml();
    const firstSvg = (/<svg[^>]*>/.exec(sp) || [''])[0];
    return { hlen: h.length, hsum: (/<summary>([\s\S]*?)<\/summary>/.exec(h) || [])[1], rows: rows.map(r => [r.code, r.name, r.rep, r.mail]), card: !!document.getElementById('v65a-admcard'), v96is: v96admIs(), firstSvg, sparkWrapped: !!admSparkHtml.__v103adm, hasV103: sp.indexOf('data-v103spark') };
  });
  console.log(JSON.stringify(r, null, 1));
  console.log(X.csp.join('\n'));
  await X.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
