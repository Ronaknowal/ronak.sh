import { useState } from 'react';
import {
  activationKernel, bilevelDerivatives, candidateSeries, declaredSpace, hyperbandBrackets, networkBlocks,
  samplingMeasure,
} from '../../data/automl-models.js';
import {
  foldRows, roles, sourceRows,
} from '../../data/automl-data.js';
import {
  Arrow, Axes, Box, Canvas, Choice, Key, Label, Table, clampX, fixed, ink, round, textWidth, wrapWords,
} from './AutomlShared.jsx';
import './automl-labs.css';

/** Inline figures for the AutoML & NAS lesson.
 *
 * Every number, coordinate and drawn edge comes from automl-models.js or from
 * the banknote study in automl-data.js, except where a caption says the values
 * are constructed for the drawing. */

const role = name => roles.find(entry => entry.role === name);
const development = role('development');
const inspectionRole = role('inspection');
const reservedRole = role('reserved');

/** Readable candidate names, in registry order, for drawings and tables. */
export const candidateNames = [
  'logistic, raw, C 0.1', 'logistic, raw, C 1', 'logistic, scaled, C 0.1', 'logistic, scaled, C 1',
  'tree, depth 2', 'tree, depth 5', 'neighbors, k 3', 'neighbors, k 9',
  'network (8)', 'network (16)', 'network (8, 8)',
];

/* ================================================ §1 · the evidence loop */

export function EvidenceLoopFigure() {
  const stages = [
    { id: 'proposer', text: 'Propose a configuration', colour: ink.blue },
    { id: 'fit', text: "Fit the whole pipeline, scaler and model, on one fold's fitting rows", colour: ink.blue },
    { id: 'score', text: "Score that fold's validation rows", colour: ink.blue },
    { id: 'history', text: 'Search history: one accuracy per fold and candidate', colour: ink.blue },
    { id: 'refit', text: `Refit the selected configuration on all ${development.rows} development rows`, colour: ink.cyan },
    { id: 'inspect', text: `Inspection comparison: ${inspectionRole.rows} rows, used once`, colour: ink.violet },
    { id: 'reserved', text: `Reserved: ${reservedRole.rows} rows, no arrow in or out`, colour: ink.peach, dash: '6 4' },
  ];
  const layout = (W, fs) => {
    const gutter = 2.6 * fs;
    const x0 = gutter + 0.4 * fs;
    const bw = Math.min(W - x0 - 0.6 * fs - 2, 30 * fs);
    const lineH = 1.3 * fs;
    let y = 2.2 * fs;
    const gap = 2.4 * fs;
    const boxes = stages.map((stage, index) => {
      const lines = wrapWords(stage.text, bw - 1.2 * fs, fs);
      const h = lines.length * lineH + 0.9 * fs;
      if (index === 4) y += 0.6 * fs;
      if (index === 6) y += 0.4 * fs;
      const box = { ...stage, x: x0, y, w: bw, h, lines };
      y += h + gap;
      return box;
    });
    return { boxes, gutter, x0, bw, height: y - gap + 0.6 * fs };
  };
  const describe = `A vertical flow. Inside a dashed frame labelled selection loop: propose a configuration, fit the whole pipeline on one fold's fitting rows, score that fold's validation rows, and the search history. A dashed amber arrow returns from the search history to the proposer. Below the frame, a solid arrow carries the fixed selection to a refit on all ${development.rows} development rows, which feeds the inspection comparison on ${inspectionRole.rows} rows, used once. The reserved ${reservedRole.rows} rows sit at the bottom with no arrow in or out.`;
  return <figure className="am-figure">
    <Canvas label={describe} maxWidth={620} height={(W, fs) => layout(W, fs).height}>{({ width: W, fs }) => {
      const { boxes, x0, bw } = layout(W, fs);
      const [proposer, , , history, refit, inspect] = boxes;
      const frameTop = proposer.y - 0.6 * fs;
      const frameBottom = history.y + history.h + 0.6 * fs;
      const laneX = 0.9 * fs;
      const cx = x0 + bw / 2;
      return <>
        <rect x={0.3 * fs} y={frameTop} width={x0 + bw + 0.5 * fs - 0.3 * fs} height={frameBottom - frameTop}
          rx="6" fill="none" stroke={ink.faint} strokeWidth="1.2" strokeDasharray="5 4" />
        <Label x={0.3 * fs} y={frameTop - 0.45 * fs} fill={ink.neutral}>selection loop</Label>
        {boxes.map(box => <Box key={box.id} x={box.x} y={box.y} w={box.w} h={box.h} lines={box.lines} fs={fs}
          stroke={box.colour} dash={box.dash} />)}
        {[0, 1, 2].map(index => <Arrow key={index} x1={cx} y1={boxes[index].y + boxes[index].h + 2}
          x2={cx} y2={boxes[index + 1].y - 2} colour={ink.blue} />)}
        {/* the arrow that closes the loop: history → proposer */}
        <path d={`M${x0 - 2},${history.y + history.h / 2} L${laneX},${history.y + history.h / 2} L${laneX},${proposer.y + proposer.h / 2} L${x0 - 11},${proposer.y + proposer.h / 2}`}
          fill="none" stroke={ink.amber} strokeWidth="2.2" strokeDasharray="6 4" />
        <Arrow x1={x0 - 12} y1={proposer.y + proposer.h / 2} x2={x0 - 2} y2={proposer.y + proposer.h / 2} colour={ink.amber} width={2.2} />
        <Arrow x1={cx} y1={history.y + history.h + 2} x2={cx} y2={refit.y - 2} colour={ink.cyan} />
        <Label x={cx + 0.7 * fs} y={(history.y + history.h + refit.y) / 2 + 0.35 * fs} fill={ink.cyan}>selection fixed</Label>
        <Arrow x1={cx} y1={refit.y + refit.h + 2} x2={cx} y2={inspect.y - 2} colour={ink.violet} />
      </>;
    }}</Canvas>
    <Key items={[
      { name: 'selection: may change the next proposal', colour: ink.blue },
      { name: 'scores returning to the proposer', colour: ink.amber, dash: '6 4' },
      { name: 'refit after selection', colour: ink.cyan },
      { name: 'inspection, once', colour: ink.violet },
      { name: 'reserved, untouched', colour: ink.peach, dash: '6 4' },
    ]} />
  </figure>;
}

/* ================================================ §2 · two sampling rules */

const familyInk = { logistic: ink.blue, tree: ink.cyan, neighbors: ink.violet, mlp: ink.peach };
const familyShort = { logistic: 'logistic', tree: 'tree', neighbors: 'neighbors', mlp: 'network' };

