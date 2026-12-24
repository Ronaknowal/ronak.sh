# refuses to go on unless the clue check passed and nothing that was frozen has changed
import json,hashlib,sys
P="C:/Personal Projects and files/Portfolio/Portfolio/public/learn-code/document-ai/"
g=json.load(open('gate.json'))
if not g['pass']: sys.exit('clue check not passed')
f=json.load(open('freeze.json'))
for n,h in f['files'].items():
    p=(P+n) if n.startswith('@') is False else n[1:]
    if hashlib.sha256(open(p,'rb').read()).hexdigest()!=h: sys.exit('changed since the freeze: '+n)
