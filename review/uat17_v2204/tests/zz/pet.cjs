const L = require('../../tools/lib.cjs');
(async () => {
  const { browser, page, log } = await L.open({ acct: { code: 'BC-ZZ-PET1', co: 'テスト商事株式会社', who: '大森' } });
  await L.enter(page);
  await L.loadSample(page, 'pet');
  const r = await page.evaluate(() => {
    const t = TEN;
    const on = v85docFlagsAuto(t, t.hs);
    V104ZZ.opt.petName = false; const off = v85docFlagsAuto(t, t.hs); V104ZZ.opt.petName = true;
    const dog = v85docFlagsAuto({ item: '犬用おやつ 鶏ささみジャーキー 200g', itemEn: 'Dog Treats Chicken Jerky' }, '2309.10');
    const dog2 = v85docFlagsAuto({ item: '犬用 無添加おやつ 200g' }, '');
    const toy = v85docFlagsAuto({ item: '猫用 おもちゃ ボール' }, '9503.00');
    const s3 = V100FLOW.step3();
    return { item: t.item, hs: t.hs, on: on.pet_food || null, off: off.pet_food || null, dog: dog.pet_food || null, dog2: dog2.pet_food || null, toy: toy.pet_food || null, s3: s3.n + '/' + s3.m, usda: s3.it.filter(x => /USDA/.test(x.t)).length, zz: V104ZZ.err };
  });
  console.log(JSON.stringify(r));
  console.log('errors', JSON.stringify(log.errors.slice(0, 3)));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
