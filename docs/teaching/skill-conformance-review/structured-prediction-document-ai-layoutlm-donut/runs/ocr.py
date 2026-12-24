# python ocr.py validation | test      Tesseract on drawn pages; saves words with boxes in 150 dpi pixels
import gate; from data import *; import subprocess,json,time
from concurrent.futures import ThreadPoolExecutor
EXE='C:/Program Files/Tesseract-OCR/tesseract.exe'; os.makedirs('pages',exist_ok=True); os.environ['OMP_THREAD_LIMIT']='1'
def read(d,dpi,mode):
    p=f"pages/{d['id']}-{d['layout']}-{dpi}.png"
    if not os.path.exists(p):
        im=draw(d['words'],LAY[d['layout']])
        if dpi!=150: im=im.resize((round(W*dpi/150),round(H*dpi/150)),Image.LANCZOS)
        im.save(p,dpi=(dpi,dpi))
    t=subprocess.run([EXE,p,'-','--psm',str(mode),'-l','eng','--dpi',str(dpi),'tsv'],capture_output=True,encoding='utf8').stdout
    out=[]
    for l in t.splitlines()[1:]:
        c=l.split('\t')
        if len(c)==12 and c[0]=='5' and c[11].strip():
            x,y,w,h=[int(v)*150/dpi for v in c[6:10]]; out.append({'text':c[11].strip(),'box':[round(x),round(y),round(x+w),round(y+h)],'sure':float(c[10])})
    return reading_order(out)
def cover(t,b): 
    x=max(0,min(t[2],b[2])-max(t[0],b[0])); y=max(0,min(t[3],b[3])-max(t[1],b[1])); return x*y/max(1,(t[2]-t[0])*(t[3]-t[1]))
def right(d,ws):
    n=k=0
    for w in d['words']:
        if w['tag'] in FIELDS: n+=1; k+=any(cover(w['box'],o['box'])>.5 and norm(o['text'])==norm(w['text']) for o in ws)
    return k,n
def main(which):
    D=sets()
    if which=='validation':
        docs=[d for i,d in enumerate(D['validation']) if i%12==0][:20]; res={}
        jobs=[(d,a,m) for a in(150,125,100) for m in(3,6,11) for d in docs]
        for d in docs:
            for a in(150,125,100): read(d,a,6)          # draws every page once, before the threads start
        with ThreadPoolExecutor(2) as ex: got=list(ex.map(lambda j:read(*j),jobs))
        for (d,a,m),ws in zip(jobs,got):
            k,n=right(d,ws); r=res.setdefault(f'{a}-{m}',[0,0]); r[0]+=k; r[1]+=n
        print(res); mode=max((3,6,11),key=lambda m:res[f'150-{m}'][0]); dpi=next((a for a in(100,125,150) if res[f'{a}-{mode}'][0]>=.9*res[f'{a}-{mode}'][1]),150)
        json.dump({'mode':mode,'dpi':dpi,'table':res},open('ocr-setting.json','w')); print('chosen mode',mode,'dpi',dpi); return
    s=json.load(open('ocr-setting.json'))
    docs=[(g,k) for g in ('new combination','new piece') for k in range(len(D[g])) if k%15<5]
    path='ocr-words.json'; out=json.load(open(path)) if os.path.exists(path) else {}
    todo=[(g,k) for g,k in docs if f'{g}|{k}' not in out]; t=time.time()
    for a in range(0,len(todo),12):
        if time.time()-t>520: print('stopped at the slot limit, run again'); break
        part=todo[a:a+12]
        with ThreadPoolExecutor(2) as ex: got=list(ex.map(lambda j:read(D[j[0]][j[1]],s['dpi'],s['mode']),part))
        out.update({f'{g}|{k}':w for (g,k),w in zip(part,got)}); json.dump(out,open(path+'.tmp','w')); os.replace(path+'.tmp',path)
    print(len(out),'of',len(docs))
if __name__=='__main__': main(sys.argv[1])
