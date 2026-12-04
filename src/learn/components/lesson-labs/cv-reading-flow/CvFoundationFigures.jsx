import React, { useMemo, useState } from 'react';
import { FlowLab, FlowControls, FlowReadout } from '../LessonFlow.jsx';
import { C, Draw, T, Arrow, Cell, Figure, Panels, Panel, Key, Source, NumField, Select, Toggle, ResetButton, Table, tw, widest, roleFill, tint, wrapped } from './CvPrimitives.jsx';
import { SEVEN_ROWS, SEVEN_FOLDS, foldTrace, arraySplit, seededOrder, fitPrepare, transform, fmt, Fr } from './cv-models.js';

/* ---------- shared: a vertical stack of bands joined by labelled arrows ---------- */
// bands: [{h, draw(y), into: 'arrow label'}]; the arrow runs at x = ax in the gap above a band.
export function stackBands(bands, fs, gapScale = 2.4) {
  let y = 0;
  const gap = gapScale * fs, placed = [];
  bands.forEach((b, i) => { if (i) y += gap; placed.push({ ...b, y }); y += b.h; });
  return { placed, height: y + 4, gap };
}
export function BandArrows({ placed, gap, ax, tools, fs }) {
  return placed.slice(1).map((b, i) => {
    const y1 = placed[i].y + placed[i].h + 3, y2 = b.y - 3;
    return <g key={i}><Arrow x1={ax} y1={y1} x2={ax} y2={y2} colour={b.colour || C.line} tools={tools} />
      {b.into && <T x={ax + 10} y={(y1 + y2) / 2 + fs * 0.35} size={fs} fill={C.muted}>{b.into}</T>}</g>;
  });
}
/** Pack labelled cells left to right, wrapping onto new lines. */
export function packCells(cells, width, x0, rowH, gap = 4, indent = 0) {
  let x = x0, line = 0;
  const out = cells.map((c, i) => {
    if (i && x + c.w > width + 0.5) { line++; x = x0 + indent; }
    const at = { ...c, x, line };
    x += c.w + gap;
    return at;
  });
  return { cells: out, lines: line + 1, height: (line + 1) * rowH + line * gap };
}

/* ---------- D01: one row, what enters the prediction ---------- */
const ROW0 = [['bill length', '39.1 mm', 'input'], ['bill depth', '18.7 mm', 'input'], ['flipper length', '181 mm', 'input'], ['body mass', '3750 g', 'input'], ['sex', 'male', 'input']];
function D01() {
  return <Figure id="D01" name="Penguins source row 0: five input cells, the species target in a separate lane, and a future row whose target is unknown">
    <Draw label="Source row 0 as labelled cells: five inputs bracketed for the predictor, species Adelie in a score lane, island and year outside the inputs, and a future row with an unknown target" layout={(w, fs) => {
      const nameW = widest([...ROW0.map(r => r[0]), 'species', 'island', 'year', 'position'], fs) + 12;
      const valW = widest(['39.1 mm', '18.7 mm', 'Torgersen', 'unknown', 'Adelie'], fs) + 16;
      const tagW = widest(['target: score lane only', 'not an input', 'trace only'], fs);
      const left = 1.4 * fs, rowH = 1.9 * fs;
      const wide = w >= left + nameW + valW + tagW + 3 * fs;
      return { height: 0, nameW, valW, rowH, left, wide, w };
    }}>{(L, tools) => {
      const { fs, w } = tools, rowH = L.rowH, x1 = L.left, x2 = x1 + L.nameW, x3 = x2 + L.valW + 8;
      const inline = x3 + tw('target: score lane only', fs) <= w;
      const band = (y, name, value, tag, role, opts = {}) => <g key={name + y}>
        <T x={x1} y={y + rowH / 2 + fs * 0.35} size={fs} fill={C.muted}>{name}</T>
        <Cell x={x2} y={y + 2} w={L.valW} h={rowH - 4} size={fs} text={value} fill={opts.fill || 'none'} hatch={opts.hatch ? tools.hatch : undefined} stroke={opts.stroke || C.faint} dash={opts.dash} />
        {tag && <T x={inline ? x3 : x1} y={inline ? y + rowH / 2 + fs * 0.35 : y + rowH + fs * 1.05} size={fs} fill={opts.tagFill || C.muted}>{tag}</T>}
      </g>;
      const tagH = inline ? 0 : fs * 1.4;
      const blocks = [];
      let y = fs * 1.4;
      blocks.push(<T key="h1" x={0} y={fs} size={fs} weight="600">Source row 0 (Adelie, measured on Penguins)</T>);
      const top = y;
      ROW0.forEach(r => { blocks.push(band(y, r[0], r[1], null, 'input', { fill: tint(C.T, 0.18) })); y += rowH; });
      const bottom = y;
      blocks.push(<g key="rule"><line x1={fs * 0.5} y1={top + 4} x2={fs * 0.5} y2={bottom - 4} stroke={C.T} strokeWidth="3" />{inline && <T x={x3} y={(top + bottom) / 2 + fs * 0.35} size={fs} fill={C.T}>inputs to the predictor</T>}</g>);
      if (!inline) { blocks.push(<T key="rl" x={x1} y={y + fs * 1.05} size={fs} fill={C.T}>the five bands above: inputs</T>); y += fs * 1.4; }
      y += fs * 0.6;
      blocks.push(band(y, 'species', 'Adelie', 'target: score lane only', 'target', { stroke: C.amber, tagFill: C.amber })); y += rowH + tagH + fs * 0.6;
      blocks.push(band(y, 'island', 'Torgersen', 'not an input', 'trace', { dash: true })); y += rowH + tagH;
      blocks.push(band(y, 'year', '2007', 'not an input', 'trace', { dash: true })); y += rowH + tagH;
      blocks.push(band(y, 'position', '0', 'trace only', 'trace', { dash: true })); y += rowH + tagH + fs * 1.6;
      blocks.push(<T key="h2" x={0} y={y - fs * 0.4} size={fs} weight="600">A future row</T>);
      y += fs * 0.4;
      const ftop = y;
      ROW0.forEach(r => { blocks.push(band(y, r[0] + ' ', 'measured', null, 'input', { fill: tint(C.T, 0.18) })); y += rowH; });
      blocks.push(<line key="frule" x1={fs * 0.5} y1={ftop + 4} x2={fs * 0.5} y2={y - 4} stroke={C.T} strokeWidth="3" />);
      y += fs * 0.6;
      blocks.push(band(y, 'species ', 'unknown', 'not yet observed', 'target', { hatch: true, stroke: C.amber })); y += rowH + tagH;
      L.height = y + 4;
      return blocks;
    }}</Draw>
    <Source>Measured on Penguins. Each band reads column, value and role; the blue rule spans the five inputs.</Source>
  </Figure>;
}

