import React, { useState } from 'react';
import { mm1State, mm1Survival } from '../../data/queueing-models.js';
import {
  Choice,
  Controls,
  Curve,
  Drawing,
  Figure,
  Legend,
  Plot,
  Range,
  Table,
  format,
  ink,
} from './QueueingReadingPrimitives.jsx';

export function ProbabilityBars({
  probabilities,
  tail,
  color = ink.amber,
  description = 'Stationary population probabilities',
  compare,
}) {
  const values = tail === undefined ? probabilities : [...probabilities, tail];
  const ticks = [...new Set([0, Math.floor((values.length - 1) / 2), values.length - 1])];
  const labels = tail === undefined ? {} : { [values.length - 1]: `≥${probabilities.length}` };
  return (
    <Plot
      description={description}
      xDomain={[-0.5, values.length - 0.5]}
      yDomain={[0, 1]}
      xLabel={tail === undefined ? 'population (jobs)' : 'population; final bar is tail'}
      yLabel="probability"
      xTicks={ticks}
      xTickLabels={labels}
      yTicks={[0, 0.5, 1]}
    >
      {({ x, y }) => (
        <>
          {values.map((p, n) => (
            <rect
              key={n}
              x={x(n - 0.35)}
              y={y(p)}
              width={x(n + (compare ? 0 : 0.35)) - x(n - 0.35)}
              height={y(0) - y(p)}
              fill={color}
              opacity={tail !== undefined && n === values.length - 1 ? 0.45 : 0.85}
              stroke={color}
            />
          ))}
          {compare?.map((p, n) => (
            <rect
              key={n}
              x={x(n)}
              y={y(p)}
              width={x(n + 0.35) - x(n)}
              height={y(0) - y(p)}
              fill={ink.cyan}
              opacity=".65"
              stroke={ink.cyan}
            />
          ))}
        </>
      )}
    </Plot>
  );
}

/*
 * Birth–death chain drawn as state circles joined by curved rate arrows:
 * upper solid arrows carry arrivals to the right, lower dashed cyan arrows
 * carry completions to the left. Optional parts: busy-worker squares under
 * each state, a dashed balance cut, a rejected-arrival loop at a full state
 * and ellipses for unbounded continuation.
 */
