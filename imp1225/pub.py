# 公開の候補を作る。何度走らせても同じ結果になる。公開中の版に imp1225 が無ければ読み込みの行を足し、もうあれば中身と行の印（?v=）だけを替える
# 使い方：python3 imp1225/pub.py <リポジトリ> <公開中の版の印（例 origin/main）> <新しい番号> <出力のフォルダ> [rd（刷新版の時だけ）]   ※出力のフォルダにだけ書く（リポジトリは読むだけ・公開はしない）
import re,subprocess,hashlib,base64,json,sys,os,shutil
R,MAIN,VER,OUT=sys.argv[1:5]; RD=len(sys.argv)>5; HERE=os.path.dirname(os.path.abspath(__file__))
g=lambda *a: subprocess.run(['git',*a],capture_output=True,cwd=R,check=True).stdout
SHA=g('rev-parse',MAIN).decode().strip(); MAIN=SHA      # 土台にした公開中のコミット（release.py が、公開の直前に動いていないかを見る）
base=g('show',MAIN+':index.html').decode(); assert '\r' not in base
UP=bool(g('ls-tree','--name-only',MAIN,'imp1225').strip())   # 2回目からの公開
js=open(HERE+'/imp25.js','rb').read(); h=hashlib.sha256(js).hexdigest()[:10]
t=base
def sub1(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a[:90]); t=t.replace(a,b)
blk=f'<script src="imp1225/imp25.js?v={h}"></script>\n'
if UP:
    m=re.findall(r'imp1225/imp25\.js\?v=(\w+)"',t); assert len(m)==2 and m[0]==m[1],m; assert m[0]!=h,'公開中の物と中身が同じ'
    sub1(f'<link rel="preload" href="imp1225/imp25.js?v={m[0]}" as="script">\n',f'<link rel="preload" href="imp1225/imp25.js?v={h}" as="script">\n'); sub1(f'<script src="imp1225/imp25.js?v={m[0]}"></script>\n',blk)
else:
    m=re.findall(r'<link rel="preload" href="login/lg29\.js[^\n]*\n',t); assert len(m)==1; sub1(m[0],f'<link rel="preload" href="imp1225/imp25.js?v={h}" as="script">\n'+m[0])
    m=re.findall(r'<script src="login/lg29\.js[^\n]*',t); assert len(m)==1; sub1(m[0],blk+m[0])
n0=int(re.search(r'rd_v112spdboot\.js\?v=\w+&n=(\d+)"',t).group(1)); c=lambda x: len(re.findall(r'<link rel="stylesheet"|<script src=',x))
if not UP: sub1(f'&n={n0}"',f'&n={n0+c(t)-c(base)}"')
build=hashlib.sha256((VER+('rd' if RD else '')+blk+g('rev-parse',MAIN).decode()).encode()).hexdigest()[:12]
def hs(x):
    o=[]
    for m in re.finditer(r'<script(\s[^>]*)?>(.*?)</script>',x,re.S):
        if m.group(1) and 'src=' in m.group(1): continue
        o.append("'sha256-"+base64.b64encode(hashlib.sha256(m.group(2).encode()).digest()).decode()+"'")
    return o
csp=lambda x: re.findall(r"'sha256-[^']+'",x.split('\n',2)[1]); old=hs(base); assert set(old)<=set(csp(base)),'元の CSP が合っていない'
b0=re.search(r'const BC20_BUILD="(\w+)";',t).group(1); v0=re.search(r'const BC20_VER = "([\d.]+)";',t).group(1); assert tuple(map(int,VER.split('.')))>tuple(map(int,v0.split('.'))),(v0,VER)
sub1(f'const BC20_BUILD="{b0}";',f'const BC20_BUILD="{build}";'); sub1(f'const BC20_VER = "{v0}";',f'const BC20_VER = "{VER}";')
new=hs(t); assert len(new)==len(old)
for o,w in zip(old,new):
    if o!=w: sub1(o,w)
assert set(new)<=set(csp(t)),'CSP に足りない'
os.makedirs(OUT+'/imp1225',exist_ok=True); open(OUT+'/imp1225/imp25.js','wb').write(js); open(OUT+'/index.html','w',newline='').write(t); open(OUT+'/base.txt','w').write(SHA); open(OUT+'/version.json','w',newline='').write(json.dumps({"build":build,"ver":VER}))
print('入れ替え' if UP else '足す','土台',SHA[:7],'ver',v0,'->',VER,'n',n0,'->',n0+c(t)-c(base),'build',build,'足した字数',len(t)-len(base))
