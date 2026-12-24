import sys; sys.dont_write_bytecode=True
P="C:/Personal Projects and files/Portfolio/Portfolio/public/learn-code/document-ai"
sys.path.insert(0,P)
from invoices import *
from rule import *
LAY=make_layouts()
BY=lambda g:[l for l in LAY if l['group']==g]
def sets():
    import pickle,hashlib
    p='docs-'+hashlib.sha256(open(P+'/invoices.py','rb').read()).hexdigest()[:8]+'.pkl'
    if not os.path.exists(p): pickle.dump(_sets(),open(p,'wb'))
    return pickle.load(open(p,'rb'))
def _sets():
    d={'train':[make_document(l,i,'train') for l in BY('train') for i in range(60)],
     'validation':[make_document(l,i,'validation') for l in BY('validation') for i in range(40)],
     'seen':[make_document(l,1000+i,'test') for l in BY('train') for i in range(20)],
     'new combination':[make_document(l,i,'test') for l in BY('new combination') for i in range(15)],
     'new piece':[make_document(l,i,'test') for l in BY('new piece') for i in range(15)],
     'misprint':[make_document(l,2000+i,'test',True) for l in BY('new combination')[:20] for i in range(3)]}
    return d
norm=lambda s:(s or '').replace(',','')
