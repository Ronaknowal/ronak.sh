# The lab's rule against the exact optimum: maximise shared correlation of `room` uncorrelated weighted sums (top eigenvectors), every lab state + 400 random.
import json,subprocess,itertools,numpy as np,sys
R='C:/Personal Projects and files/Portfolio/Portfolio'
r=np.random.default_rng(5); st=[(round(a*.05,2),round(b*.05,2),k) for a in range(21) for b in range(21) for k in(1,2,3)]+[(float(r.random()),float(r.random()),int(r.integers(1,4))) for _ in range(400)]
js="import {survive} from 'file:///"+R.replace(' ','%20')+"/src/learn/data/ssv-model.js';let d='';process.stdin.on('data',x=>d+=x).on('end',()=>console.log(JSON.stringify(JSON.parse(d).map(a=>survive(...a)))))"
out=json.loads(subprocess.run(['node','--input-type=module','-e',js],input=json.dumps(st),capture_output=True,text=True,check=True).stdout)
bad=0;cnt={}
for (q,f,k),o in zip(st,out):
    # exact E[v1 v2] per property by enumerating the coin tosses of both views
    def corr(q,f):
        e=0
        for t in(-1,1):
            m=(1-f)*((1-q)*t)+f*(-(1-q)*t); e+=.5*m*m
        return e
    v=dict(ripe=corr(q,0),kind=1.,side=corr(0,f))
    best=max(sum(v[n] for n in c) for c in itertools.combinations(v,k)); opt=[set(c) for c in itertools.combinations(v,k) if abs(sum(v[n] for n in c)-best)<1e-9]
    for n in v:
        want='none' if v[n]<1e-9 else 'kept' if all(n in c for c in opt) else 'out' if not any(n in c for c in opt) else 'tie'
        cnt[want]=cnt.get(want,0)+1
        if abs(o[n]['value']-v[n])>1e-12 or o[n]['state']!=want: bad+=1; print(q,f,k,n,o[n],want) if bad<6 else 0
print(len(st),'states, mismatches',bad,cnt)
