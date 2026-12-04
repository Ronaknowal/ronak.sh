import React from 'react';
import {colors,useFitTable} from './Drawing.jsx';
import {fmt} from './nmf-model.js';

// Operand tables retain real axes and values; these small ports expose the operation.
export function Operation({label,children}) {
  return <div className="nmf-operation" role="group" aria-label={label}>{children}</div>;
}
export function Port({label,symbol='→'}) {
  return <div className="nmf-port"><span className={symbol === '→' ? 'nmf-port-arrow' : undefined} aria-hidden="true">{symbol}</span><span>{label}</span></div>;
}
export function DotProduct({left,right,ids,leftLabel,rightLabel,resultLabel,componentTerms=false}) {
  const {wrap,table,stacked}=useFitTable();
  const terms=left.map((v,i)=>v*right[i]);
  const head=text=><span className="nmf-cell-label" aria-hidden="true">{text} </span>;
  return <div className="nmf-dot-product" ref={wrap}><p className="nmf-object-label">{resultLabel}</p><table ref={table} className={stacked ? 'nmf-stacked' : undefined} aria-label={`${resultLabel}; each paired operand and its contribution`}><thead><tr><th scope="col">Matched axis</th><th scope="col">{leftLabel}</th><th scope="col">×</th><th scope="col">{rightLabel}</th><th scope="col">Contribution</th></tr></thead><tbody>{terms.map((v,i)=><tr key={i} style={componentTerms ? {color:colors[i%8]} : undefined}><th scope="row">{ids[i]}</th><td>{head(leftLabel)}{fmt(left[i])}</td><td aria-hidden={stacked ? 'true' : undefined}>×</td><td>{head(rightLabel)}{fmt(right[i])}</td><td>{head('Contribution')}{fmt(v)}</td></tr>)}</tbody><tfoot><tr><th scope="row" colSpan={4}>Add the contributions →</th><td>{fmt(terms.reduce((a,b)=>a+b,0))}</td></tr></tfoot></table></div>;
}
