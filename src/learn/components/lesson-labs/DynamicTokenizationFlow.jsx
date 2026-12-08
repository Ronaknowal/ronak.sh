import { Fragment, useEffect, useRef, useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout, flowNumber } from './LessonFlow.jsx';
import { PIECE_COLORS, HAND_RULES, DELETE_RULES, LATTICE_PIECES, LATTICE_WEIGHTS, INPUT_ROWS, OUTPUT_ROWS, OUTPUT_BIAS, HIDDEN, INCLUD_RULES, pieceColour, pieceLabel, byteString, rankedTrace, mergeCompetition, unigramLattice, seededSample, lossStatistics, adaptivePriority, residueDecision, entropyBits, bpeTrees, cleanupTrace, compactModel, prefixState, tokenMetrics, rowBudget } from '../../data/dynamic-tokenization-models.js';
import './dynamic-tokenization-flow.css';

const number = (value,digits=4) => value===null||value===undefined?'unknown':value===Infinity?'∞':value===-Infinity?'−∞':flowNumber(value,digits);
const vector = values => `[${values.map(v=>number(v)).join(', ')}]`;
const style = piece => ({'--dt-piece':pieceColour(piece)});
const Reset = ({onClick}) => <button type="button" onClick={onClick}>Reset</button>;
function Drawing({name,label,children,caption}) {return <figure className="dt-drawing" data-dt-figure={name} aria-label={label}>{children}{caption&&<figcaption>{caption}</figcaption>}</figure>;}
function Arrow({label}) {return <div className="dt-arrow">{label&&<span>{label}</span>}<svg width="30" height="28" viewBox="0 0 30 28" aria-hidden="true"><path d="M15 2V24M9 18L15 24L21 18" fill="none" stroke="currentColor"/></svg></div>;}
function Piece({piece,selected=false,excluded=false,note,onClick}) {
  const Tag=onClick?'button':'span';
  return <Tag type={onClick?'button':undefined} className={`dt-piece${selected?' is-selected':''}${excluded?' is-excluded':''}`} style={style(piece)} data-piece-raw={piece} data-piece-label={pieceLabel(piece)} onClick={onClick} aria-pressed={onClick?selected:undefined}>
    <span>{pieceLabel(piece)||'∅'}</span>{note!==undefined&&<small>{note}</small>}
  </Tag>;
}
function Strip({pieces,label,selected,excluded=[],positions=false}) {
  let offset=0;
  return <div className="dt-strip-object">{label&&<p className="dt-label">{label}</p>}<div className="dt-strip">{pieces.length?pieces.map((value,i)=>{
    const piece=typeof value==='string'?value:value.piece,start=offset;offset+=piece.length;
    return <Piece key={`${i}-${piece}`} piece={piece} selected={piece===selected} excluded={excluded.includes(piece)} note={positions?`${start}–${offset} bytes`:undefined}/>;
  }):<span className="dt-empty">∅ no ordinary pieces</span>}</div></div>;
}
function useMeasuredWidth() {
  const ref=useRef(null),[layout,setLayout]=useState(null);
  useEffect(()=>{
    const element=ref.current;if(!element||typeof ResizeObserver==='undefined')return undefined;
    const measure=()=>setLayout({width:element.clientWidth,font:parseFloat(getComputedStyle(element).fontSize)||16});
    measure();const observer=new ResizeObserver(measure);observer.observe(element);return()=>observer.disconnect();
  },[]);
  return [ref,layout];
}
// Bytes that do not decode on their own (non-ASCII parts of a character) are shown as two hex digits.
const hexBytes=piece=>Array.from(piece,character=>character.charCodeAt(0).toString(16).padStart(2,'0')).join(' ');
const hasHighByte=text=>Array.from(text).some(character=>character.charCodeAt(0)>127);
const laneLabel=piece=>{const label=pieceLabel(piece);return hasHighByte(piece)&&label===Array.from(piece,character=>`\\x${character.charCodeAt(0).toString(16).padStart(2,'0')}`).join('')?hexBytes(piece):label;};
const hexClass=piece=>laneLabel(piece)!==pieceLabel(piece)?'dt-hex':undefined;
function AlignedStages({raw,stages}) {
  // Every stage shares one byte grid. Narrow columns wrap all stages together at the same byte boundary.
  const bytes=raw.length,[ref,layout]=useMeasuredWidth();
  let perRow=Math.max(1,bytes),cell=null;
  if(layout&&layout.width>0&&bytes){perRow=Math.max(1,Math.min(bytes,Math.floor(layout.width/(1.3*layout.font))));cell=Math.min(2.3*layout.font,layout.width/perRow);}
  const chunks=bytes?Array.from({length:Math.ceil(bytes/perRow)},(_,i)=>[i*perRow,Math.min(bytes,(i+1)*perRow)]):[[0,0]];
  const columns=count=>cell?`repeat(${count},${Math.floor(cell*100)/100}px)`:`repeat(${Math.max(1,count)},minmax(0,1fr))`;
  return <div className="dt-aligned" ref={ref}>{hasHighByte(raw)&&<p className="dt-label">Non-ASCII bytes are shown as two hex digits, such as c3.</p>}{chunks.map(([c0,c1],chunk)=><div className="dt-aligned-block" key={c0}>
    {chunks.length>1&&<p className="dt-label">Bytes {c0}–{c1-1}</p>}
    <div className="dt-byte-lane is-ruler" style={{gridTemplateColumns:columns(c1-c0)}}>{bytes?Array.from(raw.slice(c0,c1),(byte,i)=><span key={i}><span className={hexClass(byte)}>{laneLabel(byte)}</span><small>{c0+i}</small></span>):<span>∅ no bytes</span>}</div>
    {stages.map(stage=><Fragment key={stage.name}>
      {stage.arrow&&<Arrow label={chunk===0?stage.arrow:undefined}/>}
      <p className="dt-label">{stage.label}</p>
      <div className="dt-byte-lane" data-stage={stage.name} style={{gridTemplateColumns:columns(c1-c0)}}>{stage.nodes.length?stage.nodes.filter(node=>node.start<c1&&node.end>c0).map(node=>{
        const s=Math.max(node.start,c0),e=Math.min(node.end,c1),whole=s===node.start&&e===node.end;
        return <span key={node.start} className={`dt-lane-piece${node.start<c0?' is-cut-left':''}${node.end>c1?' is-cut-right':''}${(stage.excluded||[]).includes(node.piece)?' is-excluded':''}`} style={{...style(node.piece),gridColumn:`${s-c0+1} / ${e-c0+1}`}} data-piece-raw={node.piece} title={`${pieceLabel(node.piece)}: bytes ${node.start}–${node.end-1}`}>
          <span className={hexClass(whole?node.piece:node.piece.slice(s-node.start,e-node.start))}>{whole?laneLabel(node.piece):laneLabel(node.piece.slice(s-node.start,e-node.start))}</span>{whole&&e-s>=3&&<small>{node.start}–{node.end-1}</small>}
        </span>;}):<span className="dt-empty">∅ empty path</span>}</div>
    </Fragment>)}
  </div>)}</div>;
}
function Groups({groups,label,selected}) {
  return <div>{label&&<p className="dt-label">{label}</p>}<div className="dt-groups">{groups.length?groups.map((group,i)=><div className="dt-group" key={i}><span className="dt-group-label">group {i+1}</span><Strip pieces={group} selected={selected}/></div>):<span>∅ no pretokens</span>}</div></div>;
}
function Matrix({rows,label,identities,selected,excluded=[],named=false}) {
  return <div className="dt-matrix-object"><p className="dt-label">{label}</p><div className={`dt-matrix${named?' is-named':''}`}>{rows.map((row,i)=><div key={i} className={`dt-matrix-row${selected===i?' is-selected':''}${excluded.includes(i)?' is-excluded':''}`} data-row-id={i} style={style(identities?.[i]??String(i))}>
    {named&&<span className="dt-row-name">{pieceLabel(identities[i])}{excluded.includes(i)?' · excluded':''}</span>}<span className="dt-row-address">{i}</span>{row.map((value,j)=><span key={j} className="dt-cell">{number(value)}</span>)}
  </div>)}</div></div>;
}
function Bars({rows,label,unit='count',maximum,compact=false}) {
  const max=maximum??Math.max(1,...rows.map(row=>row.value??0));
  return <div className={`dt-bars${compact==='wide'?' is-compact-wide':compact?' is-compact':''}`}><p className="dt-label">{label}</p>{rows.map((row,i)=><div className="dt-bar-row" key={i} style={style(row.identity??row.label)}>
    <span>{row.label}</span><div className="dt-bar-track"><span style={{width:`${100*(row.value??0)/max}%`}}/></div><span>{row.value===null?'n/a':`${number(row.value)} ${unit}`}</span>
  </div>)}</div>;
}
function TextInput({label,value,onChange,maxLength=40}) {return <label className="dt-text-input"><span>{label}</span><input type="text" value={value} maxLength={maxLength} onChange={event=>onChange(event.target.value)}/></label>;}
function useStudy() {
  const [data,setData]=useState(null),[error,setError]=useState(false),[attempt,setAttempt]=useState(0);
  useEffect(()=>{const controller=new AbortController();setError(false);fetch('/learn/examples/dynamic-tokenization/measured-study.json',{signal:controller.signal}).then(response=>{if(!response.ok)throw Error('Study unavailable');return response.json();}).then(setData).catch(()=>{if(!controller.signal.aborted)setError(true);});return()=>controller.abort();},[attempt]);
  return {data,error,retry:()=>setAttempt(value=>value+1)};
}
function StudyStatus({study}) {return study.data?null:study.error?<p role="alert">Measured study could not load. <button type="button" onClick={study.retry}>Retry measured study</button></p>:<p role="status">Loading measured study…</p>;}

