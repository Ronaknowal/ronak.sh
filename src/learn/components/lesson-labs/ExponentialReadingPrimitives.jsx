import { useEffect, useId, useRef, useState } from 'react';
import './exponential-reading-flow.css';

export const ef = (value, digits = 6) => value === null || value === undefined || Number.isNaN(value) ? 'undefined' : !Number.isFinite(value) ? value < 0 ? '−∞' : '∞' : (value === 0 ? '0' : Math.abs(value) < 1e-4 || Math.abs(value) >= 1e6 ? value.toExponential(digits - 1) : String(Number(value.toFixed(digits)))).replace(/-/g, '−');
export const ec = ['#e7b54a', '#70bdcc', '#d89ca9', '#b2a0d7'];
export function EFigure({ id, children, caption }) {
  return <figure className="ef-figure" data-mechanism={id} aria-label={id}>{children}{caption && <figcaption>{caption}</figcaption>}</figure>;
}
export function ERegion({ label, kind = 'drawing', className = '', children }) {
  const ref = useRef(null), hint = useId();
  const [axes, setAxes] = useState([false, false]);
  useEffect(() => {
    const node = ref.current;
    const measure = () => {
      const next = [node.scrollWidth > node.clientWidth + 2, node.scrollHeight > node.clientHeight + 2];
      setAxes(old => old[0] === next[0] && old[1] === next[1] ? old : next);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    if (node.firstElementChild) observer.observe(node.firstElementChild);
    measure();
    return () => observer.disconnect();
  }, [children]);
  const scrolling = axes.some(Boolean);
  return <div className="ef-reading-region">
    {scrolling && <p className="ef-scroll-hint" id={hint}>Scroll to see the complete {kind}. Focus this region and use {axes[0] && axes[1] ? 'Left/Right and Up/Down' : axes[0] ? 'Left/Right' : 'Up/Down'} arrow keys.</p>}
    <div ref={ref} className={className} role="region" tabIndex={0} aria-label={label} aria-describedby={scrolling ? hint : undefined}>{children}</div>
  </div>;
}
export function EScene({ label, width = 680, height = 320, children }) {
  const title = useId();
  return <ERegion label={label} className="ef-scene-region"><svg className="ef-scene" viewBox={`0 0 ${width} ${height}`} style={{ width: `${width / 16}rem`, maxWidth: '100%' }} role="img" aria-labelledby={title}><title id={title}>{label}</title>{children}</svg></ERegion>;
}
export function EResponsive({ maximum = 680, children }) {
  const ref = useRef(null), probe = useRef(null);
  const [width, setWidth] = useState(240);
  useEffect(() => {
    const node = ref.current, remNode = probe.current;
    const measure = () => {
      if (ref.current !== node) return;
      const unit = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
      // Drawing units follow the text size only up to 1.25 times the default: labels (15 units) then render
      // at 15–19 px, and a narrow column with enlarged text keeps room for its marks and labels.
      const next = Math.max(180, Math.min(maximum, Math.floor(node.clientWidth / Math.min(unit, 1.25))));
      setWidth(old => old === next ? old : next);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(node); observer.observe(remNode); measure();
    return () => observer.disconnect();
  }, [maximum]);
  return <div className="ef-responsive" ref={ref}><span ref={probe} className="ef-rem-probe" aria-hidden="true" />{children(width)}</div>;
}
export function ELabel({ x, y, colour = '#ddd', anchor = 'start', children, halo = false }) {
  return <text x={x} y={y} fill={colour} textAnchor={anchor} className="ef-label" stroke={halo ? '#171717' : undefined} strokeWidth={halo ? 5 : undefined} paintOrder="stroke fill">{children}</text>;
}
export function EArrow({ x1, y1, x2, y2, colour = '#aaa', dashed = false }) {
  if (Math.hypot(x2-x1,y2-y1) < .01) return null;
  const angle = Math.atan2(y2 - y1, x2 - x1), r = 7;
  const points = [[x2,y2],[x2-r*Math.cos(angle-.5),y2-r*Math.sin(angle-.5)],[x2-r*Math.cos(angle+.5),y2-r*Math.sin(angle+.5)]];
  return <g><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={colour} strokeWidth={2} strokeDasharray={dashed ? '5 4' : undefined} /><polygon points={points.map(p => p.join(',')).join(' ')} fill={colour} /></g>;
}
export function ETable({ label, columns, rows, tall = false }) {
  return <div className="ef-table"><p className="ef-table-label">{label}</p><ERegion label={label} kind="table" className={`ef-table-region${tall ? ' ef-table-region--tall' : ''}`}><table><thead><tr>{columns.map((c,i) => <th scope="col" key={i}>{c}</th>)}</tr></thead><tbody>{rows.map((row,i) => <tr key={i}>{row.map((cell,j) => j === 0 ? <th scope="row" key={j}>{cell}</th> : <td key={j}>{cell}</td>)}</tr>)}</tbody></table></ERegion></div>;
}
export function EPlot({ label, xDomain, yDomain, xLabel, yLabel, series = [], references = [], width = 680, height = 330, equal = false, background, markers = [], children }) {
  const clip = useId();
  const named=[...series.map((s,i)=>s.name ? {name:s.name,colour:s.colour || ec[i%4]} : null),...references.map(r=>r.name ? {name:r.name+' (dashed)',colour:r.colour || '#888'} : null)].filter(Boolean);
  return <EResponsive maximum={width}>{canvas => {
    const left=Math.max(78,...[yDomain[0],yDomain[1]].map(v=>ef(v,3).length*9+20)), right=canvas-22, top=16;
    const drawable=right-left;
    const plotHeight=equal ? drawable*(yDomain[1]-yDomain[0])/(xDomain[1]-xDomain[0]) : Math.min(260,Math.max(180,height-117));
    const bottom=top+plotHeight, sceneHeight=bottom+48;
    const sx=drawable/(xDomain[1]-xDomain[0]),sy=plotHeight/(yDomain[1]-yDomain[0]);
    const scale=equal ? Math.min(sx,sy) : null;
    const x=v=>left+(drawable-(scale ? scale*(xDomain[1]-xDomain[0]) : drawable))/2+(v-xDomain[0])*(scale || sx);
    const y=v=>bottom-(plotHeight-(scale ? scale*(yDomain[1]-yDomain[0]) : plotHeight))/2-(v-yDomain[0])*(scale || sy);
    // Keep true endpoint anchors. Include an interior zero only when its label clears both ends.
    const showXZero=xDomain[0]<0 && xDomain[1]>0 && xDomain.every(v=>Math.abs(x(v)-x(0)) >= (ef(v,3).length+1)*4.5+12);
    const showYZero=yDomain[0]<0 && yDomain[1]>0 && yDomain.every(v=>Math.abs(y(v)-y(0)) >= 24);
    const xt=[...new Set([xDomain[0],...(showXZero ? [0] : []),xDomain[1]])];
    const yt=[...new Set([yDomain[0],...(showYZero ? [0] : []),yDomain[1]])];
    return <>{named.length>0 && <p className="ef-series-key">{named.map((s,i)=><span key={i} style={{color:s.colour}}>{s.name}</span>)}</p>}
      <p className="ef-axis-label">Vertical axis: {yLabel}</p>
      <EScene label={label} width={canvas} height={sceneHeight}>
        <defs><clipPath id={clip}><rect x={x(xDomain[0])} y={y(yDomain[1])} width={x(xDomain[1])-x(xDomain[0])} height={y(yDomain[0])-y(yDomain[1])} /></clipPath></defs>
        <line x1={x(xDomain[0])} x2={x(xDomain[1])} y1={y(yDomain[0])} y2={y(yDomain[0])} stroke="#888" />
        <line x1={x(xDomain[0])} x2={x(xDomain[0])} y1={y(yDomain[0])} y2={y(yDomain[1])} stroke="#888" />
        <g clipPath={`url(#${clip})`}>
          {typeof background==='function' ? background({x,y,left,right,top,bottom}) : background}
          {references.map((r,i)=>r.axis==='x' ? <line key={i} x1={x(r.value)} x2={x(r.value)} y1={y(yDomain[0])} y2={y(yDomain[1])} stroke={r.colour || '#888'} strokeDasharray="5 4" /> : <line key={i} x1={x(xDomain[0])} x2={x(xDomain[1])} y1={y(r.value)} y2={y(r.value)} stroke={r.colour || '#888'} strokeDasharray="5 4" />)}
          {series.map((s,i)=><g key={i}>{s.area && <polygon points={[`${x(s.points[0][0])},${y(0)}`,...s.points.map(p=>`${x(p[0])},${y(p[1])}`),`${x(s.points.at(-1)[0])},${y(0)}`].join(' ')} fill={s.colour || ec[i%4]} opacity={.22} />}{s.connect!==false && <polyline points={s.points.filter(p=>p.every(Number.isFinite)).map(p=>`${x(p[0])},${y(p[1])}`).join(' ')} fill="none" stroke={s.colour || ec[i%4]} strokeWidth={2} />}</g>)}
          {typeof children==='function' ? children({x,y,left,right,top,bottom}) : children}
        </g>
        {/* Preserve complete glyphs for in-domain observations; curves retain their exact clip. */}
        {series.map((s,i)=>s.dots && s.points.filter(p=>p.every(Number.isFinite) && p[0]>=xDomain[0] && p[0]<=xDomain[1] && p[1]>=yDomain[0] && p[1]<=yDomain[1]).map((p,j)=><circle key={i+'-'+j} cx={x(p[0])} cy={y(p[1])} r={s.marker==='ring' ? 7 : 4} fill={s.marker==='ring' ? 'none' : s.colour || ec[i%4]} stroke={s.marker==='ring' ? s.colour || ec[i%4] : undefined} strokeWidth={s.marker==='ring' ? 2 : undefined} />))}
        {markers.map((s,i)=>s.points.filter(p=>p.every(Number.isFinite) && p[0]>=xDomain[0] && p[0]<=xDomain[1] && p[1]>=yDomain[0] && p[1]<=yDomain[1]).map((p,j)=><circle key={i+'-'+j} cx={x(p[0])} cy={y(p[1])} r={s.radius || 4} fill={s.colour || ec[i%4]} />))}
        {xt.map(v=><g key={v}><line x1={x(v)} x2={x(v)} y1={bottom} y2={bottom+6} stroke="#888" /><ELabel x={x(v)} y={bottom+27} anchor="middle" halo>{ef(v,3)}</ELabel></g>)}
        {yt.map(v=><g key={v}><line x1={left-6} x2={left} y1={y(v)} y2={y(v)} stroke="#888" /><ELabel x={left-12} y={y(v)+5} anchor="end" halo>{ef(v,3)}</ELabel></g>)}
      </EScene><p className="ef-axis-label">Horizontal axis: {xLabel}</p>
    </>;
  }}</EResponsive>;
}
// Subscripted SVG text: ESub base="p" sub="η" renders p with a lowered, smaller η.
export function ESub({ base, sub }) {
  return <>{base}<tspan baselineShift="sub" fontSize="72%">{sub}</tspan></>;
}
const glyphs = text => [...String(text)].filter(c => !/\p{M}/u.test(c)).length;
// One compact bar drawing. Short category names (counts, outcomes, rows) become a vertical bar chart
// with the category on the horizontal axis; longer names become labelled horizontal bars. Every bar
// carries its value on the drawing, and the SVG title repeats all values as a text equivalent.
export function EBars({ label, columns, rows, signed = false, max = null, controls = null }) {
  const series=columns.slice(1), names=rows.map(r=>typeof r[0]==='number' ? ef(r[0]) : String(r[0]));
  const values=rows.flatMap(r=>r.slice(1).filter(v=>typeof v==='number' && Number.isFinite(v)));
  const extent=max || Math.max(.001,...values.map(Math.abs));
  const lo=signed && values.some(v=>v<0) ? -extent : 0, hi=!signed || values.some(v=>v>0) ? extent : 0;
  const text=label+'. '+rows.map((r,i)=>names[i]+': '+r.slice(1).map((v,j)=>series[j]+' '+ef(v)).join(', ')).join('; ')+'.';
  const valueChars=Math.max(1,...rows.flatMap(r=>r.slice(1).map(v=>glyphs(ef(v)))));
  const nameChars=Math.max(1,...names.map(glyphs));
  return <EResponsive>{width => {
    const groupW=Math.min(130,(width-24)/rows.length), barW=Math.min(40,(groupW-8)/series.length);
    const vertical=nameChars<=4 && nameChars*9+6<=groupW && barW>=16;
    const key=<p className="ef-series-key">{series.map((c,i)=><span key={i} style={{color:ec[i%4]}}>■ {c}</span>)}</p>;
    if(vertical) {
      const plotH=150, labelLen=valueChars*9+8, top=(hi>0 ? labelLen : 0)+8, bottomPad=lo<0 ? labelLen+4 : 4;
      const y=v=>top+(hi-v)/(hi-lo || 1)*plotH, chartW=24+groupW*rows.length, offset=Math.max(0,(width-chartW)/2);
      const height=top+plotH+bottomPad+30;
      return <>{key}
        <EScene label={text} width={width} height={height}>
          <line x1={offset+8} x2={offset+chartW-8} y1={y(0)} y2={y(0)} stroke="#888" />
          {rows.map((row,i)=>{const gx=offset+12+i*groupW, start=gx+(groupW-barW*series.length)/2;
            return <g key={i}>{row.slice(1).map((value,j)=>{
              if(!Number.isFinite(value))return null;
              const cx=start+(j+.5)*barW, yv=y(Math.max(lo,Math.min(hi,value))), yy=value>=0 ? yv-5 : yv+5;
              return <g key={j}><rect x={start+j*barW+1} y={Math.min(yv,y(0))} width={barW-2} height={Math.max(value===0 ? 0 : 1,Math.abs(yv-y(0)))} fill={ec[j%4]} />
                <text className="ef-label" x={cx} y={yy} fill={ec[j%4]} textAnchor={value>=0 ? 'start' : 'end'} dominantBaseline="central" transform={`rotate(-90 ${cx} ${yy})`}>{ef(value)}</text></g>;
            })}<text className="ef-label" x={gx+groupW/2} y={top+plotH+bottomPad+22} fill="#ddd" textAnchor="middle">{names[i]}</text></g>;})}
        </EScene>
        {controls}<p className="ef-axis-label">Horizontal axis: {columns[0]}. Each bar is labelled with its value{lo<0 ? '; bars below the line are negative' : ''}.</p></>;
    }
    const left=12, valueCol=valueChars*9+14, barRight=width-valueCol-8, rowH=30+series.length*22;
    const x=v=>left+(Math.max(lo,Math.min(hi,v))-lo)/(hi-lo || 1)*(barRight-left), zero=x(0);
    return <>{series.length>1 && key}
      <EScene label={text} width={width} height={rows.length*rowH+6}>
        {rows.map((row,i)=><g key={i} transform={`translate(0 ${i*rowH})`}>
          <text className="ef-label" x={left} y={18} fill="#ddd">{names[i]}</text>
          <line x1={zero} x2={zero} y1={26} y2={rowH-4} stroke="#888" />
          {row.slice(1).map((value,j)=>Number.isFinite(value) ? <g key={j}><rect x={Math.min(zero,x(value))} y={30+j*22} width={Math.abs(x(value)-zero)} height={14} fill={ec[j%4]} /><text className="ef-label" x={width-6} y={42+j*22} fill={ec[j%4]} textAnchor="end">{ef(value)}</text></g> : null)}
        </g>)}
      </EScene>
      {controls}{series.length===1 && <p className="ef-axis-label">Bar length: {series[0]}{lo<0 ? '; the vertical line marks zero' : ''}.</p>}</>;
  }}</EResponsive>;
}