/* ---------- D02: what is learned twice ---------- */
const D02_ROWS = [
  ['T', 0, ['39.1', '18.7', '181', '3750', 'male'], 'Adelie'], ['T', 1, ['39.5', '17.4', '186', '3800', 'female'], 'Adelie'],
  ['T', 152, ['46.1', '13.2', '211', '4500', 'female'], 'Gentoo'], ['T', 276, ['46.5', '17.9', '192', '3500', 'female'], 'Chinstrap'],
  ['V', 153, ['50.0', '16.3', '230', '5700', 'male'], 'Gentoo'], ['V', 277, ['50.0', '19.5', '196', '3900', 'male'], 'Chinstrap'],
  ['A', 2, ['40.3', '18.0', '195', '3250', 'female'], 'Adelie']];
function rowCells(row, fs) {
  const [role, id, inputs, species] = row;
  return [{ text: `${role} ${id}`, w: tw('T 276', fs) + 12, role, head: true }, ...inputs.map(v => ({ text: v, w: tw(v === 'female' ? 'female' : '3750', fs) + 12, role })), { text: species, w: tw('Chinstrap', fs) + 12, role, species: true }];
}
function D02() {
  return <Figure id="D02" name="Six Penguins rows through one selection: training rows fit the state, validation rows score two neighbour counts, a fresh refit predicts the protected row">
    <Draw label="Rows by role, the fitted-state cells from the four training rows, two candidate counts scored on the two validation rows, the choice k = 1, a fresh refit on six rows and the protected prediction" layout={(w, fs) => {
      const ax = fs * 0.9, x0 = ax + fs * 1.4, rowH = 1.8 * fs, inner = w - x0;
      const pack = rows => { let h = 0; const lines = rows.map(r => { const p = packCells(rowCells(r, fs), inner, x0, rowH, 3, tw('T 276', fs) + 15); const o = { ...p, y: h }; h += p.height + 5; return o; }); return { lines, h }; };
      const tRows = pack(D02_ROWS.slice(0, 4)), vRows = pack(D02_ROWS.slice(4, 6)), aRow = pack(D02_ROWS.slice(6));
      return { ax, x0, rowH, inner, tRows, vRows, aRow, height: 0 };
    }}>{(L, tools) => {
      const { fs } = tools, x0 = L.x0, rowH = L.rowH, w = tools.w;
      const drawRows = (set, y) => set.lines.map((p, i) => <g key={i}>{p.cells.map((c, j) => <Cell key={j} x={c.x} y={y + p.y + c.line * (rowH + 3)} w={c.w} h={rowH} size={fs} text={c.text} fill={roleFill(c.role, c.head ? 0.45 : 0.18)} stroke={c.species ? C.amber : C.faint} />)}</g>);
      const stateBlock = (cells, label, fit) => {
        const cw = Math.min((L.inner - 6) / 3, tw('median 42.8', fs) + 16);
        const head = wrapped(0, 0, label, L.inner, fs, C.cyan), foot = wrapped(0, 0, fit, L.inner, fs);
        const h = head.height + rowH + 6 + foot.height;
        return { h, draw: y => <g>
          <g transform={`translate(${x0},${y})`}>{head.el}</g>
          {cells.map((c, i) => <Cell key={i} x={x0 + i * (cw + 3)} y={y + head.height} w={cw} h={rowH} size={fs} text={c} fill={tint(C.cyan, 0.16)} stroke={C.cyan} />)}
          <g transform={`translate(${x0},${y + head.height + rowH + 6})`}>{foot.el}</g>
        </g> };
      };
      const fitState = stateBlock(['median 42.8', 'mean 42.8', 'scale 3.51'], 'fitted state: bill length in mm; the same three cells exist for each numeric column', 'sex vocabulary: female, male · fit on IDs 0, 1, 152, 276');
      const refitState = stateBlock(['median 46.3', 'mean 45.2', 'scale 4.44'], 'fresh refit state: bill length in mm', 'fit on IDs 0, 1, 152, 276, 153, 277');
      const header = wrapped(0, 0, 'Columns: role and source ID, bill length (mm), bill depth (mm), flipper length (mm), body mass (g), sex, then species', L.inner, fs);
      const cards = (y, chosen) => {
        const cw = tw('k = 3', fs) + 20;
        return <g>{[1, 3].map((k, i) => <Cell key={k} x={x0 + i * (cw + 8)} y={y} w={cw} h={rowH} size={fs} text={`k = ${k}`} stroke={C.neutral} outline={chosen === k ? C.amber : undefined} />)}
          <T x={x0 + 2 * (cw + 8) + 4} y={y + rowH / 2 + fs * 0.35} size={fs} fill={C.muted}>{chosen ? 'chosen configuration' : 'configurations'}</T></g>;
      };
      const predLine = (y, k, preds, count, ok) => {
        const lw = tw('k = 3', fs) + 10, pw = Math.min(tw('Chinstrap', fs) + 12, (L.inner - lw - tw('0/2', fs) - 30) / 2);
        return <g key={k}>
          <T x={x0} y={y + rowH / 2 + fs * 0.35} size={fs} fill={C.muted}>{`k = ${k}`}</T>
          {preds.map((p, i) => <Cell key={i} x={x0 + lw + i * (pw + 3)} y={y} w={pw} h={rowH} size={fs} text={p} fill={roleFill('V', 0.14)} />)}
          <Cell x={x0 + lw + 2 * (pw + 3) + 8} y={y} w={tw('0/2', fs) + 14} h={rowH} size={fs} text={count} stroke={ok ? C.amber : C.faint} />
        </g>;
      };
      const bands = [
        { h: header.height + L.tRows.h + fs * 1.3, draw: y => <g><g transform={`translate(${x0},${y})`}>{header.el}</g><T x={x0} y={y + header.height + fs} size={fs} fill={C.T}>T: training rows</T>{drawRows(L.tRows, y + header.height + fs * 1.3)}</g> },
        { h: fitState.h, into: 'T rows', colour: C.T, draw: fitState.draw },
        { h: rowH, into: 'configuration', draw: y => cards(y, null) },
        { h: L.vRows.h + fs * 1.3, into: 'V inputs', colour: C.V, draw: y => <g><T x={x0} y={y + fs} size={fs} fill={C.V}>V: validation rows</T>{drawRows(L.vRows, y + fs * 1.3)}</g> },
        { h: rowH * 2 + 6 + fs * 1.3, into: 'predictions', draw: y => <g><T x={x0} y={y + fs} size={fs} fill={C.muted}>V predictions and correct counts</T>{predLine(y + fs * 1.3, 1, ['Gentoo', 'Chinstrap'], '2/2', true)}{predLine(y + fs * 1.3 + rowH + 6, 3, ['Adelie', 'Adelie'], '0/2', false)}</g> },
        { h: rowH, into: 'score', colour: C.amber, draw: y => cards(y, 1) },
        { h: refitState.h, into: 'k = 1 and T + V rows', colour: C.amber, draw: refitState.draw },
        { h: L.aRow.h + fs * 1.3, into: 'A inputs', colour: C.A, draw: y => <g><T x={x0} y={y + fs} size={fs} fill={C.A}>A: protected row</T>{drawRows(L.aRow, y + fs * 1.3)}</g> },
        { h: rowH, into: 'prediction', draw: y => <g><Cell x={x0} y={y} w={tw('predicted Adelie', fs) + 14} h={rowH} size={fs} text="predicted Adelie" fill={roleFill('A', 0.14)} /><Cell x={x0 + tw('predicted Adelie', fs) + 22} y={y} w={tw('score 1/1', fs) + 14} h={rowH} size={fs} text="score 1/1" stroke={C.amber} /></g> }
      ];
      const S = stackBands(bands, fs, 2.2);
      L.height = S.height;
      return <g>{S.placed.map((b, i) => <g key={i}>{b.draw(b.y)}</g>)}<BandArrows placed={S.placed} gap={S.gap} ax={L.ax} tools={tools} fs={fs} /></g>;
    }}</Draw>
    <Key items={[[C.T, 'T: training'], [C.V, 'V: selection-held'], [C.A, 'A: protected assessment'], [C.cyan, 'fitted state'], [C.amber, 'chosen configuration or score cell']]} />
    <Source>Measured on Penguins; the state values are an exact calculation with the lesson's recipe. Inputs are bill length, bill depth, flipper length, body mass and sex.</Source>
  </Figure>;
}

