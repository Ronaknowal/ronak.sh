from data import *
import collections
val=lambda s:float(s.replace(',',''))
def dkey(s):
    p=re.split(r'[-/.]',s); return tuple(map(int,p if len(p[0])==4 else p[::-1]))
def cell(w): b=w['box']; return (b[0]+b[2])*10//W,(b[1]+b[3])*10//H
CLUES=[('nth',k) for k in(-6,-5,-4,-3,-2,-1,0,1,2)]+[('size',k) for k in(-4,-3,-2,-1,0,1,2)]+[('right',1),('right',-1),('low',1),('low',-1),('cell',0),('index',0),('fromend',0)]
KEY={'cell':lambda d,i:cell(d['words'][i]),'index':lambda d,i:i,'fromend':lambda d,i:len(d['words'])-i}
def clue_tables(docs):
    out={}
    for f in FIELDS:
        for name,key in KEY.items():
            n=collections.Counter();h=collections.Counter()
            for d in docs:
                for i in candidates(d['words'],f): n[key(d,i)]+=1; h[key(d,i)]+=d['words'][i].get('tag')==f
            out[f,name]={k:h[k]/(n[k]+2) for k in n}
    return out
def clue_answer(c,d,f,tab):
    kind,arg=c; ws=d['words']; cs=candidates(ws,f)
    if not cs: return None
    if kind=='nth': return cs[arg] if -len(cs)<=arg<len(cs) else None
    if kind=='size':
        key={'amount':lambda i:val(ws[i]['text']),'date':lambda i:dkey(ws[i]['text']),'code':lambda i:int(re.search(r'\d{5}',ws[i]['text'])[0])}[KIND[f]]
        s=sorted(cs,key=key); return s[arg] if -len(s)<=arg<len(s) else None
    if kind=='right': return max(cs,key=lambda i:arg*ws[i]['box'][2])
    if kind=='low': return max(cs,key=lambda i:arg*ws[i]['box'][3])
    return max(cs,key=lambda i:tab[f,kind].get(KEY[kind](d,i),0))
