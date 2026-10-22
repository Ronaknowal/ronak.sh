// Shared reading helpers for the Itô lesson: displayed equations, complete programmes
// with their recorded output, deeper-branch headings and prerequisite links.
import { H3, Prose as BaseProse } from '../content';
import { rich } from './ItoReadingPrimitives.jsx';
import { MathBlock } from '../content/Math.jsx';
import RemoteCodeBlock from '../content/RemoteCodeBlock.jsx';

const ASSET = '/learn-assets/ito-calculus/';
export const PATH = id => `/learn/path/full-curriculum/${id}?module=math-foundations`;
export const SP = PATH('stochastic-processes-markov-chains-brownian-motion-poisson');
export const ODE = PATH('ordinary-differential-equations-linear-systems');

export function Eq({ children }) {
  return <div className="ito-equation" role="region" aria-label="Mathematical expression; scroll horizontally if needed" tabIndex={0}><MathBlock>{children}</MathBlock></div>;
}
export function Program({ file, output = true }) {
  return <section className="ito-programme" data-payload={file}>
    <RemoteCodeBlock source={ASSET + file} filename={file} language="python" />
    {output && <RemoteCodeBlock source={ASSET + file + '.stdout.txt'} filename={file + '.stdout.txt'} language="output" title={`Output of ${file}`} />}
  </section>;
}
// Lesson prose with real superscripts and subscripts (see rich in the primitives).
export const Prose = ({ children, ...rest }) => <BaseProse {...rest}>{rich(children)}</BaseProse>;
export const Deeper = ({ children }) => <H3>{children}</H3>;
