import { StateDrawing as Drawing, StateLabel as Label, StateWire as Wire, StateCells as Cells, StateOperation as Operation, StateValue as Value } from './StateSpaceDrawings.jsx';
import { flowNumber as number } from './LessonFlow.jsx';
export function StateCacheSizeDrawing() {
  return <Drawing name="cache-size" height={356} caption="The two square areas share one scale: the K/V square has 256 times the area of the recurrent square. These count the specified retained arrays for one sequence, excluding parameters, temporary buffers and local-convolution caches." label="One small square represents forty-eight kibibytes of real recurrent state. A square sixteen times wider and sixteen times taller represents twelve mebibytes of full key/value cache: two hundred fifty-six times as many bytes. This is an exact specified-array comparison, not a measured throughput result.">
    <Label x={12} y={22}>Same area scale for saved bytes</Label>
    <Label x={12} y={68}>48 KiB</Label><Label x={148} y={68}>12 MiB</Label>
    <rect x={12} y={99} width={12} height={12} fill="#baa1e3" fillOpacity=".2" stroke="#baa1e3" />
    <rect x={148} y={99} width={192} height={192} fill="#baa1e3" fillOpacity=".2" stroke="#baa1e3" />
    <Label x={12} y={154}>recurrent</Label><Label x={12} y={184}>12 layers</Label><Label x={12} y={214}>64 channels</Label><Label x={12} y={244}>16 states</Label><Label x={12} y={274}>4 bytes each</Label>
    <Label x={148} y={328}>full K/V: ratio 256</Label>
  </Drawing>;
}
export function StateQuadratureDrawing() {
  return <Drawing name="endpoint-area" height={342} caption="This example uses the forcing g(s)=s on one interval of length 1, with no decay. Its exact contribution is the triangular area 1/2. Averaging the two endpoint heights gives the same area; using only the right endpoint gives area 1." label="A rising line goes from zero to one on equal labelled time and forcing axes. The violet triangular area is the exact integrated forcing. A neutral outline rectangle of unit area depicts using only the right endpoint. Their areas are one half and one respectively.">
    <Label x={12} y={22}>Two endpoints recover a rising contribution</Label>
    <path d="M 67,75 V 269 H 309" stroke="#898989" fill="none" />
    <polygon points="77,259 267,259 267,69" fill="#baa1e3" fillOpacity=".2" stroke="#baa1e3" />
    <rect x={77} y={69} width={190} height={190} fill="none" stroke="#dedede" strokeDasharray="4 5" />
    <Label x={56} y={74} anchor="end">1</Label><Label x={56} y={263} anchor="end">0</Label>
    <Label x={77} y={291} anchor="middle">0</Label><Label x={267} y={291} anchor="middle">1</Label><Label x={293} y={292}>s</Label>
    <Label x={12} y={54}>g(s)</Label><Label x={112} y={235} role="computed">area 1/2</Label><Label x={101} y={111}>rectangle: 1</Label>
  </Drawing>;
}
export function StateSharedMemoryDrawing() {
  return <Drawing name="shared-mimo" height={974} label="Independent channel banks keep separate state vectors, while a multi-input multi-output system projects every input channel into one shared state. A separate read matrix C takes that state into three output channels.">
    <Label x={12} y={22}>Independent banks versus a shared state</Label>
    <Cells x={12} y={61} cell={65} values={[["u₀", "u₁", "u₂"]]} role="input" />
    {[0, 1, 2].map(i => <g key={i}><Wire points={[[44.5 + i * 65, 126], [44.5 + i * 65, 173]]} /><Cells x={12 + i * 65} y={173} cell={65} values={[[`h${'₀₁₂'[i]}₀`], [`h${'₀₁₂'[i]}₁`]]} /></g>)}
    <Label x={12} y={336}>Three banks × two numbers = 6.</Label>
    <Cells x={12} y={396} cell={65} values={[["u₀", "u₁", "u₂"]]} role="input" />
    <Wire points={[[109.5, 461], [109.5, 498]]} /><Operation x={21} y={498} width={177} text="B-bar: mix channels" />
    <Wire points={[[109.5, 530], [109.5, 573]]} /><Cells x={12} y={573} cell={65} values={[["h₀", "h₁", "h₂"]]} />
    <Label x={12} y={662}>One shared 3-number state</Label>
    <Cells x={12} y={698} cell={43} values={[["C₀₀", "C₀₁", "C₀₂"], ["C₁₀", "C₁₁", "C₁₂"], ["C₂₀", "C₂₁", "C₂₂"]]} role="parameter" />
    <Wire points={[[207, 605], [304, 605], [304, 762], [279, 762]]} /><Wire points={[[141, 762], [229, 762]]} /><Value x={254} y={762} value="⊗" role="ink" />
    <Wire points={[[254, 787], [254, 849]]} /><Cells x={156.5} y={849} cell={65} values={[["y₀", "y₁", "y₂"]]} />
    <Label x={12} y={954}>Three outputs read the same shared state.</Label>
  </Drawing>;
}
export function StateEndpointsDrawing({
  mixture = .5,
  current = 6
}) {
  const oldContribution = .5,
    previousContribution = (1 - mixture) * .5 * 2,
    currentContribution = mixture * current;
  const total = oldContribution + previousContribution + currentContribution;
  return <Drawing name="two-endpoints" height={465} label={`Retain one half of old state one. The previous write two contributes ${previousContribution}; current write ${current} contributes ${currentContribution}. Their sum is ${total}.`}>
    <Label x={12} y={22}>Keep both endpoints of a changing input</Label>
    <Value x={57} y={85} value={1} role="input" /><Value x={180} y={85} value={2} role="input" /><Value x={303} y={85} value={current} role="input" />
    <Label x={18} y={48}>old state</Label><Label x={131} y={48}>old write</Label><Label x={254} y={48}>new write</Label>
    <Wire points={[[57, 110], [57, 153]]} /><Wire points={[[180, 110], [180, 153]]} /><Wire points={[[303, 110], [303, 153]]} />
    <Operation x={16} y={153} width={82} text="× 0.5" /><Operation x={128} y={153} width={104} text={`× ${number((1 - mixture) * .5, 4)}`} /><Operation x={262} y={153} width={82} text={`× ${number(mixture, 4)}`} />
    <Wire points={[[57, 185], [57, 225]]} /><Wire points={[[180, 185], [180, 225]]} /><Wire points={[[303, 185], [303, 225]]} />
    <Value x={57} y={250} value={oldContribution} /><Value x={180} y={250} value={previousContribution} /><Value x={303} y={250} value={currentContribution} />
    <Wire points={[[57, 275], [57, 330], [155, 330]]} /><Wire points={[[180, 275], [180, 305]]} /><Wire points={[[303, 275], [303, 330], [205, 330]]} /><Value x={180} y={330} value="⊕" role="ink" />
    <Wire points={[[180, 355], [180, 391]]} /><Value x={180} y={416} value={total} /><Label x={12} y={459}>Fixed: Δ = 1, B = 1, α = 0.5.</Label>
  </Drawing>;
}
export function StateParityDrawing() {
  const bits = [1, 0, 1, 1],
    parity = [1, 1, 0, 1];
  return <Drawing name="rotation-parity" height={652} label="Starting at (1, 0), a one bit rotates by pi and a zero bit leaves the state alone. Four planes with equal scales display the states for bits one, zero, one, one; odd/even parity is one, one, zero, one.">
    <Label x={12} y={22}>Rotation preserves a bit of history</Label>
    {bits.map((bit, i) => {
      const x = i % 2 ? 266 : 85,
        y = i < 2 ? 161 : 415,
        sign = parity[i] ? -1 : 1;
      return <g key={i}>
        <Label x={x} y={y - 86} anchor="middle" role="input">bit {i}: {bit}</Label>
        <path d={`M ${x - 59},${y} H ${x + 59} M ${x},${y - 59} V ${y + 59}`} stroke="#666" fill="none" />
        <circle cx={x} cy={y} r="43" stroke="#666" fill="none" />
        <Wire points={[[x, y], [x + sign * 43, y]]} />
        <Label x={x} y={y + 94} anchor="middle" role="computed">({sign < 0 ? '−1' : '1'}, 0); parity {parity[i]}</Label>
      </g>;
    })}
    <Label x={12} y={573}>Every circle has radius 1.</Label>
    <Label x={12} y={603}>Input 1: turn by π. Input 0: no turn.</Label>
    <Label x={12} y={633}>Nothing is written, nothing decays.</Label>
  </Drawing>;
}
export function StateMovingFrameDrawing() {
  return <Drawing name="moving-frame" height={590} label="A direct state turns through successive physical frames. Expressing it in a common running frame removes those repeated turns; both write and read coordinates rotate by the same accumulated angle, so their inner product is preserved.">
    <Label x={12} y={22}>Rotate the coordinate frame</Label>
    <path d="M 41,162 H 142 M 91,111 V 213 M 211,162 H 312 M 261,111 V 213" stroke="#666" fill="none" />
    <Wire points={[[91, 162], [126, 162]]} /><Wire points={[[261, 162], [261, 127]]} />
    <Label x={91} y={83} anchor="middle">before turn</Label><Label x={261} y={83} anchor="middle">after π/2 turn</Label>
    <Label x={12} y={253}>Direct frame: the state itself turns.</Label>
    <Cells x={12} y={310} cell={62} values={[["B₀", "B₁"], ["C₀", "C₁"]]} role="input" />
    <Wire points={[[136, 372], [174, 372]]} /><Operation x={174} y={356} width={174} text="same accumulated R" />
    <Wire points={[[252, 388], [252, 434]]} /><Cells x={190} y={434} cell={62} values={[["B̃₀", "B̃₁"], ["C̃₀", "C̃₁"]]} />
    <Label x={12} y={582}>Running frame: turn B and C together.</Label>
  </Drawing>;
}
export function StateRankDrawing() {
  return <Drawing name="rank-writes" height={826} label="One outer product of two-coordinate vectors can add a rank-one direction. Two independent outer products, one writing the first diagonal and one the second, add to the two-by-two identity without increasing the retained state shape.">
    <Label x={12} y={22}>Write two directions into one array</Label>
    <Cells x={12} y={63} values={[[1], [0]]} role="input" /><Cells x={180} y={63} values={[[1, 0]]} role="input" />
    <Wire points={[[55, 106], [107, 106]]} /><Wire points={[[180, 106], [157, 106]]} /><Value x={132} y={106} value="⊗" role="ink" />
    <Wire points={[[132, 131], [132, 199]]} /><Cells x={89} y={199} values={[[1, 0], [0, 0]]} />
    <Label x={12} y={337}>First direction</Label>
    <Cells x={12} y={373} values={[[0], [1]]} role="input" /><Cells x={180} y={373} values={[[0, 1]]} role="input" />
    <Wire points={[[55, 416], [107, 416]]} /><Wire points={[[180, 416], [157, 416]]} /><Value x={132} y={416} value="⊗" role="ink" />
    <Wire points={[[132, 441], [132, 489]]} /><Cells x={89} y={489} values={[[0, 0], [0, 1]]} />
    <Wire points={[[175, 242], [315, 242], [315, 633], [206, 633]]} /><Wire points={[[132, 575], [132, 633], [156, 633]]} /><Value x={181} y={633} value="⊕" role="ink" />
    <Wire points={[[181, 658], [181, 690]]} /><Cells x={138} y={690} values={[[1, 0], [0, 1]]} />
    <Label x={12} y={815}>Rank 2 write; the memory stays 2×2.</Label>
  </Drawing>;
}
export function StateMambaThreeDrawing() {
  return <Drawing name="mamba-three-block" height={1288} label="Parallel projections make write and read coordinates B and C, the step, rates, angles and endpoint mixture, value features and the gate z. B and C are normalized, get a learned bias and are rotated. The two-endpoint update also receives the old state and the previous write. Its new state is read with C, a direct path adds D times the value, and the gate multiplies the result before the output projection.">
    <Label x={12} y={22}>Inside one Mamba-3 block</Label>
    <Cells x={96} y={40} cell={46} values={[["f₀", "f₁", "f₂", "f₃"]]} role="input" />
    <Wire points={[[188, 86], [188, 114]]} /><Operation x={84} y={114} width={192} text="parallel projections" />
    <Wire points={[[276, 130], [354, 130], [354, 1085], [340, 1085]]} /><Label x={300} y={122}>gate z</Label>
    <Wire points={[[104, 146], [104, 168], [58, 168], [58, 190]]} /><Wire points={[[168, 146], [168, 190]]} /><Wire points={[[250, 146], [250, 168], [292, 168], [292, 190]]} />
    <Cells x={12} y={190} cell={46} values={[["B₀", "B₁"], ["C₀", "C₁"]]} />
    <Cells x={128} y={190} cell={40} values={[["Δ", "A"], ["θ", "λ"]]} />
    <Cells x={246} y={190} cell={46} values={[["v₀", "v₁"]]} />
    <Wire points={[[58, 282], [58, 310]]} /><Operation x={12} y={310} width={104} text="RMSNorm" />
    <Wire points={[[58, 342], [58, 366]]} /><Operation x={12} y={366} width={104} text="add bias" />
    <Wire points={[[58, 398], [58, 422]]} /><Operation x={12} y={422} width={104} text="rotate by θ" />
    <Wire points={[[148, 270], [148, 438], [116, 438]]} /><Wire points={[[188, 270], [188, 500]]} />
    <Wire points={[[58, 454], [58, 516], [100, 516]]} /><Wire points={[[292, 236], [292, 516], [276, 516]]} />
    <Operation x={100} y={500} width={176} text="two-endpoint update" />
    <Label x={12} y={562} role="input">old state</Label><Cells x={12} y={572} cell={36} values={[["s₀₀", "s₀₁"], ["s₁₀", "s₁₁"]]} role="input" />
    <Wire points={[[84, 608], [124, 608], [124, 532]]} />
    <Label x={268} y={562} role="input">old write</Label><Cells x={276} y={572} cell={36} values={[["w₀₀", "w₀₁"], ["w₁₀", "w₁₁"]]} role="input" />
    <Wire points={[[276, 608], [252, 608], [252, 532]]} />
    <Wire points={[[188, 532], [188, 672]]} /><Cells x={142} y={672} cell={46} values={[["s′₀₀", "s′₀₁"], ["s′₁₀", "s′₁₁"]]} /><Label x={24} y={720} role="computed">new state</Label>
    <Wire points={[[188, 764], [188, 790]]} /><Operation x={128} y={790} width={120} text="Cᵀ × state" />
    <Wire points={[[12, 438], [4, 438], [4, 806], [128, 806]]} /><Label x={14} y={794}>rotated C</Label>
    <Wire points={[[188, 822], [188, 846]]} /><Cells x={145} y={846} values={[["y₀", "y₁"]]} />
    <Wire points={[[188, 889], [188, 921]]} /><Value x={188} y={946} value="⊕" role="ink" />
    <Cells x={262} y={858} cell={36} values={[["D"]]} role="parameter" /><Cells x={304} y={858} cell={36} values={[["v"]]} />
    <Wire points={[[280, 894], [280, 930]]} /><Wire points={[[322, 894], [322, 930]]} />
    <Operation x={262} y={930} width={78} text="D × v" /><Wire points={[[262, 946], [213, 946]]} />
    <Wire points={[[188, 971], [188, 1000]]} /><Operation x={96} y={1000} width={184} text="optional output norm" />
    <Wire points={[[188, 1032], [188, 1060]]} /><Value x={188} y={1085} value="⊗" role="ink" />
    <Operation x={262} y={1069} width={78} text="SiLU(z)" /><Wire points={[[262, 1085], [213, 1085]]} />
    <Wire points={[[188, 1110], [188, 1138]]} /><Operation x={106} y={1138} width={164} text="output projection" />
    <Wire points={[[188, 1170], [188, 1194]]} /><Label x={188} y={1212} anchor="middle" role="computed">block output</Label>
    <Label x={12} y={1248}>Default: no output norm, no short filter.</Label>
    <Label x={12} y={1274}>The cache holds old state and old write.</Label>
  </Drawing>;
}
export function StateMambaThreeCacheDrawing() {
  return <Drawing name="mamba-three-cache" height={728} label="A complete Mamba-3 continuation needs four arrays: accumulated angles, the recurrent matrix state, the previous key and the previous value. The old key and value rebuild the previous endpoint write; the angles set the next rotation offset.">
    <Label x={12} y={22}>Four arrays cross each token boundary</Label>
    <Cells x={12} y={46} cell={58} values={[["θ₀", "θ₁"]]} /><Label x={142} y={64}>last angles</Label>
    <Cells x={12} y={140} cell={58} values={[["s₀₀", "s₀₁"], ["s₁₀", "s₁₁"]]} /><Label x={142} y={186}>matrix state</Label>
    <Cells x={12} y={292} cell={58} values={[["k₀", "k₁"]]} /><Label x={142} y={310}>previous key</Label>
    <Cells x={12} y={386} cell={58} values={[["v₀", "v₁"]]} /><Label x={142} y={404}>previous value</Label>
    {[75, 198, 321, 415].map(y => <Wire key={y} points={[[128, y], [339, y], [339, 516], [255, 516]]} />)}
    <Operation x={99} y={500} width={156} text="next-token block" />
    <Label x={12} y={576}>Angles set the next rotation offset.</Label>
    <Label x={12} y={606}>Key × value rebuilds the old write.</Label>
    <Label x={12} y={636}>A new sequence resets all four.</Label>
    <Label x={12} y={666}>Two entries of each array are drawn;</Label><Label x={12} y={690}>real arrays are larger.</Label>
  </Drawing>;
}
