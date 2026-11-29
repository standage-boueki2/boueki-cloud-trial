const L = require('../../tools/lib.cjs');
(async () => {
  const { browser, page, log } = await L.open({ acct: { code: 'BUY-T5', co: 'テスト商事株式会社', who: '大森' } });
  await L.enter(page);
  await L.loadSample(page, 'food');
  await L.go(page, 'deck', 3000);
  // ① 一覧の読み込みが返ってこない
  await page.evaluate(() => { V104BUY.dkLimit = 5000; window.__oLA = window.dk14LocalAll; window.dk14LocalAll = () => new Promise(() => {}); try { dk14LocalAll = window.dk14LocalAll; } catch (e) {} dk14Load(true); });
  await page.waitForTimeout(2500);
  const mid = await page.evaluate(() => ({ busy: DK14.busy, ld: [...document.querySelectorAll('.v70doc-ld')].map(x => x.textContent) }));
  await page.waitForTimeout(6000);
  const a = await page.evaluate(() => ({ busy: DK14.busy, items: Array.isArray(DK14.items) ? DK14.items.length : null, err: DK14.err, ld: document.querySelectorAll('.v70doc-ld').length, n: V104BUY.n.dkTimeout, txt: (document.body.innerText.match(/時間内に読み込めませんでした[^\n]*/) || [''])[0], btn: [...document.querySelectorAll('button')].filter(b => /読み込/.test(b.textContent)).map(b => b.textContent.trim()).slice(0, 3) }));
  console.log('mid', JSON.stringify(mid)); console.log('list', JSON.stringify(a));
  await L.shot(page, __dirname + '/t656a.png');
  await page.evaluate(() => { window.dk14LocalAll = window.__oLA; try { dk14LocalAll = window.__oLA; } catch (e) {} });
  // ② 資料づくりが AI の答え待ちで止まる
  await page.evaluate(() => { V104BUY.slowMs = 3000; window.ppReady = () => true; window.llmAsk = () => new Promise(() => {}); try { llmAsk = window.llmAsk; } catch (e) {} window.dk3RoleAI = async () => 0; try { dk3RoleAI = window.dk3RoleAI; } catch (e) {} });
  const miss = await page.evaluate(() => deckMissReq().length);
  await page.evaluate(() => { dk3Generate('en'); });
  await page.waitForTimeout(7000);
  const b = await page.evaluate(() => ({ run: DK3G.run, gen: (document.querySelector('[data-v104b-gen]') || {}).textContent, slow: !!document.querySelector('[data-v104b-gen].slow'), steps: (document.querySelector('.dk3-steps') || {}).innerText }));
  console.log('miss', miss, 'gen', JSON.stringify(b, null, 1));
  await page.evaluate(() => { const e = document.querySelector('[data-v104b-gen]'); if (e) e.scrollIntoView({ block: 'center' }); });
  await L.shot(page, __dirname + '/t656b.png');
  console.log('errs', JSON.stringify(await page.evaluate(() => V104BUY.errs)), JSON.stringify(log.errors.slice(0, 5)));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
