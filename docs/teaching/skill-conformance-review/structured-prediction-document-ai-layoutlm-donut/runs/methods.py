# every method takes a document {words} and returns {field: word index or None}
import data; from data import *; sets=lambda: data.sets()
from score import same,outcome
import tagger, torch, collections, numpy as np
from together import field_probabilities, together, alone, cents, SUMS
from scipy.optimize import linear_sum_assignment
DOWN=[1,2,5,10,20,50]; LIMIT=[100,150,200,250,300,350,400,450,500,600,700,800,900]; REACH=[1,2,3,5,10,99]; EMPTY=[.01,.03,.1,.3,1,3,10,30]
def f1c(c): return 2*c[0]/(2*c[0]+c[1]+c[2]) if sum(c) else float('nan')
def count(d,ans,fields=FIELDS):
    c=[0,0,0]
    for f in fields:
        o=outcome(d['record'][f],text(d,ans[f]))
        c[0]+=o=='right'; c[1]+=o in('wrong value','invented'); c[2]+=o in('wrong value','missed')
    return c
def text(d,i): return '' if i is None else d['words'][i]['text']
def table(words,f):  # for each candidate: the gaps to every label of the page, so that settings can be tried quickly
    L=find_labels(words)
    return [(i,[g for n,b,_ in L if n==f for g in [gaps(b,words[i]['box'])] if g],[g for n,b,_ in L if n!=f for g in [gaps(b,words[i]['box'])] if g]) for i in candidates(words,f)]
def rule_all(d,down,limit,own,cache=None):
    out={}
    for f in FIELDS:
        best=(limit,None)
        for i,mine,others in (cache or {}).get(f) or table(d['words'],f):
            c=min((g[0]+down*g[1] for g in mine),default=limit)
            if c<best[0] and not (own and any(g[0]+down*g[1]<c for g in others)): best=(c,i)
        out[f]=best[1]
    return out
def tune(docs,grid,run):
    best=None; log=[]
    for g in grid:
        c=np.sum([count(d,run(d,g)) for d in docs],0); s=f1c(c); log.append((g,round(s,4)))
        if best is None or s>best[0]+1e-12: best=(s,g)
    return best[1],best[0],log
def next_all(d,reach): return {f:next_after(d['words'],f,reach) for f in FIELDS}
def model_tables(m,docs,V): return [t.numpy() for t in tagger.tag_probabilities(m,docs,V)]
def chances(d,t,f,w): return field_probabilities({i:float(t[i][tagger.TAGS.index(f)]) for i in candidates(d['words'],f)},w)
def model_all(d,t,w): return {f:alone(chances(d,t,f,w)) for f in FIELDS}
def load(name):
    s=torch.load(f'{name}.pt',weights_only=True); m=tagger.Tagger(len(s['vocabulary'])+2,s['kind']); m.load_state_dict(s['state']); return m,s['vocabulary']
# ---- line items
def mid(b): return (b[1]+b[3])/2
def rows_from(words,col):  # col: {word index: column}; a line with a description only belongs to the row above
    lines=[]
    for i in sorted(col,key=lambda i:mid(words[i]['box'])):
        b=words[i]['box']
        if lines and abs(mid(b)-lines[-1][0])<.6*max(8,b[3]-b[1]): lines[-1][1].append(i)
        else: lines.append((mid(b),[i]))
    rows=[]
    for _,ix in lines:
        cells={c:[i for i in sorted(ix,key=lambda i:words[i]['box'][0]) if col[i]==c] for c in COLUMNS}
        if not any(cells[c] for c in COLUMNS[1:]) and rows: rows[-1]['description']+=cells['description']
        else: rows.append(cells)
    return [{c:' '.join(words[i]['text'] for i in r[c]) for c in COLUMNS} for r in rows]
def model_items(d,t):
    a=t.argmax(1); return rows_from(d['words'],{i:tagger.TAGS[a[i]] for i in range(len(a)) if tagger.TAGS[a[i]] in COLUMNS})
def rule_items(d):
    W_=d['words']; heads={}
    lab=find_labels(W_); hs=[(n,b) for n,b,_ in lab if n in COLUMNS]
    if len(hs)<3: return []
    y0=np.median([mid(b) for _,b in hs]); heads={n:b for n,b in hs if abs(mid(b)-y0)<30}
    lines=[]
    for i,w in enumerate(W_):
        if w['box'][1]<=y0: continue
        if lines and abs(mid(w['box'])-lines[-1][0])<.6*max(8,w['box'][3]-w['box'][1]): lines[-1][1].append(i)
        else: lines.append((mid(w['box']),[i]))
    labelled={b[1] for n,b,_ in lab if n not in COLUMNS}; col={}; last=None
    for y,ix in lines:
        am=[i for i in ix if is_kind(W_[i]['text'],'amount')]; q=[i for i in ix if re.fullmatch(r'\d{1,2}',W_[i]['text'])]
        if len(am)>=2 and q:
            for i in am+q:
                opts=['price','amount'] if i in am else ['quantity']
                col[i]=min(opts,key=lambda c:abs(heads[c][2]-W_[i]['box'][2]) if c in heads else 9e9)
            for i in ix:
                if i not in am and i not in q: col[i]='description'
            last=(y,max(W_[i]['box'][3]-W_[i]['box'][1] for i in ix))
        elif last and not am and not q and y-last[0]<34 and not any(b[1]<=y<=b[3] for n,b,_ in lab):
            for i in ix: col[i]='description'
            last=None
        else: last=None
    return rows_from(W_,col)
def item_counts(true,given):
    a=np.array([[sum(bool(g[c]) and same(t[c],g[c]) for c in COLUMNS) for g in given] for t in true]) if given else np.zeros((len(true),0))
    hit=0
    if given: r,c=linear_sum_assignment(-a); hit=int(a[r,c].sum())
    n=lambda rows:sum(bool(r[c]) for r in rows for c in COLUMNS)
    return hit,n(given)-hit,n(true)-hit
