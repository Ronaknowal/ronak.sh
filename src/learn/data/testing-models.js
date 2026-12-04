export function meanTrace(values=[18,24], early=true) {
  let total=0; const states=[{total,consumed:0,result:null,note:'No reading has contributed yet.'}];
  values.forEach((value,index)=>{ if(early&&index>0)return; total+=value; states.push({total,consumed:index+1,result:null,note:`Add reading ${value}; total is now ${total}.`}); });
  states.push({total,consumed:early?1:values.length,result:total/values.length,note:early?'Return leaves the function immediately. Remaining readings never contribute.':'Every reading contributed before the single return.'});return states;
}

export const temperatureCases=[{id:'zero',label:'Reference: 0°C → 32°F',x:0,expected:32},{id:'boil',label:'Reference: 100°C → 212°F',x:100,expected:212},{id:'negative',label:'Reference: −40°C → −40°F',x:-40,expected:-40},{id:'difference',label:'Property: +10°C → +18°F',x:5,expected:18}];

export const temperatureMutants=[{id:'correct',label:'1.8 × C + 32',fn:x=>1.8*x+32},{id:'offset',label:'1.8 × C (missing offset)',fn:x=>1.8*x},{id:'slope',label:'2 × C + 32 (wrong slope)',fn:x=>2*x+32},{id:'constant',label:'Always return 32',fn:()=>32}];

export function testMatrix(selected=['difference']) {return temperatureMutants.map(m=>({...m,checks:temperatureCases.filter(c=>selected.includes(c.id)).map(c=>{const actual=c.id==='difference'?m.fn(c.x+10)-m.fn(c.x):m.fn(c.x);return {id:c.id,actual,pass:Math.abs(actual-c.expected)<1e-10};})}));}

// Line-level trace of wrong_mean / the corrected mean, in pdb's convention: each state names the
// line about to run, with the variables as they are before it runs. The last state is the return.
// Line order matches sys.settrace on CPython 3.12 (checked by check_fixes.py in the review folder).
export const meanCode = {
  early: ['def wrong_mean(values):', '    total = 0', '    for value in values:', '        total += value', '        return total / len(values)'],
  fixed: ['def mean(values):', '    total = 0', '    for value in values:', '        total += value', '    return total / len(values)'],
};

export function meanLineTrace(values = [18, 24], early = true) {
  const states = [];
  let total = null, value = null, consumed = 0;
  const push = (line, note) => states.push({ line, total, value, consumed, result: null, done: false, note });
  push(2, `Called with values = [${values.join(', ')}]. Next: line 2 creates total.`);
  total = 0;
  push(3, 'total is 0. Next: the for line takes the next reading.');
  for (let i = 0; i < values.length; i++) {
    value = values[i];
    push(4, `value is ${value}. Next: add it to total.`);
    total += value; consumed = i + 1;
    if (early) {
      push(5, `total is ${total}. Line 5 is still inside the loop body, so it runs before the loop can take another reading.`);
      break;
    }
    push(3, `total is ${total}. Next: the for line looks for another reading.`);
  }
  if (!early) states[states.length - 1].note = `total is ${total}. The for line finds no more readings, so the loop ends.`;
  if (!early) push(5, 'The loop has finished. Line 5 sits after it and runs once.');
  const result = total / values.length;
  const unread = values.length - consumed;
  states.push({ line: 5, total, value, consumed, result, done: true, note: `return ${total} / ${values.length} = ${Number.isInteger(result) ? result.toFixed(1) : result}. ${unread ? `${unread === 1 ? 'One reading was' : `${unread} readings were`} never read.` : 'Every reading was added before the return.'}` });
  return states;
}

// Plotter accepts Core 2 and 3; the learner chooses Reader's range [lower, upper).
export const coreVersions = [1, 2, 3, 4];
export const plotterRange = [2, 4];
export function dependencyRange(lower = 1, upper = 2) {
  const plotter = coreVersions.filter(v => v >= plotterRange[0] && v < plotterRange[1]);
  const reader = coreVersions.filter(v => v >= lower && v < upper);
  const common = plotter.filter(v => reader.includes(v));
  return { versions: coreVersions, plotter, reader, common, chosen: common.length ? common[common.length - 1] : null, emptyRange: lower >= upper };
}

export function dependencyModel(modern=false) {const versions=[1,2,3,4];const a=versions.filter(v=>v>=2&&v<4);const b=versions.filter(v=>modern?v>=3&&v<5:v>=1&&v<2);return {versions,a,b,common:a.filter(v=>b.includes(v))};}
