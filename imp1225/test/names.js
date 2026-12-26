// imp25.js の中で、同じ名前の部品を2回作っていないかを見る（後の物が先の物を黙って上書きして、別の所が壊れるため）
// 引数：アプリのフォルダか、imp25.js のファイル（何も付けなければ、この台本の1つ上の imp25.js）
const fs = require("fs"), path = require("path"), a = process.argv[2], f = !a ? path.join(__dirname, "..", "imp25.js") : fs.statSync(a).isDirectory() ? path.join(a, "imp1225", "imp25.js") : a;
const s = fs.readFileSync(f, "utf8").split("\n"), M = {};
s.forEach((l, i) => {
  const f = l.match(/^  (?:async )?function (\w+)/), v = l.match(/^  var (.+)/);
  (f ? [f[1]] : v ? [...l.matchAll(/(?:^  var |, )(\w+)(?= = |[,;])/g)].map((x) => x[1]) : []).forEach((n) => (M[n] = M[n] || []).push(i + 1));
});
const D = Object.entries(M).filter(([, v]) => v.length > 1);
console.log(D.length ? "×" : "○", "部品の名前の重なり", D.length, D.map(([k, v]) => k + "（" + v.join("・") + "行目）").join(" "));
console.log("NG", D.length, "部品", Object.keys(M).length); process.exit(D.length ? 1 : 0);
