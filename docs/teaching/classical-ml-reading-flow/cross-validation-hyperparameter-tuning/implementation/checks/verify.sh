#!/bin/bash
cd "$(dirname "$0")"
export PLAYWRIGHT_PACKAGE=C:/Users/ronak/projects/career-ops/node_modules/playwright
for w in 390 768 1280; do
  echo "== labelcheck $w"; timeout 1200 node labelcheck.cjs $w > lc$w.txt 2>&1; node -e "const r=require('./labelcheck-$w.json');const n=r.labs.reduce((s,l)=>s+l.issues.filter(x=>!x.includes('message after')).length,0);console.log('page svgs',r.page.svgs,'texts',r.page.texts,'issues',r.page.issues.length,'lab states',r.labs.reduce((s,l)=>s+l.states,0),'lab issues',n,'errors',r.errors.length)"
  echo "== textclip $w"; timeout 300 node textclip.cjs cross-validation-hyperparameter-tuning $w open > tc$w.json 2>&1; node -e "const r=JSON.parse(require('fs').readFileSync('tc$w.json','utf8'));console.log('W',r.W,'scrollWidth',r.sw,'clipped words',r.n)"
  echo "== scan $w"; timeout 300 node scan.cjs $w
done
for w in 390 1280; do echo "== ctrl2 $w"; timeout 1200 node ctrl2.cjs $w ctrl2-$w.json 2>&1 | head -12; done
for w in 390 1280; do echo "== ctrldiffg $w"; timeout 1500 node ctrldiffg.cjs cross-validation-hyperparameter-tuning $w "[data-lab], figure.cv-figure" ".flow-controls input, .flow-controls select, .flow-controls button, .cv-excerpt button" ".cv-lesson svg" ctrldiffg-$w.json 2>&1 | head -14; done
echo VERIFY-DONE