export function SamplingFigure() {
  const rules = [
    ['family-uniform', 'Choose a family, then one of its settings'],
    ['configuration-uniform', 'Choose one of the 11 configurations'],
  ];
  const measures = rules.map(([rule]) => samplingMeasure(declaredSpace, rule));
  const describe = rules.map(([, title], index) => `${title}: ${measures[index].bands.map(band => `${familyShort[band.family]} ${band.fraction}`).join(', ')}`).join('. ');
  const layout = (W, fs) => {
    const titles = rules.map(([, title]) => wrapWords(title, W - 4, fs));
    let y = 0;
    const rows = titles.map(lines => {
      const top = y + lines.length * 1.3 * fs;
      y = top + 0.4 * fs + 2 * fs + 1.2 * fs;
      return { lines, titleY: top - (lines.length - 1) * 1.3 * fs - 0.3 * fs, barY: top + 0.4 * fs };
    });
    return { rows, height: y };
  };
  return <figure className="am-figure">
    <Canvas label={describe} maxWidth={720} height={(W, fs) => layout(W, fs).height}>{({ width: W, fs }) => {
      const { rows } = layout(W, fs);
      return rows.map((row, r) => {
        let cursor = 1;
        return <g key={r}>
          {row.lines.map((line, index) => <Label key={index} x={1} y={row.titleY + index * 1.3 * fs} fill={ink.text}>{line}</Label>)}
          {measures[r].bands.map(band => {
            const w = band.probability * (W - 2);
            const x = cursor;
            cursor += w;
            const colour = familyInk[band.family];
            return <g key={band.family}>
              <rect x={x} y={row.barY} width={Math.max(w - 2, 1)} height={2 * fs} fill="none" stroke={colour} strokeWidth="2" />
              <Label x={x + w / 2 - 1} y={row.barY + 1.35 * fs} anchor="middle" fill={colour}>{band.fraction}</Label>
            </g>;
          })}
        </g>;
      });
    }}</Canvas>
    <Key items={Object.entries(familyInk).map(([family, colour]) => ({ name: familyShort[family], colour, line: false, mark: 'block' }))} />
  </figure>;
}

/* ================================================ §3 · Hyperband's brackets */

export function HyperbandFigure() {
  const hb = hyperbandBrackets(9, 3);
  const resources = [1, 3, 9];
  const describe = `Three columns, one per bracket. ${hb.brackets.map(bracket => `Bracket s = ${bracket.bracket}: ${bracket.stages.map(stage => `${stage.candidates} candidate${stage.candidates === 1 ? '' : 's'} at ${stage.resource} unit${stage.resource === 1 ? '' : 's'}`).join(', then ')}; restart work ${bracket.restartWork}.`).join(' ')} Total ${hb.totalRestartWork}.`;
  const geometry = (W, fs) => {
    const gutter = textWidth('9 units', fs) + 6;
    const cw = (W - gutter) / hb.brackets.length;
    const r = Math.max(4, Math.min(0.32 * fs, cw / 14));
    const pitch = 2.7 * r;
    const clusterH = 3 * pitch;
    const headerH = 1.8 * fs;
    const rowH = Math.max(clusterH + 1.4 * fs, 2.6 * fs);
    const rowY = index => headerH + index * rowH;
    return { gutter, cw, r, pitch, clusterH, headerH, rowH, rowY, height: headerH + 3 * rowH + 2.2 * fs };
  };
  return <figure className="am-figure">
    <Canvas label={describe} maxWidth={640} height={(W, fs) => geometry(W, fs).height}>{({ width: W, fs }) => {
      const g = geometry(W, fs);
      const clusterAt = (cx, cy, count, colour) => {
        const cols = Math.min(3, count);
        const rowsNeeded = Math.ceil(count / 3);
        const w = (cols - 1) * g.pitch;
        const h = (rowsNeeded - 1) * g.pitch;
        return Array.from({ length: count }, (_, index) => {
          const col = index % 3;
          const row = Math.floor(index / 3);
          return <circle key={index} cx={cx - w / 2 + col * g.pitch} cy={cy - h / 2 + row * g.pitch} r={g.r} fill={colour} />;
        });
      };
      return <>
        {resources.map((resource, index) => <Label key={resource} x={2} y={g.rowY(index) + g.rowH / 2 + 0.35 * fs} fill={ink.neutral}>
          {`${resource} unit${resource === 1 ? '' : 's'}`}</Label>)}
        {hb.brackets.map((bracket, column) => {
          const cx = g.gutter + (column + 0.5) * g.cw;
          const stages = bracket.stages.map(stage => ({ ...stage, row: resources.indexOf(stage.resource) }));
          return <g key={bracket.bracket}>
            {column > 0 && <line x1={g.gutter + column * g.cw} x2={g.gutter + column * g.cw} y1={0.4 * fs} y2={g.rowY(3)} stroke={ink.guide} strokeWidth="1" />}
            <Label x={cx} y={1.1 * fs} anchor="middle" fill={ink.text}>{`s = ${bracket.bracket}`}</Label>
            {stages.map((stage, index) => {
              const cy = g.rowY(stage.row) + g.rowH / 2 - 0.2 * fs;
              const last = index === stages.length - 1;
              const colour = last ? ink.amber : ink.blue;
              const countX = cx + 1.1 * g.pitch + g.r + 4;
              return <g key={stage.resource}>
                {clusterAt(cx - 0.35 * fs, cy, stage.candidates, colour)}
                <Label x={countX} y={cy + 0.35 * fs} fill={colour}>{stage.candidates}</Label>
                {!last && <Arrow x1={cx - 0.35 * fs} y1={cy + g.clusterH / 2 + 2}
                  x2={cx - 0.35 * fs} y2={g.rowY(stages[index + 1].row) + g.rowH / 2 - 0.2 * fs - g.clusterH / 2 - 2} colour={ink.neutral} width={1.4} head={7} />}
              </g>;
            })}
            <Label x={cx} y={g.rowY(3) + 1.5 * fs} anchor="middle" fill={ink.text}>{`work ${bracket.restartWork}`}</Label>
          </g>;
        })}
      </>;
    }}</Canvas>
    <Key items={[
      { name: 'candidates evaluated at that resource', colour: ink.blue, line: false, mark: 'dot' },
      { name: 'the bracket’s final survivors', colour: ink.amber, line: false, mark: 'dot' },
    ]} />
  </figure>;
}

/* ================================================ §4 · the three architectures */

const ARCHITECTURES = [
  { id: 'w8', label: '4 → 8 → 1', widths: [8] },
  { id: 'w16', label: '4 → 16 → 1', widths: [16] },
  { id: 'w88', label: '4 → 8 → 8 → 1', widths: [8, 8] },
];