/* ---------- D03: which target does an error name ---------- */
export function TableGlyph({ x, y, w, h, colour = C.T, label, fs }) {
  const rows = 4;
  return <g><rect x={x} y={y} width={w} height={h} fill={tint(colour, 0.12)} stroke={colour} />
    {Array.from({ length: rows - 1 }, (_, i) => <line key={i} x1={x + 3} x2={x + w - 3} y1={y + (i + 1) * h / rows} y2={y + (i + 1) * h / rows} stroke={colour} strokeOpacity=".55" />)}
    {label && <T x={x + w / 2} y={y + h + fs * 1.05} size={fs} anchor="middle" fill={C.muted}>{label}</T>}</g>;
}
export function StateGlyph({ x, y, w, h }) {
  return <g>{[0, 1, 2].map(i => <rect key={i} x={x + i * w / 3} y={y} width={w / 3} height={h} fill={tint(C.cyan, 0.18)} stroke={C.cyan} />)}</g>;
}
export function LossMarks({ x, y, w, fs }) {
  return <g>{[0, 1, 2].map(i => <path key={i} d={`M${x + (i + 0.5) * w / 3 - 4},${y - 4}l8,8M${x + (i + 0.5) * w / 3 - 4},${y + 4}l8,-8`} stroke={C.peach} strokeWidth="1.8" />)}</g>;
}
function ErrorPanel({ mode }) {
  const steps = mode === 1 ? ['training table', 'fitted state', 'fresh rows', 'losses'] : mode === 2 ? ['training tables', 'one recipe', 'fitted states', 'fresh rows', 'losses'] : ['training tables', 'select, refit', 'fitted states', 'fresh rows', 'losses'];
  return <Draw label={mode === 1 ? 'One training table and one saved fitted state predict several fresh rows' : mode === 2 ? 'Three training tables of size m each pass through the same recipe to their own fitted state and fresh-row losses' : 'Three training tables each pass through an inner split and selector, then a refit, then fresh-row losses'} layout={(w, fs) => ({ height: 0, labelW: widest(steps, fs) + 10 })}>{(L, tools) => {
    const { fs, w } = tools, cols = mode === 1 ? 1 : 3, x0 = L.labelW + 6, colW = (w - x0) / cols, gw = Math.min(colW - 14, 4.2 * fs), stepH = 2.1 * fs, gap = 1.5 * fs;
    const y = i => fs * 0.4 + i * (stepH + gap);
    const out = [];
    steps.forEach((s, i) => out.push(<T key={s} x={0} y={y(i) + stepH / 2 + fs * 0.35} size={fs} fill={C.muted}>{s}</T>));
    for (let c = 0; c < cols; c++) {
      const cx = x0 + c * colW + (colW - gw) / 2;
      let i = 0;
      const next = (k) => <Arrow key={`a${c}-${k}`} x1={cx + gw / 2} y1={y(k) + stepH + 2} x2={cx + gw / 2} y2={y(k + 1) - 2} tools={tools} />;
      out.push(<TableGlyph key={`t${c}`} x={cx} y={y(i)} w={gw} h={stepH} fs={fs} />);
      if (mode !== 1) {
        out.push(next(i)); i++;
        if (mode === 2) out.push(<Cell key={`r${c}`} x={cx} y={y(i)} w={gw} h={stepH} size={fs} text="k" stroke={C.neutral} />);
        else out.push(<g key={`s${c}`}><rect x={cx} y={y(i)} width={gw / 2 - 2} height={stepH} fill={roleFill('T', 0.2)} stroke={C.T} /><rect x={cx + gw / 2 + 2} y={y(i)} width={gw / 2 - 2} height={stepH} fill={roleFill('V', 0.25)} stroke={C.V} /></g>);
      }
      out.push(next(i)); i++;
      out.push(<StateGlyph key={`f${c}`} x={cx} y={y(i)} w={gw} h={stepH} />);
      out.push(next(i)); i++;
      out.push(<TableGlyph key={`q${c}`} x={cx} y={y(i)} w={gw} h={stepH} colour={C.neutral} fs={fs} />);
      out.push(next(i)); i++;
      out.push(<LossMarks key={`l${c}`} x={cx} y={y(i) + stepH / 2} w={gw} fs={fs} />);
    }
    if (mode !== 1) out.push(<T key="m" x={x0 + 2} y={y(steps.length - 1) + stepH + fs * 1.5} size={fs} fill={C.muted}>each training table has m rows</T>);
    L.height = y(steps.length - 1) + stepH + (mode !== 1 ? fs * 1.9 : fs * 0.4);
    return out;
  }}</Draw>;
}
function D03() {
  return <Figure id="D03" name="Three error targets: a fixed fitted object, a fixed recipe on redrawn training tables, and a select-and-refit procedure on redrawn training tables">
    <Panels min={17}>
      <Panel title="1. Fixed fitted object"><ErrorPanel mode={1} /></Panel>
      <Panel title="2. Fixed recipe, new training tables"><ErrorPanel mode={2} /></Panel>
      <Panel title="3. Select and refit, new training tables"><ErrorPanel mode={3} /></Panel>
    </Panels>
    <Key items={[[C.T, 'training rows'], [C.cyan, 'fitted state'], [C.neutral, 'fresh rows'], [C.peach, 'loss marks']]} />
  </Figure>;
}

