export const scoreFixtures={ordinary:[['baseline',0.81],['larger',0.86]],zero:[['zero',0],['one',1]],equal:[['edge',0.85]],invalid:[['ok',0.9],['bad',-0.1]],boolean:[['flag',true]],nan:[['bad',NaN]]};

export function apiBoundary(kind='ordinary',minimum=0.85){const entries=scoreFixtures[kind];const states=[{stage:'decoded',accepted:[],active:null,error:null,note:'Small decoded object received. Nothing has been filtered yet.'}];for(const [name,value]of entries){const error=typeof value!=='number'?'score is not numeric':!Number.isFinite(value)||value<0||value>1?'score outside finite [0, 1]':null;states.push({stage:'validate',accepted:[],active:name,error,note:error?`${name}: reject ${error}; there is no successful return.`:`${name}: numeric, finite and in range.`});if(error)return states;}states.push({stage:'filter',active:null,error:null,accepted:entries.filter(([,v])=>v>=minimum),note:`All entries valid. Include values ≥ ${minimum}; zero and an empty result are legitimate.`});return states;}

export const ownershipModes=[['shared','Shared mutable default'],['mutate',"Alias the caller's list"],['copy','Copy the outer list'],['nested','Copy a list of lists']];

// Each state lists the objects (objects[0] is the list whose contents the mode is about),
// the names that refer to them, the line just run and a short explanation.
// A list cell is a plain value, or {ref: id} when it refers to another list.
export function ownershipTrace(mode='shared'){
  if(mode==='shared')return [
    {line:'def shared(tag, tags=[]): ...',objects:[{id:'default',values:[]},{id:'fn',kind:'function'}],refs:[['shared','fn']],fresh:null,note:'Running def creates the function object and one default list, stored with the function.'},
    {line:'first = shared("first")',objects:[{id:'default',values:['first']},{id:'fn',kind:'function'}],refs:[['shared','fn'],['first','default']],fresh:['default',0],note:'No tags argument was passed, so tags is the stored default list. The append changes it, and the function returns that same list.'},
    {line:'second = shared("second")',objects:[{id:'default',values:['first','second']},{id:'fn',kind:'function'}],refs:[['shared','fn'],['first','default'],['second','default']],fresh:['default',1],note:'The second call appends to the same default list. first and second refer to one object, so first now shows both tags.'}];
  if(mode==='nested')return [
    {line:'nested = [[1]]',objects:[{id:'inner',values:[1]},{id:'outerA',values:[{ref:'inner'}]}],refs:[['nested','outerA']],fresh:null,note:'The outer list has one cell, and that cell refers to an inner list holding 1.'},
    {line:'outer_copy = list(nested)',objects:[{id:'inner',values:[1]},{id:'outerA',values:[{ref:'inner'}]},{id:'outerB',values:[{ref:'inner'}]}],refs:[['nested','outerA'],['outer_copy','outerB']],fresh:null,note:'list() builds a new outer list, but its one cell refers to the same inner list. The copy is shallow.'},
    {line:'outer_copy[0].append(2)',objects:[{id:'inner',values:[1,2]},{id:'outerA',values:[{ref:'inner'}]},{id:'outerB',values:[{ref:'inner'}]}],refs:[['nested','outerA'],['outer_copy','outerB']],fresh:['inner',1],note:'The append goes through outer_copy[0] into the shared inner list, so nested also shows [[1, 2]].'}];
  const copy=mode==='copy';
  return [
    {line:'original = ["raw"]',objects:[{id:'input',values:['raw']}],refs:[['original','input']],fresh:null,note:'The caller owns a list containing raw.'},
    copy
      ?{line:'result = list(tags)   # inside copied("checked", original)',objects:[{id:'input',values:['raw']},{id:'result',values:['raw']}],refs:[['original','input'],['tags','input'],['result','result']],fresh:null,note:'The parameter tags refers to the caller\'s list. list(tags) builds a new outer list holding the same item.'}
      :{line:'result = tags   # inside aliased("checked", original)',objects:[{id:'input',values:['raw']}],refs:[['original','input'],['tags','input'],['result','input']],fresh:null,note:'The parameter tags and the local name result are two more names for the caller\'s list. No list is created.'},
    copy
      ?{line:'result.append("checked"); return result',objects:[{id:'input',values:['raw']},{id:'result',values:['raw','checked']}],refs:[['original','input'],['result','result']],fresh:['result',1],note:'The append changes only the new list. original still holds raw.'}
      :{line:'result.append("checked"); return result',objects:[{id:'input',values:['raw','checked']}],refs:[['original','input'],['result','input']],fresh:['input',1],note:'The append changes the one shared list, so original shows checked too.'}];
}

export function compatibilityModel(change='same'){const keyword=change==='rename'?'TypeError: unexpected keyword minimum':null;const result=keyword?null:change==='exclusive'?{}:change==='units'?{edge:85}:{edge:0.85};return {call:'load_scores(path, minimum=0.85)',signature:change==='rename'?'load_scores(path, *, min_score=0.0)':'load_scores(path, *, minimum=0.0)',comparison:change==='exclusive'?'score > minimum':change==='rename'?'score >= min_score':'score >= minimum',returns:change==='units'?'score × 100 (percent)':'score (fraction)',binding:keyword||'Keyword accepted',result,compatible:change==='same',note:change==='same'?'The unchanged caller receives its promised inclusive fraction.':change==='rename'?'The function body is never reached: keyword binding fails.':change==='exclusive'?'Binding and types look fine, but a score equal to the threshold disappears.':'A float remains a float, yet the quantity changed from fraction to percentage.'};}
