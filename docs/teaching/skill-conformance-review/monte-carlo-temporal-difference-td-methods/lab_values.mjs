import * as m from 'file:///C:/Personal Projects and files/Portfolio/Portfolio/src/learn/data/mc-td-model.js';
import fs from 'fs';
let mx=0,mxs='',neg=0,mxz=0;
for(const k of ['repeat','once'])for(let l=0;l<=10;l++)for(let a=1;a<=10;a++)for(const o of[true,false]){const g=m.forwardView(m.viewSheets[k],[0,0,0,0],a/20,l/10);const r=m.backwardView(m.viewSheets[k],[0,0,0,0],a/20,l/10,o);for(const x of r){for(const c of x.change){mx=Math.max(mx,c);neg=Math.min(neg,c)}for(const z of x.z)mxz=Math.max(mxz,z)}mx=Math.max(mx,...g)}
console.log('views',mx,neg,mxz);
let b=0,q=0;const out={batch:[],look:[],views:[]};
for(let mask=0;mask<256;mask++)for(let p=0;p<5;p++){const u=m.pile.map(([s,k],i)=>[s,i?k:p]).filter((_,i)=>mask>>i&1);const r=u.length?m.batchAnswers(u.map(([s,k])=>m.finishedSheet(s,k))):null;if(r){b=Math.max(b,...r.mc,...r.td);out.batch.push([u,r.mc,r.td,r.gaps,r.errors])}}
for(let s=0;s<4;s++)for(const n of [1,2,3,4,5,6,7,8,null])for(let h=0;h<=10;h++){const r=m.targetMoments(s,n??Infinity,m.trueValues.map(v=>v*h/10));q=Math.max(q,r.bias**2+r.variance);out.look.push([s,n,h/10,r.mean,r.variance])}
for(const k of ['repeat','once'])for(let l=0;l<=10;l++)for(let a=1;a<=10;a++)out.views.push([k,l/10,a/20,m.forwardView(m.viewSheets[k],[0,0,0,0],a/20,l/10),m.backwardView(m.viewSheets[k],[0,0,0,0],a/20,l/10,true).at(-1).change]);
console.log('batch max',b,'look max',q);fs.writeFileSync(process.argv[2],JSON.stringify(out));