/* ---------- D04 and L01b: role matrices ---------- */
function RoleMatrix({ folds, n, inspect, label, showFit = true }) {
  return <Draw label={label} layout={(w, fs) => {
    const lab = tw('fold 7', fs) + 10, fit = showFit ? tw('fresh fit', fs) + 16 + tw('held 3', fs) + 10 : 0;
    const cell = Math.max(fs * 1.6, Math.min(fs * 2.6, (w - lab - fit) / n));
    return { lab, cell, height: fs * 1.6 + folds.length * (cell + 4) + 4 };
  }}>{(L, tools) => {
    const { fs } = tools, top = fs * 1.6;
    return <g>
      {Array.from({ length: n }, (_, i) => <T key={i} x={L.lab + i * L.cell + L.cell / 2} y={fs * 1.05} size={fs} anchor="middle" fill={C.muted}>{i}</T>)}
      {folds.map((held, f) => {
        const y = top + f * (L.cell + 4);
        const fitX = L.lab + n * L.cell + 10;
        return <g key={f}>
          <T x={0} y={y + L.cell / 2 + fs * 0.35} size={fs} fill={C.muted}>{`fold ${f + 1}`}</T>
          {Array.from({ length: n }, (_, i) => { const role = held.includes(i) ? 'V' : 'T'; return <Cell key={i} x={L.lab + i * L.cell} y={y} w={L.cell - 2} h={L.cell} size={fs} text={role} fill={roleFill(role, role === 'V' ? 0.5 : 0.25)} outline={inspect && inspect[0] === f && inspect[1] === i ? C.amber : undefined} />; })}
          {showFit && <g><Cell x={fitX} y={y + 2} w={tw('fresh fit', fs) + 10} h={L.cell - 4} size={fs} text="fresh fit" stroke={C.cyan} /><T x={fitX + tw('fresh fit', fs) + 16} y={y + L.cell / 2 + fs * 0.35} size={fs} fill={C.muted}>{`held ${held.length}`}</T></g>}
        </g>;
      })}
    </g>;
  }}</Draw>;
}
function D04() {
  return <Figure id="D04" name="Role matrix: seven source rows by three folds, each row held out exactly once">
    <RoleMatrix folds={SEVEN_FOLDS} n={7} inspect={[0, 0]} label="Source columns 0 to 6 and fold rows 1 to 3. Fold 1 holds 0, 1, 2; fold 2 holds 3, 4; fold 3 holds 5, 6. Each fold ends in its own fresh fit. Fold 1, source 0 is outlined for inspection." />
    <h4>Wrong: a splitter that truncates the remainder</h4>
    <Draw label="A truncating splitter holds 0 and 1, then 2 and 3, then 4 and 5; source 6 is never held" layout={(w, fs) => { const lab = tw('fold 7', fs) + 10, cell = Math.max(fs * 1.6, Math.min(fs * 2.6, (w - lab - tw('held 3', fs) - 40) / 7)); return { lab, cell, height: fs * 1.6 + cell + fs * 1.6 }; }}>{(L, tools) => {
      const { fs } = tools, held = [1, 1, 2, 2, 3, 3, 0];
      return <g>{held.map((f, i) => <g key={i}><T x={L.lab + i * L.cell + L.cell / 2} y={fs * 1.05} size={fs} anchor="middle" fill={C.muted}>{i}</T>
        <Cell x={L.lab + i * L.cell} y={fs * 1.6} w={L.cell - 2} h={L.cell} size={fs} text={f ? `f${f}` : ''} fill={f ? roleFill('V', 0.35) : 'none'} hatch={f ? undefined : tools.hatch} stroke={f ? C.faint : C.red} /></g>)}
        <T x={0} y={fs * 1.6 + L.cell / 2 + fs * 0.35} size={fs} fill={C.muted}>held in</T>
        <T x={L.lab + 6 * L.cell + L.cell / 2} y={fs * 1.6 + L.cell + fs * 1.3} size={fs} anchor="end" fill={C.red}>source 6: coverage 0</T></g>;
    }}</Draw>
    <Key items={[[C.T, 'T: trains this fold'], [C.V, 'V: held out in this fold'], [C.amber, 'inspected cell'], [C.red, 'never held', 'hatch']]} />
    <Source>Constructed example; the masks match cv_tiny.py and fold_fitted_pipeline.py.</Source>
  </Figure>;
}

