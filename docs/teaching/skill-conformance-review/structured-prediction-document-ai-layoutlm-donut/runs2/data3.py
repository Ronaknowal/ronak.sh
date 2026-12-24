# documents of the second run
from data import *; import many_layouts as M, pickle, hashlib
TR,TE=M.second_layouts(); LAY2={l['id']:l for l in TR+TE}
def sets3():
    h=hashlib.sha256(b''.join(open(P+'/'+f,'rb').read() for f in('invoices.py','many_layouts.py'))).hexdigest()[:8]; p=f'docs3-{h}.pkl'
    if not os.path.exists(p):
        d={'train':[make_document(l,i,'train') for l in TR for i in range(6)],'validation':sets()['validation'],
           'known':[make_document(l,1000+i,'test') for l in TR for i in range(2)],
           'new combination':[make_document(l,i,'test') for l in TE if l['group']=='new combination' for i in range(15)],
           'new piece':[make_document(l,i,'test') for l in TE if l['group']=='new piece' for i in range(15)]}
        pickle.dump(d,open(p+'.tmp','wb')); os.replace(p+'.tmp',p)
    return pickle.load(open(p,'rb'))
WORDS={w.lower() for t in(LABELS,HEADINGS) for v in t.values() for p in v for w in p.split()}
def hide(d): return {**d,'words':[{**w,'text':'?' if w['text'].lower().rstrip(':') in WORDS else w['text']} for w in d['words']]}
