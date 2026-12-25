// The page's JavaScript against the Python programs, on the same notebooks and levels. node <this file>, from the repository root.
import { execFileSync } from 'node:child_process';
import * as J from '../../../../src/learn/data/iql-model.js';
const py = `
import sys,json;sys.path.insert(0,'public/learn-code/iql')
import numpy as np,arms
from barrel import *
from expectile import expectile,quantile
from table_iql import *
from press_house import two_fits as house
o={'ex':[],'books':[],'dial':[],'house':[[t,*map(float,house(t))] for t in (.5,.7,.9,.99)],'best':best_values().tolist()}
for top in range(1,21):
  for i in range(1,20): o['ex'].append([i*.05,top,float(expectile([0,1,top],np.ones(3),i*.05)),float(quantile([0,1,top],np.ones(3),i*.05))])
for n in (100,300,1000):
  for s in range(40):
    b=make_notebook(n,5000+s);N,r,T=arms.counts(b)
    o['books'].append({'N':N.tolist(),'r':r.tolist(),'stay':[float(T[m,1].sum()) for m in range(8)],'clone':arms.clone(b,N,r,T).tolist(),
     'iql':[[t,c,arms.iql(b,N,r,T,t,c).tolist()] for t in (.5,.9,.999) for c in (1,3,30)],'gate':[[g,arms.allowed_actions(b,N,r,T,g).tolist()] for g in (.05,.2,.5)]})
P,R=world()
for st in np.arange(1,20)*.05:
  w=WRITERS.copy();w*=(1-st)/.65;w[1]=st;B=np.tile(w,(8,1))
  for t in np.arange(50,100)/100:
    Q,V=two_fits(B,R,P,t);o['dial'].append([float(t),float(st),V.tolist(),[bool(q[1]>q[0] and q[1]>q[2]) for q in Q]])
print(json.dumps(o))`;
const o = JSON.parse(execFileSync('python', ['-B', '-c', py], { maxBuffer: 1e9 }));
let n = 0, bad = 0; const near = (a, b) => { n += 1; if (!(Math.abs(a - b) < 1e-8)) bad += 1; }, same = (a, b) => { n += 1; if (JSON.stringify(a) !== JSON.stringify(b)) { bad += 1; if (bad < 5) console.log(a, b); } };
for (const [t, top, e, q] of o.ex) { near(J.expectile([0, 1, top], [1, 1, 1], t), e); near(J.quantile([0, 1, top], [1, 1, 1], t), q); }
for (const [t, j, p, g] of o.house) { const h = J.pressHouse(t); near(h.juice, j); near(h.press, p); near(h.garden, g); }
for (const b of o.books) { same(J.clone(b), b.clone); for (const [t, c, x] of b.iql) same(J.iql(b, t, c), x); for (const [g, x] of b.gate) same(J.allowedActions(b, g), x); }
for (const [t, s, V, st] of o.dial) { const d = J.dial(t, s); d.V.forEach((v, m) => near(v, V[m])); same(d.stores, st); }
near(J.BEST, o.best[0]);
// sentences of the dial lab: storing must win in an unbroken run of months that ends in month 6
for (const [, , , st] of o.dial) { const i = st.indexOf(true); if (i >= 0 && !st.slice(i, 7).every(Boolean)) { bad += 1; } n += 1; }
for (const [id] of J.METHODS) for (const k of [100, 300, 1000, 3000]) { const c = J.smallNotebooks(id, k); console.log(id, k, c.filter(x => Math.abs(J.worth(x) - J.BEST) < 1e-9).length, 'joined,', c.filter(x => x.some(a => a > 1)).length, 'with a fair'); }
console.log(n, 'comparisons,', bad, 'differences'); process.exit(bad ? 1 : 0);