/* ---------- D05 and L01a: the three fold rulers ---------- */
/** Assign each label the lowest level where it clears the previous label on that level. */
export function labelLevels(items, gap = 4) {
  const order = items.map((it, i) => i).sort((p, q) => items[p].x - items[q].x || p - q), right = [], level = items.map(() => 0);
  for (const i of order) {
    const left = items[i].x - items[i].w / 2;
    let k = 0; while (right[k] !== undefined && right[k] + gap > left) k++;
    right[k] = items[i].x + items[i].w / 2; level[i] = k;
  }
  return level;
}
function FoldRulers({ rows, domain = [0, 6], label, selected = null }) {
  const trace = foldTrace(rows);
  return <Draw label={label} layout={(w, fs) => {
    const m = fs * 1.2, X = v => m + (v - domain[0]) / (domain[1] - domain[0]) * (w - 2 * m);
    const blocks = trace.folds.map(f => {
      const train = rows.filter(r => !f.held.includes(r.id));
      const tl = labelLevels(train.map(r => ({ x: X(r.x), w: tw(String(r.id), fs) })));
      const ql = labelLevels(f.queries.map(q => ({ x: X(q.x), w: Math.max(tw(String(q.id), fs), tw(`${q.prediction}✗`, fs)) })));
      const up = Math.max(0, ...tl) + 1, down = Math.max(0, ...ql) + 1;
      return { train, tl, ql, up, down, h: fs * 1.6 + up * fs * 1.4 + fs * 0.6 + fs * 3.2 + down * fs * 2.7 + fs * 0.8 };
    });
    let y = 0; blocks.forEach(bl => { bl.y0 = y; y += bl.h; });
    return { X, blocks, height: y + fs * 4.4, scaleY: y + fs * 0.6 };
  }}>{(L, tools) => {
    const { fs } = tools, X = L.X, step = domain[1] - domain[0] > 6 ? 2 : 1, ticks = [];
    for (let v = domain[0]; v <= domain[1]; v += step) ticks.push(v);
    const scale = <g key="scale"><line x1={X(domain[0])} x2={X(domain[1])} y1={L.scaleY} y2={L.scaleY} stroke={C.line} />{ticks.map(v => <g key={v}><line x1={X(v)} x2={X(v)} y1={L.scaleY} y2={L.scaleY + 4} stroke={C.line} /><T x={X(v)} y={L.scaleY + fs * 1.3} size={fs} anchor="middle" fill={C.muted}>{v}</T></g>)}<T x={X(domain[1])} y={L.scaleY + fs * 2.8} size={fs} anchor="end" fill={C.muted}>x</T></g>;
    return [scale, ...trace.folds.map((f, k) => {
      const B = L.blocks[k], y0 = B.y0, trainY = y0 + fs * 1.6 + B.up * fs * 1.4 + fs * 0.6, axisY = trainY + fs * 1.6, queryY = axisY + fs * 1.6;
      return <g key={k}>
        <T x={0} y={y0 + fs * 1.1} size={fs} fill={C.muted}>{`Fold ${f.fold}: trains ${f.train.join(', ')}; holds ${f.held.join(', ')}`}</T>
        <line x1={X(domain[0])} x2={X(domain[1])} y1={axisY} y2={axisY} stroke={C.faint} />
        {ticks.map(v => <line key={v} x1={X(v)} x2={X(v)} y1={axisY - 3} y2={axisY + 3} stroke={C.faint} />)}
        {f.queries.map(q => <Arrow key={q.id} x1={X(q.x)} y1={queryY - 7} x2={X(rows[q.source].x)} y2={trainY + 8} colour={q.correct ? C.line : C.red} tools={tools} gap={1} />)}
        {B.train.map((r, i) => {
          const x = X(r.x);
          return <g key={r.id}>{r.y ? <circle cx={x} cy={trainY} r={5.5} fill={C.T} /> : <rect x={x - 5} y={trainY - 5} width={10} height={10} fill="none" stroke={C.T} strokeWidth="2" />}
            <T x={x} y={trainY - 9 - B.tl[i] * fs * 1.4} size={fs} anchor="middle" fill={selected === r.id ? C.amber : C.text}>{`${r.id}`}</T></g>;
        })}
        {f.queries.map((q, i) => {
          const x = X(q.x), dy = B.ql[i] * fs * 2.7;
          return <g key={q.id}><path d={`M${x},${queryY - 7}l7,7l-7,7l-7,-7Z`} fill={q.y ? C.V : 'none'} stroke={C.V} strokeWidth="2" />
            <T x={x} y={queryY + 7 + fs * 1.05 + dy} size={fs} anchor="middle" fill={selected === q.id ? C.amber : C.text}>{`${q.id}`}</T>
            <T x={x} y={queryY + 7 + fs * 2.45 + dy} size={fs} anchor="middle" fill={q.correct ? C.text : C.red}>{`${q.prediction}${q.correct ? '✓' : '✗'}`}</T></g>;
        })}
      </g>;
    })];
  }}</Draw>;
}
const RULER_KEY = [[C.T, 'training reference (● class 1, ▢ class 0)'], [C.V, 'held query (◆ target 1, ◇ target 0)'], [C.red, 'arrow to a wrong nearest source', 'line']];
function D05() {
  const t = foldTrace(SEVEN_ROWS);
  return <Figure id="D05" name="Three fold rulers: each held query connects to its nearest permitted training source">
    <FoldRulers rows={SEVEN_ROWS} label="For each fold, training references sit above a shared ruler from 0 to 6 with their source IDs; held queries sit below with their IDs, prediction and correctness. An arrow joins each query to its nearest permitted source." />
    <Key items={RULER_KEY} />
    <Table caption="Fold, held IDs, nearest sources, predictions and correct count" headers={['Fold', 'Held IDs', 'Nearest source', 'Predictions', 'Correct']} rows={t.folds.map(f => [f.fold, f.held.join(', '), f.queries.map(q => q.source).join(', '), f.queries.map(q => q.prediction).join(', '), `${f.correct}/${f.size}`])} />
    <Table caption="Inspected query 0 in fold 1: distance to every permitted source" headers={['Source', 'x', 'Label', 'Distance']} rows={[3, 4, 5, 6].map(id => [id, id, 1, id === 3 ? '3 (nearest)' : String(id)])} />
  </Figure>;
}
function D06() {
  return <Figure id="D06" name="Fold mean against pooled accuracy: three equal fold tiles versus seven equal row tiles">
    <Draw label="Upper strip: fold tiles 0/3, 1/2 and 2/2 with row weights 3/7, 2/7 and 2/7, mean 1/2. Lower strip: seven row tiles, three correct, pooled 3/7. Both summaries on one 0 to 1 axis." layout={(w, fs) => ({ height: fs * 15.5 })}>{(L, tools) => {
      const { fs, w } = tools, foldW = (w - 8) / 3, rowW = (w - 12) / 7, tH = fs * 3.2, rH = fs * 2;
      const folds = [['fold 1: 0/3', 'weight 3/7', [0, 1, 2]], ['fold 2: 1/2', 'weight 2/7', [3, 4]], ['fold 3: 2/2', 'weight 2/7', [5, 6]]];
      const correct = [0, 0, 0, 0, 1, 1, 1], rowY = tH + fs * 2.6, axisY = rowY + rH + fs * 3.2, X = v => fs + v * (w - 2 * fs);
      return <g>
        {folds.map(([a, b, rows], i) => <g key={i}><rect x={i * (foldW + 4)} y={0} width={foldW} height={tH} fill={tint(C.V, 0.16)} stroke={C.V} />
          <T x={i * (foldW + 4) + foldW / 2} y={fs * 1.3} size={fs} anchor="middle">{a}</T><T x={i * (foldW + 4) + foldW / 2} y={fs * 2.6} size={fs} anchor="middle" fill={C.muted}>{b}</T>
          {rows.map(r => <line key={r} x1={i * (foldW + 4) + foldW / 2} y1={tH} x2={r * (rowW + 2) + rowW / 2} y2={rowY} stroke={C.faint} />)}</g>)}
        {correct.map((c, i) => <Cell key={i} x={i * (rowW + 2)} y={rowY} w={rowW} h={rH} size={fs} text={c ? '✓' : '✗'} textFill={c ? C.text : C.red} fill={c ? tint(C.T, 0.2) : 'none'} />)}
        <line x1={X(0)} x2={X(1)} y1={axisY} y2={axisY} stroke={C.faint} />
        {[0, 0.5, 1].map(v => <g key={v}><line x1={X(v)} x2={X(v)} y1={axisY} y2={axisY + 4} stroke={C.faint} /><T x={X(v)} y={axisY + fs * 1.3} size={fs} anchor="middle" fill={C.muted}>{v === 0.5 ? '1/2' : String(v)}</T></g>)}
        <rect x={X(0)} y={axisY + fs * 2.2} width={X(0.5) - X(0)} height={fs * 0.9} fill={C.V} />
        <T x={X(0.5) + 6} y={axisY + fs * 3} size={fs}>fold mean 1/2</T>
        <rect x={X(0)} y={axisY + fs * 3.8} width={X(3 / 7) - X(0)} height={fs * 0.9} fill={C.T} />
        <T x={X(3 / 7) + 6} y={axisY + fs * 4.6} size={fs}>pooled 3/7</T>
        {(L.height = axisY + fs * 5.2) && null}
      </g>;
    }}</Draw>
    <Source>Exact calculation. The two summaries agree when folds are equal-sized and the loss adds over rows.</Source>
  </Figure>;
}

