import { colors, fraction, Plot, Scene, textWidth } from './NumericalPdeReadingPrimitives.jsx';

const superscript = text => String(text).replace(/[-0-9]/g, c => ({ '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' })[c]);
const powerOfTwo = exponent => `2${superscript(exponent)}`;

function arrowHead(x1, y1, x2, y2, size = 7) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  return `M${x2 - size * Math.cos(angle - .45)},${y2 - size * Math.sin(angle - .45)} L${x2},${y2} L${x2 - size * Math.cos(angle + .45)},${y2 - size * Math.sin(angle + .45)}`;
}

/* Taylor expansions of u(x−h) and u(x+h) as aligned columns. Odd-order terms are struck through in
   pink because they cancel in the sum; even-order terms are doubled and shown in cyan. */
export function CancellationTerms() {
  const rows = [
    ['u', '+1', '+1', '2', false],
    ['h u′', '−1', '+1', '0', true],
    ['h²u″/2', '+1', '+1', '2', false],
    ['h³u‴/6', '−1', '+1', '0', true],
    ['h⁴u⁽⁴⁾/24', '+1', '+1', '2', false],
  ];
  const header = ['term', 'x−h', 'x+h', 'sum'];
  const rowHeight = 32, top = 30;
  const height = top + rows.length * rowHeight + 10;
  return <div className="npde-reading-object"><p>The coefficient of each Taylor term in u(x−h) and u(x+h), for a target whose fourth derivative is constant</p><Scene label="Term by term, u(x−h) has coefficients +1, −1, +1, −1, +1 and u(x+h) has +1 on every term; the sums are 2u, 0, h²u″, 0 and h⁴u⁽⁴⁾/12" height={height}>{width => {
    const termWidth = Math.min(116, Math.max(...rows.map(r => textWidth(r[0]))) + 12);
    const cell = (width - termWidth - 6) / 3;
    const column = k => k === 0 ? 2 + termWidth / 2 : termWidth + (k - .5) * cell;
    return <>
      {header.map((text, k) => <text key={`h${k}`} className="npde-mark-label" x={column(k)} y={top - 10} textAnchor="middle" fill={k === 3 ? colors.computed : colors.ink}>{text}</text>)}
      {rows.map(([term, a, b, sum, odd], i) => {
        const y = top + i * rowHeight;
        const tint = odd ? colors.defect : colors.field;
        return <g key={i}>
          <rect x="2" y={y + 2} width={termWidth - 4} height={rowHeight - 4} fill="#111418" stroke="#3a3f48" />
          <text className="npde-cell" x={column(0)} y={y + 21} textAnchor="middle">{term}</text>
          {[a, b, sum].map((text, k) => {
            const cx = column(k + 1);
            const w = textWidth(text);
            const sumCell = k === 2;
            return <g key={k}>
              <rect x={termWidth + k * cell + 2} y={y + 2} width={cell - 4} height={rowHeight - 4} fill={sumCell ? (odd ? 'rgba(242,154,177,.12)' : 'rgba(120,203,232,.14)') : '#111418'} stroke={sumCell ? tint : '#3a3f48'} />
              <text className="npde-cell" x={cx} y={y + 21} textAnchor="middle" fill={sumCell ? tint : odd ? colors.defect : colors.ink}>{text}</text>
              {odd && !sumCell && <line className="npde-strike" x1={cx - w / 2 - 4} x2={cx + w / 2 + 4} y1={y + 17} y2={y + 17} stroke={colors.defect} strokeWidth="1.8" />}
            </g>;
          })}
        </g>;
      })}
    </>;
  }}</Scene><p>Each row multiplies its term. The odd terms appear with opposite signs in the two expansions and cancel (pink, struck through); the even terms double (cyan). Subtracting 2u and dividing by h² leaves u″ plus h²u⁽⁴⁾/12.</p></div>;
}

/* The space–time stencil of one time step. Columns are grid positions, rows are time levels.
   Explicit Euler: three old values feed one new value. Backward Euler: the new value is coupled to
   its two new neighbours, so the whole new row is solved together. */
