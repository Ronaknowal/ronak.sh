import { useState } from 'react';
import { allocation, allocationValues, exchange } from '../../data/test-time-compute-models.js';
import {
  Figure,
  Drawing,
  Controls,
  Range,
  Table,
  Status,
  Plot,
  T,
  Arrow,
  Cross,
  Path,
  colors,
  fmt,
  tw,
} from './TestTimeShared.jsx';

const muted = '#9aa1ad';

export function BudgetFrontier() {
  const [budget, setBudget] = useState(3),
    [overhead, setOverhead] = useState(0),
    value = allocation(budget, overhead);
  return (
    <Figure
      id="D17"
      caption="Constructed validation option values. The faint band is the feasible request work after overhead. The white-ringed point is the choice, using exact hundredths and lexicographic ties; these are not the GSM8K test results."
    >
      <Table
        headers={['Request', 'Option 0: work 0', 'Option 1: work 1', 'Option 2: work 2']}
        rows={allocationValues.map((values, i) => ['AB'[i], ...values.map((v) => fmt(v / 100))])}
      />
      <Plot
        xMax={4}
        yMax={2}
        xTicks={[0, 1, 2, 3, 4]}
        xLabel="Additional request work"
        yLabel="Expected correct answers across two requests"
        region={budget - overhead}
        series={[
          {
            name: 'Nine discrete option pairs',
            color: colors[0],
            points: value.points.map((p) => [p.work, p.value / 100]),
            selected: value.selected ? [value.points.indexOf(value.selected)] : [],
          },
        ]}
      />
      <Controls
        reset={() => {
          setBudget(3);
          setOverhead(0);
        }}
      >
        <Range label="Total work budget" value={budget} min={0} max={4} onChange={setBudget} />
        <Range label="Routing overhead" value={overhead} min={0} max={4} onChange={setOverhead} />
      </Controls>
      <Status>
        {value.selected
          ? `Chosen [${value.selected.choices.join(', ')}]: request work ${value.selected.work} + overhead ${overhead} ≤ budget ${budget}; expected correct ${fmt(value.selected.value / 100)}, mean ${fmt(value.selected.value / 200)}.`
          : `Infeasible: overhead ${overhead} exceeds budget ${budget}.`}
      </Status>
      <p>A separate nonconcave counterexample: each step costs one unit.</p>
      <Drawing
        label="Greedy spends one step on each request; the better path takes both steps on B"
        layout={(w, fs) => {
          const left = tw('0.9', fs) + 1 * fs,
            right = w - tw('B: 0, .2, .9', fs) - 1.2 * fs,
            top = 0.9 * fs,
            bottom = top + 9 * fs;
          return {
            left,
            right,
            top,
            bottom,
            x: (u) => left + 0.6 * fs + ((right - left - 1.2 * fs) * u) / 2,
            y: (v) => bottom - (9 * fs * v) / 0.9,
            height: bottom + 3.4 * fs,
          };
        }}
      >
        {({ fs, left, right, bottom, x, y }) => (
          <>
            <path d={`M${left} ${y(0.9) - 4}V${bottom}H${right}`} fill="none" stroke="#adb3bf" />
            {[0, 0.3, 0.6, 0.9].map((v) => (
              <T key={v} x={left - 0.45 * fs} y={y(v) + 0.35 * fs} anchor="end">
                {v}
              </T>
            ))}
            {[
              { name: 'A: 0, .3, .3', vals: [0, 0.3, 0.3], c: colors[0], dash: '6 5' },
              { name: 'B: 0, .2, .9', vals: [0, 0.2, 0.9], c: colors[1] },
            ].map((s) => (
              <g key={s.name}>
                <path
                  d={s.vals.map((v, u) => `${u ? 'L' : 'M'}${x(u)} ${y(v)}`).join('')}
                  fill="none"
                  stroke={s.c}
                  strokeWidth="2"
                  strokeDasharray={s.dash}
                />
                {s.vals.map((v, u) => (
                  <circle key={u} cx={x(u)} cy={y(v)} r={0.3 * fs} fill={s.c} />
                ))}
                <T x={x(2) + 0.8 * fs} y={y(s.vals[2]) + 0.35 * fs} fill={s.c}>
                  {s.name}
                </T>
              </g>
            ))}
            {[0, 1, 2].map((u) => (
              <T key={u} x={x(u)} y={bottom + 1.3 * fs} anchor="middle">
                {u}
              </T>
            ))}
            <T x={(left + right) / 2} y={bottom + 2.9 * fs} anchor="middle">
              Units spent on the request
            </T>
          </>
        )}
      </Drawing>
      <p>
        Greedy takes A&apos;s .3 then B&apos;s .2, totaling .5. Exact allocation spends both units on B,
        totaling .9. The second B increment requires its first.
      </p>
    </Figure>
  );
}
function Box({ x, y, w, h, lines, fs, stroke = '#c6cbd6', dash }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#101216" stroke={stroke} strokeDasharray={dash} />
      {lines.map((l, i) => (
        <T key={l} x={x + 0.6 * fs} y={y + h / 2 + 0.36 * fs + (i - (lines.length - 1) / 2) * 1.3 * fs}>
          {l}
        </T>
      ))}
    </g>
  );
}
export function AllocationInformation() {
  return (
    <Figure
      id="D18"
      caption="Proposed evaluation architecture. Solid arrows carry information available before an answer is returned; the dashed amber arrow carries test labels to evaluation only. Gold labels never enter the live router or selector."
    >
      <Drawing
        label="Validation data freezes a policy; live prompts pass through the policy before test-label evaluation"
        layout={(w, fs) => {
          const lw = tw('Generate, then select', fs) + 1.4 * fs,
            rw = tw('test labels', fs) + 1.4 * fs,
            rx = w - rw,
            bh = 2.2 * fs,
            pitch = 5 * fs,
            rowY = (i) => 0.3 * fs + i * pitch;
          return { lw, rw, rx, bh, rowY, height: rowY(3) + bh + 1.8 * fs };
        }}
      >
        {({ fs, lw, rw, rx, bh, rowY }) => {
          const ax = 1.2 * fs,
            mid = (i) => rowY(i) + bh / 2;
          return (
            <>
              <Box x={0} y={rowY(0)} w={lw} h={bh} lines={['Validation set']} fs={fs} stroke={colors[0]} />
              <Arrow x1={ax} y1={rowY(0) + bh} x2={ax} y2={rowY(1)} color={colors[0]} />
              <T x={ax + 0.8 * fs} y={rowY(0) + bh + 1.75 * fs} fill={colors[0]}>
                estimate, then freeze
              </T>
              <Box x={0} y={rowY(1)} w={lw} h={bh} lines={['Router (frozen)']} fs={fs} />
              <Box x={rx} y={rowY(1)} w={rw} h={bh} lines={['Live prompts']} fs={fs} stroke={colors[1]} />
              <Arrow x1={rx} y1={mid(1)} x2={lw} y2={mid(1)} color={colors[1]} />
              <Arrow x1={ax} y1={rowY(1) + bh} x2={ax} y2={rowY(2)} color={colors[1]} />
              <T x={ax + 0.8 * fs} y={rowY(1) + bh + 1.75 * fs} fill={colors[1]}>
                generate, then select
              </T>
              <Box x={0} y={rowY(2)} w={lw} h={bh} lines={['Returned answer']} fs={fs} />
              <Arrow x1={ax} y1={rowY(2) + bh} x2={ax} y2={rowY(3)} color="#e2e5ec" />
              <Box x={0} y={rowY(3)} w={lw} h={bh} lines={['Evaluation']} fs={fs} stroke="#eee" />
              <Box
                x={rx}
                y={rowY(3) - 0.6 * fs}
                w={rw}
                h={bh + 1.2 * fs}
                lines={['Untouched', 'test labels']}
                fs={fs}
                stroke={colors[2]}
                dash="5 4"
              />
              <Arrow x1={rx} y1={mid(3)} x2={lw} y2={mid(3)} color={colors[2]} dash="5 4" />
              <path
                d={`M${rx + 0.9 * fs} ${rowY(3) - 0.6 * fs}V${mid(2)}`}
                stroke="#8a919f"
                strokeDasharray="3 4"
              />
              <Cross x={rx + 0.9 * fs} y={mid(2)} size={0.45 * fs} />
              <T x={rx + 1.9 * fs} y={mid(2) + 0.36 * fs} fill="#f498ba">
                blocked
              </T>
            </>
          );
        }}
      </Drawing>
      <p>Test labels have no path to the router or the selector: the only arrow they feed ends at evaluation.</p>
    </Figure>
  );
}
export function AmortizedWork() {
  const [y, setY] = useState(10),
    [m, setM] = useState(2),
    value = exchange(y, m);
  const bars = [
    { label: 'Larger model', train: 100 * m, infer: m * y },
    { label: 'Smaller model', train: 100, infer: value.inference },
  ];
  return (
    <Figure
      id="D19"
      caption="Blue = training work; amber = inference work. Equal total work is an accounting constraint, not an equal-quality claim. X is fixed at 100 work units."
    >
      <Drawing
        label="Equal total work divided between larger-model training and smaller-model inference"
        layout={(w, fs) => {
          const bw = w - 0.4 * fs,
            row = 5.4 * fs;
          return { bw, row, px: (n) => (bw * n) / value.total, height: 2 * row + 3 * fs };
        }}
      >
        {({ fs, bw, row, px }) => (
          <>
            {bars.map((r, i) => {
              const y0 = i * row;
              return (
                <g key={r.label}>
                  <T x={0} y={y0 + 1.1 * fs}>
                    {r.label}
                  </T>
                  <rect x={0} y={y0 + 1.6 * fs} width={px(r.train)} height={1.5 * fs} fill={colors[0]} fillOpacity=".45" />
                  <rect
                    x={px(r.train)}
                    y={y0 + 1.6 * fs}
                    width={px(r.infer)}
                    height={1.5 * fs}
                    fill={colors[2]}
                    fillOpacity=".45"
                  />
                  <T x={0} y={y0 + 4.4 * fs} fill={muted}>
                    training {fmt(r.train)} + inference {fmt(r.infer)}
                  </T>
                </g>
              );
            })}
            <path d={`M0 ${2 * row + 0.2 * fs}H${bw}`} stroke="#aeb5c4" />
            <T x={0} y={2 * row + 1.7 * fs}>
              0
            </T>
            <T x={bw} y={2 * row + 1.7 * fs} anchor="end">
              {fmt(value.total)} work units
            </T>
          </>
        )}
      </Drawing>
      <Controls
        reset={() => {
          setY(10);
          setM(2);
        }}
      >
        <Range
          label="Baseline inference work Y"
          value={y}
          min={10}
          max={100}
          step={10}
          onChange={setY}
        />
        <Range
          label="Larger-model work multiplier M"
          value={m}
          min={1}
          max={4}
          step={0.5}
          onChange={setM}
        />
      </Controls>
      <Status>
        Available inference multiplier a = {fmt(value.multiplier)}. Both totals = {fmt(value.total)}{' '}
        work units.
      </Status>
    </Figure>
  );
}
const cell = (...lines) =>
  lines.map((l, i) => (
    <span key={i} className="ttc-field-line">
      {l}
    </span>
  ));