/* ---------- D07: what was fitted and what is merely transformed ---------- */
function PrepDrawing({ train, held, label }) {
  const state = fitPrepare(train);
  const out = state ? transform(state, held) : [];
  return <Draw label={label} layout={(w, fs) => ({ height: 0 })}>{(L, tools) => {
    const { fs, w } = tools, rowH = fs * 1.8, idW = tw('ID 3', fs) + 10, colW = Math.min(tw('missing', fs) + 16, (w - idW) / 3 - 4);
    const cols = (y, header, rows) => <g>
      {header.map((h, j) => <T key={h} x={idW + j * (colW + 4) + colW / 2} y={y + fs} size={fs} anchor="middle" fill={C.muted}>{h}</T>)}
      {rows.map((r, i) => <g key={i}><T x={0} y={y + fs * 1.5 + i * (rowH + 3) + rowH / 2 + fs * 0.35} size={fs} fill={C.muted}>{r.id}</T>
        {r.cells.map((c, j) => <Cell key={j} x={idW + j * (colW + 4)} y={y + fs * 1.5 + i * (rowH + 3)} w={colW} h={rowH} size={fs} text={c.text} hatch={c.absent ? tools.hatch : undefined} fill={c.fill || 'none'} stroke={c.stroke || C.faint} />)}</g>)}
    </g>;
    const tableH = n => fs * 1.5 + n * (rowH + 3);
    const trainRows = train.map((v, i) => ({ id: `ID ${i}`, cells: [{ text: v === null ? 'absent' : fmt(v), absent: v === null, fill: v === null ? null : tint(C.T, 0.2) }, { text: v === null ? 'missing' : 'observed' }, { text: state ? fmt(state.filled[i]) : '—', fill: tint(C.T, 0.2) }] }));
    const heldRows = held.map((v, i) => ({ id: `H${i + 1}`, cells: [{ text: v === null ? 'absent' : fmt(v), absent: v === null, fill: v === null ? null : tint(C.V, 0.2) }, { text: v === null ? 'missing' : 'observed' }, { text: state ? fmt(out[i]) : '—', fill: tint(C.V, 0.2) }] }));
    const sw = Math.min((w - 12) / 4, tw('variance 4.75', fs) + 12);
    const stateCells = state ? [`median ${fmt(state.median)}`, `mean ${fmt(state.mean)}`, `variance ${fmt(state.variance)}`, `scale ${fmt(state.scale)}`] : ['no observed values'];
    const statePacked = packCells(stateCells.map(t => ({ text: t, w: Math.max(sw, tw(t, fs) + 12) })), w, 0, rowH, 4);
    const bands = [
      { h: tableH(train.length), draw: y => cols(y, ['raw', 'mask', 'filled'], trainRows) },
      { h: fs * 1.4 + statePacked.height + fs * 1.4, into: 'observed training values', colour: C.T, draw: y => <g><T x={0} y={y + fs} size={fs} fill={C.cyan}>saved state · fit on training IDs 0–3</T>
        {statePacked.cells.map((c, i) => <Cell key={i} x={c.x} y={y + fs * 1.4 + c.line * (rowH + 4)} w={c.w} h={rowH} size={fs} text={c.text} fill={tint(C.cyan, 0.16)} stroke={C.cyan} />)}</g> },
      { h: tableH(held.length), into: 'frozen fill and scale', colour: C.cyan, draw: y => cols(y, ['raw', 'mask', 'output'], heldRows) }
    ];
    const S = stackBands(bands, fs, 2.3);
    L.height = S.height;
    return <g>{S.placed.map((b, i) => <g key={i}>{b.draw(b.y)}</g>)}<BandArrows placed={S.placed} gap={S.gap} ax={fs * 0.6} tools={tools} fs={fs} /></g>;
  }}</Draw>;
}
function D07() {
  return <Figure id="D07" name="Training-only fill and scale: the saved state comes from training IDs 0 to 3, and the held values pass through it frozen">
    <PrepDrawing train={[0, 2, null, 4]} held={[10, null]} label="Training column 0, 2, absent, 4 with its mask and filled values 0, 2, 2, 4; the saved state median 2, mean 2, variance 2, scale √2 ≈ 1.4142; held values 10 and absent pass through the frozen state to 4√2 ≈ 5.6569 and 0" />
    <h4>Categorical preparation, fitted on the same training rows</h4>
    <Draw label="The categorical vocabulary missing marker, a, b; held category a maps to 0, 1, 0 and an unknown held category maps to 0, 0, 0" layout={(w, fs) => ({ height: fs * 8.4 })}>{(L, tools) => {
      const { fs, w } = tools, lw = tw('vocabulary', fs) + 12, cw = Math.min(tw('__missing__', fs) + 28, (w - lw) / 3 - 4), rowH = fs * 1.8;
      const vocab = ['__missing__', 'a', 'b'], rows = [['a', [0, 1, 0]], ['new', [0, 0, 0]]];
      return <g>{vocab.map((v, j) => <Cell key={v} x={lw + j * (cw + 3)} y={0} w={cw} h={rowH} size={fs} text={v} fill={tint(C.cyan, 0.16)} stroke={C.cyan} />)}
        <T x={0} y={rowH / 2 + fs * 0.35} size={fs} fill={C.cyan}>vocabulary</T>
        {rows.map(([name, vals], i) => <g key={name}><T x={0} y={rowH * (i + 1) + fs * 0.9 + i * 6 + rowH / 2 + fs * 0.35} size={fs} fill={C.muted}>{name}</T>
          {vals.map((v, j) => <Cell key={j} x={lw + j * (cw + 3)} y={rowH * (i + 1) + fs * 0.9 + i * 6} w={cw} h={rowH} size={fs} text={String(v)} fill={v ? tint(C.V, 0.3) : 'none'} />)}</g>)}
        <T x={0} y={fs * 8} size={fs} fill={C.muted}>held categories → indicator columns</T></g>;
    }}</Draw>
    <Source>Constructed example; fold_fitted_pipeline.py prints the same state and transforms. Changing held 10 to 100 changes only H1's output, to 49√2 ≈ 69.2965. Fitting the state on all six values instead would let the held rows move the median, mean and scale.</Source>
  </Figure>;
}