export function SpaceTimeStencil({ kind = 'explicit' }) {
  const explicit = kind === 'explicit';
  const columns = [-1, 0, 1];
  const names = ['j−1', 'j', 'j+1'];
  return <div className="npde-reading-object"><p>{explicit ? 'Explicit Euler in space and time: three old values make one new value' : 'Backward Euler in space and time: new values are coupled to each other'}</p><Scene label={explicit ? 'Space-time stencil of explicit Euler: arrows from old values at j−1, j and j+1 with weights r, 1−2r and r into the new value at j' : 'Space-time stencil of backward Euler: the new value at j has weight 1+2r and is linked to its new neighbours with weight −r; the old value at j enters with weight 1'} height={196}>{width => {
    const left = 64, right = width - 26;
    const x = c => left + (c + 1) / 2 * (right - left);
    const yOld = 140, yNew = 50;
    const out = [];
    out.push(<line key="lo" x1={left - 16} x2={right + 16} y1={yOld} y2={yOld} stroke={colors.axis} strokeDasharray="3 3" />);
    out.push(<line key="ln" x1={left - 16} x2={right + 16} y1={yNew} y2={yNew} stroke={colors.axis} strokeDasharray="3 3" />);
    out.push(<text key="to" className="npde-mark-label" x="6" y={yOld + 5}>tⁿ</text>);
    out.push(<text key="tn" className="npde-mark-label" x="6" y={yNew + 5}>tⁿ⁺¹</text>);
    columns.forEach((c, k) => out.push(<text key={`c${k}`} className="npde-tick" x={x(c)} y="186" textAnchor="middle">{names[k]}</text>));
    if (explicit) {
      [-1, 0, 1].forEach(c => {
        const x1 = x(c), y1 = yOld - 8, x2 = x(0) + c * 7, y2 = yNew + 9;
        out.push(<g key={`e${c}`} stroke={colors.field} strokeWidth="1.8" fill="none"><line x1={x1} y1={y1} x2={x2} y2={y2} /><path d={arrowHead(x1, y1, x2, y2)} /></g>);
      });
      [['wl', -1, '×r'], ['wc', 0, '×(1−2r)'], ['wr', 1, '×r']].forEach(([key, c, text]) => out.push(<text key={key} className="npde-coef" x={x(c)} y={yOld + 22} textAnchor="middle" fill={colors.field}>{text}</text>));
      columns.forEach(c => out.push(<circle key={`o${c}`} cx={x(c)} cy={yOld} r="5" fill={colors.field} stroke={colors.paper} />));
      columns.forEach(c => out.push(c === 0 ? <circle key={`n${c}`} cx={x(c)} cy={yNew} r="6" fill={colors.computed} stroke={colors.ink} /> : <circle key={`n${c}`} cx={x(c)} cy={yNew} r="4" fill="none" stroke={colors.muted} />));
      out.push(<text key="lab" className="npde-tick" x={x(0)} y={yNew - 14} textAnchor="middle" fill={colors.computed}>new Uⱼ</text>);
    } else {
      out.push(<rect key="row" x={x(-1) - 14} y={yNew - 12} width={x(1) - x(-1) + 28} height="24" rx="12" fill="rgba(232,180,74,.08)" stroke={colors.computed} strokeDasharray="5 3" />);
      [-1, 1].forEach(c => {
        const a = x(0) + c * 9, b = x(c) - c * 9;
        out.push(<g key={`b${c}`} stroke={colors.defect} strokeWidth="1.8" fill="none"><line x1={a} y1={yNew} x2={b} y2={yNew} /><path d={arrowHead(a, yNew, b, yNew, 6)} /><path d={arrowHead(b, yNew, a, yNew, 6)} /></g>);
        out.push(<text key={`bw${c}`} className="npde-coef" x={(x(0) + x(c)) / 2} y={yNew - 18} textAnchor="middle" fill={colors.defect}>−r</text>);
      });
      out.push(<text key="bc" className="npde-coef" x={x(0)} y={yNew + 30} textAnchor="middle" fill={colors.computed}>1+2r</text>);
      out.push(<g key="old" stroke={colors.field} strokeWidth="1.8" fill="none"><line x1={x(0)} y1={yOld - 8} x2={x(0)} y2={yNew + 40} /><path d={arrowHead(x(0), yOld - 8, x(0), yNew + 40)} /></g>);
      out.push(<text key="ow" className="npde-coef" x={x(0) + 8} y={(yOld + yNew) / 2 + 26} textAnchor="start" fill={colors.field}>1</text>);
      columns.forEach(c => out.push(<circle key={`o${c}`} cx={x(c)} cy={yOld} r="5" fill={colors.field} stroke={colors.paper} />));
      columns.forEach(c => out.push(<circle key={`n${c}`} cx={x(c)} cy={yNew} r={c === 0 ? 6 : 5} fill={colors.computed} stroke={c === 0 ? colors.ink : colors.paper} />));
    }
    return out;
  }}</Scene><p>{explicit ? 'Cyan circles are known values at time tⁿ; the amber circle is the one new value this row produces. Every new value is computed separately from old values.' : 'Every amber value on the new row is unknown. Each row links a new value to its new neighbours, so the dashed outline marks one tridiagonal system that is solved for the whole row at once.'}</p></div>;
}