export function ProviderFields() {
  return (
    <Figure
      id="D20"
      caption="Request fields this lesson's client would send (nothing was sent) and a constructed accounting example. These fields do not establish that a selected model supports the same options or that a request was executed."
    >
      <Table
        headers={['Provider', 'Request fields → purpose', 'Response fields to keep']}
        rows={[
          [
            'OpenAI',
            cell(
              <>
                <Path>reasoning.effort</Path> → effort hint
              </>,
              <>
                <Path>max_output_tokens</Path> → output cap
              </>,
            ),
            cell(
              <>
                <Path>status</Path>, <Path>incomplete_details</Path>
              </>,
              <Path>usage.output_tokens</Path>,
              <Path>usage.output_tokens_details.reasoning_tokens</Path>,
            ),
          ],
          [
            'Claude',
            cell(
              <>
                <Path>thinking.type</Path>: adaptive, with <Path>output_config.effort</Path>
              </>,
              <>
                or manual <Path>thinking.budget_tokens</Path>
              </>,
            ),
            cell(
              <Path>stop_reason</Path>,
              <>
                <Path>usage.input_tokens</Path>, <Path>usage.output_tokens</Path>
              </>,
            ),
          ],
          [
            'DeepSeek',
            cell(
              <>
                <Path>thinking.type</Path> → thinking mode
              </>,
            ),
            cell(
              <Path>choices[].message.reasoning_content</Path>,
              <>
                <Path>finish_reason</Path>, <Path>usage</Path>
              </>,
            ),
          ],
        ]}
      />
      <Drawing
        label="Output accounting 100 includes 70 reasoning tokens and 30 other accounted tokens"
        layout={(w, fs) => ({ bw: w - 0.4 * fs, height: 7.6 * fs })}
      >
        {({ fs, bw }) => (
          <>
            <path d={`M0 ${2.4 * fs}V${1.9 * fs}H${bw}V${2.4 * fs}`} stroke="#d0d5df" fill="none" />
            <T x={bw / 2} y={1.3 * fs} anchor="middle">
              100 output tokens
            </T>
            <rect x={0} y={3 * fs} width={0.7 * bw} height={1.6 * fs} fill={colors[1]} fillOpacity=".45" />
            <rect x={0.7 * bw} y={3 * fs} width={0.3 * bw} height={1.6 * fs} fill="#8a919f" fillOpacity=".3" />
            <T x={0} y={6 * fs}>
              70 reasoning
            </T>
            <T x={bw} y={6 * fs} anchor="end">
              30 other accounting
            </T>
          </>
        )}
      </Drawing>
      <p>The remainder is not a verified count of visible-text tokens.</p>
    </Figure>
  );
}
