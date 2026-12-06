import { useId } from 'react';
import { RbmFigure } from './RbmElements.jsx';
export function RbmFamilyFigure() {
  const id = useId().replaceAll(':', '');
  const lower = [125, 200, 275], upper = [162, 237];
  return <div className="rbm-family">{[
    ['RBM', 'One pair of layers, joined by undirected wires.'],
    ['Deep belief network', 'Only the top pair is undirected. The lower arrows show which layer is generated from which.'],
    ['Deep Boltzmann machine', 'Every neighbouring pair of layers is undirected, so inferring the hidden layers is harder than in one RBM.'],
  ].map(([name, description], kind) => {
    const layers = kind === 0 ? ['hidden', 'visible'] : ['hidden 2', 'hidden 1', 'visible'];
    const nodes = layer => layer === 0 ? upper : lower;
    return <RbmFigure key={name} name={name} title={name} width={300} height={kind === 0 ? 140 : 230} description={description}>
      <defs><marker id={id + kind} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 Z" fill="#ccc" /></marker></defs>
      {layers.slice(1).flatMap((_, layer) => nodes(layer).flatMap(from => lower.map(to => {
        const directed = kind === 1 && layer === 1;
        return <line key={layer + '-' + from + '-' + to} x1={from} y1={38 + layer * 88} x2={to} y2={94 + layer * 88} stroke={directed ? '#ccc' : '#e6b854'} opacity=".8" markerEnd={directed ? 'url(#' + id + kind + ')' : undefined} />;
      })))}
      {layers.map((label, layer) => <g key={label}>
        {nodes(layer).map(x => <circle key={x} cx={x} cy={24 + layer * 88} r="14" fill={label === 'visible' ? '#7cc8db22' : '#bd9ee522'} stroke={label === 'visible' ? '#7cc8db' : '#bd9ee5'} />)}
        <text x="4" y={29 + layer * 88}>{label}</text>
      </g>)}
    </RbmFigure>;
  })}</div>;
}

