import { flowNumber } from "../LessonFlow.jsx";
import { GaussianDrawing } from "./GaussianScalarFigures.jsx";
import { MixtureArrow, gaussianMixtureColours } from "./GaussianMixtureFigures.jsx";
import { PLANE_TOY_ROWS, PLANE_TOY_IDS, planeEmTrace, planeContour } from "./gaussian-em-plane-models.mjs";

const { left: LEFT, right: RIGHT, ink: INK, reference: REFERENCE } = gaussianMixtureColours;
const HUES = [LEFT, RIGHT];
const SHOWN = [0, 1, 2, 5];
const subscript = value => String(value).replace(/\d/g, digit => '₀₁₂₃₄₅₆₇₈₉'[digit]);
const signed = (value, digits) => flowNumber(value, digits);

// One point drawn as a two-colour disc: the Left wedge is its share of Left.
function ShareDisc({ x, y, share, radius = 8 }) {
  if (share >= 0.9995) return <circle cx={x} cy={y} r={radius} fill={LEFT} stroke={INK} strokeWidth="1" />;
  if (share <= 0.0005) return <circle cx={x} cy={y} r={radius} fill={RIGHT} stroke={INK} strokeWidth="1" />;
  const angle = 2 * Math.PI * share, large = share > 0.5 ? 1 : 0;
  const endX = x + radius * Math.sin(angle), endY = y - radius * Math.cos(angle);
  return <g>
    <circle cx={x} cy={y} r={radius} fill={RIGHT} />
    <path d={`M${x},${y} L${x},${y - radius} A${radius},${radius} 0 ${large} 1 ${endX},${endY} Z`} fill={LEFT} />
    <circle cx={x} cy={y} r={radius} fill="none" stroke={INK} strokeWidth="1" />
  </g>;
}

function Cross({ x, y, colour, open = false }) {
  return <path d={`M${x - 7},${y - 7} L${x + 7},${y + 7} M${x - 7},${y + 7} L${x + 7},${y - 7}`} stroke={colour} strokeWidth={open ? 1.5 : 3} strokeOpacity={open ? 0.6 : 1} />;
}

function Panel({ state, previous, x0, y0, width, first }) {
  const scale = (width - 55) / 6, left = x0 + 40, top = y0 + 34;
  const X = value => left + (value + 3) * scale, Y = value => top + (2 - value) * scale, bottom = Y(-2);
  const contour = (mean, covariance) => planeContour(mean, covariance).map(([u, v], index) => `${index ? 'L' : 'M'}${X(u)},${Y(v)}`).join(' ') + ' Z';
  return <g data-em-plane-state={state.iteration} data-em-plane-mean-log-likelihood={state.meanLogLikelihood}>
    <text x={x0 + 10} y={y0 + 20}>θ{subscript(state.iteration)}{state.iteration === 0 ? ' · start' : state.iteration === 5 ? ' · after 5 updates' : ` · after ${state.iteration} update${state.iteration > 1 ? 's' : ''}`}</text>
    <line x1={X(-3)} x2={X(3)} y1={Y(0)} y2={Y(0)} stroke={REFERENCE} strokeOpacity=".5" />
    <line x1={X(0)} x2={X(0)} y1={Y(2)} y2={Y(-2)} stroke={REFERENCE} strokeOpacity=".5" />
    <rect x={X(-3)} y={Y(2)} width={6 * scale} height={4 * scale} fill="none" stroke={REFERENCE} strokeOpacity=".6" />
    {[-2, 0, 2].map(value => <text key={value} x={X(value)} y={bottom + 20} textAnchor="middle">{value}</text>)}
    {[-1, 1].map(value => <text key={value} x={left - 8} y={Y(value) + 5} textAnchor="end">{value}</text>)}
    {state.means.map((mean, k) => <path key={k} data-em-plane-contour={k} d={contour(mean, state.covariances[k])} fill="none" stroke={HUES[k]} strokeWidth="2" strokeDasharray={k ? '7 4' : undefined} />)}
    {PLANE_TOY_ROWS.map((point, index) => <g key={index} data-em-plane-point={PLANE_TOY_IDS[index]} data-left-share={state.shares[index][0]}>
      <ShareDisc x={X(point[0])} y={Y(point[1])} share={state.shares[index][0]} />
      {first && <text x={X(point[0]) + (point[0] < 0 ? -12 : 12)} y={Y(point[1]) + (point[1] > 0 ? -12 : point[1] < 0 ? 24 : -12)} textAnchor={point[0] < 0 ? 'end' : 'start'}>{PLANE_TOY_IDS[index]}</text>}
    </g>)}
    {previous && previous.means.map((mean, k) => {
      const from = [X(mean[0]), Y(mean[1])], to = [X(state.means[k][0]), Y(state.means[k][1])];
      return <g key={k}>
        <Cross x={from[0]} y={from[1]} colour={HUES[k]} open />
        {Math.abs(to[0] - from[0]) > 14 && <MixtureArrow color={HUES[k]} points={[[from[0], from[1] + 16], [to[0], to[1] + 16]]} />}
      </g>;
    })}
    {state.means.map((mean, k) => <Cross key={k} x={X(mean[0])} y={Y(mean[1])} colour={HUES[k]} />)}
    <text x={x0 + 10} y={bottom + 48}>mean ℓ/n = {signed(state.meanLogLikelihood, 4)}</text>
  </g>;
}

export function GaussianEmOnPlane() {
  const states = planeEmTrace(5), shown = SHOWN.map(index => states[index]);
  return <GaussianDrawing id="D-em-plane" title="EM moves two ellipses over six points, one update at a time" width={760}
    height={width => { const columns = width >= 600 ? 2 : 1, panel = width / columns; return Math.ceil(4 / columns) * ((panel - 55) / 6 * 4 + 96) + 10; }}
    description={`Six points P1 (−2,−1), P2 (−2,1), P3 (−1,0), P4 (1,0), P5 (2,−1), P6 (2,1) on equal-scale axes. Four panels show the states θ0, θ1, θ2 and θ5 of full-covariance EM with 0.05 added to each new diagonal. Left is a teal solid D² = 1 ellipse with a cross at its mean, Right a blue dashed ellipse. Each point is a disc whose teal wedge is its Left share under that panel's parameters. Mean log likelihoods ${shown.map(state => signed(state.meanLogLikelihood, 4)).join(', ')}. Faint crosses mark the previous panel's means and arrows show how far each mean moved.`}>
    {width => {
      const columns = width >= 600 ? 2 : 1, panelWidth = width / columns, panelHeight = (panelWidth - 55) / 6 * 4 + 96;
      return shown.map((state, index) => <Panel key={state.iteration} state={state} previous={index ? shown[index - 1] : null} first={index === 0}
        x0={(index % columns) * panelWidth} y0={Math.floor(index / columns) * panelHeight} width={panelWidth} />);
    }}
  </GaussianDrawing>;
}

export function planeEmStates() { return planeEmTrace(5); }