/* ---------- D08: pooling a nonlinear metric ---------- */
function Confusion({ x, y, s, cells, fs, title }) {
  const lab = [['TP', 'FN'], ['FP', 'TN']];
  return <g><T x={x + s} y={y - fs * 0.5} size={fs} anchor="middle" fill={C.muted}>{title}</T>
    {[0, 1].map(r => [0, 1].map(c => <Cell key={`${r}${c}`} x={x + c * s} y={y + r * s} w={s - 2} h={s - 2} size={fs} text={`${lab[r][c]} ${cells[r * 2 + c]}`} fill={r === c ? tint(C.T, 0.18) : tint(C.peach, 0.15)} />))}
    <T x={x - 6} y={y + s / 2 + fs * 0.35} size={fs} anchor="end" fill={C.muted}>1</T><T x={x - 6} y={y + 1.5 * s + fs * 0.35} size={fs} anchor="end" fill={C.muted}>0</T>
    <T x={x + s / 2} y={y + 2 * s + fs * 1.1} size={fs} anchor="middle" fill={C.muted}>1</T><T x={x + 1.5 * s} y={y + 2 * s + fs * 1.1} size={fs} anchor="middle" fill={C.muted}>0</T></g>;
}
function D08() {
  return <Figure id="D08" name="Two confusion tables: F1 per fold then averaged, against F1 of the pooled counts">
    <Draw label="Matrix 1 has TP 1, FN 1, FP 0, TN 0 and F1 2/3 with denominator 3. Matrix 2 has TP 0, FN 0, FP 1, TN 1 and F1 0 with denominator 1. Their mean is 1/3. Pooled counts 1, 1, 1, 1 give F1 1/2 with denominator 4." layout={(w, fs) => {
      const s = Math.max(tw('TP 1', fs) + 14, fs * 3.4), mw = 2 * s + fs * 1.6, side = w >= 2 * mw + 3 * fs;
      return { s, mw, side, height: 0 };
    }}>{(L, tools) => {
      const { fs, w } = tools, s = L.s, top = fs * 3.2;
      const m1 = { x: fs * 1.4, y: top }, m2 = L.side ? { x: fs * 1.4 + L.mw + 2 * fs, y: top } : { x: fs * 1.4, y: top + 2 * s + fs * 4.4 };
      const yPath = m2.y + 2 * s + fs * 2.6, rowH = fs * 1.9;
      const line = (y, parts) => { const p = packCells(parts.map(t => ({ text: t[0], w: tw(t[0], fs) + 14, c: t[1] })), w, 0, rowH, 6); return { p, el: p.cells.map((c, i) => <Cell key={i} x={c.x} y={y + c.line * (rowH + 6)} w={c.w} h={rowH} size={fs} text={c.text} stroke={c.c || C.faint} />) }; };
      const a = line(yPath + fs * 1.4, [['fold 1: 2·1/(2+0+1) = 2/3'], ['fold 2: 0/(0+1+0) = 0'], ['mean 1/3', C.peach]]);
      const y2 = yPath + fs * 1.4 + a.p.height + fs * 2.4;
      const b = line(y2 + fs * 1.4, [['pooled (1, 1, 1, 1)'], ['F1 = 2/(2+1+1) = 1/2', C.T]]);
      L.height = y2 + fs * 1.4 + b.p.height + fs * 1.8;
      return <g>
        <T x={0} y={fs * 1.1} size={fs} fill={C.muted}>rows: actual 1/0 · columns: predicted 1/0</T>
        <Confusion x={m1.x} y={m1.y} s={s} cells={[1, 1, 0, 0]} fs={fs} title="fold 1" />
        <Confusion x={m2.x} y={m2.y} s={s} cells={[0, 0, 1, 1]} fs={fs} title="fold 2" />
        <T x={0} y={yPath + fs} size={fs} fill={C.peach}>apply F1, then average (denominators 3 and 1)</T>{a.el}
        <T x={0} y={y2 + fs} size={fs} fill={C.T}>add counts, then apply F1 once (denominator 4)</T>{b.el}
        <T x={0} y={L.height - fs * 0.4} size={fs} fill={C.muted}>F1 = 2TP/(2TP + FP + FN); a zero denominator gives 0</T>
      </g>;
    }}</Draw>
    <Source>Exact calculation.</Source>
  </Figure>;
}