const DICTIONARY = ['a','b','ab','aba','abab'];
export function DictionaryContract() {
  const [piece,setPiece]=useState('ab'),[mapping,setMapping]=useState('correct');
  const id=DICTIONARY.indexOf(piece),newPiece=piece==='new',empty=piece==='empty';
  const actual=id<0?null:mapping==='mistaken'?(id+1)%5:id;
  return <FlowLab id="dt-dictionary" label="Follow a piece through dictionary and model rows">
    <Drawing name="dictionary" label="Literal pieces, named IDs and matching embedding/output rows">
      <div className="dt-columns-3"><div><p className="dt-label">Dictionary: literal piece → ID</p><div className="dt-dictionary-list">{DICTIONARY.map((value,i)=><Piece key={value} piece={value} selected={piece===value} note={`ID ${i}`} onClick={()=>setPiece(value)}/>)}</div></div>
      <Matrix rows={INPUT_ROWS} identities={DICTIONARY} selected={actual} label="E: input rows (3 numbers each)"/>
      <Matrix rows={OUTPUT_ROWS} identities={DICTIONARY} selected={id} label="W: output rows (one score per ID)"/></div>
      <Arrow label="Selected lookup"/><div className="dt-contract-path">{empty?<span>∅ no lookup</span>:newPiece?<><Piece piece="novel"/><span>new ID 5</span><span className="dt-untrained">? ? ? — untrained new row</span></>:<><Piece piece={piece}/><span>ID {id}</span><span>lookup row {actual}</span><span className={actual!==id?'dt-mismatch':''} style={style(DICTIONARY[actual])}>{vector(INPUT_ROWS[actual])}</span></>}</div>
    </Drawing>
    <FlowControls><FlowChoice label="Input" options={[["ab","ab"],["aba","aba"],["a","a"],["new","New piece"],["empty","Empty"]]} value={piece} onChange={setPiece}/><FlowChoice label="Row mapping" options={[["correct","Correct"],["mistaken","Mistaken"]]} value={mapping} onChange={setMapping}/><Reset onClick={()=>{setPiece('ab');setMapping('correct');}}/></FlowControls>
    <FlowReadout data-model="dictionary">{empty?'No ordinary input ID.':newPiece?'Appending the spelling creates an address; the illustrated new row has no learned meaning.':mapping==='correct'?`Piece ${piece} → ID ${id} → matching input/output rows ${id}.`:`Mismatch: ID ${id} names ${piece}, but retrieves row ${actual} for ${DICTIONARY[actual]}.`}</FlowReadout>
  </FlowLab>;
}
export function AdaptationTimeline() {
  return <Drawing name="timeline" label="Token dictionaries and model rows change at distinct stages">
    <div className="dt-timeline">
      <div className="dt-timeline-lane"><p>Boundless: tokenizer fitting</p><Strip pieces={[' of',' the']} label="complete pretokens"/><Arrow label="learn saved supermerge"/><Strip pieces={[' of the']} label="saved rule + dictionary"/><span className="dt-stage-dot">then downstream model training</span></div>
      <div className="dt-timeline-lane"><p>ADAT: before final training</p><Strip pieces={['a','b','ab','aba','abab']} label="candidate dictionary"/><div className="dt-probe-skeleton"><span>fresh probe</span><svg viewBox="0 0 150 70" aria-hidden="true"><path d="M15 15L70 25M15 35L70 25M15 55L70 45M15 35L70 45M70 25L135 15M70 25L135 35M70 45L135 35M70 45L135 55" stroke="#aaa" fill="none"/>{[[15,15],[15,35],[15,55],[70,25],[70,45],[135,15],[135,35],[135,55]].map(([x,y])=><circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill="#c084fc"/>)}</svg><span>measured losses → prune</span></div><Strip pieces={['a','b','ab']} label="selected dictionary"/><span className="dt-stage-dot">fresh next probe → final model</span></div>
      <div className="dt-timeline-lane"><p>LiteToken: existing trained model</p><Matrix named rows={[[1,0,0],[0,1,0],[0,0,1]]} identities={['cor','ruptions','corruption']} excluded={[1]} label="trained rows; exclude residue"/><Arrow label="gather retained rows"/><Matrix named rows={[[1,0,0],[0,0,1]]} identities={['cor','corruption']} label="compacted existing rows"/><span className="dt-stage-dot">clean input + restrict output</span></div>
    </div><figcaption>The row/piece specimens are constructed anatomy; this timeline is not a performance plot or an online vocabulary update.</figcaption>
  </Drawing>;
}
export function SupermergeGroups() {
  const [text,setText]=useState('Tip of the hat');const trace=rankedTrace(text);
  const superStep=trace.history.find(step=>step.kind==='super');
  return <FlowLab id="dt-supermerge" label="Trace legal whole-pretoken supermerges">
    <Drawing name="supermerge" label="Bytes nested inside pretoken brackets and complete merged groups">
      <Groups groups={trace.initial} label="Original bytes inside regex pretokens"/>
      <Arrow label="Saved regular merges collapse groups"/>
      {superStep&&<><Groups groups={trace.history[trace.history.indexOf(superStep)-1].groups} selected=" of" label="Just before supermerge rank 5: both partner groups are complete"/><Arrow label="Rank 5: ␣of + ␣the → ␣of␣the"/></>}
      <Groups groups={trace.groups} label="Final groups under the constructed saved rules"/>
    </Drawing>
    <FlowControls><TextInput label="Text to encode" value={text} onChange={setText}/><FlowChoice label="Changed case" options={[["Tip of the hat","Phrase"],["Tip 123 hat","Digits"],["Tip of, the hat","Punctuation"],["","Empty"]]} value={text} onChange={setText}/><Reset onClick={()=>setText('Tip of the hat')}/></FlowControls>
    <FlowReadout data-model="supermerge">{trace.bytes} original UTF-8 bytes → {trace.pieces} pieces. {superStep?'Whole eligible ␣of/␣the groups join at saved rank 5.':'No applicable saved supermerge; boundaries remain.'}</FlowReadout>
  </FlowLab>;
}
export function MergeCompetition() {
  const [regular,setRegular]=useState(12),[superCount,setSuper]=useState(14);
  const result=mergeCompetition(regular,superCount,0,100,120,1);
  return <FlowLab id="dt-competition" label="Compare legal regular and superpair counts">
    <Drawing name="competition" label="Counts of the best legal regular pair and the best legal superpair">
      <div className="dt-candidate-pair"><div><p className="dt-label">Best regular pair inside one group</p><div className="dt-rule-line"><Piece piece="a"/><span>+</span><Piece piece="b"/><span>→</span><Piece piece="ab"/></div></div><div><p className="dt-label">Best superpair across two complete groups</p><div className="dt-rule-line"><Piece piece=" of"/><span>+</span><Piece piece=" the"/><span>→</span><Piece piece=" of the"/></div></div></div>
      <Bars label="Legal candidate counts" rows={[{label:'regular a+b',value:regular,identity:'ab'},{label:'super ␣of+␣the',value:superCount,identity:' of the'}]} unit="occurrences" maximum={30}/>
      <div className="dt-winner">Selected operation: <strong>{result.winner===null?'none':result.winner==='super'?'supermerge ␣of␣the':'regular merge ab'}</strong>{result.tie?' — equal counts, declared supermerge tie-break':''}</div>
    </Drawing>
    <FlowControls><FlowSlider name="Regular pair count" value={regular} onChange={setRegular} min={0} max={30} step={1}/><FlowSlider name="Superpair count" value={superCount} onChange={setSuper} min={0} max={30} step={1}/><Reset onClick={()=>{setRegular(12);setSuper(14);}}/></FlowControls>
    <FlowReadout data-model="competition">{result.winner===null?'No observed candidate: no merge occurs this round.':result.tie?`Both kinds have ${regular} occurrences; the declared tie-break selects the supermerge.`:`The ${result.winner==='super'?'superpair':'regular pair'} has the higher count (${Math.max(regular,superCount)} against ${Math.min(regular,superCount)}), so it is saved at the next rank.`}</FlowReadout>
  </FlowLab>;
}
export function ConstituentDeletion() {
  const [pair,setPair]=useState(95),[tau,setTau]=useState(.9),[constituent,setConstituent]=useState('piece');
  const base=constituent==='byte',result=mergeCompetition(1,0,pair,100,120,tau,base,'regular');
  const decision=(remove,ratio,isBase)=>isBase?'protected base byte: keep':remove?`IoS ${number(ratio)} > τ: delete`:`IoS ${number(ratio)} ≤ τ: keep`;
  return <FlowLab id="dt-deletion" label="Decide whether a regular merge deletes its constituent">
    <Drawing name="deletion" label="Occurrences of each constituent consumed by the selected regular merge, and the deletion decision">
      <div className="dt-rule-line"><span>selected regular merge</span><Piece piece="u"/><span>+</span><Piece piece="v"/><span>→</span><Piece piece="uv" note={`${pair} occurrences`}/></div>
      <p className="dt-equation">IoS(u) = {pair}/100 = {number(result.leftIoS)} · IoS(v) = {pair}/120 = {number(result.rightIoS)} · τ = {number(tau)}</p>
    </Drawing>
    <FlowControls><FlowSlider name="Deletion threshold τ" value={tau} onChange={setTau} min={0} max={1} step={.05}/><FlowChoice label="u is" options={[["piece","a non-base piece"],["byte","a single base byte"]]} value={constituent} onChange={setConstituent}/><FlowSlider name="Merged uv occurrences f(u,v)" value={pair} onChange={setPair} min={0} max={100} step={1}/><Reset onClick={()=>{setPair(95);setTau(.9);setConstituent('piece');}}/></FlowControls>
    <FlowReadout data-model="deletion">{base?'u is a single byte, so it stays for coverage whatever its IoS. ':result.deleteLeft?`IoS(u) strictly exceeds τ, so u is deleted. `:`IoS(u) does not strictly exceed τ, so u stays. `}{result.deleteRight?'IoS(v) also exceeds τ, so v is deleted.':'v stays.'}</FlowReadout>
    <Drawing name="deletion-decisions" label="Occurrences of u and v consumed by the merge, and each deletion decision" caption="A tie with τ keeps the piece in this strict reference.">
      <div className="dt-deletion-decisions">
        <div className="dt-decision-row"><Piece piece="u" excluded={result.deleteLeft} note={decision(result.deleteLeft,result.leftIoS,base)}/><Piece piece="v" excluded={result.deleteRight} note={decision(result.deleteRight,result.rightIoS,false)}/></div>
        {result.deleteLeft&&<p className="dt-deletion-effect">{100-pair===0?'No lone u occurrences remain, so nothing is rewritten.':`The ${100-pair} lone u occurrences are rewritten as u's bytes.`}</p>}
        {result.deleteRight&&<p className="dt-deletion-effect">The {120-pair} lone v occurrences are rewritten as v's bytes.</p>}
      </div>
      <Bars label="Before the merge: u 100, v 120 occurrences" rows={[{label:'u inside uv',value:pair,identity:'uv'},{label:'u still alone',value:100-pair,identity:'u'},{label:'v inside uv',value:pair,identity:'uv'},{label:'v still alone',value:120-pair,identity:'v'}]} maximum={120} compact="wide"/>
    </Drawing>
  </FlowLab>;
}
export function RankedReplay() {
  const [text,setText]=useState('Tip of the hat'),[fixture,setFixture]=useState('phrase'),[step,setStep]=useState(11);
  const trace=rankedTrace(text,fixture==='delete'?DELETE_RULES:HAND_RULES),index=Math.min(step,trace.history.length-1),active=trace.history[index];
  const changeFixture=value=>{setFixture(value);setText(value==='delete'?'ab':'Tip of the hat');setStep(value==='delete'?2:11);};
  return <FlowLab id="dt-ranked" label="Replay chronological saved operations">
    <Drawing name="ranked" label="Increasing operation ranks point to the exact changing byte groups">
      <ol className="dt-rank-rail">{trace.history.map((state,i)=><li key={state.rank}><button type="button" aria-pressed={i===index} onClick={()=>setStep(i)}>rank {state.rank<0?'start':state.rank}<span>{state.kind}</span></button></li>)}</ol>
      <Arrow label={active.rule?`${active.rule.kind}: ${pieceLabel(active.rule.left)}${active.rule.right?' + '+pieceLabel(active.rule.right):''}`:'Start with bytes'}/>
      <Groups groups={active.groups} label={`State after ${active.rank<0?'byte initialization':`rank ${active.rank}`}`}/>
      <p className="dt-floor">Future search: ranks &gt; {active.rank}. Earlier ranks stay behind the floor.</p>
    </Drawing>
    <FlowControls><FlowChoice label="Saved rule set" options={[["phrase","Phrase"],["delete","Merge then delete"]]} value={fixture} onChange={changeFixture}/><TextInput label="Replay input" value={text} onChange={setText}/><FlowSlider name="Visible applied event" value={index} onChange={setStep} min={0} max={trace.history.length-1} step={1}/><Reset onClick={()=>changeFixture('phrase')}/></FlowControls>
    <FlowReadout data-model="ranked">{trace.history.length-1} applicable saved operations; final strip {trace.groups.flat().map(pieceLabel).join(' | ')||'∅'}. {fixture==='delete'?'Deleted ab returns to a|b; rank 0 is never reconsidered.':'All original bytes remain in order.'}</FlowReadout>
  </FlowLab>;
}
const short=(value,digits=3)=>number(value,digits).replace(/^(−?)0\./,'$1.');
const edgeKey=edge=>`${edge.start}:${edge.end}:${edge.piece}`;
function latticeLanes(edges) {
  // One lane per piece length; overlapping edges of the same length get another lane.
  const lanes=[],placed=new Map();
  [...edges].sort((a,b)=>(a.end-a.start)-(b.end-b.start)||a.start-b.start).forEach(edge=>{
    const length=edge.end-edge.start;let lane=lanes.findIndex(item=>item.length===length&&item.end<=edge.start);
    if(lane<0){lanes.push({length,end:edge.end});lane=lanes.length-1;}else lanes[lane].end=edge.end;
    placed.set(edgeKey(edge),lane);
  });
  return placed;
}
function LatticeGrid({lattice,selected,edgeNote}) {
  const n=lattice.raw.length,edges=lattice.edges.flat(),lanes=latticeLanes(edges);
  return <div className="dt-lattice" style={{'--dt-nodes':n+1,gridTemplateColumns:`repeat(${2*(n+1)},minmax(0,1fr))`}}>
    {Array.from({length:n+1},(_,k)=><span key={`node-${k}`} className="dt-node" style={{gridColumn:`${2*k+1} / span 2`,gridRow:1}}><b>{k}</b></span>)}
    {Array.from(lattice.raw,(byte,k)=><span key={`byte-${k}`} className="dt-lattice-byte" style={{gridColumn:`${2*k+2} / span 2`,gridRow:2}}>{pieceLabel(byte)}</span>)}
    {edges.map(edge=>{const marked=selected.has(edgeKey(edge));return <span key={edgeKey(edge)} className={`dt-edge${marked?' is-marked':''}`} data-lattice-edge={`${edge.start}-${edge.end}-${edge.piece}`} style={{...style(edge.piece),gridColumn:`${2*edge.start+2} / ${2*edge.end+2}`,gridRow:lanes.get(edgeKey(edge))+3}}>
      <span>{pieceLabel(edge.piece)}</span><small>{edgeNote(edge)}</small>
    </span>;})}
  </div>;
}
export function ForwardViterbiDrawing() {
  const lattice=unigramLattice('abab'),n=lattice.raw.length,total=lattice.forward[n];
  const use=edge=>Math.exp(lattice.forward[edge.start]+edge.log+lattice.backward[edge.end]-total);
  const abEdges=lattice.edges.flat().filter(edge=>edge.piece==='ab');
  return <Drawing name="dynamic-programme" label="Partial answers stored at each byte position of abab">
    <p className="dt-label">Heavy boxes: the best path, recovered from position {n} by following back-pointers. Each box shows its posterior use.</p>
    <LatticeGrid lattice={lattice} selected={new Set(lattice.best.map(edgeKey))} edgeNote={edge=>`use ${short(use(edge))}`}/>
    <div className="dt-dp-cards">{Array.from({length:n+1},(_,k)=>{const parent=lattice.parents[k];return <div key={k} className="dt-dp-card">
      <p className="dt-label">position {k}</p>
      <span>D({k}) = {number(-lattice.viterbi[k])}<small>best product {short(Math.exp(lattice.viterbi[k]))}</small></span>
      <span className="dt-backpointer">{parent?<>← <Piece piece={parent.piece}/> from {parent.start}</>:'start: no back-pointer'}</span>
      <span>A({k}) = {number(lattice.forward[k])}<small>all paths 0→{k}: {short(Math.exp(lattice.forward[k]))}</small></span>
      <span>B({k}) = {number(lattice.backward[k])}<small>all paths {k}→{n}: {short(Math.exp(lattice.backward[k]))}</small></span>
    </div>;})}</div>
    <div className="dt-em-sum"><p className="dt-label">Expected count of ab: add the posterior use of every ab edge</p>
      {abEdges.map(edge=><p key={edgeKey(edge)} className="dt-equation">edge {edge.start}→{edge.end}: exp[A({edge.start}) + ln {short(edge.probability)} + B({edge.end}) − A({n})] = exp[{number(lattice.forward[edge.start])} + ({number(edge.log)}) + ({number(lattice.backward[edge.end])}) − ({number(total)})] = {number(use(edge))}</p>)}
      <p className="dt-equation"><strong>expected ab count = {abEdges.map(edge=>number(use(edge))).join(' + ')} = {number(lattice.expected.ab)}</strong></p>
    </div>
  </Drawing>;
}
export function PathLattice() {
  const [text,setText]=useState('abab'),[abWeight,setAbWeight]=useState(.4),[objective,setObjective]=useState('best'),[alpha,setAlpha]=useState(1),[seed,setSeed]=useState(13),[coverage,setCoverage]=useState('complete');
  const weights=[...LATTICE_WEIGHTS];weights[2]=abWeight;
  const lattice=unigramLattice(text,weights,coverage==='missing'?['a','ab','aba','abab']:[]);
  const sampled=seededSample(lattice.paths,alpha,seed),chosen=objective==='minimum'?lattice.minimum:objective==='sample'?sampled?.edges:lattice.best;
  const selected=new Set((chosen||[]).map(edge=>`${edge.start}:${edge.end}:${edge.piece}`));
  return <FlowLab id="dt-lattice" label="Inspect complete Unigram paths and their probabilities">
    <FlowControls><Reset onClick={()=>{setText('abab');setAbWeight(.4);setObjective('best');setAlpha(1);setSeed(13);setCoverage('complete');}}/><div className="dt-sample-row"><FlowSlider name="Sampling α" value={alpha} onChange={setAlpha} min={.1} max={2} step={.1}/><FlowSlider name="Sample seed" value={seed} onChange={setSeed} min={1} max={40} step={1}/></div><FlowChoice label="Coverage" options={[["complete","Complete"],["missing","Remove all a-starting pieces"]]} value={coverage} onChange={setCoverage}/><FlowChoice label="Objective" options={[["best","Max product"],["minimum","Fewest"],["sample","Sample"]]} value={objective} onChange={setObjective}/></FlowControls>
    <Drawing name="lattice" label="Position nodes and labelled piece/probability edges">
      <LatticeGrid lattice={lattice} selected={selected} edgeNote={edge=>`p ${short(edge.probability)}`}/>
      <Strip pieces={(chosen||[]).map(edge=>edge.piece)} label={objective==='best'?'Maximum-product path':objective==='minimum'?'Minimum-count path':'Seeded posterior-weight sample'}/>
    </Drawing>
    <FlowReadout data-model="lattice">{lattice.covered?`${lattice.paths.length} complete ${lattice.paths.length===1?'path':'paths'}; ${chosen?.length??0} selected pieces.`:'No complete segmentation: the initial a cannot be covered. No best path or posterior exists.'} {text===''?'The empty path has weight 1.':''} Total weight Z = {number(lattice.marginal,6)}; expected ab count = {number(lattice.covered?(lattice.expected.ab??0):null)}.</FlowReadout>
    <FlowControls><FlowChoice label="Input" options={[["abab","abab"],["aba","aba"],["ab","ab"],["","Empty"]]} value={text} onChange={setText}/><FlowSlider name="Unnormalized ab weight" value={abWeight} onChange={setAbWeight} min={.01} max={.8} step={.01}/></FlowControls>
    <Drawing name="lattice-paths" label="Every complete path with its weight and posterior" caption="Paths for the current input, coverage and ab weight. All positive weights are normalized across the dictionary before paths are scored.">
      <p className="dt-label">All complete paths</p>
      <div className="dt-path-list">{lattice.paths.length===0&&<p>None: no complete path covers this input.</p>}{lattice.paths.map((path,i)=><div key={i}><Strip pieces={path.pieces}/><span>weight {number(path.weight,6)} · posterior {number(path.posterior,4)}</span></div>)}</div>
    </Drawing>
  </FlowLab>;
}
export function ProbeLoss() {
  const [probability,setProbability]=useState(.5),[count,setCount]=useState(4);const stats=lossStatistics(probability,count);
  return <FlowLab id="dt-loss" label="Trace causal targets and per-occurrence loss">
    <Drawing name="loss" label="Shifted input/targets, probability allocation and loss aggregation">
      <div className="dt-shift-grid"><span>input</span>{['BOS','ab','ab'].map((piece,i)=><Piece piece={piece} key={i} note={`position ${i}`}/>)}<span>next target</span>{['ab','ab','EOS'].map((piece,i)=><Piece piece={piece} key={i} note={`prediction ${i}`}/>)}</div>
      <Bars label="Selected prediction's probability mass" rows={[{label:'true ab',value:probability,identity:'ab'},{label:'other IDs',value:1-probability,identity:'other'}]} unit="probability" maximum={1}/>
      <div className="dt-loss-occurrences">{Array.from({length:count},(_,i)=><div key={i}><Piece piece="ab"/><span>−ln({number(probability)}) = {number(stats.one)} nats</span></div>)}</div>
      <div className="dt-equation">count {count} × loss {number(stats.one)} → sum {number(stats.sum)} nats → mean {number(stats.mean)} nats</div>
    </Drawing>
    <FlowControls><FlowSlider name="True-target probability" value={probability} onChange={setProbability} min={0} max={1} step={.05}/><FlowSlider name="Observed ab occurrences" value={count} onChange={setCount} min={0} max={8} step={1}/><Reset onClick={()=>{setProbability(.5);setCount(4);}}/></FlowControls>
    <FlowReadout data-model="loss">{count===0?'No observed ab targets: sum/mean difficulty are unknown in this feedback view.':probability===0?'Zero target probability has infinite mathematical loss.':`${count} targets contribute ${number(stats.sum)} nats; mean difficulty ${number(stats.mean)} nats. Doubling count at fixed probability doubles sum, not mean.`}</FlowReadout>
  </FlowLab>;
}
export function AdaptivePriority() {
  const [count,setCount]=useState(4),[sum,setSum]=useState(8),[beta,setBeta]=useState(.5);const current=adaptivePriority(count,sum,4,beta),other=adaptivePriority(2,8,0,beta),study=useStudy();
  return <FlowLab id="dt-priority" label="Compare feedback priority, unnormalized momentum and measured rounds">
    <Drawing name="priority" label="Counts/losses select survivors and fresh measured probe rounds">
      <div className="dt-priority-rows"><div style={style('B')}><Piece piece="B"/><span>count a=2</span><span>sum b=8</span><span>mean {number(other.mean)}</span><span>score {number(other.score)}</span><span>first observed this round: previous momentum 0</span><span className="dt-eq-span">m = {number(other.momentum)}</span></div><div style={style('A')}><Piece piece="A"/><span>count a={count}</span><span>sum b={sum}</span><span>mean {number(current.mean)}</span><span>score {number(current.score)}</span><span>previous-round momentum 4</span><span className="dt-eq-span">m = {number(beta)} × 4 + {number(current.score)} = {number(current.momentum)}</span></div></div>
    </Drawing>
    <FlowControls><FlowSlider name="Candidate A count" value={count} onChange={setCount} min={0} max={12} step={1}/><FlowSlider name="Candidate A loss sum" value={sum} onChange={setSum} min={0} max={24} step={.5}/><FlowSlider name="Previous-score coefficient β" value={beta} onChange={setBeta} min={0} max={.95} step={.05}/><Reset onClick={()=>{setCount(4);setSum(8);setBeta(.5);}}/></FlowControls>
    <FlowReadout data-model="priority">{count===0?'A is unobserved; its difficulty and current priority are unknown.':sum===0?'All observed A losses are zero; the stated frequency/log-loss priority has an infinite limit.':`A score ${number(current.score)}, prior-score contribution ${number(beta*4)}, momentum ${number(current.momentum)}. λ stays 1; any common positive rescaling cannot change ranking.`}</FlowReadout>
    <Drawing name="priority-survivor" label="The candidate the rows above retain">
      <p className="dt-label">Retain the higher-momentum candidate from the rows above; protect base bytes</p>
      <Strip pieces={count===0||current.momentum<other.momentum?['B','a','b']:['A','a','b']} label="Constructed survivor specimen (a/b protected)"/>
    </Drawing>
    <Drawing name="priority-rounds" label="Measured fresh-probe rounds of the native study">
      <p className="dt-label">Measured native study (fixed; the controls above do not change it)</p>
      <StudyStatus study={study}/>{study.data&&<div className="dt-measured-rounds">{study.data.adaptive.rounds.map(round=><div key={round.round}><span>round {round.round+1} · fresh probe · vocabulary {round.vocab_before}</span><div className="dt-row-count"><span style={{width:`${100*round.vocab_before/384}%`}}/></div><span>test {number(round.test.bits_per_byte)} bits/byte · {round.test.targets_including_eos} targets</span></div>)}</div>}
    </Drawing>
  </FlowLab>;
}

const PROBE_STAGES=[
  ['Candidate dictionary','Refit its Unigram probabilities with EM. Round 1 starts from 384 pieces; base bytes are protected.'],
  ['Fresh probe','Initialize a new small model at random and train it on rows encoded with this dictionary.'],
  ['Feedback statistics','On separate feedback rows, record each piece’s target count a and loss sum b.'],
  ['Priority and momentum','s = a / [λ ln(1 + b)], then m = β × previous m + s.'],
  ['Prune','Remove 32 unprotected pieces: unobserved ones first, then the lowest m.'],
];
export function ProbeCycle() {
  return <Drawing name="probe-cycle" label="One ADAT pruning round, repeated with a fresh probe each time">
    <ol className="dt-cycle">{PROBE_STAGES.map(([title,text],i)=><li key={title}><span className="dt-cycle-step">{i+1}</span><strong>{title}</strong><span>{text}</span></li>)}</ol>
    <p className="dt-cycle-return">↺ Back to step 1 with the smaller dictionary and another fresh probe.</p>
    <div className="dt-cycle-rounds">{[[1,384,'prune 32'],[2,352,'prune 32'],[3,320,'final dictionary: train and evaluate']].map(([round,size,action])=><div key={round}><span>round {round} · {size} pieces · {action}</span><div className="dt-row-count"><span style={{width:`${100*size/384}%`}}/></div></div>)}</div>
  </Drawing>;
}

const TREE_UNIT=44,TREE_ROW=46,TREE_BOX=24,TREE_PAD=6;
function layoutTree(root) {
  // Leaves sit at their byte order; each parent is centred over its two children; the root is the top row.
  const nodes=[];let leaf=0;
  const visit=(node,depth)=>{
    const item={node,depth,children:[]};
    if(node.left){item.children=[visit(node.left,depth+1),visit(node.right,depth+1)];item.x=(item.children[0].x+item.children[1].x)/2;}
    else item.x=leaf++;
    nodes.push(item);return item;
  };
  visit(root,0);
  const width=Math.max(1,leaf)*TREE_UNIT+2*TREE_PAD,depth=Math.max(...nodes.map(item=>item.depth));
  nodes.forEach(item=>{
    const label=pieceLabel(item.node.piece);item.label=label;item.w=Math.max(26,label.length*8.6+14);
    item.cx=Math.min(width-TREE_PAD-item.w/2,Math.max(TREE_PAD+item.w/2,TREE_PAD+(item.x+.5)*TREE_UNIT));item.cy=TREE_PAD+TREE_BOX/2+item.depth*TREE_ROW;
  });
  return {nodes,width,height:2*TREE_PAD+TREE_BOX+depth*TREE_ROW};
}
function MergeTree({root,selected,onSelect,excluded=[]}) {
  const tree=layoutTree(root);
  const activate=(event,piece)=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();onSelect(piece);}};
  return <svg className="dt-tree-svg" viewBox={`0 0 ${tree.width} ${tree.height}`} style={{maxWidth:`${tree.width/16}em`}} role="group" aria-label={`Merge tree of ${pieceLabel(root.piece)}; root at the top, bytes at the leaves`}>
    {tree.nodes.flatMap(item=>item.children.map(child=><line key={`${item.cx}-${item.cy}-${child.cx}-${child.cy}`} x1={item.cx} y1={item.cy+TREE_BOX/2} x2={child.cx} y2={child.cy-TREE_BOX/2} stroke="#9a9a9a" strokeWidth="1.2"/>))}
    {tree.nodes.map(item=>{const piece=item.node.piece,isSelected=selected===piece,isExcluded=excluded.includes(piece),colour=pieceColour(piece);
      return <g key={`${item.cx}-${item.cy}`} className="dt-tree-node" data-tree-piece={piece} role="button" tabIndex={0} aria-pressed={isSelected} aria-label={item.label} onClick={()=>onSelect(piece)} onKeyDown={event=>activate(event,piece)}>
        <rect x={item.cx-item.w/2} y={item.cy-TREE_BOX/2} width={item.w} height={TREE_BOX} rx="2" fill="#121212" stroke={colour} strokeWidth={isSelected?2.4:1.2} strokeDasharray={isExcluded?'4 3':undefined}/>
        {isSelected&&<rect x={item.cx-item.w/2-3} y={item.cy-TREE_BOX/2-3} width={item.w+6} height={TREE_BOX+6} rx="3" fill="none" stroke="#eee" strokeWidth="1.2"/>}
        <text x={item.cx} y={item.cy+5} textAnchor="middle" fill={colour}>{item.label}</text>
      </g>;})}
  </svg>;
}
export function ResidueTree() {
  const [word,setWord]=useState('includes'),[selected,setSelected]=useState('includ'),[final,setFinal]=useState(2),[descendant,setDescendant]=useState(30),[protectedPiece,setProtected]=useState(false);
  const tree=bpeTrees(word,INCLUD_RULES)[0],result=residueDecision(final,descendant,[1,1],[2],.2,1.5,protectedPiece);
  return <FlowLab id="dt-residue-tree" label="Inspect actual merge descendants and final-use ratio">
    <Drawing name="residue-tree" label="Branching actual includ-family occurrence ancestry with final/descendant counts">
      <div className="dt-tree-frame"><MergeTree root={tree} selected={selected} onSelect={setSelected} excluded={result.excluded?['includ']:[]}/></div>
    </Drawing>
    <FlowReadout data-model="residue-tree">Selected actual node {pieceLabel(selected)}. {result.ratio===null?'No final or consumed observations: ratio unknown.':`includ ratio ${number(result.ratio)}; contextual specimen has Hleft=1, Hright=0 bits. ${result.excluded?'Candidate excluded at .2/1.5.':protectedPiece?'Protected: retain.':'Ratio exceeds .2: retain.'}`}</FlowReadout>
    <FlowControls><FlowChoice label="Actual occurrence tree" options={[["include","include"],["includes","includes"],["including","including"]]} value={word} onChange={value=>{setWord(value);setSelected('includ');}}/><FlowChoice label="Protection" options={[[false,"Ordinary piece"],[true,"Treat as protected"]]} value={protectedPiece} onChange={setProtected}/><FlowSlider name="Final includ occurrences F₁" value={final} onChange={setFinal} min={0} max={16} step={1}/><FlowSlider name="Consumed includ occurrences F₂" value={descendant} onChange={setDescendant} min={0} max={40} step={1}/><Reset onClick={()=>{setWord('includes');setSelected('includ');setFinal(2);setDescendant(30);setProtected(false);}}/></FlowControls>
    <Drawing name="residue-counts" label="Final and consumed includ counts and the final-use ratio">
      <p className="dt-equation">R = {final}/({final} + {descendant}) = {number(result.ratio)}</p>
      <div className="dt-columns-2"><Bars label="Constructed includ use counts" rows={[{label:'final F₁',value:final,identity:'includ'},{label:'descendant F₂',value:descendant,identity:'includ'}]} unit="occurrences"/><div><p className="dt-label">Larger final roots consume this piece</p><Strip pieces={['include','includes','including']}/><p>Example counts: 12 + 8 + 10 consumed includ occurrences; two final includ occurrences.</p></div></div>
    </Drawing>
  </FlowLab>;
}
export function NeighborEntropy() {
  const [left,setLeft]=useState('two'),[right,setRight]=useState('fixed'),[r,setR]=useState(.2),[s,setS]=useState(1.5);
  const counts={fixed:[4,0,0,0],two:[2,2,0,0],diverse:[1,1,1,1],none:[0,0,0,0]};
  const result=residueDecision(2,30,counts[left],counts[right],r,s);
  return <FlowLab id="dt-entropy" label="Compare both final-neighbor entropies before exclusion">
    <Drawing name="entropy" label="Actual counted neighbor distributions and minimum-side entropy">
      <div className="dt-neighbor-anatomy"><Strip pieces={['left','includ','right']} selected="includ" label="Only final emitted neighbors supply these counts"/></div>
      <div className="dt-columns-2"><Bars label={`Left neighbors: ${result.leftEntropy===null||result.leftEntropy===undefined?'H unknown':`H=${number(result.leftEntropy)} bits`}`} rows={counts[left].map((value,i)=>({label:['x','y','z','w'][i],value,identity:['x','y','z','w'][i]}))} maximum={4} compact/><Bars label={`Right neighbors: ${result.rightEntropy===null||result.rightEntropy===undefined?'H unknown':`H=${number(result.rightEntropy)} bits`}`} rows={counts[right].map((value,i)=>({label:['?','!','.',';'][i],value,identity:['?','!','.',';'][i]}))} maximum={4} compact/></div>
    </Drawing>
    <FlowControls><FlowChoice label="Left counts" options={[["fixed","One neighbor"],["two","Two equal"],["diverse","Four equal"],["none","Unobserved"]]} value={left} onChange={setLeft}/><FlowChoice label="Right counts" options={[["fixed","One neighbor"],["two","Two equal"],["diverse","Four equal"],["none","Unobserved"]]} value={right} onChange={setRight}/></FlowControls>
    <FlowReadout data-model="entropy">{result.minimum===null?'Missing final-neighbor observations: entropy unknown, so retain under the declared policy.':result.excluded?`Both exclusion comparisons pass. The lower-entropy side controls S=${number(result.minimum)} bits.`:`Retain: ${result.ratio>r?'the final-use ratio exceeds r':'contextual diversity exceeds s'}. Low frequency alone is insufficient.`}</FlowReadout>
    <Drawing name="entropy-decision" label="Exclusion decision from the final-use ratio and the lower entropy">
      <div className="dt-decision-row"><Piece piece="includ" excluded={result.excluded} note={result.excluded?'exclude':'retain'}/><span>R = .0625</span><span className="dt-eq-span">S = min(HL, HR) = {result.minimum===null?'unknown':`${number(result.minimum)} bits`}</span><span>R ≤ {number(r)} AND S ≤ {number(s)}</span></div>
    </Drawing>
    <FlowControls><FlowSlider name="Final-use threshold r" value={r} onChange={setR} min={0} max={1} step={.025}/><FlowSlider name="Entropy threshold s (bits)" value={s} onChange={setS} min={0} max={2.5} step={.1}/><Reset onClick={()=>{setLeft('two');setRight('fixed');setR(.2);setS(1.5);}}/></FlowControls>
  </FlowLab>;
}
export function SplitAndRemerge() {
  const [text,setText]=useState('corruptions'),[exclusions,setExclusions]=useState('both');
  const removed=exclusions==='both'?['ruption','ruptions']:exclusions==='outer'?['ruptions']:[];
  const trace=cleanupTrace(text,removed);
  return <FlowLab id="dt-cleanup" label="Split actual excluded roots and re-merge exposed boundaries">
    <Drawing name="cleanup" label="Byte-position-aligned original, split-only and re-merged strips">
      <AlignedStages raw={byteString(text)} stages={[
        {name:'original',label:`Original · ${trace.original.length} pieces (dashed: excluded root)`,nodes:trace.original,excluded:removed},
        {name:'split',label:`Split-only · ${trace.split.length} pieces`,nodes:trace.split,arrow:'Recursively split only emitted excluded roots'},
        {name:'remerged',label:`Re-merged · ${trace.remerged.length} pieces`,nodes:trace.remerged,arrow:'Surviving rules re-merge across exposed boundaries'},
      ]}/>
    </Drawing>
    <FlowControls><TextInput label="Cleanup text" value={text} onChange={setText} maxLength={24}/><FlowChoice label="Excluded pieces" options={[["both","ruptions + ruption"],["outer","Only ruptions"],["none","None"]]} value={exclusions} onChange={setExclusions}/><FlowChoice label="Text contrast" options={[["corruptions","corruptions"],["corruption","corruption"],["cor","cor"],["","Empty"]]} value={text} onChange={setText}/><Reset onClick={()=>{setText('corruptions');setExclusions('both');}}/></FlowControls>
    <FlowReadout data-model="cleanup">{trace.original.length} → {trace.split.length} → {trace.remerged.length} pieces over {trace.bytes} unchanged bytes. {exclusions==='none'?'No exclusions: all strips unchanged.':trace.remerged.length<trace.split.length?'Surviving ranks repair fragmentation at the exposed boundary.':'No additional surviving-rule repair is applicable.'}</FlowReadout>
    <Drawing name="cleanup-rules" label="The two surviving saved rules used for re-merging">
      <div className="dt-surviving-rules"><p className="dt-label">Surviving rules that can cross the exposed boundary</p>
        <div className="dt-rule-line"><span>rank 9</span><Piece piece="cor"/><span>+</span><Piece piece="ru"/><span>→</span><Piece piece="corru"/></div>
        <div className="dt-rule-line"><span>rank 10</span><Piece piece="corru"/><span>+</span><Piece piece="ption"/><span>→</span><Piece piece="corruption"/></div>
      </div>
    </Drawing>
  </FlowLab>;
}
export function RowCompaction() {
  const [retained,setRetained]=useState([0,2,4]),[tied,setTied]=useState(false),[error,setError]=useState('');
  const result=compactModel(retained,tied),removed=[0,1,2,3,4].filter(id=>!retained.includes(id));
  const toggle=id=>{if(id===0){setError('ID 0 is protected in this example.');return;}const next=retained.includes(id)?retained.filter(value=>value!==id):[...retained,id].sort((a,b)=>a-b);setRetained(next);setError('');};
  const output=tied?INPUT_ROWS:OUTPUT_ROWS;
  return <FlowLab id="dt-rows" label="Gather matching input/output rows and compare masked softmax">
    <Drawing name="rows" label="Original and compacted row matrices use one ordered ID map">
      <div className="dt-columns-2"><Matrix rows={INPUT_ROWS} identities={DICTIONARY} excluded={removed} label="Original E: five old IDs"/><Matrix rows={output} identities={DICTIONARY} excluded={removed} label={tied?'Original W shares E weights':'Original W: separate output rows'}/></div>
      <div className="dt-map-line">{retained.map((id,newId)=><span style={style(DICTIONARY[id])} key={id}>old {id} → new {newId}</span>)}</div>
      <Arrow label="Gather E, W and bias using the same old-ID order"/>
      <div className="dt-columns-2"><Matrix rows={result.input} identities={retained.map(id=>DICTIONARY[id])} label="E′: compact input IDs"/><Matrix rows={result.output} identities={retained.map(id=>DICTIONARY[id])} label={tied?'W′ shares the same compact Parameter':'W′: compact output rows'}/></div>
      <div className="dt-bias-line"><span>gathered bias</span>{result.bias.map((bias,i)=><span key={i} style={style(DICTIONARY[retained[i]])}>new {i}: {number(bias)}</span>)}<span>h={vector(HIDDEN)}</span></div>
      <Bars label="Original unrestricted probability" rows={result.probabilities.map((value,id)=>({label:`old ${id}`,value,identity:DICTIONARY[id]}))} unit="probability" maximum={1}/>
      <Bars label="Masked old rows = compacted probabilities" rows={result.compacted.map((value,i)=>({label:`old ${retained[i]} / new ${i}`,value,identity:DICTIONARY[retained[i]]}))} unit="probability" maximum={1}/>
    </Drawing>
    <FlowControls><FlowChoice label="Input/output weights" options={[[false,"Untied"],[true,"Tied"]]} value={tied} onChange={setTied}/><div className="dt-retained-controls"><span>Retain old IDs (0 protected)</span>{[0,1,2,3,4].map(id=><button type="button" key={id} aria-pressed={retained.includes(id)} onClick={()=>toggle(id)}>ID {id}</button>)}</div><Reset onClick={()=>{setRetained([0,2,4]);setTied(false);setError('');}}/></FlowControls>
    {error&&<p role="alert">{error}</p>}<FlowReadout data-model="rows">Keep [{retained.join(', ')}]: {result.parametersBefore} → {result.parametersAfter} actual row/bias parameters under this {tied?'shared':'separate'}-weight convention. Retained logits [{result.selected.map(value=>number(value)).join(', ')}] match gathering; probabilities renormalize.</FlowReadout>
  </FlowLab>;
}
export function PrefixState() {
  const [second,setSecond]=useState(1),[version,setVersion]=useState('v1');const oldIds=[0,2,4],newIds=[0,second,4],result=prefixState(oldIds,newIds,'v1',version);
  return <FlowLab id="dt-prefix" label="Check exact preceding ID/version dependencies of position state">
    <Drawing name="prefix" label="Old and changed token prefixes align with position-indexed state cells">
      <div className="dt-columns-2">{[['old v1',result.old],['new '+version,result.next]].map(([label,states])=><div key={label}><p className="dt-label">{label}</p><div className="dt-prefix-cells">{states.map(state=><div key={state.position} className={state.position<result.reusable?'is-reusable':'is-invalid'}><Piece piece={DICTIONARY[state.id]} note={`ID ${state.id} · position ${state.position}`}/><span>K {vector(state.key)}</span><span>V {vector(state.value)}</span><small>{state.position<result.reusable?'matching prefix':'recompute / incompatible'}</small></div>)}</div></div>)}</div>
      <div className="dt-prefix-dependency"><span>position 0</span><svg viewBox="0 0 100 18" aria-hidden="true"><path d="M2 9H98M91 3L98 9L91 15" fill="none" stroke="currentColor"/></svg><span>position 1</span><svg viewBox="0 0 100 18" aria-hidden="true"><path d="M2 9H98M91 3L98 9L91 15" fill="none" stroke="currentColor"/></svg><span>position 2 inherits earlier context</span></div>
    </Drawing>
    <FlowControls><FlowSlider name="New second ID" value={second} onChange={setSecond} min={0} max={4} step={1}/><FlowChoice label="New model/state version" options={[["v1","v1 compatible"],["v2","v2 incompatible"]]} value={version} onChange={setVersion}/><Reset onClick={()=>{setSecond(1);setVersion('v1');}}/></FlowControls>
    <FlowReadout data-model="prefix">{result.reusable} of 3 positions have an identical prefix under the compatible version. {version!=='v1'?'Changed version invalidates all reuse.':second===2?'All IDs match.':'The final ID 4 cannot recover old state after the earlier changed ID.'} K/V here are explicitly defined cumulative-vector analogies.</FlowReadout>
  </FlowLab>;
}
export function MetricsComparison() {
  const [bytes,setBytes]=useState(8),[nll,setNll]=useState(4),[targets,setTargets]=useState(4),study=useStudy();
  const baseline=tokenMetrics(bytes,nll,2),changed=tokenMetrics(bytes,nll,targets);
  return <FlowLab id="dt-metrics" label="Compare token denominators with the same byte-normalized loss">
    <Drawing name="metrics" label="Same bytes/likelihood yield different token PPL at different target counts">
      <p className="dt-label">Scored target positions (constructed counts)</p><div className="dt-target-squares"><div><p className="dt-label">Baseline: 2</p><div className="dt-position-count"><span>1</span><span>2</span></div></div><div><p className="dt-label">Changed: {targets}</p><div className="dt-position-count">{targets?Array.from({length:targets},(_,i)=><span key={i}>{i+1}</span>):<em>none</em>}</div></div></div>
      <div className="dt-metric-table" role="table" aria-label="Constructed baseline against the changed target count">
        <span role="columnheader"></span><span role="columnheader">baseline</span><span role="columnheader">changed</span>
        <span role="rowheader">scored targets T</span><span role="cell">2</span><span role="cell">{targets}</span>
        <span role="rowheader">L (nats)</span><span role="cell">{number(nll)}</span><span role="cell">{number(nll)}</span>
        <span role="rowheader">B (bytes)</span><span role="cell">{bytes}</span><span role="cell">{bytes}</span>
        <span role="rowheader">PPL exp(L/T)</span><span role="cell">{number(baseline.perplexity)}</span><span role="cell">{number(changed.perplexity)}</span>
        <span role="rowheader">bits per byte</span><span role="cell">{number(baseline.bitsPerByte)}</span><span role="cell">{number(changed.bitsPerByte)}</span>
      </div>
    </Drawing>
    <FlowControls><FlowSlider name="Changed scored targets T" value={targets} onChange={setTargets} min={0} max={8} step={1}/><FlowSlider name="Total negative log-likelihood L (nats)" value={nll} onChange={setNll} min={0} max={8} step={.5}/><FlowSlider name="Original UTF-8 bytes B" value={bytes} onChange={setBytes} min={0} max={16} step={1}/><Reset onClick={()=>{setBytes(8);setNll(4);setTargets(4);}}/></FlowControls>
    <FlowReadout data-model="metrics">Same L/B: {changed.bitsPerByte===null?'bits/byte is n/a at zero bytes':`${number(changed.bitsPerByte)} bits/byte in both comparisons`}. Changed token PPL {changed.perplexity===null?'is n/a at zero targets':`is ${number(changed.perplexity)}`}.</FlowReadout>
    <Drawing name="metrics-bytes" label="The original bytes both comparisons share, and their token perplexities" caption="A changed token denominator alone does not establish better byte prediction.">
      <Bars label="Token perplexity changes with its denominator" rows={[{label:'T=2',value:baseline.perplexity,identity:'two'},{label:`T=${targets}`,value:changed.perplexity,identity:'changed'}]} unit="PPL"/>
      <div className="dt-byte-event"><p className="dt-label">Original byte event: {bytes} bytes</p><div className="dt-byte-ruler" data-byte-count={bytes}>{bytes?Array.from({length:bytes},(_,i)=><span key={i}>{String.fromCharCode(97+i)}<small>{i}</small></span>):<span>∅ no bytes</span>}</div></div>
    </Drawing>
    <Drawing name="metrics-study" label="Measured piece counts of two ordinary library tokenizers">
      <StudyStatus study={study}/>{study.data&&<div className="dt-study-comparison"><p className="dt-label">Actual 4,996-byte held-out corpus; ordinary library pieces</p><Bars rows={[{label:'ByteLevel BPE',value:study.data.libraries.bytelevel_bpe.test.tokens,identity:'BPE'},{label:'SP Unigram',value:study.data.libraries.sentencepiece_unigram.test.tokens,identity:'Unigram'}]} label="Observed configuration-specific counts" unit="pieces"/></div>}
    </Drawing>
  </FlowLab>;
}
export function BudgetRows() {
  const [added,setAdded]=useState(3),[width,setWidth]=useState(4),[tied,setTied]=useState(false);const result=rowBudget(added,width,8,5,tied);
  return <FlowLab id="dt-budget" label="Allocate stable IDs inside a hypothetical bounded row budget">
    <Drawing name="budget" label="Existing trained rows, untrained appended rows and finite allocation boundary">
      <p className="dt-label">Capacity 8 rows; 5 existing IDs remain stable</p><div className="dt-budget-grid">{Array.from({length:8},(_,id)=><div key={id} className={id<5?'is-trained':id<5+result.accepted?'is-untrained':'is-free'} style={style(String(id))}><span>ID {id}</span><div>{Array.from({length:width},(_,j)=><span key={j}>{id<5?(id+j)%2:id<5+result.accepted?'?':'·'}</span>)}</div><small>{id<5?'existing trained':id<5+result.accepted?'appended untrained':'free capacity'}</small></div>)}</div>
      <div className="dt-equation">Accepted k={result.accepted}, d={width}: {tied?`${result.accepted}·${width} + ${result.accepted}`:`2·${result.accepted}·${width} + ${result.accepted}`} = {result.parameters} appended row/bias parameters</div>
    </Drawing>
    <FlowControls><FlowSlider name="Requested new pieces k" value={added} onChange={setAdded} min={0} max={6} step={1}/><FlowSlider name="Row width d" value={width} onChange={setWidth} min={2} max={8} step={1}/><FlowChoice label="Weight storage" options={[[false,"Untied"],[true,"Tied"]]} value={tied} onChange={setTied}/><Reset onClick={()=>{setAdded(3);setWidth(4);setTied(false);}}/></FlowControls>
    <FlowReadout data-model="budget">Requested {added}; {result.accepted} fit within {result.available} free rows. {result.exhausted?'Budget exhausted: extra requested IDs cannot be allocated.':added===0?'No append; IDs and row allocation stay unchanged.':'Appended rows are untrained, so spelling coverage does not imply learned probabilities.'} This is a hypothetical protocol, not a named paper's serving implementation.</FlowReadout>
  </FlowLab>;
}