export function ArchitectureFigure() {
  const [selected, setSelected] = useState('w8');
  const chosen = ARCHITECTURES.find(entry => entry.id === selected);
  const model = networkBlocks(4, chosen.widths, 1);
  const sizes = model.sizes;
  const tallest = Math.max(...sizes) + 1;
  const describe = `Units drawn as circles in columns: ${sizes.join(', ')}. Each column except the output has a square constant-one unit that carries the next layer's biases. Every unit connects to every unit of the next column. ${model.blocks.map((block, index) => `W${index + 1}: ${block.equation}`).join('; ')}. Total ${model.total} parameters.`;
  const geometry = (W, fs) => {
    const r = Math.max(4.5, Math.min(0.42 * fs, 9));
    const pitch = 2.5 * r;
    const top = 3.3 * fs;
    const columnH = tallest * pitch;
    const blockY = top + columnH + 1.2 * fs;
    const eqTop = blockY + 1.4 * fs;
    return { r, pitch, top, columnH, blockY, eqTop, height: eqTop + (model.blocks.length + 1) * 1.45 * fs + 0.4 * fs };
  };
  return <figure className="am-figure">
    <Canvas label={describe} maxWidth={640} height={(W, fs) => geometry(W, fs).height}>{({ width: W, fs }) => {
      const g = geometry(W, fs);
      const margin = textWidth('sigmoid', fs) / 2 + 4;
      const colX = index => margin + (W - 2 * margin) * index / (sizes.length - 1);
      const unitY = (count, index) => g.top + (g.columnH - count * g.pitch) / 2 + (index + 0.5) * g.pitch;
      const columns = sizes.map((size, column) => {
        const hasBias = column < sizes.length - 1;
        const total = size + (hasBias ? 1 : 0);
        return {
          units: Array.from({ length: size }, (_, index) => ({ x: colX(column), y: unitY(total, index) })),
          bias: hasBias ? { x: colX(column), y: unitY(total, size) } : null,
        };
      });
      return <>
        {model.blocks.map((block, index) => {
          const from = columns[index];
          const to = columns[index + 1];
          const sources = [...from.units, from.bias];
          return <g key={index}>
            {sources.flatMap((source, s) => to.units.map((target, t) => <line key={`${s}-${t}`}
              x1={source.x} y1={source.y} x2={target.x} y2={target.y}
              stroke={s === sources.length - 1 ? ink.peach : ink.faint} strokeOpacity={s === sources.length - 1 ? 0.6 : 0.55} strokeWidth="0.9" />))}
          </g>;
        })}
        {columns.map((column, index) => <g key={index}>
          {column.units.map((unit, u) => <circle key={u} cx={unit.x} cy={unit.y} r={g.r}
            fill={ink.ground} stroke={index === 0 ? ink.blue : index === sizes.length - 1 ? ink.violet : ink.amber} strokeWidth="1.8" />)}
          {column.bias && <rect x={column.bias.x - g.r} y={column.bias.y - g.r} width={2 * g.r} height={2 * g.r}
            fill={ink.ground} stroke={ink.peach} strokeWidth="1.8" />}
          <Label x={clampX(colX(index), textWidth('sigmoid', fs), W)} y={1.1 * fs} anchor="middle" fill={ink.text}>{sizes[index]}</Label>
          <Label x={clampX(colX(index), textWidth('sigmoid', fs), W)} y={2.5 * fs} anchor="middle" fill={ink.neutral}>
            {index === 0 ? 'input' : index === sizes.length - 1 ? 'sigmoid' : 'tanh'}</Label>
        </g>)}
        {model.blocks.map((block, index) => <Label key={index} x={(colX(index) + colX(index + 1)) / 2} y={g.blockY + 0.35 * fs}
          anchor="middle" fill={ink.amber}>{`W${index + 1}`}</Label>)}
        {model.blocks.map((block, index) => <Label key={`e${index}`} x={2} y={g.eqTop + index * 1.45 * fs + fs} fill={ink.text}>
          {`W${index + 1}  ${block.equation}`}</Label>)}
        <Label x={2} y={g.eqTop + model.blocks.length * 1.45 * fs + fs} fill={ink.amber} weight="600">{`total ${model.total} parameters`}</Label>
      </>;
    }}</Canvas>
    <div className="am-controls">
      <Choice label="Architecture" value={selected} onChange={setSelected}
        options={ARCHITECTURES.map(entry => [entry.id, entry.label])} />
    </div>
    <Key items={[
      { name: 'input unit', colour: ink.blue, line: false, mark: 'ring' },
      { name: 'hidden tanh unit', colour: ink.amber, line: false, mark: 'ring' },
      { name: 'output sigmoid unit', colour: ink.violet, line: false, mark: 'ring' },
      { name: 'constant 1 carrying the biases', colour: ink.peach, line: false, mark: 'square' },
    ]} />
    <p className="am-readout" aria-live="polite">
      {chosen.label}: {model.blocks.map((block, index) => `W${index + 1} holds ${block.weights} weights and ${block.biases} bias${block.biases === 1 ? '' : 'es'}`).join('; ')}, {model.total} parameters in all.
    </p>
  </figure>;
}

/* ================================================ §4 · shape rules for two branches */

function Slab({ x, y, cells, rows = 3, c, colours }) {
  return <g>
    {Array.from({ length: rows }, (_, row) => Array.from({ length: cells }, (_, col) => <rect key={`${row}-${col}`}
      x={x + col * c} y={y + row * c} width={c - 1.5} height={c - 1.5}
      fill="none" stroke={typeof colours === 'function' ? colours(col) : colours} strokeWidth="1.4" />))}
  </g>;
}

