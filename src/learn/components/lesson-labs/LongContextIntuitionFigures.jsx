import { sameMeanPaths } from '../../data/long-context-intuition.js';
import './long-context-labs.css';

function IntuitionFigure({ title, children }) {
  return <figure className="long-figure long-intuition"><figcaption>{title}</figcaption>{children}</figure>;
}

// Offsets keep each point's number clear of the path, the centre lines and the axes.
const labelShift = { 'A · straight path': [[14, -12], [12, -12], [12, -12], [12, -12], [14, -12]], 'B · changing direction': [[14, 24], [0, -12], [0, 22], [0, -12], [14, 24]] };
function ConstructedPath({ path }) {
  const projectX = x => 36 + 200 * x;
  const projectY = y => 224 - 200 * y;
  return <section className="long-intuition-path"><h4>{path.label}</h4>
    <svg viewBox="0 0 270 280" role="img" aria-label={`${path.label}. Five ordered points. Mean x and y both 0.5.`}>
      <line x1="36" y1="24" x2="36" y2="224" stroke="#777" />
      <line x1="36" y1="224" x2="236" y2="224" stroke="#777" />
      <line x1="36" y1="124" x2="236" y2="124" stroke="#555" strokeDasharray="3 5" />
      <line x1="136" y1="24" x2="136" y2="224" stroke="#555" strokeDasharray="3 5" />
      <text x="36" y="249" textAnchor="middle">0</text><text x="236" y="249" textAnchor="middle">1</text>
      <text x="21" y="228" textAnchor="end">0</text><text x="21" y="30" textAnchor="end">1</text>
      <text x="136" y="271" textAnchor="middle">x coordinate</text><text x="36" y="17" textAnchor="middle">y</text>
      <polyline points={path.points.map(point => `${projectX(point.x)},${projectY(point.y)}`).join(' ')} fill="none" stroke="#79c5d8" strokeWidth="2.5" />
      {path.points.map((point, index) => <g key={index}>
        {index === 4 ? <rect x={projectX(point.x) - 4} y={projectY(point.y) - 4} width="8" height="8" fill="#eee" /> : <circle cx={projectX(point.x)} cy={projectY(point.y)} r={index === 0 ? 5 : 3} fill={index === 0 ? '#090909' : '#79c5d8'} stroke={index === 0 ? '#eee' : '#79c5d8'} strokeWidth="2" />}
        <text x={projectX(point.x) + labelShift[path.label][index][0]} y={projectY(point.y) + labelShift[path.label][index][1]} textAnchor="middle">{index + 1}</text>
      </g>)}
      <path d="M130 118l12 12m0-12l-12 12" stroke="#eee" strokeWidth="2" />
    </svg>
    <p>Mean y = ({path.heights.join(' + ')})/5 = <strong>{path.mean.y}</strong>.</p>
  </section>;
}

export function PathMeanCollisionFigure() {
  return <IntuitionFigure title="Two shapes become indistinguishable if only their center survives">
    <div className="long-path-comparison">{sameMeanPaths.map(path => <ConstructedPath key={path.label} path={path} />)}</div>
    <p>Follow points <strong>1 → 5</strong>. Open circle = start; square = end; × = mean. Both horizontal means are (0 + .25 + .5 + .75 + 1)/5 = .5.</p>
    <p className="long-result">A later classifier receives <strong>(.5, .5)</strong> for either path. It cannot recover which shape produced those same two numbers.</p>
    <p>These two paths are made up for the comparison. A learned latent read need not equal this uniform mean.</p>
  </IntuitionFigure>;
}
