// The page's JavaScript against the Python programs. node <this file>, from the repository root.
import { execFileSync } from 'node:child_process';
import * as J from '../../../../src/learn/data/reward-models-model.js';
import { weights } from '../../../../src/learn/data/reward-models-results.js';
const py = `
import sys,json;sys.path.insert(0,'public/learn-code/reward-models')
import numpy as np
from phone import *
from leash import no_leash
from prefix import small_tree
W=json.load(open('public/learn-code/reward-models/results/lab-weights.json'))
o={'log':LOG_REF.tolist(),'R':as_gain(R).tolist(),'text':[text(i) for i in range(len(R))],'rows':[],'best':[],'tree':[*small_tree()[:2]]}
for kind,by in W.items():
  X=features(kind)
  for n,five in by.items():
    for c,psi in enumerate(five):
      s=as_gain(X@np.array(psi))
      for t in (5,2,1,.5,.35,.25,.15,.1,.05,.02,.01,0):
        p=no_leash(s) if t==0 else tilt(s,t)[0]
        o['rows'].append([kind,n,c,t,p@s,p@as_gain(R),kl(p),agreements(p,s)[1],[text(i) for i in np.flatnonzero(p>p.max()*(1-1e-9))],p@(as_gain(R)*s)-(p@as_gain(R))*(p@s)])
      if kind=='words' and n=='1000':
        for m in (1,2,4,8,16,32,64):
          b=best_of(s,m);t=tilt(s,at_kl(lambda t:tilt(s,t)[0],kl(b)))[0] if m>1 else REF
          o['best'].append([c,m,b@s,b@as_gain(R),kl(b),t@s,t@as_gain(R)])
print(json.dumps(o))`;
const o = JSON.parse(execFileSync('python', ['-B', '-c', py], { maxBuffer: 1e9 }));
let n = 0, bad = 0;
const near = (a, b, what, e = 1e-6) => { n += 1; if (!(Math.abs(a - b) < e)) { bad += 1; if (bad < 9) console.log(what, a, b); } };
o.log.forEach((v, i) => near(J.LOG_REF[i], v, 'log')); o.R.forEach((v, i) => near(J.LIKED[i], v, 'liked')); o.text.forEach((v, i) => { n += 1; bad += v !== J.text(i); });
for (const [kind, k, c, t, a, b, d, e, top, cov] of o.rows) {
  const s = J.score(kind, weights[kind][k][c]), p = J.tilt(s, t), what = `${kind} ${k} ${c} ${t}`;
  near(J.mean(p, s), a, what); near(J.mean(p, J.LIKED), b, what); near(J.kl(p), d, what); near(J.agreesWithChoices(p, s), e, what + ' agrees'); near(J.covariance(p, J.LIKED, s), cov, what);
  n += 1; if (!top.includes(J.text(J.likeliest(p, 1)[0]))) { bad += 1; console.log(what, J.text(J.likeliest(p, 1)[0]), top); }
}
for (const [c, m, a, b, d, e, f] of o.best) { const s = J.score('words', weights.words['1000'][c]), p = J.bestOf(s, m), t = m > 1 ? J.tiltAt(s, J.kl(p)) : J.REF; [[J.mean(p, s), a], [J.mean(p, J.LIKED), b], [J.kl(p), d], [J.mean(t, s), e], [J.mean(t, J.LIKED), f]].forEach(([x, y]) => near(x, y, `best ${m}`, 1e-4)); }
const tree = J.smallTree(1, 2); near(tree.V.yes, o.tree[0].yes, 'tree'); near(tree.start, o.tree[1], 'tree');
console.log(n, 'comparisons,', bad, 'differences'); process.exit(bad ? 1 : 0);
