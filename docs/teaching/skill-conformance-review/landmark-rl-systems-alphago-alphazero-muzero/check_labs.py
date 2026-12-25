"""python -B check_labs.py : the page's JavaScript search against slot_board.py on ALL positions, and future numbers. Then every reachable lab state."""
import json, os, subprocess, sys
import numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../..'))
sys.path.insert(0, 'public/learn-code/alphazero')
from slot_board import Board, even, hunch, search
from future_numbers import number_futures
b = Board()
want = {'future': number_futures(b).tolist(), 'q': np.where(b.legal, b.q, 9).astype(int).tolist()}
for name, start in (('hunch', hunch(b)), ('even', even(b))):
    for n in (1, 8, 32):
        want[f'{name}{n}'] = search(b, np.arange(b.size), *start, n)[0].astype(int).tolist()
js = """
import * as m from './src/learn/data/alphazero-model.js';
let raw=''; for await (const c of process.stdin) raw+=c; const want=JSON.parse(raw), b=m.getBoard(), f=m.getFutures();
const differ=(a,b)=>a.filter((x,i)=>JSON.stringify(x)!==JSON.stringify(b[i])).length;
console.log('future numbers that differ', differ(f.id,want.future), '| true results that differ', differ(b.q.map(r=>r.map(x=>x===null?9:x+0)),want.q));
for (const [name,p,v] of [['hunch',s=>b.prior[s],s=>b.value[s]],['even',s=>m.evenChances(b.legal[s]),()=>0]]) for (const n of [1,8,32])
  console.log(name,n,'simulations: positions that differ', differ(b.position.map((_,s)=>m.visits(b,s,p,v,n)), want[name+n]), 'of', b.size);
// lab states: future lab
let same=0,bad=0,wins={}; for (const mv of [[3,3],[1,3,3,2],[2,4,2,2]]) for (const [share] of [[0],[.05],[.2]]) { const t=share?{...f.table,child:m.wrongArrows(f.table,share)}:f.table; for (let k=0;k<9;k++){ const s=m.after(...mv), on=m.visits(b,s,x=>m.evenChances(b.legal[x]),()=>0,2**k), nu=m.visits(t,f.id[s],x=>m.evenChances(t.legal[x]),()=>0,2**k), eq=on.every((x,a)=>x===nu[a]); if(!share&&!eq) bad++; const key=mv.join('')+'/'+share; (wins[key]??=[]).push((eq?'=':'x')+(m.firstBest(nu)+1)+':'+b.q[s][m.firstBest(nu)]); } }
console.log('future lab: states without faults that differ', bad); console.log(wins);
for (const share of [.05,.2]) { const c=m.wrongArrows(f.table,share); let moved=0,all=0; c.forEach((r,i)=>r.forEach((x,a)=>{ if(f.table.child[i][a]>=0){all++; if(x!==f.table.child[i][a]) moved++;} })); console.log('arrows moved', share, (moved/all).toFixed(3)); }
"""
r = subprocess.run(['node', '--input-type=module', '-e', js], input=json.dumps(want), capture_output=True, text=True, encoding='utf8')
print(r.stdout, r.stderr[-1500:])
