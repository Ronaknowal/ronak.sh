import { StateDrawing as Drawing, StateLabel as Label, StateWire as Wire, StateCells as Cells, StateOperation as Operation, StateValue as Value } from './StateSpaceDrawings.jsx';

// Exploded views retain named operands between drawings. Arrays are actual
// two/four-channel examples; the core then opens ONE channel or ONE head.
function Front({
  second = false
}) {
  const top = second ? 384 : 306,
    cell = second ? 36 : 38,
    channels = second ? 8 : 4,
    line = second ? 84 : 88,
    conv = top + 3 * cell + 32;
  return <Drawing name={second ? 'mamba-two-projections' : 'mamba-one-projections'} height={second ? 668 : 736} caption={second ? 'The filter acts on eight channels here: four x, two B and two C. The gate z and the step Δ skip it. The next picture opens one two-value head.' : 'Each channel has its own short filter. The filtered features then choose B, C and Δ. The next picture opens one channel.'} label={second ? 'One projection makes x, B, C, the gate z and the step delta in parallel. The causal convolution acts on x, B and C across earlier and current positions. Delta and the gate skip it.' : 'Two normalized features expand to four x features and four gate features. The causal depthwise convolution follows each x channel across earlier and current positions, then SiLU produces four u features. A learned projection selects write, read and step coefficients from those features. The gate features stay separate.'}>
    <Label x={12} y={22}>Normalized input; two features shown</Label>
    <Cells x={126} y={40} cell={48} values={[["f₀", "f₁"]]} role="input" />
    <Wire points={[[174, 88], [174, 120]]} /><Operation x={86} y={120} width={176} text="learned projection" />
    <Wire points={[[110, 152], [110, 190]]} /><Cells x={12} y={190} cell={38} values={second ? [["x₀", "x₁", "x₂", "x₃"], ["B₀", "B₁", "C₀", "C₁"]] : [["x₀", "x₁", "x₂", "x₃"]]} />
    <Wire points={[[238, 152], [238, 190]]} /><Cells x={196} y={190} cell={38} values={[["z₀", "z₁", "z₂", "z₃"]]} />
    <Label x={196} y={250}>gate z skips the</Label><Label x={196} y={270}>filter</Label>
    {second && <><Wire points={[[262, 136], [354, 136], [354, 313], [272, 313]]} /><Cells x={196} y={294} cell={38} values={[["Δ₀", "Δ₁"]]} /><Label x={196} y={354}>Δ skips it too</Label></>}
    <Wire points={[[line, second ? 266 : 228], [line, top]]} />
    {second && ['x₀', 'x₁', 'x₂', 'x₃', 'B₀', 'B₁', 'C₀', 'C₁'].map((name, i) => <Label key={name} x={30 + 36 * i} y={376} anchor="middle">{name}</Label>)}
    <Cells x={12} y={top} cell={cell} values={['t−2', 't−1', 't'].map(name => Array(channels).fill(name))} />
    <rect x={12} y={top} width={cell} height={3 * cell} fill="none" stroke="#dedede" strokeWidth="3" />
    {second ? <Label x={304} y={442}>time ↓</Label> : <><Label x={180} y={336}>time runs down,</Label><Label x={180} y={358}>one column per</Label><Label x={180} y={380}>channel</Label></>}
    <Wire points={[[line, top + 3 * cell], [line, conv]]} /><Operation x={12} y={conv} width={196} text="depthwise conv → SiLU" />
    <Wire points={[[line, conv + 32], [line, conv + 64]]} /><Cells x={12} y={conv + 64} cell={38} values={[["u₀", "u₁", "u₂", "u₃"]]} />
    {!second && <><Wire points={[[88, 554], [88, 586]]} /><Operation x={8} y={586} width={164} text="select B, C and Δ" />
      <Wire points={[[44, 618], [44, 660]]} /><Wire points={[[140, 618], [140, 660]]} /><Wire points={[[172, 602], [304, 602], [304, 660]]} />
      <Cells x={12} y={660} cell={32} values={[["B₀", "B₁"]]} /><Cells x={110} y={660} cell={32} values={[["Δ₀", "Δ₁", "Δ₂", "Δ₃"]]} /><Cells x={272} y={660} cell={32} values={[["C₀", "C₁"]]} />
      <Label x={12} y={722}>B and C are shared; Δ has one each.</Label></>}
    {second && <><Wire points={[[208, conv + 16], [272, conv + 16], [272, conv + 64]]} /><Cells x={196} y={conv + 64} cell={38} values={[["B₀", "B₁", "C₀", "C₁"]]} /><Label x={12} y={conv + 126}>features u</Label><Label x={196} y={conv + 126}>filtered B and C</Label></>}
  </Drawing>;
}
function Core({
  second = false
}) {
  const p = second ? 2 : 1,
    wide = 58 * p,
    old = second ? [['s₀₀', 's₀₁'], ['s₁₀', 's₁₁']] : [['h₀'], ['h₁']],
    current = second ? [["u₀", "u₁"]] : [["u"]];
  return <Drawing name={second ? 'mamba-two-core' : 'mamba-one-core'} height={1104} caption={`The kept memory and the new write add cell by cell into the new state. That state is saved for the next position; C reads it into ${p} feature${p > 1 ? 's' : ''}, and D adds the current input directly.`} label={`One ${second ? 'head' : 'channel'}. Delta and the learned rates A make the retention, which multiplies the old state. The selected write B, the current feature u and delta make the new write. Their sum is the new state. C reads it, and a separate D times u joins the returned output.`}>
    <Label x={12} y={22}>{second ? 'One head: 2 memory rows, 2 value columns' : 'One channel: two memory numbers'}</Label>
    <Label x={12} y={52}>step Δ</Label><Cells x={12} y={62} cell={48} values={[["Δ"]]} />
    <Label x={214} y={52} role="parameter">learned rates A</Label><Cells x={214} y={62} cell={48} values={second ? [["A"]] : [["A₀", "A₁"]]} role="parameter" />
    <Wire points={[[60, 86], [84, 86]]} /><Wire points={[[214, 86], [190, 86]]} /><Operation x={84} y={70} width={106} text="exp(Δ × A)" />
    <Wire points={[[137, 102], [137, 130]]} /><Cells x={second ? 113 : 89} y={130} cell={48} values={second ? [["a"]] : [["a₀", "a₁"]]} />
    <Label x={12} y={212} role="input">old state</Label><Cells x={12} y={222} cell={58} values={old} role="input" />
    <Wire points={[[12 + wide, 280], [153, 280]]} /><Wire points={[[137, 178], [137, 198], [178, 198], [178, 255]]} /><Value x={178} y={280} value="⊗" role="ink" />
    <Wire points={[[203, 280], [232, 280]]} /><Label x={232} y={212} role="computed">kept</Label><Cells x={232} y={222} cell={58} values={second ? [['as₀₀', 'as₀₁'], ['as₁₀', 'as₁₁']] : [['a₀h₀'], ['a₁h₁']]} />
    <Label x={12} y={394} role="computed">selected B</Label><Cells x={12} y={404} cell={48} values={[["B₀"], ["B₁"]]} />
    <Label x={232} y={418} role="input">current u</Label><Cells x={232} y={428} cell={48} values={current} role="input" />
    <Wire points={[[60, 452], [125, 452]]} /><Wire points={[[232, 452], [175, 452]]} /><Value x={150} y={452} value="⊗" role="ink" />
    <Wire points={[[150, 477], [150, 504]]} /><Operation x={108} y={504} width={84} text="× Δ" />
    <Wire points={[[12, 86], [4, 86], [4, 520], [108, 520]]} />
    <Wire points={[[150, 536], [150, 564]]} /><Label x={12} y={608} role="computed">new</Label><Label x={12} y={628} role="computed">write</Label><Cells x={150 - wide / 2} y={564} cell={58} values={second ? [['w₀₀', 'w₀₁'], ['w₁₀', 'w₁₁']] : [['w₀'], ['w₁']]} />
    <Wire points={[[232 + wide, 280], [355, 280], [355, 622], [295, 622]]} /><Wire points={[[150 + wide / 2, 622], [245, 622]]} /><Value x={270} y={622} value="⊕" role="ink" />
    <Wire points={[[270, 647], [270, 704]]} /><Label x={200} y={756} role="computed" anchor="end">new state, saved</Label><Cells x={270 - wide / 2} y={704} cell={58} values={second ? [['s′₀₀', 's′₀₁'], ['s′₁₀', 's′₁₁']] : [['h′₀'], ['h′₁']]} />
    <Wire points={[[270, 820], [270, 848]]} /><Operation x={216} y={848} width={108} text="C · state" />
    <Label x={60} y={832} role="computed">selected C</Label><Cells x={60} y={840} cell={48} values={[["C₀", "C₁"]]} /><Wire points={[[156, 864], [216, 864]]} />
    <Wire points={[[270, 880], [270, 921]]} /><Value x={270} y={946} value="⊕" role="ink" />
    <Label x={12} y={912} role="parameter">learned D</Label><Cells x={12} y={922} cell={48} values={[["D"]]} role="parameter" /><Wire points={[[60, 946], [96, 946]]} />
    <Operation x={96} y={930} width={90} text="D × u" /><Wire points={[[186, 946], [245, 946]]} />
    <Label x={12} y={1015} role="input">current u</Label><Cells x={108} y={986} cell={48} values={current} role="input" /><Wire points={[[132, 986], [132, 962]]} />
    <Wire points={[[270, 971], [270, 1048]]} /><Cells x={270 - 24 * p} y={1048} cell={48} values={second ? [["y₀", "y₁"]] : [["y"]]} /><Label x={208} y={1078} role="computed" anchor="end">returned y</Label>
  </Drawing>;
}
function Output({
  second = false
}) {
  return <Drawing name={second ? 'mamba-two-output' : 'mamba-one-output'} height={second ? 466 : 426} label={`The returned feature vector is separate from the saved state. An activated outside gate multiplies it cell by cell. ${second ? 'In this configuration, gating comes before RMS normalization.' : 'Mamba-1 has no output normalization here.'} The final projection restores the model width.`}>
    <Label x={12} y={22}>Returned features, not the saved state</Label>
    <Label x={12} y={52} role="computed">returned y</Label><Cells x={12} y={62} cell={38} values={[["y₀", "y₁", "y₂", "y₃"]]} />
    <Label x={196} y={52} role="computed">gate z</Label><Cells x={196} y={62} cell={38} values={[["z₀", "z₁", "z₂", "z₃"]]} />
    <Wire points={[[272, 100], [272, 126]]} /><Operation x={219} y={126} width={106} text="SiLU(z)" />
    <Wire points={[[88, 100], [88, 206], [155, 206]]} /><Wire points={[[272, 158], [272, 206], [205, 206]]} /><Value x={180} y={206} value="⊗" role="ink" />
    {second ? <><Wire points={[[180, 231], [180, 258]]} /><Operation x={119} y={258} width={122} text="RMSNorm" /><Wire points={[[180, 290], [180, 316]]} /></> : <Wire points={[[180, 231], [180, 276]]} />}
    <Operation x={112} y={second ? 316 : 276} width={136} text="project 4 → 2" /><Wire points={[[180, second ? 348 : 308], [180, second ? 374 : 334]]} /><Cells x={132} y={second ? 374 : 334} cell={48} values={[["δ₀", "δ₁"]]} />
    <Label x={12} y={second ? 454 : 414}>{second ? 'Gate first, then RMSNorm.' : 'The layer then adds its saved input.'}</Label>
  </Drawing>;
}
export function StateMambaOneDrawing() {
  return <><Front /><Core /><Output /></>;
}
export function StateMambaTwoDrawing() {
  return <><Front second /><Core second /><Output second /></>;
}
