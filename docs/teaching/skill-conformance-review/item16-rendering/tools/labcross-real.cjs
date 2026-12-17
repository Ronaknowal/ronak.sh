
const path=require('path');const { chromium } = require('C:/Users/ronak/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const LABROOTS = () => {
  const art = document.querySelector('.reader-article') || document.querySelector('main');
  const ctrls = [...art.querySelectorAll('input,select,button,[role=slider],textarea')].filter((c) => !c.closest('.lesson-code,.lesson-code-downloads,nav,details>summary,.lesson-practice,[class*="practice"],[class*="quiz"],[class*="exercise"]') && c.checkVisibility());
  const roots = new Set();
  for (const c of ctrls) {
    if (c.tagName === 'BUTTON' && /^(copy|download|show|hide|reveal|check|run)\b/i.test(c.textContent.trim())) continue;
    let r = c.closest('figure,[class*="-lab"],[class*="lab-"],[class*="explorer"],[class*="widget"],[class*="playground"],[class*="flow-lab"]');
    if (!r || r === art) r = c.closest('section,div[class]');
    if (r && r !== art) roots.add(r);
  }
  // keep outermost
  const arr = [...roots].filter((r) => ![...roots].some((o) => o !== r && o.contains(r)));
  arr.forEach((r, i) => r.setAttribute('data-r4lab', String(i)));
  return arr.map((r) => ({ i: +r.getAttribute('data-r4lab'), cls: (r.getAttribute('class') || r.tagName).slice(0, 60), title: (r.querySelector('h2,h3,h4,figcaption,legend') || {}).textContent?.slice(0, 50) || '' }));
};

async function mountAll(page) {
  await page.addStyleTag({ content: 'html,body{scroll-behavior:auto !important}' });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  for (let i = 0, last = -1, stable = 0; i < 1500; i++) {
    const [y, h] = await page.evaluate(() => { window.scrollTo({ top: scrollY + innerHeight, behavior: 'instant' }); return [scrollY + innerHeight, document.documentElement.scrollHeight]; });
    await page.waitForTimeout(15);
    if (y >= h - 2 && h === last) { if (++stable >= 3) break; } else stable = 0; last = h;
  }
  await page.waitForTimeout(700);
  await page.evaluate(() => document.fonts && document.fonts.ready);
}

const setVal = (h, v) => h.evaluate((e, v) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, v);

const SCAN = (rootSel) => {
  const res = { scrollers: [], cross: [] };
    const svgs = [...document.querySelector(rootSel).querySelectorAll('svg')].filter((s) => s.getBoundingClientRect().width > 60 && s.querySelector('text'));
  svgs.forEach((svg, si) => {
    const sb = svg.getBoundingClientRect();
    const fig = svg.closest('figure,[id]');
    const name = (fig && (fig.id || fig.className)) + '#' + si;
    const texts = [...svg.querySelectorAll('text')].filter((t) => t.textContent.trim() && t.getBoundingClientRect().width);
    const shapes = [...svg.querySelectorAll('line,path,polyline,polygon,circle,rect,ellipse')].filter((s) => { const b = s.getBoundingClientRect(); const cs = getComputedStyle(s); return (b.width || b.height) && cs.display !== 'none' && cs.visibility !== 'hidden' && !s.closest('defs,marker,clipPath'); });
    const samples = shapes.map((s) => {
      const pts = []; const m = s.getScreenCTM(); const cs = getComputedStyle(s);
      const stroked = cs.stroke !== 'none' && parseFloat(cs.strokeWidth) > 0 && parseFloat(cs.strokeOpacity || 1) > 0;
      const filled = cs.fill !== 'none' && parseFloat(cs.fillOpacity || 1) > 0;
      let L = 0; try { L = s.getTotalLength(); } catch (e) { }
      const n = Math.min(600, Math.max(2, Math.ceil(L / 1.5)));
      if (L) for (let k = 0; k <= n; k++) { const p = s.getPointAtLength((L * k) / n); pts.push([m.a * p.x + m.c * p.y + m.e, m.b * p.x + m.d * p.y + m.f]); }
      return { s, pts, stroked, filled, b: s.getBoundingClientRect(), tag: s.tagName };
    });
    const boxes = texts.map((t) => ({ t, b: t.getBoundingClientRect(), s: t.textContent.trim().slice(0, 24) }));
    for (const { t, b, s } of boxes) {
      const ib = { l: b.left + 1.5, r: b.right - 1.5, t: b.top + b.height * 0.22, bo: b.bottom - b.height * 0.22 };
      if (b.left < sb.left - 1 || b.right > sb.right + 1 || b.top < sb.top - 1 || b.bottom > sb.bottom + 1) res.cross.push(`${name}: OUTSIDE svg "${s}"`);
      for (const sh of samples) {
        if (sh.s.parentNode === t.parentNode && sh.tag === 'rect' && false) continue;
        const inside = sh.pts.filter(([x, y]) => x > ib.l && x < ib.r && y > ib.t && y < ib.bo).length;
        const bb = sh.b; const small = bb.width < 14 && bb.height < 14 && bb.left > ib.l - 2 && bb.right < ib.r + 2 && bb.top > ib.t - 4 && bb.bottom < ib.bo + 4;
        if (getComputedStyle(t).filter !== 'none' && (sh.s.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
        if ((sh.stroked && inside > 0) || (sh.filled && small)) res.cross.push(`${name}: ${sh.tag}.${sh.s.getAttribute('class') || ''} crosses "${s}" (${inside} pts${small ? ', marker inside' : ''})`);
      }
    }
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i].b, c = boxes[j].b;
      const ox = Math.min(a.right, c.right) - Math.max(a.left, c.left), oy = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top);
      if (ox > 1 && oy > 2) res.cross.push(`${name}: LABEL OVERLAP "${boxes[i].s}" x "${boxes[j].s}" ${Math.round(ox)}x${Math.round(oy)}`);
    }
  });
  return res;
};

