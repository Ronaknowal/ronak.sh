# facts about the drawn documents only; no method is run here
from data3 import *; import collections,tagger
D=sets3(); D1=sets()
for g in D: print(g,len(D[g]),'documents',len({d['layout'] for d in D[g]}),'layouts; longest',max(len(d['words']) for d in D[g]))
for n,L in(('train',TR),('new combination',[l for l in TE if l['group']=='new combination']),('new piece',[l for l in TE if l['group']=='new piece'])):
    print(n,{k:dict(collections.Counter(l[k] for l in L)) for k in list(M.PIECES)+['piece']})
key=lambda l:tuple(l[k] for k in M.PIECES)
a={key(l) for l in TR}; b={key(l) for l in TE if l['group']=='new combination'}; v={key(l) for l in LAY if l['group']=='validation'}; o={key(l) for l in LAY}
print('train combinations',len(a),'shared train/test',len(a&b),'train/validation',len(a&v),'test/first run',len(b&o))
V,V1=tagger.make_vocabulary(D['train']),tagger.make_vocabulary(D1['train']); print('vocabulary',len(V),'first run',len(V1),'label words missing',sorted(WORDS-set(V)),'first run',sorted(WORDS-set(V1)))
s=lambda d:' '.join(w['text'] for w in d['words']); T={s(d) for d in D['train']}; print('test pages also in training',sum(s(d) in T for g in('known','new combination','new piece') for d in D[g]))
def hit(x,y): return min(x[2],y[2])-max(x[0],y[0])>1 and min(x[3],y[3])-max(x[1],y[1])>1
import itertools
print('documents with overlapping words',{g:sum(any(hit(p['box'],q['box']) for p,q in itertools.combinations(d['words'],2)) for d in D[g]) for g in('known','new combination','new piece')},'words outside the page',sum(w['box'][2]>W or w['box'][3]>H for g in D for d in D[g] for w in d['words']))
for g in('new combination','new piece'): print(g,'states',dict(collections.Counter(d['state'] for d in D[g])),'no tax',sum(not d['record']['tax'] for d in D[g]))