export function BirthDeathChain({
  labels,
  servers = 1,
  busy,
  arrival = () => 'λ',
  service,
  cut,
  cutLabels,
  leading = false,
  trailing = true,
  rejectAt,
  rejectLabel,
  minimum = 3,
  description,
}) {
  const showWorkers = Array.isArray(busy);
  const rejecting = rejectAt !== undefined;
  return (
    <Drawing
      description={description}
      height={(showWorkers ? 150 : 132) + (rejecting ? 14 : 0)}
      className="queue-chain"
    >
      {({ width, scale, id }) => {
        // Keep every state circle full size; drop outer states (never the cut
        // pair or a finite chain's states) when the width cannot hold them.
        const margin = 22 * scale;
        const rightMargin = rejecting ? 34 * scale : margin;
        const minimumGap = 64 * scale;
        let first = 0;
        let last = labels.length - 1;
        const slotCount = () => last - first + 1 + (leading ? 1 : 0) + (trailing ? 1 : 0);
        const fits = () => (slotCount() - 1) * minimumGap <= width - margin - rightMargin;
        let trimEnd = true;
        while (!fits() && trailing && last - first + 1 > minimum) {
          const canTrimStart = leading && (cut === undefined || first < cut);
          const canTrimEnd = cut === undefined || last > cut + 1;
          if (trimEnd && canTrimEnd) last -= 1;
          else if (canTrimStart) first += 1;
          else if (canTrimEnd) last -= 1;
          else break;
          trimEnd = !trimEnd;
        }
        const shown = labels.slice(first, last + 1);
        const local = (n) => n - first;
        const count = shown.length;
        const slots = slotCount();
        const usable = Math.max(width - margin - rightMargin, 1);
        const dx = Math.min(usable / Math.max(slots - 1, 1), 118 * scale);
        const start = margin + (usable - dx * (slots - 1)) / 2;
        const r = 16 * scale;
        const cy = (rejecting ? 84 : 70) * scale;
        const lift = Math.min(dx * 0.3, 24 * scale);
        const position = (slot) => start + slot * dx;
        const nodeX = (n) => position(n + (leading ? 1 : 0));
        const diagonal = r * 0.72;
        const lowerPeak = cy + (diagonal + r + 2 * lift) / 2;
        const upperPeak = cy - (diagonal + r + 2 * lift) / 2;
        const departure =
          service ||
          ((n) => {
            const active = busy?.[n + 1] ?? Math.min(n + 1, servers);
            return active === 1 ? 'μ' : `${active}μ`;
          });
        const arc = (x1, x2, upper) => {
          const sign = upper ? -1 : 1;
          const y0 = cy + sign * diagonal;
          const control = cy + sign * (r + 2 * lift);
          const from = upper ? x1 + diagonal : x2 - diagonal;
          const to = upper ? x2 - diagonal : x1 + diagonal;
          return {
            d: `M${from},${y0}Q${(x1 + x2) / 2},${control} ${to},${y0}`,
            peak: 0.5 * y0 + 0.5 * control,
          };
        };
        const marker = (name) => `url(#${id}-${name})`;
        const edge = (x1, x2, n, kind) => {
          const upper = kind === 'up';
          const shape = arc(x1, x2, upper);
          const highlighted = cut === n;
          const color = highlighted ? ink.amber : upper ? ink.pale : ink.cyan;
          const text = highlighted && cutLabels
            ? cutLabels[upper ? 0 : 1]
            : upper
              ? arrival(n)
              : departure(n);
          return (
            <g key={`${kind}-${n}`}>
              <path
                d={shape.d}
                fill="none"
                stroke={color}
                strokeWidth={(highlighted ? 2.4 : 1.7) * scale}
                strokeDasharray={upper ? undefined : `${5 * scale} ${3.5 * scale}`}
                markerEnd={marker(highlighted ? 'amber' : upper ? 'pale' : 'cyan')}
              />
              <text
                x={(x1 + x2) / 2}
                y={upper ? shape.peak - 6 * scale : shape.peak + 15 * scale}
                textAnchor="middle"
                style={{ fill: color }}
                stroke="#111"
                strokeWidth={4 * scale}
                paintOrder="stroke"
              >
                {text}
              </text>
            </g>
          );
        };
        const edges = [];
        const stub = 10 * scale;
        if (leading) {
          edges.push(edge(position(0) + stub, nodeX(0), first === 0 ? 'lead' : first - 1, 'up'));
          edges.push(edge(position(0) + stub, nodeX(0), first === 0 ? 'lead' : first - 1, 'down'));
        }
        for (let n = 0; n < count - 1; n += 1) {
          edges.push(edge(nodeX(n), nodeX(n + 1), n + first, 'up'));
          edges.push(edge(nodeX(n), nodeX(n + 1), n + first, 'down'));
        }
        if (trailing) {
          edges.push(edge(nodeX(count - 1), position(slots - 1) - stub, last, 'up'));
          edges.push(edge(nodeX(count - 1), position(slots - 1) - stub, last, 'down'));
        }
        const markerDef = (name, color) => (
          <marker
            key={name}
            id={`${id}-${name}`}
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth={7 * scale}
            markerHeight={7 * scale}
            markerUnits="userSpaceOnUse"
            orient="auto-start-reverse"
          >
            <path d="M0,0L10,5L0,10Z" fill={color} />
          </marker>
        );
        const cutX =
          cut !== undefined ? (nodeX(local(cut)) + nodeX(local(cut + 1))) / 2 : null;
        const rejectX = rejecting ? nodeX(local(rejectAt)) : null;
        return (
          <>
            <defs>
              {markerDef('pale', ink.pale)}
              {markerDef('cyan', ink.cyan)}
              {markerDef('amber', ink.amber)}
              {markerDef('rose', ink.rose)}
            </defs>
            {cutX !== null && (
              // The cut stops above and resumes below the upper flow label, so no stroke runs through it.
              <path
                d={`M${cutX},${8 * scale}V${upperPeak - 19 * scale}M${cutX},${upperPeak - 1 * scale}V${lowerPeak + 4 * scale}`}
                fill="none"
                stroke={ink.amber}
                strokeDasharray={`${3 * scale} ${3 * scale}`}
                opacity=".85"
              />
            )}
            {edges}
            {leading && (
              <text x={position(0)} y={cy + 5 * scale} textAnchor="middle">
                …
              </text>
            )}
            {trailing && (
              <text x={position(slots - 1)} y={cy + 5 * scale} textAnchor="middle">
                …
              </text>
            )}
            {shown.map((label, i) => {
              const n = i + first;
              const side = Math.min(9 * scale, (dx * 0.6) / servers);
              const gap = 3 * scale;
              const total = servers * side + (servers - 1) * gap;
              return (
                <g key={label}>
                  <circle
                    cx={nodeX(i)}
                    cy={cy}
                    r={r}
                    fill="#1d1d1b"
                    stroke={cut !== undefined && (n === cut || n === cut + 1) ? ink.amber : ink.pale}
                    strokeWidth={1.8 * scale}
                  />
                  <text x={nodeX(i)} y={cy + 4.2 * scale} textAnchor="middle">
                    {label}
                  </text>
                  {showWorkers &&
                    Array.from({ length: servers }, (_, worker) => (
                      <rect
                        key={worker}
                        x={nodeX(i) - total / 2 + worker * (side + gap)}
                        y={lowerPeak + 26 * scale}
                        width={side}
                        height={side}
                        fill={worker < busy[n] ? ink.pale : 'none'}
                        stroke={ink.pale}
                        strokeWidth={1.2 * scale}
                      />
                    ))}
                </g>
              );
            })}
            {rejectX !== null && (
              <g>
                <path
                  d={`M${rejectX - diagonal},${cy - diagonal}C${rejectX - r * 1.9},${cy - r * 3.3} ${rejectX + r * 1.9},${cy - r * 3.3} ${rejectX + diagonal},${cy - diagonal}`}
                  fill="none"
                  stroke={ink.rose}
                  strokeWidth={1.7 * scale}
                  strokeDasharray={`${1.5 * scale} ${3 * scale}`}
                  markerEnd={marker('rose')}
                />
                <text
                  x={Math.min(rejectX, width - 4 * scale - 3.4 * scale * (rejectLabel || 'λ rejected').length)}
                  y={cy - r * 3.3 - 4 * scale}
                  textAnchor="middle"
                  style={{ fill: ink.rose }}
                >
                  {rejectLabel || `${arrival(rejectAt)} rejected`}
                </text>
              </g>
            )}
          </>
        );
      }}
    </Drawing>
  );
}

