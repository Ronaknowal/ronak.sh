// Lab model against Python on every control value. node check_labs.mjs <scratch file>
import { writeFileSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
const root = decodeURIComponent(new URL('../../../../', import.meta.url).pathname).replace(/^\/([A-Z]:)/, '$1');
const m = await import(pathToFileURL(root + 'src/learn/data/offline-rl-model.js')), r = await import(pathToFileURL(root + 'src/learn/data/offline-rl-results.js'));
const out = { yard: [], book: [], penalty: [], log: [], choose: [] };
for (let g = 0; g <= 0.951; g += 0.05) for (let n = 0; n <= 60; n++) for (const c of ['line', 'table', 'logged']) out.yard.push([n, g, c, m.yard(n, g, c)]);
for (const name of ['careful', 'master', 'mixed', 'random']) {
  const book = m.unpack(r.notebooks[name]);
  for (const [start, least] of [...Array.from({ length: 26 }, (_, i) => [i - 20, 1]), [null, 1], [null, 5]]) {
    const run = m.tableQ(book, start, least), v = m.visitedShares(book.N, run.sails);
    out.book.push([name, start, least, run.sails, run.promise, m.trueValue(run.sails), m.trueValue(run.sails, true), v.untried, v.rare]);
  }
}
for (let b = 1; b < 20; b++) for (let w = 0; w <= 20; w++) for (let c = 0; c <= 20; c++) { const beta = [1 - b / 20, b / 20], pi = [1 - w / 20, w / 20], x = m.pushed([2, 3], beta, pi, c / 10); out.penalty.push([beta, pi, c / 10, ...x.q, x.learned, x.truth]); }
for (let i = 0; i <= 80; i++) out.log.push([10 ** (-2 + 5 * i / 80), m.logSumForm([2, 3], [0.8, 0.2], 10 ** (-2 + 5 * i / 80))]);
// the picking rule of the lab, copied from OflLabs.jsx
const first = (list, key) => list.reduce((best, p) => (best === null || p[key] > best[key] ? p : best), null);
const choose = (p, rule) => rule === 'clone' ? p[5] : rule === 'trips' ? p[9] : rule === 'promise' ? first(p.filter(x => x[2] !== null), 2) : first(rule === 'filter' ? p.filter(x => x[4] <= 0.05) : p, 3) ?? p[5];
for (const [name, all] of Object.entries(r.choosing)) for (const rule of ['promise', 'fitted', 'filter', 'clone', 'trips']) out.choose.push([name, rule, all.map(p => choose(p, rule)[1])]);
writeFileSync(process.argv[2], JSON.stringify(out));
const py = `
import json,sys,os,numpy as np
root=r"${root}public/learn-code/offline-rl"; sys.path.insert(0,root); o=json.load(open(sys.argv[1])); os.chdir(root)
import yard_run as y, sail_cart as w, coverage as c, penalty as p, make_notebooks as m, compare as k
f={'line':lambda n,g:y.line_critic(n,g),'table':lambda n,g:y.table_critic(n,0,g),'logged':lambda n,g:y.logged_only(n,g)}
print('yard',len(o['yard']),max(np.abs(np.array([v for v in q if v is not None])-f[a](n,g)).max() for n,g,a,q in o['yard']))
calm=w.model(calm=True); e=0; same=True; books={n:m.count_table(m.make_notebook(n,2000,0)) for n in m.NOTEBOOKS}
for name,start,least,sails,promise,truth,twin,un,ra in o['book']:
    N,r,T=books[name]; q=c.table_q(N,r,T,start,least); a=q.argmax(1); same&=a.tolist()==sails; pol=w.always(a)
    mv=np.einsum('sa,sat->st',pol,w.P); d=np.linalg.solve(np.eye(40)-.95*mv.T,w.START); d/=d.sum(); t=np.take_along_axis(N,a[:,None],1)[:,0]
    e=max(e,abs(w.START@q.max(1)-promise),abs(w.start_value(pol)-truth),abs(w.start_value(pol,*calm)-twin),abs(d[t==0].sum()-un),abs(d[(t>0)&(t<5)].sum()-ra))
print('notebooks',len(o['book']),e,'same sails',same)
e=0
for b,pi,cc,q0,q1,l,t in o['penalty']:
    q=p.pushed(np.array([2.,3]),np.array(b),np.array(pi),cc); e=max(e,abs(q[0]-q0),abs(q[1]-q1),abs(np.array(pi)@q-l))
print('penalty',len(o['penalty']),e)
print('log-sum form',max(np.abs(p.log_sum_form(p.REWARDS,p.SHARES,cc)-np.array(q)).max() for cc,q in o['log']))
key={'promise':'highest promise','fitted':'highest fitted value','filter':'rare share at most 5%, then fitted','clone':'always the clone','trips':'always the best 30% of trips'}
for name,rule,x in o['choose']:
    lost,_,_=k.rule_table(k.load(f'final-{name}-*')); e=np.abs(np.array(lost[key[rule]])[:,0]-x).max(); print('choose',name,rule,len(x),round(e,4)); assert e<.006
`;
console.log(execFileSync('python', ['-B', '-c', py, process.argv[2]], { encoding: 'utf8' }));