/* ---------- L01a: edit one row, every fold recomputes ---------- */
function L01a() {
  const [rows, setRows] = useState(SEVEN_ROWS.map(r => ({ ...r }))), [sel, setSel] = useState(0);
  const t = useMemo(() => foldTrace(rows), [rows]);
  const set = patch => setRows(rs => rs.map(r => (r.id === sel ? { ...r, ...patch } : r)));
  const row = rows[sel];
  return <FlowLab id="cv-lab-rows" label="Edit one row and recompute every fold">
    <FoldRulers rows={rows} domain={[0, 10]} selected={sel} label={`Three fold rulers from 0 to 10 after the edits; row ${sel} is selected`} />
    <FlowControls>
      <Select label="Row" value={String(sel)} onChange={v => setSel(Number(v))} options={rows.map(r => [String(r.id), `row ${r.id}`])} />
      <NumField label={`x of row ${sel} (0–10)`} value={row.x} min={0} max={10} step={0.5} onChange={v => set({ x: v })} />
      <div className="cv-group" role="group" aria-label={`Target of row ${sel}`}><span className="cv-group-label">target</span>{[0, 1].map(v => <Toggle key={v} pressed={row.y === v} onClick={() => set({ y: v })}>{v}</Toggle>)}</div>
      <ResetButton onClick={() => { setRows(SEVEN_ROWS.map(r => ({ ...r }))); setSel(0); }} />
    </FlowControls>
    <FlowReadout>Fold counts <strong>{t.folds.map(f => `${f.correct}/${f.size}`).join(', ')}</strong>; fold mean <strong>{t.foldMean.toString()}</strong>; pooled <strong>{t.pooled.toString()}</strong>.</FlowReadout>
    <Table caption="Each held row's nearest permitted source" headers={['Fold', 'Held row', 'Nearest source', 'Distance', 'Prediction', 'Target']} rows={t.folds.flatMap(f => f.queries.map(q => [f.fold, q.id, q.source, fmt(q.distance), q.prediction, q.y]))} />
  </FlowLab>;
}

/* ---------- L01b: build folds from K, shuffle and seed ---------- */
function L01b() {
  const [k, setK] = useState(3), [shuffle, setShuffle] = useState(false), [seed, setSeed] = useState(0);
  const order = shuffle ? seededOrder(7, seed) : [0, 1, 2, 3, 4, 5, 6];
  const folds = arraySplit(order, k), coverage = Array.from({ length: 7 }, (_, i) => folds.filter(f => f.includes(i)).length);
  return <FlowLab id="cv-lab-folds" label="Build the folds from K, shuffling and seed">
    <RoleMatrix folds={folds} n={7} label={`Role matrix for ${k} folds${shuffle ? `, shuffled with seed ${seed}` : ', unshuffled'}`} />
    <FlowControls>
      <NumField label="Folds K (2–7)" value={k} min={2} max={7} onChange={v => setK(Math.round(v))} width={3} />
      <div className="cv-group" role="group" aria-label="Shuffle"><span className="cv-group-label">shuffle</span><Toggle pressed={!shuffle} onClick={() => setShuffle(false)}>off</Toggle><Toggle pressed={shuffle} onClick={() => setShuffle(true)}>on</Toggle></div>
      {shuffle ? <NumField label="Seed (0–99)" value={seed} min={0} max={99} onChange={v => setSeed(Math.round(v))} width={3} /> : <p className="cv-field"><span>Seed</span><span>inactive while shuffle is off</span></p>}
      <ResetButton onClick={() => { setK(3); setShuffle(false); setSeed(0); }} />
    </FlowControls>
    <FlowReadout>Fold sizes <strong>{folds.map(f => f.length).join(', ')}</strong>; held turns per row <strong>{coverage.join(', ')}</strong>: {coverage.every(c => c === 1) ? 'every row is held exactly once.' : 'some row is not held exactly once.'}</FlowReadout>
    <p className="cv-source">Sizes follow np.array_split; the shuffled order comes from a small seeded generator in this page, not NumPy's random stream.</p>
  </FlowLab>;
}

/* ---------- L02: edit training and held values ---------- */
const L02_CELLS = [['t0', 'training ID 0', 0], ['t1', 'training ID 1', 1], ['t3', 'training ID 3', 3], ['h0', 'held H1', 0]];
function L02() {
  const [train, setTrain] = useState([0, 2, null, 4]), [held, setHeld] = useState([10, null]), [which, setWhich] = useState('h0');
  const [kind, idx] = [which[0], Number(which[1])];
  const value = kind === 't' ? train[idx] : held[idx];
  const set = v => (kind === 't' ? setTrain(t => t.map((x, i) => (i === idx ? v : x))) : setHeld(h => h.map((x, i) => (i === idx ? v : x))));
  const state = fitPrepare(train), out = transform(state, held);
  return <FlowLab id="cv-lab-prepare" label="Edit training and held values around the saved state">
    <PrepDrawing train={train} held={held} label={`Training ${train.map(v => (v === null ? 'absent' : fmt(v))).join(', ')}; held ${held.map(v => (v === null ? 'absent' : fmt(v))).join(', ')}`} />
    <FlowControls>
      <Select label="Cell" value={which} onChange={setWhich} options={L02_CELLS.map(([k, t]) => [k, t])} />
      <NumField label="Value (−20 to 120)" value={value} min={-20} max={120} step={0.5} onChange={set} />
      <ResetButton onClick={() => { setTrain([0, 2, null, 4]); setHeld([10, null]); setWhich('h0'); }} />
    </FlowControls>
    <dl className="cv-readout-grid" aria-live="polite">
      {[['median', fmt(state.median)], ['mean', fmt(state.mean)], ['variance', fmt(state.variance)], ['scale', fmt(state.scale)], ['held outputs', out.map(v => fmt(v)).join(', ')]].map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}
    </dl>
  </FlowLab>;
}

export const foundationDrawings = { D01, D02, D03, D04, D05, D06, D07, D08, L01a, L01b, L02 };
