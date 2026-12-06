// Practice-leak check: every printed value of every reachable hand-sized lab state, and the body, drawings,
// programmes and result files, against the practice answers and setups. Run from the repository root.
import fs from 'fs';
import * as m from '../../../../src/learn/data/recurrent-attention-models.js';
import * as t from '../../../../src/learn/data/recurrent-attention-flow-models.js';
const R='';
const ans={p1:[28.553,1.928,.5344,.0723,.1966],p2:[.6792,.3208,5.25,1.75],p3:[],p4:[6.111,4.231],p5:[],p6:[.412,.091],p7:[1.125],p8:[]};
const dec=x=>(String(x).split('.')[1]||'').length;const hits={};let n=0;
// a displayed value leaks when, rounded as the answer is, it equals it
const note=(lab,state,vals)=>{n++;for(const v of vals.flat(3))for(const [p,l] of Object.entries(ans))for(const a of l)if(Number(Math.abs(v).toFixed(dec(a)))===a){const k=`${p} ${a} @${lab}`;(hits[k]??=[0,state])[0]++;}};
const K=m.initialKeys,V=m.initialValues;
for(let a=-40;a<=40;a++)for(let b=-40;b<=40;b++){const q=[a/20,b/20];note('query',q,m.memoryRead(q).scores);}
for(let i=0;i<3;i++)for(let a=-40;a<=40;a++)for(let b=-40;b<=40;b++){const k=K.map((x,j)=>j===i?[a/20,b/20]:x);note('key',k[i],m.memoryRead([1,0],k).scores);}
for(let i=0;i<3;i++)for(let a=-60;a<=60;a++)for(let b=-60;b<=60;b++){const v=V.map((x,j)=>j===i?[a/20,b/20]:x),r=m.memoryRead([1,0],K,v);note('value',v[i],[r.context,r.attention,v.map((x,j)=>x.map(y=>y*r.attention[j]))]);}
for(const v of [[1,1,1],[0,1,1],[1,0,1],[1,1,0],[1,0,0],[0,1,0],[0,0,1]]){const r=m.memoryRead([1,0],K,V,v.map(Boolean));note('valid',v,[r.context,r.attention]);}
for(let q=-40;q<=40;q++)for(const b of [false,true]){const r=m.cancellationRead(q/20,b);note('cancel',q/20,[r.scores,r.attention]);}
for(let r=0;r<=200;r++){const x=m.memoryRead([1,0],K,V,[true,true,true],r/100);note('step',r/100,[x.nextQuery,x.loss,x.nextLoss]);}
for(let c=20;c<=100;c++)for(let r=20;r<=60;r++)for(const z of [false,true]){const x=m.localAttention(c/20,r/20,z);note('window',[c/20,r/20,z],[x.gaussian,x.weights,x.sum,x.context]);}
for(let i=0;i<5;i++)for(let s=-60;s<=60;s++){const sc=[0,.5,1,-.5,2];sc[i]=s/20;const x=m.localAttention(3,1,false,sc);note('wscore',[i,s/20],[x.base,x.gaussian,x.weights,x.context]);}
for(let g=0;g<=100;g++)note('copy',g/100,m.copyDistribution(['Ada','met','Ada'],[.2,.3,.5],{Ada:.1,met:.6,left:.3},g/100).map(x=>x.probability));
for(let p=0;p<=20;p++){const x=p/20;note('mono',x,[x,(1-x)*x,(1-x)**2*x,(1-x)**3,1-x]);}
for(let k=5;k<=80;k++){const r=t.temperatureRead(k/20);note('temp',k/20,[r.weights,r.context]);}
console.log(n,JSON.stringify(hits,null,0));
// phrases and setup words in the body, programmes and results
const topic=fs.readFileSync(R+'src/learn/data/topics/attention.jsx','utf8');const body=topic.split('data-lesson-ending="practice"')[0]+topic.split('data-lesson-ending="resources"')[1];
const dir=R+'public/learn-code/attention-mechanism-bahdanau-luong/';
const files={body,drawings:fs.readFileSync(R+'src/learn/components/lesson-labs/RecurrentAttentionDrawings.jsx','utf8'),labs:fs.readFileSync(R+'src/learn/components/lesson-labs/RecurrentAttentionFlowLabs.jsx','utf8')};for(const f of fs.readdirSync(dir))if(!/calculated-inputs|seed-one|english/.test(f))files[f]=fs.readFileSync(dir+f,'utf8');
const words=['28.55','1.928','0.5344','0.6792','0.3208','5.25','1.75','55/9','6.11','4.23','55/13','7/17','1/11','0.412','1.125','9/8','80 ms','240','Ilse','museum','Atrium','thermostat','red blue','"green"','perpendicular','-(q-k','squared dist','same share at every','wider until','62,000','stale','caption','10 ms','log-sum','adjusted score','faulty'];
for(const [f,x] of Object.entries(files))for(const w of words)if(x.includes(w)){const i=x.indexOf(w);console.log(f,'|',w,'|',x.slice(Math.max(0,i-30),i+40).replace(/\s+/g,' '));}