/* Refinement data on log₂–log₂ axes, with every measurement marked and a reference slope triangle. */
export function LogErrorPlot({ label, series, xLabel, yLabel = 'Error (log scale)', slopes = [], markerText, height = 230 }) {
  const all = series.flatMap(item => item.points);
  const xs = [...new Set(all.map(([n]) => n))].sort((a, b) => a - b);
  const logs = all.map(([, e]) => Math.log2(e));
  const lowY = Math.floor(Math.min(...logs, ...slopes.map(s => Math.log2(s.from[1]) - s.order - (s.offset ?? 1))) - .3);
  const highY = Math.ceil(Math.max(...logs) + .6);
  const step = Math.max(1, Math.ceil((highY - lowY) / 4));
  const yTicks = [];
  for (let v = highY; v >= lowY; v -= step) yTicks.push([v, powerOfTwo(v)]);
  const logSeries = series.map(item => ({ ...item, marks: true, points: item.points.map(([n, e]) => [Math.log2(n), Math.log2(e)]) }));
  const markers = markerText ? series[0].points.map(([n, e]) => ({ x: Math.log2(n), y: Math.log2(e), text: markerText(n, e), place: 'upright', color: series[0].color })) : [];
  return <Plot label={label} xLabel={xLabel} yLabel={yLabel} zero={false} series={logSeries} xDomain={[Math.log2(xs[0]) - .25, Math.log2(xs.at(-1)) + .45]} yDomain={[lowY, highY]} xTicks={xs.map(n => [Math.log2(n), String(n)])} yTicks={yTicks} height={height} xGrid="wide"
    overlay={({ x, y }) => <>
      {markers.map((m, k) => {
        const last = k === markers.length - 1;
        return <text key={k} className="npde-mark-label" data-ax={x(m.x)} data-ay={y(m.y)} x={x(m.x) + (last ? -7 : 7)} y={y(m.y) + (last ? 17 : -8)} textAnchor={last ? 'end' : 'start'} fill={colors.ink}>{m.text}</text>;
      })}
      {slopes.map((s, k) => {
        const below = (s.offset ?? 1) > 0;
        const a = Math.log2(s.from[0]), b = Math.log2(s.from[1]) - (s.offset ?? 1);
        // Below the data: legs on the left and bottom. Above the data: legs on the top and right.
        const p = below ? [[x(a), y(b)], [x(a), y(b - s.order)], [x(a + 1), y(b - s.order)]] : [[x(a), y(b)], [x(a + 1), y(b)], [x(a + 1), y(b - s.order)]];
        return <g key={`s${k}`}>
          <path d={`M${p[0][0]},${p[0][1]} L${p[1][0]},${p[1][1]} L${p[2][0]},${p[2][1]} Z`} fill="rgba(222,213,191,.06)" stroke={colors.pale} strokeDasharray="4 3" />
          {below ? <>
            {/* The run label sits under the left end of the bottom leg, leaving the right end to the last point's label. */}<text className="npde-tick" x={p[1][0] + 6} y={p[1][1] + 15} textAnchor="start" fill={colors.pale}>1</text>
            <text className="npde-tick" x={p[0][0] - 6} y={(p[0][1] + p[1][1]) / 2 + 4} textAnchor="end" fill={colors.pale}>{s.order}</text>
          </> : <>
            <text className="npde-tick" x={(p[0][0] + p[1][0]) / 2} y={p[0][1] - 6} textAnchor="middle" fill={colors.pale}>1</text>
            <text className="npde-tick" x={p[1][0] + 6} y={(p[1][1] + p[2][1]) / 2 + 4} textAnchor="start" fill={colors.pale}>{s.order}</text>
          </>}
        </g>;
      })}
    </>} />;
}