export function ShapeFigure() {
  const cellSize = (W, fs) => Math.max(7, Math.min(1.05 * fs, (W - 6) / 20.5));
  const panels = [
    {
      id: 'add', title: 'Add entrywise: invalid',
      describe: 'Two slabs with three example rows each: B by 8 on top of B by 12, aligned at the left. Four columns of the wider slab have no partner, so entrywise addition is undefined.',
      height: (W, fs) => { const c = cellSize(W, fs); return 1.6 * fs + 3 * c + 0.8 * fs + 1.4 * fs + 3 * c + 1.2 * fs + 1.4 * fs; },
      draw: (W, fs) => {
        const c = cellSize(W, fs);
        const yA = 1.6 * fs;
        const yB = yA + 3 * c + 2.2 * fs;
        return <>
          <Label x={0} y={1.1 * fs} fill={ink.blue}>B × 8</Label>
          <Slab x={1} y={yA} cells={8} c={c} colours={ink.blue} />
          <Label x={0} y={yB - 0.5 * fs} fill={ink.violet}>B × 12</Label>
          <Slab x={1} y={yB} cells={12} c={c} colours={col => (col >= 8 ? ink.rose : ink.violet)} />
          <Label x={1} y={yB + 3 * c + 1.4 * fs} fill={ink.rose}>{c * 12 + 6 + textWidth('8 ≠ 12', fs) < W ? '8 ≠ 12: four columns have no partner' : '8 ≠ 12'}</Label>
        </>;
      },
    },
    {
      id: 'concat', title: 'Concatenate: B × 20',
      describe: 'A B by 8 slab and a B by 12 slab side by side; an arrow leads to one B by 20 slab whose first 8 columns are the first slab and last 12 the second.',
      height: (W, fs) => { const c = cellSize(W, fs); return 1.6 * fs + 3 * c + 2.6 * fs + 1.4 * fs + 3 * c + 0.4 * fs; },
      draw: (W, fs) => {
        const c = cellSize(W, fs);
        const yA = 1.6 * fs;
        const yR = yA + 3 * c + 2.6 * fs + 0.4 * fs;
        const xB = 8 * c + 0.6 * c + 1;
        return <>
          <Label x={0} y={1.1 * fs} fill={ink.blue}>B × 8</Label>
          <Label x={xB} y={1.1 * fs} fill={ink.violet}>B × 12</Label>
          <Slab x={1} y={yA} cells={8} c={c} colours={ink.blue} />
          <Slab x={xB} y={yA} cells={12} c={c} colours={ink.violet} />
          <Arrow x1={10 * c} y1={yA + 3 * c + 4} x2={10 * c} y2={yR - 1.4 * fs - 2} colour={ink.neutral} />
          <Label x={10 * c + 0.7 * fs} y={yA + 3 * c + 1.6 * fs} fill={ink.neutral}>join features</Label>
          <Label x={0} y={yR - 0.45 * fs} fill={ink.text}>B × 20</Label>
          <Slab x={1} y={yR} cells={20} c={c} colours={col => (col < 8 ? ink.blue : ink.violet)} />
        </>;
      },
    },
    {
      id: 'project', title: 'Project 12 → 8, then add: B × 8',
      describe: 'A B by 12 slab passes through a 12 by 8 projection matrix P with 8 biases, 104 parameters, giving a B by 8 slab that is added entrywise to the B by 8 branch, giving B by 8.',
      height: (W, fs) => {
        const c = cellSize(W, fs); const m = 0.62 * c;
        return 1.6 * fs + 3 * c + 1.8 * fs + 12 * m + 1.8 * fs + 1.4 * fs + 3 * c + 1.8 * fs + 1.4 * fs + 3 * c + 0.4 * fs;
      },
      draw: (W, fs) => {
        const c = cellSize(W, fs);
        const m = 0.62 * c;
        const yIn = 1.6 * fs;
        const yP = yIn + 3 * c + 1.8 * fs;
        const yProj = yP + 12 * m + 1.8 * fs + 1.4 * fs;
        const ySum = yProj + 3 * c + 1.8 * fs + 1.4 * fs;
        const px = 1;
        const textX = px + 8 * m + 0.8 * fs;
        const room = W - textX;
        const pLines = textWidth('P: 12 × 8 weights', fs) < room ? ['P: 12 × 8 weights', '+ 8 biases', '= 104 parameters'] : ['P', '104'];
        const xA = 8 * c + 1.4 * fs;
        return <>
          <Label x={0} y={1.1 * fs} fill={ink.violet}>B × 12</Label>
          <Slab x={1} y={yIn} cells={12} c={c} colours={ink.violet} />
          <Arrow x1={4 * m} y1={yIn + 3 * c + 4} x2={4 * m} y2={yP - 4} colour={ink.neutral} />
          {Array.from({ length: 12 }, (_, row) => Array.from({ length: 8 }, (_, col) => <rect key={`${row}-${col}`}
            x={px + col * m} y={yP + row * m} width={m - 1} height={m - 1} fill="none" stroke={ink.amber} strokeWidth="1" />))}
          {pLines.map((line, index) => <Label key={index} x={textX} y={yP + (index + 1) * 1.3 * fs} fill={ink.amber}>{line}</Label>)}
          <Arrow x1={4 * m} y1={yP + 12 * m + 4} x2={4 * m} y2={yProj - 1.4 * fs - 2} colour={ink.neutral} />
          <Label x={0} y={yProj - 0.45 * fs} fill={ink.amber}>projected B × 8</Label>
          <Slab x={1} y={yProj} cells={8} c={c} colours={ink.amber} />
          {xA + 8 * c + 2 < W && <>
            <Label x={8 * c + 0.7 * fs} y={yProj + 1.5 * c + 0.35 * fs} anchor="middle" fill={ink.text}>+</Label>
            <Label x={xA} y={yProj - 0.45 * fs} fill={ink.blue}>B × 8</Label>
            <Slab x={xA} y={yProj} cells={8} c={c} colours={ink.blue} />
          </>}
          <Arrow x1={4 * c} y1={yProj + 3 * c + 4} x2={4 * c} y2={ySum - 1.4 * fs - 2} colour={ink.neutral} />
          <Label x={4 * c + 0.7 * fs} y={yProj + 3 * c + 1.3 * fs} fill={ink.neutral}>add entrywise</Label>
          <Label x={0} y={ySum - 0.45 * fs} fill={ink.text}>B × 8</Label>
          <Slab x={1} y={ySum} cells={8} c={c} colours={ink.neutral} />
        </>;
      },
    },
  ];
  return <figure className="am-figure">
    <div className="am-pair">
      {panels.map(panel => <div key={panel.id}>
        <p className="am-panel-title">{panel.title}</p>
        <Canvas label={panel.describe} maxWidth={520} height={panel.height}>{({ width: W, fs }) => panel.draw(W, fs)}</Canvas>
      </div>)}
    </div>
    <Key items={[
      { name: 'branch 1, 8 features', colour: ink.blue, line: false, mark: 'square' },
      { name: 'branch 2, 12 features', colour: ink.violet, line: false, mark: 'square' },
      { name: 'learned projection and its output', colour: ink.amber, line: false, mark: 'square' },
      { name: 'columns with no partner', colour: ink.rose, line: false, mark: 'square' },
    ]} />
  </figure>;
}

/* ================================================ §5 · data roles and folds */

export function PartitionFigure() {
  const total = roles.reduce((sum, entry) => sum + entry.rows, 0);
  const parts = [
    { name: 'development', rows: development.rows, colour: ink.blue, note: 'folds, selection and refit' },
    { name: 'inspection', rows: inspectionRole.rows, colour: ink.violet, note: 'one comparison' },
    { name: 'reserved', rows: reservedRole.rows, colour: ink.peach, note: 'no arrow in or out', dash: '6 4' },
  ];
  const describe = `A bar of ${total} rows split into development ${development.rows}, inspection ${inspectionRole.rows} and reserved ${reservedRole.rows}. Below it the development segment is enlarged into three validation folds of ${foldRows.join(', ')} rows. The reserved segment has no arrow.`;
  const geometry = (W, fs) => {
    const barH = 1.8 * fs;
    const y1 = 1.6 * fs;
    const y2 = y1 + barH + 3.2 * fs;
    const fold = 3.2 * fs;
    const rowsTop = y2 + fold + 1.8 * fs;
    return { barH, y1, y2, fold, rowsTop, height: rowsTop + parts.length * 1.5 * fs };
  };
  return <figure className="am-figure">
    <Canvas label={describe} maxWidth={720} height={(W, fs) => geometry(W, fs).height}>{({ width: W, fs }) => {
      const g = geometry(W, fs);
      let cursor = 1;
      const span = W - 2;
      const placed = parts.map(part => {
        const w = span * part.rows / total;
        const entry = { ...part, x: cursor, w };
        cursor += w;
        return entry;
      });
      const dev = placed[0];
      let foldCursor = 1;
      const devTotal = foldRows.reduce((sum, value) => sum + value, 0);
      return <>
        <Label x={1} y={1.05 * fs} fill={ink.text}>{`${total.toLocaleString('en-US')} rows`}</Label>
        {placed.map(part => <g key={part.name}>
          <rect x={part.x + 1} y={g.y1} width={part.w - 3} height={g.barH} fill="none" stroke={part.colour} strokeWidth="2" strokeDasharray={part.dash} />
          {textWidth(part.rows, fs) + 6 < part.w && <Label x={part.x + part.w / 2} y={g.y1 + 1.25 * fs} anchor="middle" fill={part.colour}>{part.rows}</Label>}
        </g>)}
        <line x1={dev.x + 1} y1={g.y1 + g.barH + 3} x2={1} y2={g.y2 - 3} stroke={ink.faint} strokeDasharray="3 3" />
        <line x1={dev.x + dev.w - 2} y1={g.y1 + g.barH + 3} x2={W - 2} y2={g.y2 - 3} stroke={ink.faint} strokeDasharray="3 3" />
        <Label x={W / 2} y={g.y2 - 1.2 * fs} anchor="middle" fill={ink.blue}>three validation folds</Label>
        {foldRows.map((rows, index) => {
          const w = span * rows / devTotal;
          const x = foldCursor;
          foldCursor += w;
          return <g key={index}>
            <rect x={x + 1} y={g.y2} width={w - 3} height={g.fold} fill="none" stroke={ink.blue} strokeWidth="1.6" />
            <Label x={x + w / 2} y={g.y2 + 1.25 * fs} anchor="middle" fill={ink.text}>{`fold ${index + 1}`}</Label>
            <Label x={x + w / 2} y={g.y2 + 2.55 * fs} anchor="middle" fill={ink.blue}>{`${rows} rows`}</Label>
          </g>;
        })}
        {placed.map((part, index) => <g key={`k${part.name}`}>
          <rect x={1} y={g.rowsTop + index * 1.5 * fs - 0.8 * fs} width={0.9 * fs} height={0.9 * fs} fill="none" stroke={part.colour} strokeWidth="2" strokeDasharray={part.dash ? '3 2' : undefined} />
          <Label x={1.5 * fs} y={g.rowsTop + index * 1.5 * fs} fill={part.colour}>{`${part.name} · ${part.rows}${textWidth(`${part.name} · ${part.rows} · ${part.note}`, fs) + 1.5 * fs < W ? ` · ${part.note}` : ''}`}</Label>
        </g>)}
      </>;
    }}</Canvas>
  </figure>;
}

