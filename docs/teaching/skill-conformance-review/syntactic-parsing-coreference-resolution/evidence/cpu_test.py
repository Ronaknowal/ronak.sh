# short run of the shipped programs on the processor, BERT included
import sys, time; sys.path.insert(0,'.')
import torch, train_parsers as t, coref as c
assert t.DEVICE=='cpu' and c.DEVICE=='cpu'; print('device', t.DEVICE)
d=t.make_data(); v={w:i+3 for i,w in enumerate(sorted({w for s in d['train'] for w in s['words']}))}
r=sorted({k for s in d['train'] for k in s['relations']})
for k in (t.BiaffineParser,t.TransitionParser):
    a=time.time(); m,p=t.train(k,0,d,v,r,most_passes=3); print(k.__name__,round((time.time()-a)/3,2),'s per pass',flush=True)
    h,l=m.parse(d['test'][:50]); print(t.attachment_scores(t.gold(d['test'][:50]),list(zip(h,l))))
tok=c.AutoTokenizer.from_pretrained('bert-base-uncased'); b=c.AutoModel.from_pretrained('bert-base-uncased').eval()
s={k:x[:80] for k,x in c.make_stories().items()}
a=time.time()
for rows in s.values():
    c.add_vectors(rows,tok,b)
    for x in rows: x['right']=c.same_entity(x)
print('240 stories through BERT',round(time.time()-a,1),'s')
for n,l,q in(('pair',c.pair_loss,'nearest'),('rank',c.ranking_loss,'best')):
    a=time.time(); m,p=c.train(l,q,0,s,most_passes=2); print(n,'80 stories',round((time.time()-a)/2,2),'s per pass',c.grade(s['test'],c.answers(m,s['test'],q)),flush=True)
