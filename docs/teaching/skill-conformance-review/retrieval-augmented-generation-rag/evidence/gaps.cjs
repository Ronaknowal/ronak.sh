const path=require('path');const {chromium}=require(process.env.PLAYWRIGHT_PACKAGE);
(async()=>{const ctx=await chromium.launchPersistentContext(path.join(__dirname,'profile32'),{channel:'msedge'});
for (const w of [390,768,1280]) { const page=await ctx.newPage();await page.setViewportSize({width:w,height:900});
await page.goto('http://localhost:7170/learn/topic/retrieval-augmented-generation-rag',{waitUntil:'load'});
for(let i=0;i<300;i++){const d=await page.evaluate(()=>{scrollBy(0,innerHeight);return scrollY+innerHeight>=document.documentElement.scrollHeight-2});await page.waitForTimeout(25);if(d&&i>10)break;}
await page.waitForTimeout(1500);
const r=await page.evaluate(()=>[...document.querySelectorAll('section.flow-lab')].map(lab=>{const targets=[...lab.querySelectorAll('svg.rag-drawing, .flow-readout')].map(e=>e.getBoundingClientRect());return [...lab.querySelectorAll('input,select,button')].map(c=>{const b=c.getBoundingClientRect();const gaps=targets.map(t=>t.bottom<b.top?b.top-t.bottom:t.top>b.bottom?t.top-b.bottom:0);return Math.round(Math.max(...gaps));})}));
console.log(w, JSON.stringify(r)); await page.close(); }
await ctx.close();})();
