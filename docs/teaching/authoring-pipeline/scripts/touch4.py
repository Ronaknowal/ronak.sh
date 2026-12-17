# usage: python -B touch4.py <scratchpad> <json {topic:[files]}>  -> math rows via mathtouch, others via integrate.py touch
import json,sys,subprocess,os
S=sys.argv[1]; d=json.load(open(sys.argv[2],encoding='utf-8'))
L=json.load(open('docs/teaching/lesson-delivery-progress.json',encoding='utf-8'))
math={t:f for t,f in d.items() if L['topics'][t]['implementation'].get('independentReview','').startswith('docs/teaching/math')}
other={t:f for t,f in d.items() if t not in math}
env=dict(os.environ,PYTHONIOENCODING='utf-8')
if math:
    p=os.path.join(S,'rule4','_math.json'); json.dump(math,open(p,'w',encoding='utf-8'))
    subprocess.run([sys.executable,'-B',os.path.join(S,'mathtouch.py'),S,p],check=True,env=env)
for t,f in other.items():
    subprocess.run([sys.executable,'-B',os.path.join(S,'integrate.py'),'touch',t,*f],check=True,env=env)
