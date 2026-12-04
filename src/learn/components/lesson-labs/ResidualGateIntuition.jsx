import { ink, fmt, textWidth, Canvas, Label } from './ResidualDraw.jsx';
import './residual-gate-intuition.css';

// The three contributions to dy/dx for a Highway block at x = 1, stacked as one bar.
// Orange is a derivative; each part keeps its own pattern and its name beside it.
export function HighwayGateFigure() {
  const x = 1, transform = 2, gate = 1 / (1 + Math.exp(-x));
  const gateDerivative = gate * (1 - gate);
  const terms = [
    { name: 'carry route: 1 − T', value: 1 - gate, fill: '#5a3420', dash: undefined },
    { name: 'transform route: T × H′', value: transform * gate, fill: '#8a4c2a', dash: undefined },
    { name: 'gate moves: T′ × (H − x)', value: gateDerivative * (transform * x - x), fill: 'none', dash: '4 3' },
  ];
  const total = terms.reduce((sum, term) => sum + term.value, 0), fixed = terms[0].value + terms[1].value;
  const draw = (width, fs) => {
    const u = fs, cwid = Math.min(width - 2, 30 * u), x0 = (width - cwid) / 2;
    const bw = cwid - 0.4 * u, X = v => x0 + (v / total) * bw;
    const parts = [];
    const y = 0.4 * u, h = 2.2 * u;
    let at = 0;
    terms.forEach((term, i) => {
      parts.push(<rect key={`b${i}`} x={X(at)} y={y} width={X(at + term.value) - X(at)} height={h} fill={term.fill} stroke={ink.grad} strokeWidth="1.6" strokeDasharray={term.dash} />);
      at += term.value;
    });
    parts.push(<line key="fix" x1={X(fixed)} x2={X(fixed)} y1={y - 0.2 * u} y2={y + h + 1.0 * u} stroke={ink.trace} strokeWidth="1.6" />);
    const fixedText = `gate held fixed: ${fmt(fixed)}`;
    parts.push(<Label key="fixl" x={Math.min(X(fixed), x0 + cwid - textWidth(fixedText, u) / 2)} y={y + h + 2.1 * u} anchor="middle" fill={ink.text}>{fixedText}</Label>);
    let ly = y + h + 4.0 * u;
    terms.forEach((term, i) => {
      parts.push(<rect key={`k${i}`} x={x0} y={ly - 0.95 * u} width={1.6 * u} height={1.1 * u} fill={term.fill} stroke={ink.grad} strokeWidth="1.4" strokeDasharray={term.dash} />);
      parts.push(<Label key={`t${i}`} x={x0 + 2.2 * u} y={ly} fill={ink.grad}>{`${term.name} = ${fmt(term.value)}`}</Label>);
      ly += 1.6 * u;
    });
    parts.push(<Label key="sum" x={x0 + 2.2 * u} y={ly + 0.2 * u} fill={ink.grad} weight="700">{`dy/dx = ${fmt(total)}`}</Label>);
    return { height: ly + 0.9 * u, parts };
  };
  return <figure className="res-gate-intuition" data-figure="residual-highway-gate">
    <Canvas label={`Derivative of the Highway block at x = 1: carry ${fmt(terms[0].value)}, transform ${fmt(terms[1].value)} and gate ${fmt(terms[2].value)}, total ${fmt(total)}.`} height={(width, fs) => draw(width, fs).height}>
      {({ width, fs }) => draw(width, fs).parts}
    </Canvas>
    <figcaption>Holding the gate fixed would give derivative {fmt(fixed)} and miss {fmt(terms[2].value)}. The extra term appears because changing x also changes how much of H(x) replaces x. The sigmoid gate is between 0 and 1; a ReZero scalar need not be.</figcaption>
  </figure>;
}
