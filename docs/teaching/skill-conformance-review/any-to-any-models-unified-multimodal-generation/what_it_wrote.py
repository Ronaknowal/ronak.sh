import sys,torch,numpy as np; P=r"C:/Personal Projects and files/Portfolio/Portfolio/public/learn-code/any-to-any"; sys.path.insert(0,P); torch.set_num_threads(2)
import any_to_any as a, harbour as hb
print([n for n in dir(a) if n[0].isupper()])
cls=[v for v in vars(a).values() if isinstance(v,type) and issubclass(v,torch.nn.Module)][-1]
name=lambda c: hb.WORDS[c] if c<21 else f"b{c-21}" if c<25 else f"h{c-25}" if c<33 else {33:"[W",34:"[B",35:"[H",36:"]",37:"give",38:"stop"}.get(c,"_")
for arm in("words","null"):
  for s in(0,1):
    d=torch.load(f"run/{arm}-{s}.pt",weights_only=False); net=cls(); net.load_state_dict(d["net"]); net.eval()
    r=np.random.default_rng(77); N=[n for n in hb.notices(hb.TEST) for _ in range(4)]
    for g,w,f in(("B","H",hb.draw_board),("H","B",hb.play_horn)):
        with torch.no_grad(): out,_=a.answer(net,a.ask(g,[f(n,r) for n in N],w))
        # words of what was shown?
        right=0
        for n,o in zip(N,out):
            ws=[c for c in o if c<21]; four=arm=="null"; d=hb.read_words([hb.WORDS[c] for c in ws][:7],4 if four else 2)
            right+= d is not None and tuple(d[:3])==tuple(n[:3])
        print(arm,s,g,w,"words of the notice:",round(right/len(N),3),[name(c) for c in out[0]],[name(c) for c in out[100]])