// One sampling step, drawn the same way for both kinds of contrastive divergence.
function Pair({ x, y, values }) {
  return values.map((value, i) => <g key={i}><circle cx={x} cy={y - 16 + 32 * i} r="14" fill="#7cc8db22" stroke="#7cc8db" /><text x={x} y={y - 11 + 32 * i} textAnchor="middle">{value}</text></g>);
}
function Hidden({ x, y, value }) {
  return <g><circle cx={x} cy={y} r="21" fill="#bd9ee522" stroke="#bd9ee5" /><text x={x} y={y + 5} textAnchor="middle">{value}</text></g>;
}
function Step({ id, from, to, y }) {
  return <line x1={from} y1={y} x2={to} y2={y} stroke="#aaa" strokeWidth="1.5" markerEnd={'url(#' + id + ')'} />;
}
function Bracket({ from, to, y, name, sum }) {
  return <g><path d={`M${from} ${y} v8 H${to} v-8`} fill="none" stroke="#ddd" /><text x={(from + to) / 2} y={y + 26} textAnchor="middle">{name}</text><text x={(from + to) / 2} y={y + 45} textAnchor="middle">{sum}</text></g>;
}
function Head({ id }) {
  return <defs><marker id={id} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 Z" fill="#aaa" /></marker></defs>;
}
function Update({ y, text }) {
  return <g><rect x="2" y={y} width="316" height="28" rx="4" fill="none" stroke="#e6b854" /><text x="160" y={y + 19} textAnchor="middle">{text}</text></g>;
}
export function RbmContrastiveFigure() {
  const id = 'cd' + useId().replaceAll(':', '');
  return <RbmFigure title="Contrastive divergence: the positive statistic is read at the data end of one chain and the negative statistic at its far end" width={320} height={222}>
    <Head id={id} />
    {['data v', 'h', 'v′', 'h′'].map((name, i) => <text key={name} x={38 + 82 * i} y="15" textAnchor="middle">{name}</text>)}
    <Pair x={38} y={62} values={[1, 1]} /><Hidden x={120} y={62} value={1} /><Pair x={202} y={62} values={[1, 0]} /><Hidden x={284} y={62} value="p" />
    <Step id={id} from={56} to={95} y={62} /><Step id={id} from={144} to={184} y={62} /><Step id={id} from={220} to={259} y={62} />
    <Bracket from={22} to={142} y={100} name="positive" sum="1×0.9=0.9" /><Bracket from={184} to={304} y={100} name="negative" sum="1×0.75=0.75" />
    <Drops id={id} y={152} />
    <Update y={180} text="W₁: 0.9 − 0.75 = 0.15" />
  </RbmFigure>;
}
function Drops({ id, y }) {
  return [82, 244].map(x => <line key={x} x1={x} y1={y} x2={x} y2={y + 25} stroke="#aaa" strokeWidth="1.5" markerEnd={'url(#' + id + ')'} />);
}
export function RbmPersistentFigure() {
  const id = 'pcd' + useId().replaceAll(':', '');
  return <RbmFigure title="Persistent contrastive divergence: the data give the positive statistic, and a separate kept particle gives the negative statistic" width={320} height={392}>
    <Head id={id} />
    <text x="38" y="15" textAnchor="middle">data v</text><text x="120" y="15" textAnchor="middle">h</text>
    <Pair x={38} y={62} values={[1, 1]} /><Hidden x={120} y={62} value="p" /><Step id={id} from={56} to={95} y={62} />
    <path d="M150 62 h8" stroke="#ddd" /><text x="166" y="58">positive</text><text x="166" y="77">1×0.9=0.9</text>
    {['kept v', 'h', 'v′', 'h′'].map((name, i) => <text key={name} x={i ? 38 + 82 * i : 32} y="137" textAnchor="middle">{name}</text>)}
    <Pair x={38} y={184} values={[0, 0]} /><Hidden x={120} y={184} value={1} /><Pair x={202} y={184} values={[0, 1]} /><Hidden x={284} y={184} value="p" />
    <Step id={id} from={56} to={95} y={184} /><Step id={id} from={144} to={184} y={184} /><Step id={id} from={220} to={259} y={184} />
    <Bracket from={184} to={304} y={222} name="negative" sum="0×0.75=0" />
    <path d="M187 200 H170 V246 H38 V223" fill="none" stroke="#7cc8db" strokeWidth="1.5" strokeDasharray="5 4" markerEnd={'url(#' + id + ')'} />
    <text x="4" y="266">v′ starts the</text><text x="4" y="285">next update</text>
    <line x1="244" y1="274" x2="244" y2="325" stroke="#aaa" strokeWidth="1.5" markerEnd={'url(#' + id + ')'} />
    <path d="M252 72 H312 V325" fill="none" stroke="#aaa" strokeWidth="1.5" markerEnd={'url(#' + id + ')'} />
    <Update y={328} text="W₁: 0.9 − 0 = 0.9" />
  </RbmFigure>;
}
export function RbmAisFigure() {
  const onMasses = [1, 3, 9, 27];
  return <figure className="rbm-ais-flow" aria-label="Two-state illustrative annealed importance path">
    <div className="rbm-ais-stages">{onMasses.map((onMass, i) => <figure key={i}>
      <p>{['Base: known Z₀=2', 'Bridge 1', 'Bridge 2', 'Target: Z₃'][i]}</p>
      <svg viewBox="0 0 280 142" role="img" aria-label={'State masses 1 and ' + onMass + ', before normalization'}>
        {[1, onMass].map((mass, j) => <g key={j}><line x1="30" y1={46 + j * 54} x2="250" y2={46 + j * 54} stroke="#444" /><rect x="30" y={34 + j * 54} width={220 * mass / 27} height="24" fill="#bd9ee5" /><text x="30" y={25 + j * 54}>state {j}: mass {mass}</text></g>)}
        <text x="140" y="137" textAnchor="middle">same mass scale 0–27</text>
      </svg>
    </figure>)}</div>
    <p>Violet bars are unnormalized masses, not probabilities. Consider one path with states 1 → 0 → 1 → 1. Each arrow is a transition preserving the new intermediate distribution. Before that transition, use the old/current state to calculate the new-to-old mass ratio.</p>
    <div className="rbm-ais-stages">{[1, 0, 1].map((state, i) => <p key={i}>Stage {i + 1}: current state <strong>{state}</strong>; mass ratio <strong>{state ? onMasses[i + 1] / onMasses[i] : 1}</strong>; then transition to <strong>{[0, 1, 1][i]}</strong>.</p>)}</div>
    <p>This constructed path has weight 3 × 1 × 3 = 9. It is one possible weight, not the normalizer ratio. Averaging complete weights over valid base draws and transitions estimates Z₃/Z₀; taking one weight or its logarithm does not certify that ratio. The endpoint masses in this tiny drawing can be summed directly; real AIS is useful when that target sum is unavailable.</p>
  </figure>;
}
export function RbmSupportFigure() {
  return <div className="rbm-support-flow">
    <RbmFigure title="Binary support" width={280} height={115} description="Two cyan points are the only allowed binary values; probabilities are assigned to these points."><line x1="30" y1="50" x2="250" y2="50" stroke="#aaa" />{[0,1].map((value,i)=><g key={value}><circle cx={45+190*i} cy="50" r="8" fill="#7cc8db" /><text x={45+190*i} y="85" textAnchor="middle">{value}</text></g>)}</RbmFigure>
    <RbmFigure title="Categorical support" width={280} height={115} description="One of three named categories is selected; their probabilities sum to one.">{['low','medium','high'].map((name,i)=><g key={name}><circle cx={45+95*i} cy="50" r="8" fill="#7cc8db" /><text x={45+95*i} y="85" textAnchor="middle">{name}</text></g>)}</RbmFigure>
    <RbmFigure title="Gaussian visible conditional" width={280} height={160} description="This continuous conditional has a violet density curve, not point probabilities. Its centre is the conditional mean; shading a region would represent its probability."><line x1="20" y1="125" x2="260" y2="125" stroke="#aaa" /><path d={'M'+Array.from({length:81},(_,i)=>{const x=-3+i*6/80;return (20+i*3)+','+(125-90*Math.exp(-x*x/2));}).join(' L')} fill="none" stroke="#bd9ee5" strokeWidth="2" /><line x1="140" y1="35" x2="140" y2="125" stroke="#aaa" strokeDasharray="4 4" /><text x="140" y="150" textAnchor="middle">mean = a + Wh</text></RbmFigure>
  </div>;
}
