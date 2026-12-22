# usage: rehash.py <ledger-row-proposal.json>  refresh raw-byte SHA-256 of every listed file
import sys,json,hashlib
p=sys.argv[1]; d=json.load(open(p,encoding='utf-8')); n=0
def walk(o):
    global n
    if isinstance(o,dict):
        for k,v in list(o.items()):
            if isinstance(v,str) and len(v)==64 and '/' in k:
                h=hashlib.sha256(open(k,'rb').read()).hexdigest()
                if h!=v: o[k]=h; n+=1; print('updated',k)
            else: walk(v)
    elif isinstance(o,list):
        for v in o: walk(v)
walk(d); open(p,'w',encoding='utf-8',newline='\n').write(json.dumps(d,indent=2,ensure_ascii=False)+'\n'); print('rehashed',n)
