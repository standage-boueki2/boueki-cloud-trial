# 公開の1コミットを作る（作業中のファイル・枝には触らない。--push を付けた時だけ main へ送る。force はしない）
# 使い方：python3 release.py <リポジトリ> <pub.py の出力のフォルダ> <コミット文のファイル> [--readme 1段落のファイル] [--push]
import subprocess,sys,os,tempfile
a=sys.argv[1:]; push='--push' in a; a=[x for x in a if x!='--push']
rd=None
if '--readme' in a: i=a.index('--readme'); rd=open(a[i+1],encoding='utf-8').read().strip(); del a[i:i+2]
R,CAND,MSG=a; BASE=open(CAND+'/base.txt').read().strip(); env=dict(os.environ)
def g(*c,inp=None,e=None): return subprocess.run(['git',*c],cwd=R,input=inp,capture_output=True,check=True,env=e or env).stdout
g('fetch','-q','origin','main'); top=g('rev-parse','FETCH_HEAD').decode().strip(); base=BASE
assert top==base,f'公開中の先頭が動いた（{base[:7]} → {top[:7]}）。候補を作り直す'
files={'imp1225/imp25.js':open(CAND+'/imp1225/imp25.js','rb').read(),'index.html':open(CAND+'/index.html','rb').read(),'version.json':open(CAND+'/version.json','rb').read()}
if rd:
    L=g('show',base+':README.md').decode().split('\n'); k=next(i for i,x in enumerate(L) if x[:2].isdigit() and '（' in x[:12]); L[k:k]=[rd,'']; files['README.md']='\n'.join(L).encode()
fd,idx=tempfile.mkstemp(); os.close(fd); os.unlink(idx); e=dict(env,GIT_INDEX_FILE=idx)
g('read-tree',base,e=e)
for p,b in files.items(): h=g('hash-object','-w','--stdin',inp=b).decode().strip(); g('update-index','--add','--cacheinfo',f'100644,{h},{p}',e=e)
tree=g('write-tree',e=e).decode().strip(); os.unlink(idx)
c=g('commit-tree',tree,'-p',base,'-F','-',inp=open(MSG,'rb').read()).decode().strip()
print(g('show','--stat','--format=%h %an | %s',c).decode()); ch=g('diff','--name-only',base,c).decode().split(); assert set(ch)==set(files),ch
if push: print(subprocess.run(['git','push','origin',c+':refs/heads/main'],cwd=R,capture_output=True,text=True).stderr); g('fetch','-q','origin','main'); print('main =',g('rev-parse','--short','FETCH_HEAD').decode().strip(),'送った物 =',c[:7])
else: print('試し（送っていない）',c[:7])
