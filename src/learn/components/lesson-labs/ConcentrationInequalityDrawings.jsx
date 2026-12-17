import { useId } from 'react';
import { flowNumber } from './LessonFlow.jsx';
import './concentration-reading-flow.css';
export const fmt = (x, digits = 6) => Number.isFinite(x) ? flowNumber(x, digits) : x === -Infinity ? '−∞' : 'undefined';
const SUPERSCRIPT = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻', '−': '⁻' };
export const superscript = value => String(value).split('').map(c => SUPERSCRIPT[c] ?? c).join('');
// Scientific notation for a probability given by its natural log: "6.1×10⁻³⁰⁶", never caret notation.
export function scientificFromLog(logValue, digits = 2) {
  const decimal = logValue / Math.LN10;
  let exponent = Math.floor(decimal), mantissa = 10 ** (decimal - exponent);
  if (Number(mantissa.toFixed(digits - 1)) >= 10) { exponent += 1; mantissa /= 10; }
  return `${mantissa.toFixed(digits - 1)}×10${superscript(exponent)}`;
}
// A learner-facing probability readout from a log probability; tiny values use ×10⁻ᵏ.
export function probabilityText(logProbability, logComplement) {
  if (logComplement !== undefined && Number.isFinite(logComplement) && logComplement < -14) return `1 − ${scientificFromLog(logComplement)}`;
  if (logProbability === -Infinity) return '0';
  if (logProbability >= 0) return '1';
  if (logProbability > -1e-6) return `1 − ${scientificFromLog(Math.log(-Math.expm1(logProbability)))}`;
  if (logProbability < Math.log(1e-4)) return `${logProbability < -700 ? '≈ ' : ''}${scientificFromLog(logProbability, 3)}`;
  return Math.exp(logProbability).toPrecision(5);
}
export function Figure({ job, children, caption }) {
  return <figure className="ci-figure" data-concentration-job={job}>{children}<figcaption>{caption}</figcaption></figure>;
}
// Panels stack one per row at reading width; they never sit side by side.
export function Compare({ children }) { return <div className="ci-compare">{children}</div>; }
export function Scene({ label, height = 280, children, width = 440 }) {
  const title = useId();
  return <svg className="ci-scene" viewBox={`0 0 ${width} ${height}`} style={{ maxWidth: `${(width / 440) * 30}rem` }} role="img" aria-labelledby={title}><title id={title}>{label}</title>{children}</svg>;
}
export function Label({ x, y, children, anchor = 'middle', tone = '', ...props }) { return <text x={x} y={y} textAnchor={anchor} className={`ci-label ci-${tone}`} {...props}>{children}</text>; }
export function Arrow({ x1, y1, x2, y2, tone = 'gold' }) {
  const angle = Math.atan2(y2 - y1, x2 - x1), arm = 8;
  return <g className={`ci-stroke ci-${tone}`}><line x1={x1} y1={y1} x2={x2} y2={y2} /><path d={`M${x2-arm*Math.cos(angle-.45)} ${y2-arm*Math.sin(angle-.45)}L${x2} ${y2}L${x2-arm*Math.cos(angle+.45)} ${y2-arm*Math.sin(angle+.45)}`} fill="none" className="ci-solid" /></g>;
}
export function Dot({ x, y, label, tone = 'cyan', r = 9 }) { return <g><circle cx={x} cy={y} r={r} className={`ci-fill ci-${tone}`} />{label !== undefined && <Label x={x} y={y + 30}>{label}</Label>}</g>; }
export function Coin({ x, y, value, label }) { return <g><circle cx={x} cy={y} r={17} className={`ci-outline ci-${value ? 'gold' : 'cyan'}`} /><Label x={x} y={y+6}>{value}</Label>{label && <Label x={x} y={y+40}>{label}</Label>}</g>; }
// Exact values for a drawing. Closed by default unless the table is the primary readout.
export function Table({ title, headers, rows, tall = false, visible = false }) {
  const body = <div className={`ci-table-region ${tall ? 'ci-table-region--tall' : ''}`} tabIndex={0} role="region" aria-label={`${typeof title === 'string' ? title : 'Exact values'}; use arrow keys to inspect all cells`}><table><thead><tr>{headers.map((h,i)=><th key={i} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{r.map((v,j)=>j===0?<th key={j} scope="row">{v}</th>:<td key={j}>{v}</td>)}</tr>)}</tbody></table></div>;
  if (visible) return <div className="ci-table"><p className="ci-table-title">{title}</p>{body}</div>;
  return <details className="ci-table ci-values"><summary>Exact values: {title}</summary>{body}</details>;
}
export function plotTicks([lo, hi], pixelSpan) {
  const midpoint = (lo + hi) / 2;
  const hasInteriorZero = lo < 0 && hi > 0;
  const midpointClearsZero = Math.abs(midpoint) / (hi - lo) * pixelSpan >= 40;
  return [lo, ...(hasInteriorZero ? [0] : []),
    ...(!hasInteriorZero || midpointClearsZero ? [midpoint] : []), hi]
    .filter((value, index, values) => values.indexOf(value) === index)
    .sort((a, b) => a - b);
}
export function Plot({ label, xRange, yRange, lines, xLabel, yLabel, points = [], references = [], height = 300, width = 440 }) {
  const l=66,r=width-30,t=48,b=height-70;
  const X=x=>l+(x-xRange[0])/(xRange[1]-xRange[0])*(r-l),Y=y=>b-(y-yRange[0])/(yRange[1]-yRange[0])*(b-t);
  const xt=plotTicks(xRange,r-l),yt=plotTicks(yRange,b-t);
  return <Scene label={label} height={height} width={width}><Label x={12} y={24} anchor="start">{yLabel}</Label>{yt.map(v=><g key={v}><line x1={l} y1={Y(v)} x2={r} y2={Y(v)} className="ci-grid"/><Label x={l-10} y={Y(v)+6} anchor="end">{fmt(v,3)}</Label></g>)}<path d={`M${l} ${t}V${b}H${r}`} className="ci-axis" fill="none"/>{xt.map(v=><g key={v}><line x1={X(v)} y1={b} x2={X(v)} y2={b+6} className="ci-axis"/><Label x={X(v)} y={b+29}>{fmt(v,3)}</Label></g>)}{references.map((v,i)=><path key={i} d={v.x!==undefined?`M${X(v.x)} ${t}V${b}`:`M${l} ${Y(v.y)}H${r}`} className="ci-reference"/>)}{lines.map((s,i)=><path key={i} d={s.data.map(([x,y],j)=>`${j?'L':'M'}${X(x)} ${Y(y)}`).join(' ')} className={`ci-stroke ci-${s.tone||'gold'}`} fill="none"/>)}{points.map((p,i)=><g key={i}><circle cx={X(p.x)} cy={Y(p.y)} r={5} className={`ci-fill ci-${p.tone||'gold'}`}/>{p.label&&<Label x={X(p.x)+(p.dx||0)} y={Y(p.y)+(p.dy||-15)} anchor={p.anchor||'middle'} tone="halo">{p.label}</Label>}</g>)}<Label x={(l+r)/2} y={height-12}>{xLabel}</Label></Scene>;
}
export function Law({ label, logMass, event = () => false, selected = null, maxMass = null, windowRange = null, massLabel = 'Probability mass', boundaries = [], countLabel = 'Success count; amber = event' }) {
  const masses=logMass.map(Math.exp),n=logMass.length-1,cap=maxMass||Math.max(...masses,1e-12),width=440;
  const [lo,hi]=windowRange||[0,n];
  const X=k=>66+(k-lo)*(width-100)/Math.max(1,hi-lo),Y=m=>215-m/cap*145,bw=Math.min(32,(width-100)/(hi-lo+1)*.7);
  return <Scene label={label} height={292} width={width}><Label x={12} y={24} anchor="start">{massLabel}</Label><path d={`M66 55V215H${width-26}`} className="ci-axis" fill="none"/><Label x={56} y={76} anchor="end">{fmt(cap,3)}</Label><Label x={56} y={221} anchor="end">0</Label>{masses.map((m,k)=>k<lo||k>hi?null:<g key={k}><rect x={X(k)-bw/2} y={Y(m)} width={bw} height={215-Y(m)} className={`ci-fill ci-${event(k)?'gold':'cyan'}`}/>{selected===k&&<circle cx={X(k)} cy={Y(m)-10} r={6} className="ci-selected"/>}</g>)}{boundaries.filter(k=>k>=lo&&k<=hi).map(k=><g key={k}><line x1={X(k)} x2={X(k)} y1={45} y2={215} className="ci-reference"/><Label x={X(k)} y={40}>{k}</Label></g>)}{[lo,Math.round((lo+hi)/2),hi].filter((v,i,a)=>a.indexOf(v)===i).map(k=><Label key={k} x={X(k)} y={244}>{k}</Label>)}<Label x={width/2} y={280}>{countLabel}</Label></Scene>;
}
export function Ranges({ label, rows, domain = [-3, 4], units = 'Value', height = null, labelWidth = 120 }) {
  const h = height || rows.length * 70 + 72;
  const X = v => labelWidth + (v - domain[0]) / (domain[1] - domain[0]) * (410 - labelWidth);
  return <Scene label={label} height={h}>
    {rows.map((r, i) => {
      const y = 36 + i * 70;
      const endpoints = [r.a, r.b].filter((value, index, values) => values.indexOf(value) === index);
      const textClearance = Math.max(...endpoints.map(v => fmt(v, 4).length)) * 10 + 14;
      const closeEndpoints = endpoints.length === 2 && Math.abs(X(r.b) - X(r.a)) < textClearance;
      return <g key={i}>
        <Label x={10} y={y + 6} anchor="start">{r.label}</Label>
        <line x1={X(r.a)} y1={y} x2={X(r.b)} y2={y} className={`ci-stroke ci-${r.tone || 'gold'}`} />
        {endpoints.map((v, j) => <g key={j}>
          <line x1={X(v)} y1={y - 7} x2={X(v)} y2={y + 7} className="ci-axis" />
          <Label x={X(v)} y={y + 31 + (closeEndpoints && j === 1 ? 26 : 0)}>{fmt(v, 4)}</Label>
        </g>)}
        {r.mean !== undefined && <circle cx={X(r.mean)} cy={y} r={5} className="ci-fill ci-pale" />}
      </g>;
    })}
    <Label x={(labelWidth + 410) / 2} y={h - 10}>{units}; axis [{domain.map(v => fmt(v)).join(', ')}]</Label>
  </Scene>;
}
export function Bars({ label, rows, range = [0, 1], units = 'Value' }) {
  const h=rows.length*62+90,X=v=>150+(v-range[0])/(range[1]-range[0])*250;
  return <Scene label={label} height={h}>{rows.map((r,i)=><g key={i}><Label x={10} y={38+i*62} anchor="start">{r.label}</Label><line x1={X(0)} y1={32+i*62} x2={X(r.value)} y2={32+i*62} className={`ci-stroke ci-${r.tone||'gold'}`}/><circle cx={X(r.value)} cy={32+i*62} r={5} className={`ci-fill ci-${r.tone||'gold'}`}/><Label x={Math.min(X(r.value),370)} y={58+i*62}>{fmt(r.value,5)}</Label></g>)}<path d={`M150 ${h-56}H400`} className="ci-axis"/>{[range[0],range[1]].map(v=><Label key={v} x={X(v)} y={h-32}>{fmt(v)}</Label>)}<Label x={275} y={h-10}>{units}</Label></Scene>;
}
