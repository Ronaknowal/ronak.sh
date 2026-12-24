import gate; from data import *; import tagger,torch,json
D=sets(); V=tagger.make_vocabulary(D['train'])
for name in sys.argv[1:]:
    if os.path.exists(name+'.pt'): print(name,'done'); continue
    k,s=name.split('-'); m,h,step,sec=tagger.train(k,int(s),D['train'],D['validation'],V)
    torch.save({'kind':k,'vocabulary':V,'state':m.state_dict()},name+'.tmp'); os.replace(name+'.tmp',name+'.pt')
    json.dump({'history':h,'kept':step,'seconds':sec,'weights':sum(p.numel() for p in m.parameters())},open(name+'.json','w')); print(name,step,round(sec),h[-1],flush=True)