function LoadLab() {
  const [arrival, setArrival] = useState(8);
  const state = mm1State(arrival, 10);
  const points = Array.from({ length: 96 }, (_, i) => [0.1 * i, 1 / (10 - 0.1 * i)]);
  return (
    <Figure
      id="Q14"
      caption="μ=10 jobs/s is fixed. At or beyond capacity the infinite-buffer stationary quantities are absent."
    >
      {state.stable ? (
        <ProbabilityBars probabilities={state.probabilities} tail={state.tail} />
      ) : (
        <p role="status">
          λ={arrival} ≥ μ=10: the stationary geometric law cannot normalize. Stationary L, W and Wq
          are unavailable.
        </p>
      )}
      <Plot
        description={`Mean total response for stable arrival rates. Current arrival rate ${arrival}.`}
        xDomain={[0, 11]}
        yDomain={[0, 2.2]}
        xLabel="arrival rate (jobs/s)"
        yLabel="mean total (s)"
        xTicks={[0, 5, 10]}
        yTicks={[0, 1, 2]}
      >
        {({ x, y, top, bottom }) => (
          <>
            <Curve points={points} x={x} y={y} />
            <line
              x1={x(10)}
              x2={x(10)}
              y1={top}
              y2={bottom}
              stroke={ink.rose}
              strokeDasharray="5 4"
            />
            {state.stable && (
              <circle
                cx={x(arrival)}
                cy={y(state.meanTotal)}
                r="5"
                fill={ink.amber}
                stroke="#fff"
              />
            )}
          </>
        )}
      </Plot>
      <p>
        The dashed capacity boundary is λ=10. The response grows without bound as λ approaches 10
        from below; the finite drawing ends at the largest offered stable setting 9.5.
      </p>
      <Controls onReset={() => setArrival(8)}>
        <Range
          label="Arrival rate λ"
          value={arrival}
          onChange={setArrival}
          min={0.5}
          max={11}
          step={0.5}
          unit="jobs/s"
        />
      </Controls>
      {state.stable && (
        <Table
          caption="Same stationary model"
          headers={['Load ρ', 'L (jobs)', 'Wq (s)', 'W (s)', 'tail P(N≥12)']}
          rows={[
            [
              format(state.rho),
              format(state.meanNumber),
              format(state.meanWait),
              format(state.meanTotal),
              format(state.tail),
            ],
          ]}
        />
      )}
    </Figure>
  );
}

