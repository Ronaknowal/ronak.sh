# page data and the published answers of the second run
import json,sys
P="C:/Personal Projects and files/Portfolio/Portfolio/"; R=json.load(open('results3.json')); A=json.load(open('answers3.json')); send=json.load(open('send.json'))
g=R['main']['new combination']; r3=lambda v:[round(x,3) for x in v]
rows=[{'name':k,'few':r3(g['20 '+k]['f1']),'many':r3(g['200 '+k]['f1'])} for k in('words','boxes','distances')]
out=f"""/* Results behind the Document AI lesson, written by a script from the saved answers.
   trainingRows: field F1 of each training on the 450 new invoices with known pieces (second test); few = 20 training layouts, many = 200.
   sendRows, for the rule: [wrong, highest charge, lines = subtotal, subtotal + tax = total], made after the scores of the first run were seen. */
export const trainingRows = {json.dumps(rows)};
export const trainingScale = {json.dumps({'rule':round(g['rule']['f1'][0],3),'clue':round(g['clue']['f1'][0],3)})};
export const sendRows = {json.dumps(send,separators=(',',':'))};
"""
open(P+'src/learn/data/document-ai-data.js','w',encoding='utf8',newline='\n').write(out)
F=['number','date','due','subtotal','tax','total']; M=['rule','plain rule','next','clue']+[f'{p}{k}-{s}' for p in('','many-') for k in('words','boxes','distances') for s in range(3)]
name=lambda m:('200 layouts, '+m[5:]) if m.startswith('many-') else ('20 layouts, '+m) if '-' in m else m
pub={'fields':F,'methods':[name(m) for m in M],'empty weight':{name(k):v for k,v in R['empty weight'].items()},'kept step':{name(k):v for k,v in R['kept'].items()},'clue':R['clue'],
 'groups':{h:[{'id':x['id'],'layout':x['layout'],'piece':x['piece'],'due':x['state'],'label':[x['side'][f] for f in F],'page':[x['true'][f] for f in F],'answers':[[x['answer'][m][f] for f in F] for m in M]} for x in A[h]] for h in('new combination','new piece')},
 'labels hidden':{h:{name(m):[[x['answer'][m+' hidden'][f] for f in F] for x in A[h]] for m in M[4:]} for h in('new combination',)}}
s=json.dumps(pub,separators=(',',':'),ensure_ascii=False); open(P+'public/learn-code/document-ai/results-many-layouts.json','w',encoding='utf8',newline='\n').write(s); print(len(s),rows)