/* ================================================ §5 · the observed outcomes */

export function ObservedResultsFigure() {
  const [openRow, setOpenRow] = useState('none');
  const series = candidateSeries();
  const low = 0.85;
  const selectedIndex = 9;
  const describe = `A dot plot of eleven candidates. ${series.rows.map((row, index) => `${candidateNames[index]}: folds ${row.folds.map(fold => fold.accuracy.toFixed(6)).join(', ')}, mean ${row.mean.toFixed(6)}`).join('. ')}. The accuracy axis runs from ${low} to 1.`;
  const geometry = (W, fs) => {
    const rowH = 1.6 * fs;
    const top = 0.8 * fs;
    return { rowH, top, bottom: top + series.rows.length * rowH, height: top + series.rows.length * rowH + 2.6 * fs };
  };
  const chosen = openRow === 'none' ? null : series.rows[Number(openRow)];
  return <figure className="am-figure">
    <Canvas label={describe} maxWidth={720} height={(W, fs) => geometry(W, fs).height}>{({ width: W, fs }) => {
      const g = geometry(W, fs);
      const left = Math.max(...candidateNames.map(name => textWidth(name, fs))) + 10;
      const right = W - 0.8 * fs;
      const sx = value => left + (right - left) * (value - low) / (1 - low);
      const rowY = index => g.top + (index + 0.5) * g.rowH;
      return <>
        {series.rows.map((row, index) => {
          const isSelected = index === selectedIndex;
          const isOpen = String(index) === openRow;
          return <g key={row.id}>
            <line x1={left} x2={right} y1={rowY(index)} y2={rowY(index)} stroke={isOpen ? ink.rose : ink.guide} strokeWidth={isOpen ? 2 : 1} />
            <Label x={2} y={rowY(index) + 0.35 * fs} fill={isOpen ? ink.rose : isSelected ? ink.amber : ink.text} weight={isOpen ? '600' : undefined}>{candidateNames[index]}</Label>
            {row.folds.map(fold => <circle key={fold.fold} cx={sx(fold.accuracy)} cy={rowY(index)} r={Math.max(3, 0.22 * fs)} fill={ink.neutral} />)}
            <circle cx={sx(row.mean)} cy={rowY(index)} r={Math.max(5, 0.38 * fs)} fill="none" stroke={isSelected ? ink.amber : ink.blue} strokeWidth="2" />
          </g>;
        })}
        <Axes box={{ left, right, top: g.top, bottom: g.bottom }} sx={sx} sy={() => g.bottom} xTicks={[0.85, 0.9, 0.95, 1]}
          fs={fs} width={W} formatX={value => round(value, 2)} />
      </>;
    }}</Canvas>
    <div className="am-controls">
      <Choice label="Show the out-of-fold mistakes of" value={openRow} onChange={setOpenRow}
        options={[['none', 'none'], ...series.rows.map((row, index) => [String(index), candidateNames[index]])]} />
    </div>
    <Key items={[
      { name: 'one fold’s accuracy', colour: ink.neutral, line: false, mark: 'dot' },
      { name: 'mean of the three folds, used for selection', colour: ink.blue, line: false, mark: 'ring' },
      { name: 'the selected candidate', colour: ink.amber, line: false, mark: 'ring' },
    ]} />
    {chosen && <p className="am-readout" aria-live="polite">
      {chosen.errorRows.length === 0
        ? `${candidateNames[Number(openRow)]} makes no out-of-fold mistake: ${chosen.pooledCorrect} of ${chosen.pooledRows} development rows are classified correctly.`
        : `${candidateNames[Number(openRow)]} misclassifies ${chosen.errorRows.length} of ${chosen.pooledRows} development rows when each row is predicted by the model fitted without its fold.`}
    </p>}
    {chosen && chosen.errorRows.length > 0 && <Table
      caption={`Out-of-fold mistakes of ${candidateNames[Number(openRow)]}, with the four image descriptors of each row.`}
      headings={['file line', 'variance', 'skewness', 'kurtosis', 'entropy', 'true class', 'predicted']}
      rows={chosen.errorRows.map(row => {
        const record = sourceRows[String(row)];
        return [String(record.line), ...record.features.map(value => round(value, 5)), String(record.label), String(1 - record.label)];
      })} />}
    <Table caption={`Exact outcomes. Fold sizes are ${foldRows.join(', ')} rows, so the mean of fold accuracies and the pooled out-of-fold accuracy are two different rules.`}
      headings={['configuration', 'fold 1', 'fold 2', 'fold 3', 'mean of folds', 'pooled out of fold', 'parameters']}
      rows={series.rows.map((row, index) => [
        candidateNames[index],
        `${row.folds[0].correct}/${row.folds[0].rows}`,
        `${row.folds[1].correct}/${row.folds[1].rows}`,
        `${row.folds[2].correct}/${row.folds[2].rows}`,
        fixed(row.mean, 6),
        `${row.pooledCorrect}/${row.pooledRows} = ${fixed(row.pooled, 6)}`,
        row.parameterCount === null ? '—' : String(row.parameterCount),
      ])}
      rowClass={index => (index === selectedIndex ? 'is-selected' : undefined)} />
  </figure>;
}

/* ================================================ §7 · the DARTS cell */