function TailLab() {
  const [arrival, setArrival] = useState(0.9);
  const [percentile, setPercentile] = useState(0.99);
  const state = mm1State(arrival, 1, percentile);
  return (
    <Figure
      id="Q19"
      caption="Total duration is amber/solid; queue wait is cyan/dashed. The queue quantile uses its zero atom before any logarithm."
    >
      {[100, 10].map((max) => (
        <div key={max}>
          <p>{max === 100 ? 'Full overview: 0–100 s' : 'Magnified detail: 0–10 s'}</p>
          <Plot
            description={`Survival curves through ${max} seconds; total quantile ${state.totalQuantile} s, queue quantile ${state.waitQuantile} s.`}
            xDomain={[0, max]}
            yDomain={[0, 1]}
            xLabel="duration (s)"
            yLabel="strict survival"
            yTicks={[0, 0.5, 1]}
          >
            {({ x, y }) => (
              <>
                <Curve
                  points={Array.from({ length: 161 }, (_, i) => [
                    (max * i) / 160,
                    mm1Survival(arrival, 1, (max * i) / 160).total,
                  ])}
                  x={x}
                  y={y}
                />
                <Curve
                  points={Array.from({ length: 161 }, (_, i) => [
                    (max * i) / 160,
                    mm1Survival(arrival, 1, (max * i) / 160).queue,
                  ])}
                  x={x}
                  y={y}
                  color={ink.cyan}
                  dashed
                />
                <line
                  x1={x(0)}
                  x2={x(max)}
                  y1={y(1 - percentile)}
                  y2={y(1 - percentile)}
                  stroke={ink.pale}
                  strokeDasharray="2 4"
                />
                {[
                  [state.totalQuantile, ink.amber],
                  [state.waitQuantile, ink.cyan],
                ]
                  .filter(([q]) => q <= max)
                  .map(([q, color]) => (
                    <g key={color}>
                      <line
                        x1={x(q)}
                        x2={x(q)}
                        y1={y(0)}
                        y2={y(1 - percentile)}
                        stroke={color}
                        strokeDasharray="4 3"
                      />
                      <circle
                        cx={x(q)}
                        cy={y(q === 0 ? arrival : 1 - percentile)}
                        r="4"
                        fill={color}
                        stroke="#fff"
                      />
                    </g>
                  ))}
              </>
            )}
          </Plot>
        </div>
      ))}
      <Legend
        entries={[
          [`Total p${percentile * 100}: ${format(state.totalQuantile, 6)} s`, ink.amber, '━'],
          [`Queue p${percentile * 100}: ${format(state.waitQuantile, 6)} s`, ink.cyan, '┄'],
        ]}
      />
      <Controls
        onReset={() => {
          setArrival(0.9);
          setPercentile(0.99);
        }}
      >
        <Range
          label="Arrival rate λ"
          value={arrival}
          onChange={setArrival}
          min={0.1}
          max={0.95}
          step={0.05}
          unit="jobs/s"
        />
        <Choice
          label="Percentile p"
          value={String(percentile)}
          onChange={(value) => setPercentile(Number(value))}
          options={[0.5, 0.9, 0.95, 0.99].map((p) => [String(p), `${p * 100}%`])}
        />
      </Controls>
      <p>
        μ=1/s. Zero-wait mass: {format(1 - arrival)}.{' '}
        {state.waitQuantile === 0
          ? `p=${percentile} is inside this atom, so queue quantile is exactly 0 s.`
          : `The guide is survival 1−p=${format(1 - percentile)}.`}
      </p>
    </Figure>
  );
}

