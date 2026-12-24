"""Giveaway checks on development rows only. Never touches the test rows."""
import sys,time; sys.path.insert(0,sys.argv[1]); t0=time.time()
from known_words import *
import json,collections,known_words
n=load_news(); known_words.load_news=lambda:n; print({k:(len(v[0]),np.bincount(v[1]).tolist()) for k,v in n.items()},round(time.time()-t0))
A=draw_split(n['pool'],0); print([len(a[0]) for a in A])
sets=[set(' '.join(t) for t in a[0]) for a in A]+[set(' '.join(t) for t in n[k][0]) for k in('dev','test')]
print('texts in two groups', [len(sets[i]&sets[j]) for i in range(6) for j in range(i)])
# near copies test vs pool by an independent route: 8-word runs shared
runs=lambda T:[{tuple(t[k:k+8]) for k in range(len(t)-7)} for t in T]
pool=set().union(*runs(n['pool'][0])); r=runs(n['test'][0]); sh=[len(x&pool)/len(x) for x in r if x]
print('test rows by share of 8-word runs met in the pool: >=.5',np.mean([s>=.5 for s in sh]),'any',np.mean([s>0 for s in sh])); del pool
dev,dy=n['dev']; (a,_),(b,_),(l,ly),_=A
s=Split(a,b,l,ly,[dev],2000,5,100,0)
m=fit(text_vectors(s.lab,s.xa),ly,10)
print('symbols vs English number equal for',np.mean([s.a.id.get(w,-1)==i for i,w in enumerate(s.b.words)]),'known',len(s.known))
for k in (0,100): print('dev',k,'pairs',[round(m.score(text_vectors(s.target_b[0],s.bridge(*s.pairs(k,d))),dy),3) for d in range(3)])
# renaming the B numbers must change nothing
p=np.random.default_rng(4).permutation(2000); inv=np.argsort(p)
bn=[[int(p[i]) if i>=0 else -1 for i in t] for t in s.b.numbers(b)]
x2=centred(word_vectors(bn,2000,5,100)); bb,aa=s.pairs(100,0)
moved=x2@rotation(x2[p[bb]],s.xa[aa]); t2=s.target_b[0][:,inv]
print('renamed',round(m.score(text_vectors(t2,moved),dy),3),round(time.time()-t0))
ok=abs(m.score(text_vectors(t2,moved),dy)-m.score(text_vectors(s.target_b[0],s.bridge(bb,aa)),dy))<.003 and not any(sets[i]&sets[j] for i in range(6) for j in range(i))
print('checks pass',ok,flush=True)
if ok: del s,m,x2,moved; choose(); open('checks.ok','w').write('ok'); print('chosen',round(time.time()-t0))
import psutil; print('peak MB',psutil.Process().memory_info().peak_wset/1e6)