const [base,...ids]=process.argv.slice(2);
(async()=>{for(const [fsz,w] of [[32,390],[16,1280]]){const ctx=await chromium.launchPersistentContext(path.join(__dirname,'lr-profile-'+fsz),{channel:'msedge',viewport:{width:w,height:900}});const page=await ctx.newPage();
for(const id of ids){await page.goto(base+'/learn/topic/'+id,{waitUntil:'load',timeout:60000});await mountAll(page);await page.waitForSelector('svg text');await page.waitForTimeout(1000);
const labs=await page.evaluate('('+LABROOTS.toString()+')()');const found=new Map();let total=0;
for(const lab of labs){const sel='[data-r4lab="'+lab.i+'"]';const root=await page.$(sel);if(!root)continue;await root.evaluate(r=>r.scrollIntoView({block:'start'}));
const rec=async(st)=>{total++;await page.waitForTimeout(120);const r=await page.evaluate(([s,src])=>eval(src)(s),[sel,'('+SCAN.toString()+')']);for(const x of r.cross){if(/sg-edge sg-edge-faint|sg-crossing-tie/.test(x))continue;const k='lab'+lab.i+' '+x.replace(/[(][0-9]+ pts/,'(');if(!found.has(k))found.set(k,st);}};
await rec('init');
for(const [k,s] of (await root.$$('select')).entries()){const vals=await s.evaluate(e=>[...e.options].map(o=>o.value));for(const v of vals){try{await s.selectOption(v,{timeout:1500});}catch(e){break;}await rec('sel'+k+'='+v);
 for(const [q,rg] of (await root.$$('input[type=range]')).entries()){const [mn,mx,v0]=await rg.evaluate(e=>[+(e.min||0),+(e.max||100),e.value]);if(await rg.isDisabled())continue;for(const v of [mn,mn+(mx-mn)/3,mn+2*(mx-mn)/3,mx]){await setVal(rg,String(+v.toFixed(6)));await rec('sel'+k+'='+v+' range'+q+'='+v.toFixed(3));}await setVal(rg,v0);}}
 try{await s.selectOption(vals[0],{timeout:1500});}catch(e){}}
for(const [q,rg] of (await root.$$('input[type=range]')).entries()){const [mn,mx,v0]=await rg.evaluate(e=>[+(e.min||0),+(e.max||100),e.value]);if(await rg.isDisabled())continue;for(const v of [mn,mn+(mx-mn)/4,mn+(mx-mn)/2,mn+3*(mx-mn)/4,mx]){await setVal(rg,String(+v.toFixed(6)));await rec('range'+q+'='+v.toFixed(3));}await setVal(rg,v0);}
for(const b of (await root.$$('button')).slice(0,14)){const t=((await b.textContent())||'').trim().slice(0,24);if(/^(copy|download)/i.test(t))continue;for(let n=0;n<3;n++){try{if(!(await b.isVisible())||(await b.isDisabled()))break;await b.click({timeout:800});await rec('btn:'+t+'#'+n);}catch(e){break;}}}
}
console.log('== '+id+' '+w+'/'+fsz+' labs='+labs.length+' states='+total+' issues='+found.size);for(const [k,s] of found)console.log('  '+k+'  @'+s);}
await ctx.close();}})();