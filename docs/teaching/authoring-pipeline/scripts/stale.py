import json,hashlib,os
L=json.load(open('docs/teaching/lesson-delivery-progress.json',encoding='utf-8'))['topics']; bad=n=0; c={}
for t,r in L.items():
    for f,h in (r.get('implementation',{}).get('reviewedFiles') or {}).items():
        n+=1
        if f not in c: c[f]=hashlib.sha256(open(f,'rb').read()).hexdigest() if os.path.exists(f) else None
        if c[f]!=h: bad+=1; print('STALE',t,f)
print('files checked',n,'stale',bad)
