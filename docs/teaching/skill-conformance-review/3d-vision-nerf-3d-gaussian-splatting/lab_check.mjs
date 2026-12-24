// Writes every lab value of the browser model to a file, for lab_check.py. Usage: node lab_check.mjs <file>; run from the repository root.
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const m=await import(pathToFileURL('src/learn/data/nerf-models.js'));
const out={drum:{},splat:[],ray:[]};
for(const v of [4,16,48,128]){out.drum[v]=[];for(let a=0;a<360;a++){const t=m.picture(a);out.drum[v].push([m.decibels(m.repaint('true',v,a),t),m.decibels(m.repaint('drum',v,a),t),m.decibels(m.picture(m.nearestPlace(v,a)),t)].map(x=>x===Infinity?999:x));}}
for(let a=0;a<360;a+=5)out.splat.push([m.drawSplats(m.SPLATS,a).row,m.drawSplats(m.SPLATS,a,true).row]);
for(let i=0;i<=30;i++)for(let j=0;j<=24;j++){const r=m.oneRay(i/10,j/2);out.ray.push([i/10,j/2,r.pixel,r.mean,r.median,r.left]);}
out.S=m.SPLATS;writeFileSync(process.argv[2],JSON.stringify(out));
