// node check_labs.mjs <file for the numbers> : compares src/learn/data/sac-model.js with the Python programs
import { writeFileSync } from 'node:fs'; import { execFileSync } from 'node:child_process';
const root = new URL('../../../../', import.meta.url), m = await import(new URL('src/learn/data/sac-model.js', root));
const out = { s: [], p: [], q: [], t: [] };
for (const tau of [0.01, 0.05, 0.1, 0.342, 0.5, 1, 2]) for (const extra of [0, 0.7, 1, 2]) for (const ways of [1, 2, 4, 8]) for (const kind of ['soft', 'now']) { const r = m.supper(tau, { souffle: 9 + extra, ways, kind }); out.s.push([tau, extra, ways, kind, r.chance[0], r.ordinary, r.soft]); }
for (const [t, g] of [[0.1, 0.9], [0.2, 0.9], [0.5, 0.9], [0.2, 0.99]]) out.p.push([t, g, m.pot(t, g).moves, m.pot(t, g).ordinary]);
for (const mm of [-3, -1, 0, 0.5, 2, 3]) for (const s of [0.05, 0.3, 0.874, 1.5, 3]) { const r = m.squash(mm, s); out.q.push([mm, s, r.entropy, r.mean, r.peak]); }
for (const target of [-3, -1, 0.5]) for (const size of [0.1, 1, 10]) { const p = m.temperaturePath(target, size); out.t.push([target, size, m.restTemperature(target, size), p[p.length - 1]]); }
writeFileSync(process.argv[2], JSON.stringify(out));
const py = `
import json,sys,numpy as np
sys.dont_write_bytecode=True
sys.path.insert(0,sys.argv[2])
import supper as w
o=json.load(open(sys.argv[1]))
H=lambda p:-(p[p>0]*np.log(p[p>0])).sum()
def sm(q,t):
    p=np.exp((q-q.max())/t);return p/p.sum()
e=0
for tau,x,n,kind,c,ordin,soft in o['s']:
    # brute force over the five states, written without the lesson's helpers
    look=(lambda q:q.max()+tau*np.log(np.exp((q-q.max())/tau).sum())) if kind=='soft' else np.max
    s2=np.array([8+x,-1,-1,-1.]);t2=np.full(n,8.)
    s1=np.array([-1+.9*look(s2),-1,-1,-1]);t1=np.full(n,-1+.9*look(t2));me=np.array([-1+.9*look(s1),-1+.9*look(t1)])
    def val(b):
        f=lambda q0,q:(lambda p:p@q+b*H(p))(sm(q0,tau))
        a=f(s1,np.array([-1+.9*f(s2,s2),-1,-1,-1]));d=f(t1,np.full(n,-1+.9*f(t2,t2)))
        return f(me,np.array([-1+.9*a,-1+.9*d]))
    e=max(e,abs(sm(me,tau)[0]-c),abs(val(0)-ordin),abs(val(tau)-soft))
print('supper',e)
e=0
for t,g,mv,od in o['p']:
    v=0.
    for _ in range(40000): q=np.array([1]+[-.2+g*v]*3);v=q.max()+t*np.log(np.exp((q-q.max())/t).sum())
    p=sm(q,t)[0];e=max(e,abs(1/p/mv-1),abs((p-.2*(1-p))/(1-g*(1-p))-od))
print('pot',e)
e=0
for m,s,h,mean,peak in o['q']:
    u=np.linspace(m-12*s,m+12*s,400001);d=u[1]-u[0];lp=-.5*((u-m)/s)**2-np.log(s)-.5*np.log(2*np.pi);ls=2*(np.log(2)-u-np.logaddexp(0,-2*u));w=np.exp(lp)*d
    e=max(e,abs(-(w*(lp-ls)).sum()-h),abs((w*np.tanh(u)).sum()-mean),abs(abs(np.tanh(u[np.argmax(lp-ls)]))-abs(peak)))   # m = 0 can have two equal peaks
print('squash',e)
e=0
for tg,c,rest,last in o['t']:
    av=lambda t:np.mean([.5*np.log(2*np.pi*np.e*t/(c*k)) for k in(50,.5)]);l=0.
    for _ in range(2000):l-=.01*(av(np.exp(l))-tg)
    e=max(e,abs(av(rest)-tg),abs(np.exp(l)/last-1))
print('temperature',e)
`;
console.log(execFileSync('python', ['-B', '-c', py, process.argv[2], decodeURIComponent(new URL('public/learn-code/sac', root).pathname.slice(1))], { encoding: 'utf8' }));