const OPS = [
  { id: 'conv', name: 'convolution', colour: ink.blue },
  { id: 'skip', name: 'skip', colour: ink.violet },
  { id: 'zero', name: 'zero', colour: ink.neutral, dash: '4 4' },
];
/** Constructed architecture logits for one cell; the weights are their softmax. */
const DARTS_EDGES = [
  { from: 'in0', to: 'n1', logits: [1.0, 0.2, 0.0] },
  { from: 'in1', to: 'n1', logits: [0.3, 1.1, 0.0] },
  { from: 'in0', to: 'n2', logits: [0.4, 0.3, 0.9] },
  { from: 'in1', to: 'n2', logits: [1.3, 0.1, 0.0] },
  { from: 'n1', to: 'n2', logits: [0.2, 0.9, 0.1] },
];
const softmax = logits => {
  const peak = Math.max(...logits);
  const e = logits.map(value => Math.exp(value - peak));
  const s = e.reduce((a, b) => a + b, 0);
  return e.map(value => value / s);
};
export const dartsEdges = (() => {
  const edges = DARTS_EDGES.map(edge => {
    const weights = softmax(edge.logits);
    const strongest = weights[0] >= weights[1] ? 0 : 1;
    return { ...edge, weights, strongest, strength: weights[strongest] };
  });
  // Each intermediate node keeps its two strongest incoming edges, ranked by their strongest non-zero operation.
  ['n1', 'n2'].forEach(node => {
    const incoming = edges.filter(edge => edge.to === node).sort((a, b) => b.strength - a.strength);
    incoming.forEach((edge, rank) => { edge.kept = rank < 2; });
  });
  return edges;
})();
const nodeLabel = { in0: 'c₀', in1: 'c₁', n1: 'n₁', n2: 'n₂', out: 'out' };

function CellDrawing({ W, fs, discrete }) {
  const r = Math.max(11, 1.05 * fs);
  const H = cellHeight(W, fs);
  const pos = {
    in0: { x: r + 2, y: 1.2 * r + 2 },
    in1: { x: r + 2, y: H - 1.2 * r - 2 },
    n1: { x: 0.44 * W, y: 1.2 * r + 2 },
    n2: { x: 0.62 * W, y: H - 1.2 * r - 2 },
    out: { x: W - r - 2, y: H / 2 },
  };
  const gap = Math.max(7, 0.62 * fs);
  return <>
    {dartsEdges.map(edge => {
      const a = pos[edge.from];
      const b = pos[edge.to];
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      const ux = (b.x - a.x) / len;
      const uy = (b.y - a.y) / len;
      const nx = -uy;
      const ny = ux;
      const start = { x: a.x + ux * (r + 2), y: a.y + uy * (r + 2) };
      const end = { x: b.x - ux * (r + 3), y: b.y - uy * (r + 3) };
      if (discrete) {
        if (!edge.kept) return null;
        const op = OPS[edge.strongest];
        return <Arrow key={`${edge.from}${edge.to}`} x1={start.x} y1={start.y} x2={end.x} y2={end.y} colour={op.colour} width={3} />;
      }
      return <g key={`${edge.from}${edge.to}`}>
        {OPS.map((op, index) => {
          const off = (index - 1) * gap;
          return <line key={op.id} x1={start.x + nx * off} y1={start.y + ny * off} x2={end.x + nx * off} y2={end.y + ny * off}
            stroke={op.colour} strokeWidth={0.6 + 9 * edge.weights[index]} strokeDasharray={op.dash} strokeLinecap="butt" />;
        })}
      </g>;
    })}
    {['n1', 'n2'].map(node => {
      const a = pos[node];
      const b = pos.out;
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      const ux = (b.x - a.x) / len;
      const uy = (b.y - a.y) / len;
      return <Arrow key={node} x1={a.x + ux * (r + 2)} y1={a.y + uy * (r + 2)} x2={b.x - ux * (r + 3)} y2={b.y - uy * (r + 3)} colour={ink.muted} width={1.4} dash="3 3" head={7} />;
    })}
    {Object.entries(pos).map(([id, p]) => <g key={id}>
      <circle cx={p.x} cy={p.y} r={r} fill={ink.ground} stroke={id === 'out' ? ink.muted : ink.text} strokeWidth="1.6" />
      <Label x={p.x} y={p.y + 0.35 * fs} anchor="middle" fill={ink.text} size={id === 'out' ? Math.max(12, 0.8 * fs) : undefined}>{nodeLabel[id]}</Label>
    </g>)}
  </>;
}
const cellHeight = (W, fs) => Math.max(9 * fs, Math.min(0.62 * W, 16 * fs));

export function DartsCellFigure() {
  const describe = discrete => (discrete
    ? `The discrete cell. ${dartsEdges.filter(edge => edge.kept).map(edge => `${nodeLabel[edge.from]} to ${nodeLabel[edge.to]} keeps ${OPS[edge.strongest].name}`).join('; ')}. The edge from c₀ to n₂ is removed. Both intermediate nodes feed the output by concatenation.`
    : `A cell with inputs c₀ and c₁, intermediate nodes n₁ and n₂, and an output. Each of the five mixed edges carries three parallel operations, convolution, skip and zero, drawn with thickness proportional to their softmax weights: ${dartsEdges.map(edge => `${nodeLabel[edge.from]} to ${nodeLabel[edge.to]} ${edge.weights.map(value => value.toFixed(3)).join(', ')}`).join('; ')}.`);
  return <figure className="am-figure">
    <div className="am-pair">
      <div>
        <p className="am-panel-title">1. Search: every edge is a weighted mixture</p>
        <Canvas label={describe(false)} maxWidth={520} height={cellHeight}>{({ width: W, fs }) => <CellDrawing W={W} fs={fs} discrete={false} />}</Canvas>
      </div>
      <div>
        <p className="am-panel-title">2. Discretize, then retrain this cell from fresh weights</p>
        <Canvas label={describe(true)} maxWidth={520} height={cellHeight}>{({ width: W, fs }) => <CellDrawing W={W} fs={fs} discrete />}</Canvas>
      </div>
    </div>
    <Key items={[
      ...OPS.map(op => ({ name: op.name, colour: op.colour, dash: op.dash })),
      { name: 'concatenated into the output', colour: ink.muted, dash: '3 3', weight: 1.4 },
    ]} />
    <Table caption="Constructed softmax weights on each edge. Each intermediate node keeps the two incoming edges whose strongest non-zero operation is largest, and that operation alone."
      headings={['edge', 'convolution', 'skip', 'zero', 'kept as']}
      rows={dartsEdges.map(edge => [
        `${nodeLabel[edge.from]} → ${nodeLabel[edge.to]}`, ...edge.weights.map(value => fixed(value, 3)),
        edge.kept ? OPS[edge.strongest].name : 'removed',
      ])} />
  </figure>;
}

/* ================================================ §7 · three derivatives, one problem */