function TailSum() {
  const rho = 0.8;
  const widths = [1, 2, 3, 4].map((n) => (1 - rho) * rho ** n);
  const colors = [ink.amber, ink.cyan, ink.violet, ink.rose];
  return (
    <Figure
      id="Q15"
      caption="Each number and colour identifies the same n-column pieces before and after rearrangement. Row k contains one piece from every displayed n≥k column; its neutral hatch continues through all n≥5."
    >
      <Plot
        description="Columns n=1 through 4 have widths πₙ and heights n. Undisplayed columns contribute 2.94912 jobs to the expectation."
        xDomain={[0, 1]}
        yDomain={[0, 4]}
        xLabel="cumulative probability width"
        yLabel="population height"
        xTicks={[0, 0.5, 1]}
        yTicks={[0, 2, 4]}
      >
        {({ x, y }) =>
          widths.flatMap((w, i) => {
            const start = widths.slice(0, i).reduce((a, b) => a + b, 0);
            return Array.from({ length: i + 1 }, (_, k) => (
              <g key={`${i}-${k}`} data-tail-piece={`column-${i + 1}-unit-${k + 1}`}>
              <rect
                x={x(start)}
                y={y(k + 1)}
                width={x(start + w) - x(start)}
                height={y(k) - y(k + 1)}
                fill={colors[i]}
                fillOpacity=".65"
                stroke="#111"
              />
              <text x={x(start + w / 2)} y={(y(k) + y(k + 1)) / 2} textAnchor="middle" dominantBaseline="central">{i + 1}</text>
              </g>
            ));
          })
        }
      </Plot>
      <Legend entries={widths.map((w, i) => [`n=${i + 1}: width π${i + 1}=${format(w, 5)}`, colors[i], `${i + 1}`])} />
      <p>
        Displayed columns n=1,2,3,4. Remaining column contribution: ρ⁵(5+ρ/(1−ρ)) = 2.94912 jobs.
      </p>
      <Drawing
        description="Tail rows have widths .8,.64,.512,.4096; each contains .32768 from columns n≥5."
        height={280}
      >
        {({ width, scale, id }) => {
          const left = Math.min(55 * scale, width * 0.22),
            span = width - left - 17 * scale;
          return [1, 2, 3, 4].map((k, i) => (
            <g key={k}>
              <text x={0} y={(42 + 60 * i) * scale}>
                k={k}
              </text>
              {widths.slice(i).map((w, j) => {
                const n = i + j + 1;
                const start = widths.slice(i, i + j).reduce((a, b) => a + b, 0);
                return <g key={n} data-tail-piece={`row-${k}-column-${n}`}>
                  <rect x={left + span * start} y={(18 + 60 * i) * scale} width={span * w} height={38 * scale} fill={colors[n - 1]} fillOpacity=".65" stroke="#111" />
                  <text x={left + span * (start + w / 2)} y={(37 + 60 * i) * scale} textAnchor="middle" dominantBaseline="central">{n}</text>
                </g>;
              })}
              <rect x={left + span * (rho ** k - rho ** 5)} y={(18 + 60 * i) * scale} width={span * rho ** 5} height={38 * scale} fill={ink.muted} fillOpacity=".2" stroke={ink.muted} />
              <rect
                x={left + span * (rho ** k - rho ** 5)}
                y={(18 + 60 * i) * scale}
                width={span * rho ** 5}
                height={38 * scale}
                fill={`url(#${id}-hatch)`}
              />
              <text x={left} y={(73 + 60 * i) * scale}>
                {format(rho ** k)}
              </text>
            </g>
          ));
        }}
      </Drawing>
      <p>Rows k≥5 contribute ρ⁵/(1−ρ)=1.6384 jobs. All rows sum to E[N]=.8/.2=4 jobs.</p>
    </Figure>
  );
}

