// 管理コンソールの確かめ用の台帳（第17回 UAT に似せた形）と同期サーバーの代役
const L = require('../../tools/lib.cjs');
const { makeMock } = require('../../tools/mock.cjs');
const crypto = require('crypto');
const kidOf = (code) => crypto.pbkdf2Sync(code, 'bc20-kid:' + code, 120000, 32, 'sha256').toString('hex').slice(0, 40);
const T = (s) => new Date(s).getTime();
const now = Date.now();
const D = 864e5;
const KID = {};
['TRIAL-2026', 'FWD-2026', 'BC-AAAA-1111', 'BC-BBBB-2222', 'BC-CCCC-3333', 'BC-DDDD-4444', 'BC-EEEE-5555', 'BC-FFFF-6666', 'BC-GGGG-7777'].forEach((c) => { KID[c] = kidOf(c); });
const U = (o) => Object.assign({ logins: 0, uploads: 0, aiQ: 0, webQ: 0, fills: 0, screens: {}, lastActive: 0, first: 0, events: [] }, o || {});
// 端末の記録（新しい80件だけ残る）：11/24〜11/29 だけ（11/22 は残っていない）
function evs(n, from) { const out = []; for (let i = 0; i < n; i++) { const t = from + i * 3.1e6; out.push([t, ['login', 'ai', 'upload', 'web', 'doc'][i % 5]]); } return out; }
function ledger() {
  const A = [];
  const ohmori = () => [{ name: '大森', st: 'active', added: T('2026-08-21T16:55:00+09:00') }];
  // TRIAL-2026：本物の行＋同じコードの行5＋端末の控え6（重なり11）
  A.push({ code: 'TRIAL-2026', co: '体験用（共通コード）', who: '大森', st: 'active', web: true, role: '', created: T('2026-08-21T16:51:00+09:00'), expires: T('2026-12-31T23:59:00+09:00'), usage: U({ logins: 268, uploads: 162, aiQ: 1000, webQ: 12, first: T('2026-08-13T17:12:00+09:00'), lastActive: T('2026-11-29T19:44:00+09:00'), events: evs(60, now - 5 * D) }), members: ohmori() });
  for (let i = 0; i < 5; i++) A.push({ code: 'TRIAL-2026', co: '体験用（共通コード）', who: '大森', st: 'active', web: true, role: '', created: T('2026-08-21T16:51:00+09:00'), expires: T('2026-12-31T23:59:00+09:00'), usage: U({ uploads: 30, aiQ: 20 }), members: ohmori() });
  for (let i = 0; i < 6; i++) A.push({ code: 'kb18bf1ee2c33a77d', co: '体験用（共通コード）', who: '大森', st: 'active', web: true, role: '', created: T('2026-08-21T16:51:00+09:00'), expires: T('2026-12-31T23:59:00+09:00'), usage: U(i === 0 ? { aiQ: 37, uploads: 10, lastActive: T('2026-11-27T16:50:00+09:00') } : { uploads: 5 }), members: ohmori() });
  // FWD-2026：本物＋同じコード4＋端末の控え5（重なり9）
  A.push({ code: 'FWD-2026', co: '物流会社デモ', who: '大森', st: 'active', web: true, role: 'fwd', created: T('2026-08-21T17:00:00+09:00'), expires: T('2026-12-31T23:59:00+09:00'), usage: U({ logins: 40, aiQ: 2, lastActive: T('2026-11-29T19:36:00+09:00'), events: evs(20, now - 2 * D) }), members: ohmori() });
  for (let i = 0; i < 4; i++) A.push({ code: 'FWD-2026', co: '物流会社デモ', who: '大森', st: 'active', web: true, role: 'fwd', created: T('2026-08-21T17:00:00+09:00'), expires: T('2026-12-31T23:59:00+09:00'), usage: U({ aiQ: 0 }), members: ohmori() });
  for (let i = 0; i < 5; i++) A.push({ code: 'k5041edd81a04f18c', co: '物流会社デモ', who: '大森', st: 'active', web: true, role: 'fwd', created: T('2026-08-21T17:00:00+09:00'), expires: T('2026-12-31T23:59:00+09:00'), usage: U({ aiQ: i === 0 ? 1 : 0 }), members: ohmori() });
  // お客様の6社（代表はメール未登録・1社はメンバーあり）
  const cos = [['BC-AAAA-1111', '株式会社あさひ食品', '田中'], ['BC-BBBB-2222', '株式会社ブルーケミカル', '鈴木'], ['BC-CCCC-3333', '株式会社シーベアリング', '高橋'], ['BC-DDDD-4444', '株式会社ディー美容', '伊藤'], ['BC-EEEE-5555', '株式会社イーマスク', '渡辺'], ['BC-FFFF-6666', '株式会社エフ部品', '山本']];
  cos.forEach(([code, co, who], i) => A.push({ code, co, who, st: 'active', web: true, role: '', created: T('2026-09-01T10:00:00+09:00') + i * D, expires: now + 40 * D, usage: U({ logins: 3 + i, aiQ: 5 * i, lastActive: i < 2 ? now - (i + 1) * D : 0 }), members: i === 0 ? [{ name: '佐藤', mail: 'sato@asahi.example', st: 'active', role: 'member' }] : [] }));
  return A;
}
function srvLedger() {
  const own = ledger().filter((a, i, all) => !/^k[0-9a-f]{16}$/.test(a.code) && all.findIndex((x) => x.code === a.code) === i);
  return own.map((a) => ({ code: a.code, co: a.co, who: a.who, st: a.st, role: a.role, created: a.created, expires: a.expires, web: true, members: a.members, kid: KID[a.code], otpEx: a.code === 'TRIAL-2026' ? 1 : undefined, wm: '', _m: 0 }));
}
function admGet() {
  const has = {}; has[KID['BC-AAAA-1111']] = ['佐藤'];
  const usage = {};
  usage[KID['TRIAL-2026']] = { logins: 268, uploads: 162, aiQ: 1000, webQ: 12, lastActive: T('2026-11-29T19:44:00+09:00'), first: T('2026-08-13T17:12:00+09:00'), devs: [{ name: 'PC・Chrome・Windows', kind: 'pc', at: T('2026-11-29T19:44:00+09:00') }] };
  usage[KID['FWD-2026']] = { logins: 40, aiQ: 2, lastActive: T('2026-11-29T19:36:00+09:00'), devs: [{ name: 'PC・Chrome・Windows', kind: 'pc', at: T('2026-11-29T19:36:00+09:00') }] };
  const log = [];
  log.push({ t: T('2026-08-21T16:51:00+09:00'), by: 'PC・Chrome・Windows・21.40', ch: [{ code: 'TRIAL-2026', add: 1, st: 'active', exp: T('2026-12-31T23:59:00+09:00') }] });
  for (let i = 0; i < 6; i++) log.push({ t: T('2026-09-01T10:00:00+09:00') + i * D, by: 'PC・Chrome・Windows・21.60', ch: [{ code: srvLedger()[2 + i].code, add: 1, st: 'active', exp: now + 40 * D }] });
  log.push({ t: now - 3 * D, by: 'PC・Chrome・Windows・22.01', ch: [{ code: 'BC-AAAA-1111', exp: now + 40 * D, exp0: now + 10 * D, st: 'active', st0: 'disabled' }, { code: 'BC-BBBB-2222', exp: now + 40 * D }] });
  return { ok: true, accounts: srvLedger(), pw: { has, until: T('2026-12-10T00:14:00+09:00') }, usage, log, pwDefault: 0 };
}
function airGet() {
  const hist = [];
  for (let i = 13; i >= 1; i--) { const d = new Date(now - i * D); const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); hist.push({ d: k, all: k.endsWith('-11-22') ? 1388 : 100 + i * 7, tin: 200000, tout: 50000 }); }
  const td = new Date(); const tk = td.getFullYear() + '-' + String(td.getMonth() + 1).padStart(2, '0') + '-' + String(td.getDate()).padStart(2, '0');
  return { ok: true, accts: [
    { code: 'TRIAL-2026', kid: KID['TRIAL-2026'], used: 120, cap: 3000, tot: 2000, totSince: T('2026-11-27T00:00:00+09:00'), tokUsed: 2463986, tokCap: 10000000, co: '体験用（共通コード）', on: 1 },
    { code: 'FWD-2026', kid: KID['FWD-2026'], used: 0, cap: 3000, tot: 2, totSince: T('2026-11-27T00:00:00+09:00'), tokUsed: 0, tokCap: 10000000, co: '物流会社デモ', on: 1 },
    { code: 'BC-AAAA-1111', kid: KID['BC-AAAA-1111'], used: 40, cap: 200, tokUsed: 850000, tokCap: 1000000, co: '株式会社あさひ食品', on: 1 },
    { code: 'BC-BBBB-2222', kid: KID['BC-BBBB-2222'], used: 190, cap: 200, tokUsed: 960000, tokCap: 1000000, co: '株式会社ブルーケミカル', on: 1 },
  ], hist, today: { d: tk, all: 125, tin: 100000, tout: 20000 } };
}
function costDb() {
  const ev = [];
  for (let i = 0; i < 597; i++) ev.push([now - (i % 25) * D - 3600e3, 'kb18bf1ee2c33a77d', 'claude', 'claude-sonnet', 4000, 1200, 0, i % 9 === 0 ? 1 : 0, '質問', 0]);
  for (let i = 0; i < 3; i++) ev.push([now - i * D, 'k5041edd81a04f18c', 'claude', 'claude-sonnet', 3000, 500, 0, 0, '質問', 0]);
  return { v: 1, ev, budget: { month: 50000 }, since: now - 60 * D };
}
async function openAdm(o = {}) {
  const base = makeMock({});
  const tcDelay = o.tcDelay == null ? 3300 : o.tcDelay;
  const onExt = async (route, url) => {
    if (!/script\.google\.com/.test(url)) return route.abort('internetdisconnected');
    let b = {}; try { b = JSON.parse(route.request().postData() || '{}'); } catch (e) { /* 無視 */ }
    const op = String(b.op || '');
    let r = null;
    if (op === 'admin_get') r = o.admFail ? { ok: false, msg: 'mock fail' } : admGet();
    else if (op === 'air_get') r = airGet();
    else if (op === 'tc_list') { await new Promise((res) => setTimeout(res, tcDelay)); r = { ok: true, reqs: [] }; }
    else if (op === 'tc_staff') { await new Promise((res) => setTimeout(res, o.staffDelay || 1500)); r = { ok: true, staff: [] }; }
    else if (op === 'fs_list') r = { ok: true, rows: [], to: 'cs@standage.example' };
    else if (op === 'pool_status') r = { ok: true, on: 0 };
    else if (op === 'adm_list') r = { ok: true, items: [] };
    else if (op === 'purge_log') r = { ok: true, items: [] };
    else if (op === 'admin_set') r = { ok: true };
    if (o.trace) console.log('[op]', op);
    if (r) return route.fulfill({ status: 200, contentType: 'application/json; charset=utf-8', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(r) });
    return base.handler(route, url);
  };
  const X = await L.open({ onExt, viewport: o.viewport, mobile: o.mobile });
  const seed = { adb: { v: 1, admin: { id: 'standage', pw: '' }, accounts: o.ledger || ledger() }, cdb: costDb(), ses: { t: 'admin', apw: 'tk:x', at: Date.now() } };
  await X.context.addInitScript((s) => {
    try {
      if (!localStorage.getItem('bc20_trial_v1')) localStorage.setItem('bc20_trial_v1', JSON.stringify(s.adb));
      if (!localStorage.getItem('bc20_cost_v1')) localStorage.setItem('bc20_cost_v1', JSON.stringify(s.cdb));
      if (!sessionStorage.getItem('bc20_ses_v1')) sessionStorage.setItem('bc20_ses_v1', JSON.stringify(s.ses));
    } catch (e) { /* 無視 */ }
    try { const st = document.createElement('style'); st.textContent = '#v217bar{display:none!important}'; const put = () => (document.head || document.documentElement).appendChild(st); if (document.head) put(); else document.addEventListener('DOMContentLoaded', put); } catch (e) { /* 無視 */ }
  }, seed);
  const csp = [];
  X.page.on('console', (m) => { if (/Content Security Policy|Refused to/.test(m.text())) csp.push(m.text().slice(0, 200)); });
  X.csp = csp;
  await X.page.goto(L.BASE || process.env.BASE || 'http://127.0.0.1:8765/', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await X.page.waitForTimeout(o.wait || 14000);
  return X;
}
module.exports = { openAdm, ledger, KID, L };
