import RemoteCodeBlock from '../content/RemoteCodeBlock.jsx';
import { useEffect, useRef, useState } from 'react';
// Also loads neural-lesson-elements.css, which this page uses for its equations.
import './NeuralLessonElements.jsx';
import { FlowControls } from './LessonFlow.jsx';
export const rbmAssetBase = '/learn-code/boltzmann-machines-restricted-boltzmann-machines-rbm/';
export const stateName = v => v.join('');
const superscript = n => String(n).replace(/./g, c => c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]);
export const scientific = (value, digits = 2) => {
  if (Math.abs(value) < 1e-15) return '0';
  const [mantissa, exponent] = value.toExponential(digits).split('e');
  return mantissa.replace('-', '−') + ' × 10' + superscript(Number(exponent));
};
// True minus signs, no round-off residue, and powers of ten for very small values.
export const rbmNumber = (value, digits = 5) => !Number.isFinite(value) ? '—'
  : Math.abs(value) < 1e-12 ? '0'
    : Math.abs(value) < 1e-4 ? scientific(value)
      : Number(value.toFixed(digits)).toString().replace('-', '−');
const f = rbmNumber;
export const vector = v => '[' + v.map(x => f(x, 5)).join(', ') + ']';
// Below `stack` em of available width each row becomes a labelled card, so no table scrolls sideways.
export function RbmTable({ caption, headers, rows, stack = headers.length > 5 ? 44 : headers.length > 3 ? 34 : 20 }) {
  return <div className={'rbm-table rbm-stack-' + stack}><p className="rbm-table-caption">{caption}</p><table role="table" aria-label={caption}><thead role="rowgroup"><tr role="row">{headers.map((header, i) => <th key={i} role="columnheader" scope="col">{header}</th>)}</tr></thead>
    <tbody role="rowgroup">{rows.map((row, i) => <tr key={i} role="row">{row.map((value, j) => <td key={j} role="cell"><span className="rbm-cell-label">{headers[j]}</span><span>{value}</span></td>)}</tr>)}</tbody></table></div>;
}
export function RbmFigure({
  title,
  description,
  name,
  width = 420,
  height,
  children
}) {
  return <figure className="rbm-figure" aria-label={title}><svg
    style={{ width: '100%', height: 'auto', maxWidth: width }}
    viewBox={'0 0 ' + width + ' ' + height} role="img" aria-label={description || title}>{children}</svg>
    {description && <figcaption>{name && <strong>{name}. </strong>}{description}</figcaption>}</figure>;
}
export function ProbabilityBars({
  title,
  rows,
  baselineLabel = 'reference'
}) {
  return <figure className="rbm-probabilities"><figcaption>{title}</figcaption>{rows.map(({
      label,
      current,
      baseline
    }) => <div className="rbm-probability-row" key={label}><span>{label}</span><div className="rbm-probability-track"><i style={{
          width: current * 100 + '%'
        }} />{baseline !== undefined && <b style={{
          left: baseline * 100 + '%'
        }} />}</div><strong>{f(current, 6)}</strong></div>)}<p>A full-width bar is 1.{rows.some(row => row.baseline !== undefined) && <> White marker: {baselineLabel}.</>}</p></figure>;
}
export function PixelTile({
  title,
  label: name = title,
  values,
  mask = null,
  selected = -1,
  onSelect = null,
  signed = false,
  extent = 1
}) {
  return <figure className="rbm-pixel-figure"><figcaption>{title}</figcaption><div className={'rbm-pixels ' + (onSelect ? 'rbm-pixels-interactive' : '')} role={onSelect ? 'group' : undefined} aria-label={name}>{values.map((value, i) => {
        const shade = signed ? Math.min(1, Math.abs(value) / extent) : value;
        const background = signed ? value < 0 ? 'rgba(155,187,224,' + shade + ')' : 'rgba(230,184,84,' + shade + ')' : 'rgb(' + [1, 2, 3].map(() => Math.round(25 + 230 * shade)).join(',') + ')';
        const label = 'Pixel ' + i + ', row ' + Math.floor(i / 8) + ', column ' + i % 8 + ': ' + f(value, 6) + (mask && !mask[i] ? ', missing' : '');
        const props = {
          style: {
            background, '--rbm-pixel-paint': background
          },
          className: (mask && !mask[i] ? 'rbm-missing ' : '') + (i === selected ? 'rbm-selected' : ''),
          'aria-label': label,
          title: label
        };
        return onSelect ? <button key={i} {...props} onClick={() => onSelect(i)} aria-pressed={i === selected} /> : <span key={i} {...props} />;
      })}</div></figure>;
}
export function useRbmAsset(file) {
  const host = useRef(null),
    [visible, setVisible] = useState(false),
    [attempt, setAttempt] = useState(0),
    [state, setState] = useState({
      file: null,
      data: null,
      error: null
    });
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) {
        setVisible(true);
        observer.disconnect();
      }
    }, {
      rootMargin: '1500px'
    });
    if (host.current) observer.observe(host.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!visible) return;
    const control = new AbortController();
    setState({
      file,
      data: null,
      error: null
    });
    fetch(rbmAssetBase + file, {
      signal: control.signal
    }).then(r => {
      if (!r.ok) throw Error('download');
      return r.json();
    }).then(data => {
      if (!control.signal.aborted) setState({
        file,
        data,
        error: null
      });
    }).catch(() => {
      if (!control.signal.aborted) setState({
        file,
        data: null,
        error: 'The digit model could not be loaded. Retry to request it again.'
      });
    });
    return () => control.abort();
  }, [file, visible, attempt]);
  return {
    host,
    data: state.file === file ? state.data : null,
    error: state.file === file ? state.error : null,
    retry: () => setAttempt(n => n + 1)
  };
}
export function RbmResource({
  resource,
  children
}) {
  return <div ref={resource.host}>{resource.error ? <div role="alert"><p>{resource.error}</p><FlowControls><button type="button" onClick={resource.retry}>Retry</button></FlowControls></div> : resource.data ? children(resource.data) : <p role="status">Loading the digit model…</p>}</div>;
}
export function SwitchGraph({
  model,
  visible,
  hidden,
  general = false
}) {
  const positions = [[65, 150], [215, 150]], sub = ['₁', '₂'];
  return general ? <RbmFigure title="Two visible switches joined by one interaction" width={280} height={92}>
    <line x1="80" y1="55" x2="200" y2="55" stroke="#e6b854" strokeWidth="2" /><text x="140" y="38" textAnchor="middle">J = {f(model.w[0][0], 3)}</text>
    {positions.map(([x], i) => <g key={i}><circle cx={x - 10 + 20 * i} cy="55" r="25" fill="#7cc8db22" stroke="#7cc8db" /><text x={x - 10 + 20 * i} y="60" textAnchor="middle">v{sub[i]}={visible[i]}</text></g>)}
  </RbmFigure> : <RbmFigure title="One hidden switch joined to two visible switches" width={280} height={180}>
    {positions.map(([x, y], i) => <g key={i}>
      <line x1={i ? 156 : 124} y1="49" x2={i ? x - 14 : x + 14} y2={y - 22} stroke="#e6b854" strokeWidth="2" />
      <text x={i ? 230 : 50} y="76" textAnchor="middle">W{sub[i]}</text><text x={i ? 236 : 44} y="95" textAnchor="middle">{f(model.w[i][0], 3)}</text>
    </g>)}
    <circle cx="140" cy="30" r="25" fill="#bd9ee522" stroke="#bd9ee5" /><text x="140" y="35" textAnchor="middle">h={hidden}</text>
    {positions.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="25" fill="#7cc8db22" stroke="#7cc8db" /><text x={x} y={y + 5} textAnchor="middle">v{sub[i]}={visible[i]}</text></g>)}
  </RbmFigure>;
}
export function RbmProgram({
  file
}) {
  return <>
    <RemoteCodeBlock source={rbmAssetBase + file} language="python" filename={file} title={'The complete ' + file + ' programme'} />
    <p><a href={rbmAssetBase + file} download>Download {file}</a></p>
  </>;
}
export function RbmStateTable({
  distribution
}) {
  return <RbmTable stack={20} caption="All eight joint states" headers={['Visible', 'Hidden', 'Energy', 'Joint probability']} rows={distribution.joint.map(row => [stateName(row.v), row.h, f(row.energy, 6), f(row.probability, 6)])} />;
}
