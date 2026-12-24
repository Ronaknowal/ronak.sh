import json,sys
R=json.load(open('results.json')); arm=R['arm']; D=R['diff']; seed0=sorted(k.split('|')[1] for k in R['send'] if k.startswith('one by one|') and k.endswith('|records'))[0]
kinds=[k for k in('words','boxes','distances') if k in R['main']['seen']]; pairs=[p for p in(('boxes','words'),('distances','boxes'),(arm,'rule')) if p[0] in kinds and (p[1] in kinds or p[1]=='rule')]
rows=[]
for a,b in pairs:
    for g,n in(('new combination','known pieces'),('new piece','new piece')):
        d=D[f'{g}|{a}-{b}']; rows.append(dict(name=f'{a} − {b}, {n}',points=[dict(v=round(v,3),piece=p) for _,p,v in d['layouts']],mean=round(d['diff'],3),low=round(d['low'],3),high=round(d['high'],3)))
v=[p['v'] for r in rows for p in r['points']]+[r['low'] for r in rows]+[r['high'] for r in rows]
import math
scale=[math.floor(min(v)*10-.001)/10,max(.1,math.ceil(max(v)*10+.001)/10)]
send=json.load(open('send.json'))
out=f"""/* Results behind the Document AI lesson, written by a script from the saved answers.
   layoutRows: F1 of one method minus F1 of another for each test layout, mean of three seeds (frozen runs).
   sendRows, for the rule: [wrong, highest charge, lines = subtotal, subtotal + tax = total], made after the frozen scores were seen. */
export const layoutRows = {json.dumps(rows,ensure_ascii=False)};
export const layoutScale = {json.dumps(scale)};
export const sendRows = {json.dumps(send,separators=(',',':'))};
"""
open(sys.argv[1],'w',encoding='utf8',newline='\n').write(out); print(len(out),scale,arm)