function MixtureBranches() {
  const branches = [
    [0, 0.1],
    [1, 0.09],
    [2, 0.081],
  ];
  return (
    <Drawing
      description="A geometric selection branches into one, two or three exponential stages. Branch thickness represents its probability; stage widths are schematic."
      height={320}
    >
      {({ width, scale }) => {
        const source = 18 * scale,
          stages = width * 0.4,
          end = width - 12 * scale;
        return (
          <>
            <line x1={source} x2={source} y1={38 * scale} y2={240 * scale} stroke={ink.pale} />
            {branches.map(([n, p], i) => {
              const y = (53 + i * 83) * scale,
                stageWidth = (end - stages) / (n + 1);
              return (
                <g key={n}>
                  <path
                    d={`M${source},${155 * scale}Q${width * 0.18},${y} ${stages - 9 * scale},${y}`}
                    fill="none"
                    stroke={ink.amber}
                    strokeWidth={p * 90 * scale}
                  />
                  {/* Weight label beside the branch end, on the side the curve does not arrive from. */}
                  <text x={stages - 12 * scale} y={y < 155 * scale ? y - (p * 45 + 6) * scale : y + (p * 45 + 16) * scale} textAnchor="end">
                    {format(p)}
                  </text>
                  {Array.from({ length: n + 1 }, (_, k) => (
                    <g key={k}>
                      <rect
                        x={stages + k * stageWidth}
                        y={y - 12 * scale}
                        width={stageWidth - 3 * scale}
                        height={24 * scale}
                        fill={k === n ? ink.amber : ink.cyan}
                        fillOpacity=".5"
                        stroke={k === n ? ink.amber : ink.cyan}
                      />
                      <text
                        x={stages + (k + 0.5) * stageWidth}
                        y={y + 4 * scale}
                        textAnchor="middle"
                      >
                        {k + 1}
                      </text>
                    </g>
                  ))}
                  <text x={stages} y={y + 32 * scale}>
                    n={n}: {n + 1} stage{n ? 's' : ''}
                  </text>
                </g>
              );
            })}
            <text x={source} y={292 * scale}>
              … further branches n=3,4,…
            </text>
          </>
        );
      }}
    </Drawing>
  );
}

function QueueWaitCdf() {
  return (
    <Plot
      description="Queue-wait CDF is zero to the left of zero, jumps to .1 at zero, then increases as 1 minus .9 exp(-.1t)."
      xDomain={[-2, 20]}
      yDomain={[0, 1]}
      xLabel="duration (s)"
      yLabel="CDF probability"
      xTicks={[0, 10, 20]}
      yTicks={[0, 0.5, 1]}
    >
      {({ x, y }) => (
        <>
          <path d={`M${x(-2)},${y(0)}H${x(0)}`} fill="none" stroke={ink.cyan} />
          <line x1={x(0)} x2={x(0)} y1={y(0)} y2={y(0.1)} stroke={ink.cyan} strokeDasharray="3 3" />
          <circle cx={x(0)} cy={y(0)} r="4" fill="#111" stroke={ink.cyan} />
          <Curve
            points={Array.from({ length: 81 }, (_, i) => [
              i / 4,
              1 - 0.9 * Math.exp((-0.1 * i) / 4),
            ])}
            x={x}
            y={y}
            color={ink.cyan}
          />
          <circle cx={x(0)} cy={y(0.1)} r="4" fill={ink.cyan} />
        </>
      )}
    </Plot>
  );
}

