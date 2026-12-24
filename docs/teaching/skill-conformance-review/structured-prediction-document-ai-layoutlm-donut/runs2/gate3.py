import json,hashlib,sys
P="C:/Personal Projects and files/Portfolio/Portfolio/public/learn-code/document-ai/"
for n,h in json.load(open('freeze3.json'))['files'].items():
    if hashlib.sha256(open(n[1:] if n[0]=='@' else P+n,'rb').read()).hexdigest()!=h: sys.exit('changed since the freeze: '+n)
