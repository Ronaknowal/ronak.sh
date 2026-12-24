# python train3.py distances-0     one training of the second run
import gate3; from data3 import *; import tagger,torch,json
D=sets3(); V=tagger.make_vocabulary(D['train'])
for name in sys.argv[1:]:
    if os.path.exists(f'many-{name}.pt'): print(name,'done'); continue
    k,s=name.split('-'); m,h,step,sec=tagger.train(k,int(s),D['train'],D['validation'],V,steps=1800)
    torch.save({'kind':k,'vocabulary':V,'state':m.state_dict()},f'many-{name}.tmp'); os.replace(f'many-{name}.tmp',f'many-{name}.pt')
    json.dump({'history':h,'kept':step,'seconds':sec},open(f'many-{name}.json','w')); print(name,'kept',step,round(sec),'s',flush=True)