export function QueueingProbabilityFigure({ id }) {
  if (id === 'Q14') return <LoadLab />;
  if (id === 'Q19') return <TailLab />;
  if (id === 'Q15') return <TailSum />;
  if (id === 'Q12')
    return (
      <Figure
        id={id}
        caption="State n counts jobs. Every nonempty state has one busy worker and departure rate μ, even when jobs are waiting."
      >
        <BirthDeathChain
          labels={['0', '1', '2', '3']}
          busy={[0, 1, 1, 1]}
          description="M/M/1 birth–death chain. States 0, 1, 2, 3 and onward are circles. Upper arrows to the right carry arrival rate λ; lower dashed arrows to the left carry service rate μ. The square under each state is filled when the one worker is busy: empty at 0, filled from 1 onward."
        />
        <p>
          Upper arrows: an arrival moves n to n+1 at rate λ. Lower dashed arrows: the one busy
          worker moves n to n−1 at rate μ. The square under each state is the worker, filled when
          busy. State 0 has no lower arrow out of it, and larger populations continue with the same
          λ and μ.
        </p>
      </Figure>
    );
  if (id === 'Q13') {
    const s = mm1State(8, 10);
    return (
      <Figure
        id={id}
        caption="The last bucket aggregates all n≥12; it is not the probability of state 12 alone."
      >
        <BirthDeathChain
          labels={['n−1', 'n', 'n+1', 'n+2']}
          leading
          service={() => 'μ'}
          cut={1}
          cutLabels={['λπₙ', 'μπₙ₊₁']}
          description="Part of the M/M/1 chain around states n and n+1. A dashed amber vertical cut separates n from n+1. The only arrow crossing it to the right carries probability flow λπₙ; the only arrow crossing it to the left carries μπₙ₊₁."
        />
        <p>Exactly one arrow crosses the dashed cut in each direction, so stationary balance is λπₙ=μπₙ₊₁. At λ=8, μ=10 this gives πₙ₊₁=.8πₙ. Normalization gives π₀=.2.</p>
        <ProbabilityBars probabilities={s.probabilities} tail={s.tail} />
        <p>
          π₀=.2, π₁=.16, π₂=.128; tail mass .8¹²={format(s.tail, 6)}. Displayed masses and tail sum
          to 1.
        </p>
      </Figure>
    );
  }
  if (id === 'Q16')
    return (
      <Figure
        id={id}
        caption="Schematic stages count exponential clocks of rate μ; equal drawn widths are not equal realized seconds."
      >
        <Drawing
          height={295}
          description="Zero, one and two preceding jobs require one, two and three total exponential stages. Equal-sized blocks count stages, not elapsed seconds."
        >
          {({ width, scale }) => {
            // Narrow margins and gaps leave each stage block room for its whole label at large text.
            const left = 4 * scale,
              gap = 3 * scale,
              span = width - 8 * scale,
              stageWidth = span / 3;
            return [0, 1, 2].map((n) => (
              <g key={n}>
                <text x={left} y={(20 + 90 * n) * scale}>
                  {n} preceding job{n === 1 ? '' : 's'}
                </text>
                {Array.from({ length: n + 1 }, (_, k) => (
                  <g key={k}>
                    <rect
                      x={left + k * stageWidth}
                      y={(33 + 90 * n) * scale}
                      width={stageWidth - gap}
                      height={27 * scale}
                      fill={k === n ? ink.amber : ink.cyan}
                      fillOpacity=".4"
                      stroke={k === n ? ink.amber : ink.cyan}
                      strokeDasharray={k < n ? '4 3' : undefined}
                    />
                    <text
                      x={left + k * stageWidth + (stageWidth - gap) / 2}
                      y={(51 + 90 * n) * scale}
                      textAnchor="middle"
                    >
                      {k === n ? 'own' : k === 0 ? 'residual' : 'ahead'}
                    </text>
                  </g>
                ))}
                <text x={left} y={(80 + 90 * n) * scale}>
                  Queue: {n} stage{n === 1 ? '' : 's'}; total: {n + 1}
                </text>
              </g>
            ));
          }}
        </Drawing>
        <p>
          With n=0 the queue wait is exactly zero, a probability atom. The total still contains the
          job's own service stage.
        </p>
      </Figure>
    );
  if (id === 'Q17')
    return (
      <Figure
        id={id}
        caption="Geometric branch weights retain their original mass. The omitted branch is not renormalized away."
      >
        <MixtureBranches />
        <Legend
          entries={[
            ['preceding exponential stage', ink.cyan, '□'],
            ['own exponential stage', ink.amber, '■'],
          ]}
        />
        <Table
          caption="First total-survival branches at ρ=.9"
          headers={['n before arrival', 'weight', 'stages in total']}
          rows={[
            [0, 0.1, 1],
            [1, 0.09, 2],
            [2, 0.081, 3],
            ['3…80', '(1−ρ)ρⁿ=.1×.9ⁿ', 'n+1'],
            ['≥81', '.9⁸¹ omitted', 'unbounded'],
          ]}
        />
        <div className="queue-state-row">
          <span className="queue-stage">n=2 branch</span>
          <span>→</span>
          <span>e⁻ˣ(1 + x + x²/2)</span>
        </div>
        <Table
          caption="Mixture truncated after n=80: strict survival P(·>t)"
          headers={['t (s)', 'queue', 'total']}
          rows={[
            [0, '.899803373', '.999803373'],
            [1, '.814157049', '.904640791'],
            [4, '.603091414', '.670123419'],
          ]}
        />
        <p>
          Missing geometric mass 1.9662705047555332 × 10⁻⁴. The separate zero-wait atom has mass .1.
        </p>
      </Figure>
    );
  if (id === 'Q18')
    return (
      <Figure
        id={id}
        caption="A probability mass at zero and a positive-duration density have different units; their heights cannot be added."
      >
        <Plot
          description="A point mass .1 sits at duration zero."
          xDomain={[-0.25, 1]}
          yDomain={[0, 0.2]}
          xLabel="duration (s)"
          yLabel="atom probability"
          xTicks={[0, 1]}
          yTicks={[0, 0.1, 0.2]}
          height={180}
        >
          {({ x, y }) => (
            <>
              <line x1={x(0)} x2={x(0)} y1={y(0)} y2={y(0.1)} stroke={ink.cyan} strokeWidth="3" />
              <circle cx={x(0)} cy={y(0.1)} r="5" fill={ink.cyan} />
            </>
          )}
        </Plot>
        <Plot
          description="Positive queue-wait density .09 exp(-.1t), total area .9."
          xDomain={[0, 50]}
          yDomain={[0, 0.1]}
          xLabel="duration (s)"
          yLabel="density (1/s)"
          yTicks={[0, 0.05, 0.1]}
        >
          {({ x, y }) => (
            <Curve
              points={Array.from({ length: 101 }, (_, i) => [
                i / 2,
                0.09 * Math.exp((-0.1 * i) / 2),
              ])}
              x={x}
              y={y}
              color={ink.cyan}
              dashed
            />
          )}
        </Plot>
        <QueueWaitCdf />
        <p>
          Positive component mass .9, including the tail beyond 50 s. CDF at 0 jumps from 0 to .1;
          strict survival P(Tq&gt;0)=.9. Total duration has no zero atom.
        </p>
      </Figure>
    );
  throw new Error(`Unknown queue probability figure ${id}`);
}
