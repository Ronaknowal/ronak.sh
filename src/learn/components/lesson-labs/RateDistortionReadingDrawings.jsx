import BinaryDrawing from './RateDistortionBinaryDrawings.jsx';
import TheoryDrawing from './RateDistortionTheoryDrawings.jsx';
import GaussianDrawing from './RateDistortionGaussianDrawings.jsx';
import CodecDrawing from './RateDistortionCodecDrawings.jsx';
import{Figure}from'./RateDistortionPrimitives.jsx';
import{JensenChord}from'./RateDistortionChannelDrawings.jsx';
// D01–D46 follow section order; later additions name their owning group explicitly.
const added={D47:TheoryDrawing,D48:GaussianDrawing,D49:GaussianDrawing,D50:JensenChord};
export default function Drawing({id}){const n=Number(id.slice(1)),Body=added[id]||(n<=14?BinaryDrawing:n<=28?TheoryDrawing:n<=37?GaussianDrawing:CodecDrawing);return <Figure id={id}><Body id={id}/></Figure>}