const hatColors = ['#c6b6f0', colors.field, colors.defect, '#e79584', '#93aaf5'];
const quarter = [0, .25, .5, .75, 1];
const hatPoints = j => quarter.map((x, k) => [x, k === j ? 1 : 0]);

/* The finite-element basis on the quarter mesh, then the same hats scaled by solved coefficients
   and added into the piecewise-linear field. */
export function HatBasisPanels() {
  const coefficients = quarter.map(x => x * (1 - x));
  const subscripts = ['₀', '₁', '₂', '₃', '₄'];
  const band = ({ x, y }, levels, texts) => {
    const crowded = x(.25) - x(0) < Math.max(...texts.map(textWidth)) + 8;
    return texts.map((text, j) => {
      const anchor = j === 0 ? 'start' : j === texts.length - 1 ? 'end' : 'middle';
      return <text key={j} className="npde-mark-label" x={x(quarter[j]) + (j === 0 ? 2 : j === texts.length - 1 ? -2 : 0)} y={y(crowded && j % 2 ? levels[1] : levels[0])} textAnchor={anchor} fill={hatColors[j]}>{text}</text>;
    });
  };
  const exact = Array.from({ length: 65 }, (_, k) => [k / 64, (k / 64) * (1 - k / 64)]);
  return <div className="npde-pair npde-stack">
    <Plot label="All five hats on the quarter mesh; each equals 1 at its own node and 0 at every other node" yLabel="φᵢ(x)" xDomain={[0, 1]} yDomain={[0, 1.5]} yTicks={[0, .5, 1]} xTicks={quarter.map(v => [v, fraction(v)])}
      series={quarter.map((_, j) => ({ label: `φ${subscripts[j]}`, color: hatColors[j], dash: j % 2 ? '6 3' : undefined, points: hatPoints(j) }))}
      overlay={frame => band(frame, [1.1, 1.32], quarter.map((_, j) => `φ${subscripts[j]}`))} />
    <Plot label="Scaled hats Uᵢφᵢ (dashed) add up to the piecewise-linear field Uₕ (amber)" yLabel="Uₕ(x)" xDomain={[0, 1]} yDomain={[0, .44]} yTicks={[0, .1, .2, .3]} xTicks={quarter.map(v => [v, fraction(v)])}
      series={[
        { label: 'Exact u=x(1−x)', color: colors.pale, width: 1.5, points: exact },
        ...[1, 2, 3].map(j => ({ label: `U${subscripts[j]}φ${subscripts[j]}`, color: hatColors[j], dash: '5 4', width: 1.6, points: hatPoints(j).map(([x, v]) => [x, coefficients[j] * v]) })),
        { label: 'Uₕ = ΣUᵢφᵢ', color: colors.computed, width: 2.6, marks: true, points: quarter.map((x, j) => [x, coefficients[j]]) },
      ]}
      overlay={frame => band(frame, [.32, .4], quarter.map((_, j) => `U${subscripts[j]}=${fraction(coefficients[j])}`))} />
  </div>;
}