export function BilevelFigure() {
  const [setting, setSetting] = useState('away');
  const w = setting === 'away' ? 0 : 0.2;
  const derived = bilevelDerivatives({ w, alpha: 0.2, xi: 0.1 });
  const { alpha, xi, valTarget } = derived;
  const curves = [
    { id: 'direct', name: 'hold w fixed', colour: ink.neutral, dash: '6 4', f: () => 0.5 * (w - valTarget) ** 2 },
    { id: 'oneStep', name: 'one training step, w′(α)', colour: ink.blue, f: a => 0.5 * (w - xi * (w - a) - valTarget) ** 2 },
    { id: 'exact', name: 'exact inner solution, w* = α', colour: ink.violet, f: a => 0.5 * (a - valTarget) ** 2 },
  ];
  const domain = [-0.5, 1.5];
  const range = [0, 1.2];
  const describe = `Validation loss against the architecture variable α from ${domain[0]} to ${domain[1]}, with the current weight w = ${w}. Three curves: holding w fixed gives a flat line at ${round(curves[0].f(), 4)}; one training step gives a shallow curve; solving the inner problem exactly gives ½(α − 1)². Tangent segments at α = ${alpha} have slopes ${derived.lanes.map(lane => fixed(lane.outer, 3)).join(', ')}.`;
  return <figure className="am-figure">
    <Canvas label={describe} maxWidth={640} height={(W, fs) => Math.max(14 * fs, 0.55 * W) + 0.8 * fs}>{({ width: W, height: H, fs }) => {
      const box = { left: textWidth('1.2', fs) + 12, right: W - 0.8 * fs, top: 0.8 * fs, bottom: H - 3.4 * fs };
      const sx = value => box.left + (box.right - box.left) * (value - domain[0]) / (domain[1] - domain[0]);
      const sy = value => box.bottom - (box.bottom - box.top) * (value - range[0]) / (range[1] - range[0]);
      const samples = Array.from({ length: 81 }, (_, index) => domain[0] + (domain[1] - domain[0]) * index / 80);
      return <>
        <line x1={sx(alpha)} x2={sx(alpha)} y1={box.top} y2={box.bottom} stroke={ink.guide} strokeWidth="1" />
        {curves.map(curve => <polyline key={curve.id} fill="none" stroke={curve.colour} strokeWidth="2" strokeDasharray={curve.dash}
          points={samples.map(a => `${sx(a).toFixed(2)},${sy(Math.min(range[1], curve.f(a))).toFixed(2)}`).join(' ')} />)}
        {derived.lanes.map((lane, index) => {
          const curve = curves[index];
          const y0 = curve.f(alpha);
          const d = 0.32;
          return <line key={lane.id} x1={sx(alpha - d)} y1={sy(y0 - lane.outer * d)} x2={sx(alpha + d)} y2={sy(y0 + lane.outer * d)}
            stroke={ink.amber} strokeWidth="2.6" strokeOpacity="0.9" />;
        })}
        {derived.lanes.map((lane, index) => <circle key={`p${lane.id}`} cx={sx(alpha)} cy={sy(curves[index].f(alpha))} r="4" fill={curves[index].colour} />)}
        <Axes box={box} sx={sx} sy={sy} xTicks={[-0.5, 0, 0.5, 1, 1.5]} yTicks={[0.4, 0.8, 1.2]} fs={fs} width={W}
          formatX={value => round(value, 1)} formatY={value => round(value, 1)} />
        <Label x={box.right} y={H - 0.45 * fs} anchor="end" fill={ink.neutral}>architecture variable α</Label>
      </>;
    }}</Canvas>
    <div className="am-controls">
      <Choice label="Current weight w (at 0.2 the training gradient is zero)" value={setting} onChange={setSetting}
        options={[['away', 'w = 0'], ['stationary', 'w = 0.2']]} />
    </div>
    <Key items={[
      ...curves.map(curve => ({ name: curve.name, colour: curve.colour, dash: curve.dash })),
      { name: 'slope at α = 0.2', colour: ink.amber, weight: 3 },
    ]} />
    <p className="am-readout" aria-live="polite">
      At w = {w} the training gradient is {fixed(derived.trainingGradient, 2)} and the one-step weight is w′ = {round(derived.stepped, 4)}.
      The three slopes at α = {alpha} are {fixed(derived.lanes[0].outer, 3)} (w held fixed), {fixed(derived.lanes[1].outer, 3)} (one step)
      {' '}and {fixed(derived.lanes[2].outer, 3)} (exact inner solution).{' '}
      {setting === 'stationary'
        ? `Here w′ equals w, yet the one-step slope is still ${fixed(derived.lanes[1].outer, 3)}: w′ depends on α through ξ = ${xi}.`
        : 'They differ because each curve lets the weight depend on α in a different way.'}
    </p>
  </figure>;
}

/* ================================================ §7 · shared weights versus independent weights */

function SuperDrawing({ W, fs, mode }) {
  const r = Math.max(11, 1.05 * fs);
  const H = superHeight(W, fs);
  const pos = { n0: { x: r + 2, y: H - r - 4 }, n1: { x: W / 2, y: r + 1.6 * fs }, n2: { x: W - r - 2, y: H - r - 4 } };
  const edges = [['n0', 'n1'], ['n1', 'n2'], ['n0', 'n2']];
  const ops = [
    { id: 'dense', colour: ink.blue },
    { id: 'skip', colour: ink.violet },
    { id: 'zero', colour: ink.neutral, dash: '4 4' },
  ];
  const paths = {
    A: { n0n1: 'dense', n1n2: 'dense', n0n2: 'zero' },
    B: { n0n1: 'dense', n1n2: 'skip', n0n2: 'dense' },
  };
  const gap = Math.max(5, 0.45 * fs);
  const labelFor = [];
  return <>
    {edges.map(([from, to]) => {
      const key = `${from}${to}`;
      const a = pos[from];
      const b = pos[to];
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      const ux = (b.x - a.x) / len;
      const uy = (b.y - a.y) / len;
      const nx = -uy;
      const ny = ux;
      const s = { x: a.x + ux * (r + 3), y: a.y + uy * (r + 3) };
      const e = { x: b.x - ux * (r + 3), y: b.y - uy * (r + 3) };
      return <g key={key}>{ops.map((op, index) => {
        const off = (index - 1) * gap;
        let colour = op.colour;
        let width = 1.6;
        let dash = op.dash;
        let opacity = 0.9;
        if (mode === 'sampled' || mode === 'independent') {
          const usedA = paths.A[key] === op.id;
          const usedB = mode === 'sampled' && paths.B[key] === op.id;
          if (usedA && usedB) { colour = ink.amber; width = 4; dash = undefined; }
          else if (usedA) { colour = ink.cyan; width = 3.2; }
          else if (usedB) { colour = ink.rose; width = 3.2; dash = '7 4'; }
          else { colour = ink.faint; width = 1; opacity = 0.7; }
          if (usedA && mode === 'independent' && op.id === 'zero') { colour = ink.cyan; width = 2; dash = '4 4'; }
          if ((usedA || usedB) && op.id !== 'zero' && key === 'n0n1') labelFor.push({ s, e, nx, ny, off, colour });
        }
        return <line key={op.id} x1={s.x + nx * off} y1={s.y + ny * off} x2={e.x + nx * off} y2={e.y + ny * off}
          stroke={colour} strokeWidth={width} strokeDasharray={dash} strokeOpacity={opacity} />;
      })}</g>;
    })}
    {mode !== 'all' && labelFor.slice(0, 1).map((item, index) => {
      // The label sits in the empty top-left band, outside the triangle of
      // edges, with a short leader to the middle of the labelled operation.
      const mx = (item.s.x + item.e.x) / 2 + item.nx * item.off;
      const my = (item.s.y + item.e.y) / 2 + item.ny * item.off;
      const text = mode === 'sampled' ? 'W₀₁ shared' : 'own W₀₁';
      const tx = 2;
      const ty = 1.1 * fs;
      const endX = tx + textWidth(text, fs) / 2;
      return <g key={index}>
        <line x1={endX} y1={ty + 0.4 * fs} x2={mx - 3} y2={my - 3} stroke={item.colour} strokeWidth="1" />
        <Label x={tx} y={ty} fill={item.colour}>{text}</Label>
      </g>;
    })}
    {Object.entries(pos).map(([id, p]) => <g key={id}>
      <circle cx={p.x} cy={p.y} r={r} fill={ink.ground} stroke={ink.text} strokeWidth="1.6" />
      <Label x={p.x} y={p.y + 0.35 * fs} anchor="middle" fill={ink.text}>{`n${id.slice(1) === '0' ? '₀' : id.slice(1) === '1' ? '₁' : '₂'}`}</Label>
    </g>)}
  </>;
}
const superHeight = (W, fs) => Math.max(9 * fs, Math.min(0.55 * W, 14 * fs));

export function SupernetFigure() {
  const panels = [
    { mode: 'all', title: 'Supernetwork: each edge offers dense, skip and zero', describe: 'Three nodes n₀, n₁, n₂ with edges n₀ to n₁, n₁ to n₂ and n₀ to n₂. Each edge carries three parallel candidate operations: dense, skip and zero.' },
    { mode: 'sampled', title: 'Subgraphs A and B sampled from it share one weight matrix', describe: 'Subgraph A uses dense on n₀ to n₁, dense on n₁ to n₂ and zero on n₀ to n₂. Subgraph B uses dense on n₀ to n₁, skip on n₁ to n₂ and dense on n₀ to n₂. The dense operation on n₀ to n₁, used by both, is highlighted amber and labelled W₀₁ shared: training either subgraph changes it for the other.' },
    { mode: 'independent', title: 'A trained on its own: fresh weights, nothing shared', describe: 'The same structure as subgraph A, drawn alone. Its dense weights on n₀ to n₁ are its own, labelled own W₀₁, initialized fresh and trained only through A.' },
  ];
  return <figure className="am-figure">
    <div className="am-pair">
      {panels.map(panel => <div key={panel.mode}>
        <p className="am-panel-title">{panel.title}</p>
        <Canvas label={panel.describe} maxWidth={480} height={superHeight}>{({ width: W, fs }) => <SuperDrawing W={W} fs={fs} mode={panel.mode} />}</Canvas>
      </div>)}
    </div>
    <Key items={[
      { name: 'dense', colour: ink.blue },
      { name: 'skip', colour: ink.violet },
      { name: 'zero', colour: ink.neutral, dash: '4 4' },
      { name: 'used by A', colour: ink.cyan, weight: 3.2 },
      { name: 'used by B', colour: ink.rose, dash: '7 4', weight: 3.2 },
      { name: 'used by both: shared weights', colour: ink.amber, weight: 4 },
    ]} />
  </figure>;
}

/* ================================================ §7 · the activation-code kernel */

export function ActivationCodeFigure() {
  const [second, setSecond] = useState('101');
  const codes = ['110', second];
  const kernel = activationKernel(codes);
  const describe = `Two activation codes drawn as rows of three cells, filled when the unit is active: c₁ = ${codes[0]}, c₂ = ${codes[1]}. Under each position a mark says whether the two codes agree. To the right, the kernel K with diagonal ${kernel.matrix[0][0]} and off-diagonal ${kernel.matrix[0][1]}, determinant ${kernel.determinant}.`;
  const geometry = (W, fs) => {
    const c = Math.max(16, 1.6 * fs);
    const x0 = textWidth('c₂', fs) + 8;
    const rowY = index => 0.6 * fs + index * (c + 0.5 * fs);
    const agreeY = rowY(2) + 0.6 * fs;
    const codesBottom = agreeY + 0.9 * fs;
    const kCell = Math.max(18, 1.9 * fs);
    const kWidth = Math.max(2 * kCell, textWidth('det K = 8', fs));
    const kHeight = 1.4 * fs + 2 * kCell + 1.4 * fs;
    const side = x0 + 3 * c + 2.4 * fs + kWidth <= W - 2;
    const kX = side ? W - kWidth - 2 : x0;
    const kY = side ? 1.4 * fs : codesBottom + 1.6 * fs;
    const height = side ? Math.max(codesBottom, kY + 2 * kCell + 1.4 * fs) + 0.4 * fs : kY + kHeight - 1.4 * fs + 0.4 * fs;
    return { c, x0, rowY, agreeY, kCell, kX, kY, height };
  };
  return <figure className="am-figure">
    <Canvas label={describe} maxWidth={560} height={(W, fs) => geometry(W, fs).height}>{({ width: W, fs }) => {
      const { c, x0, rowY, agreeY, kCell, kX, kY } = geometry(W, fs);
      return <>
        {codes.map((code, row) => <g key={row}>
          <Label x={2} y={rowY(row) + c / 2 + 0.35 * fs} fill={ink.text}>{row === 0 ? 'c₁' : 'c₂'}</Label>
          {[...code].map((bit, col) => <rect key={col} x={x0 + col * c} y={rowY(row)} width={c - 4} height={c - 4} rx="2"
            fill={bit === '1' ? ink.amber : 'none'} stroke={bit === '1' ? ink.amber : ink.muted} strokeWidth="1.6" />)}
        </g>)}
        {[0, 1, 2].map(col => <Label key={col} x={x0 + col * c + (c - 4) / 2} y={agreeY + 0.35 * fs} anchor="middle"
          fill={codes[0][col] === codes[1][col] ? ink.cyan : ink.rose}>{codes[0][col] === codes[1][col] ? '=' : '≠'}</Label>)}
        <Label x={kX} y={kY - 0.4 * fs} fill={ink.text}>K</Label>
        {kernel.matrix.map((row, i) => row.map((value, j) => <g key={`${i}${j}`}>
          <rect x={kX + j * kCell} y={kY + i * kCell} width={kCell - 3} height={kCell - 3} fill="none" stroke={i === j ? ink.neutral : ink.violet} strokeWidth="1.4" />
          <Label x={kX + j * kCell + (kCell - 3) / 2} y={kY + i * kCell + (kCell - 3) / 2 + 0.35 * fs} anchor="middle" fill={i === j ? ink.text : ink.violet}>{value}</Label>
        </g>))}
        <Label x={kX} y={kY + 2 * kCell + 1.1 * fs} fill={ink.amber}>{`det K = ${kernel.determinant}`}</Label>
      </>;
    }}</Canvas>
    <div className="am-controls">
      <Choice label="Second activation code (the first is 110)" value={second} onChange={setSecond}
        options={[['101', '101'], ['110', '110']]} />
    </div>
    <Key items={[
      { name: 'active unit (1)', colour: ink.amber, line: false, mark: 'block' },
      { name: 'inactive unit (0)', colour: ink.muted, line: false, mark: 'square' },
      { name: 'agree', colour: ink.cyan, line: false, mark: 'dot' },
      { name: 'disagree', colour: ink.rose, line: false, mark: 'dot' },
    ]} />
    <p className="am-readout" aria-live="polite">
      The codes disagree in {kernel.distance} position{kernel.distance === 1 ? '' : 's'}, so the off-diagonal entry is {kernel.width} − {kernel.distance} = {kernel.matrix[0][1]} and
      {' '}det K = {kernel.matrix[0][0]} × {kernel.matrix[1][1]} − {kernel.matrix[0][1]} × {kernel.matrix[1][0]} = {kernel.determinant}.{' '}
      {kernel.singular
        ? 'The matrix is singular and its log determinant has no finite value; an implementation must say how it treats this case instead of reporting an invented finite score.'
        : `Its log determinant is ln ${kernel.determinant} ≈ ${fixed(kernel.logDeterminant, 4)}.`}
    </p>
  </figure>;
}

