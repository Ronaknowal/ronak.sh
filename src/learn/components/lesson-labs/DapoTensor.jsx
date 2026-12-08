import React from 'react';
import { Canvas, Label, Pointer, Hatch, textWidth, colours, ink } from './DapoElements.jsx';

/* One update's tensors in one picture: a ragged response-by-position grid (prompt cells grey,
 * response cells in their response colour, padding hatched, a genuine EOS outlined in white),
 * one advantage per response broadcast along its row, the selected terms summed and divided by
 * the selected count Z, and optionally the gradient returning to a shared parameter matrix.
 *
 * rows: [{ id, colour, adv, cells: [{ text, kind: 'token' | 'eos' | 'pad' | 'masked',
 *          flat, focus }] }]  */
export function TensorUpdate({ label, rows, prompt = true, gradient = false, sumLabel = 'Σ / Z' }) {
  const layout = (width, fs) => {
    const pad = 0.5 * fs;
    const gap = 0.3 * fs;
    const idW = textWidth('W', fs) + 0.4 * fs;
    const advW = Math.max(...rows.map((row) => textWidth(row.adv, fs))) + 2 * pad;
    const promptW = prompt ? textWidth('q', fs) + 2 * pad : 0;
    const widths = rows.map((row) =>
      row.cells.map((cell) => Math.max(textWidth(cell.text, fs) + 2 * pad, 2 * fs)),
    );
    const cellsW = widths.map((list) => list.reduce((a, b) => a + b + gap, 0));
    const braceW = 1.6 * fs;
    const inline = idW + advW + 1.4 * fs + (prompt ? promptW + gap : 0) + Math.max(...cellsW) + braceW;
    const stacked = inline > width;
    const cellH = 2 * fs;
    const rowH = stacked ? cellH * 2 + 0.5 * fs : cellH;
    const rowGap = 0.6 * fs;
    const top = 0.4 * fs;
    const placed = rows.map((row, index) => {
      const y = top + index * (rowH + rowGap);
      const cellY = stacked ? y + cellH + 0.5 * fs : y;
      const advX = idW;
      const advY = y;
      let x = stacked ? idW : idW + advW + 1.4 * fs;
      const promptBox = prompt ? { x, y: cellY, w: promptW } : null;
      if (prompt) x += promptW + gap;
      const cells = row.cells.map((cell, j) => {
        const box = { ...cell, x, y: cellY, w: widths[index][j] };
        x += widths[index][j] + gap;
        return box;
      });
      return { row, y, cellY, advX, advY, promptBox, cells, end: x - gap };
    });
    const braceX = Math.max(...placed.map((p) => p.end)) + 0.6 * fs;
    const gridBottom = top + rows.length * (rowH + rowGap) - rowGap;
    const sumW = textWidth(sumLabel, fs) + 2 * pad;
    const sumX = Math.min(width - sumW - 2, braceX - sumW / 2);
    const sumY = gridBottom + 1.6 * fs;
    const matrix = gradient ? { x: 0.2 * fs, y: sumY - 0.2 * fs, cell: 1.3 * fs } : null;
    const height = sumY + cellH + (gradient ? 2.6 * fs : 0.4 * fs);
    return { placed, braceX, gridBottom, sumX, sumY, sumW, cellH, top, advW, pad, stacked, matrix, height };
  };
  return (
    <Canvas label={label} layout={layout}>
      {({ placed, braceX, gridBottom, sumX, sumY, sumW, cellH, top, advW, pad, stacked, matrix, fs }) => (
        <g>
          <Hatch id="dapo-tensor-hatch" />
          {placed.map(({ row, y, cellY, advX, advY, promptBox, cells, end }) => {
            const colour = colours[row.colour % colours.length];
            const mid = cellY + cellH / 2;
            const lastSelected = [...cells].reverse().find((c) => c.kind === 'token' || c.kind === 'eos');
            return (
              <g key={row.id}>
                <Label x={0} y={(stacked ? advY : cellY) + cellH / 2 + 0.35 * fs} fill={colour} weight={700}>
                  {row.id}
                </Label>
                <rect x={advX} y={advY} width={advW} height={cellH} rx="4" fill="#1c1b19" stroke={colour} strokeWidth="2" />
                <Label x={advX + advW / 2} y={advY + cellH / 2 + 0.35 * fs} anchor="middle" fill={colour}>
                  {row.adv}
                </Label>
                {!stacked && lastSelected && (
                  <Pointer x1={advX + advW + 2} y1={mid} x2={(promptBox ? promptBox.x : cells[0].x) - 3} y2={mid} colour={colour} head={6} />
                )}
                {stacked && lastSelected && (
                  <Pointer
                    x1={advX + advW / 2}
                    y1={advY + cellH + 1}
                    x2={advX + advW / 2}
                    y2={cellY - 2}
                    colour={colour}
                    head={6}
                  />
                )}
                {promptBox && (
                  <g>
                    <rect x={promptBox.x} y={cellY} width={promptBox.w} height={cellH} rx="3" fill={ink.prompt} stroke="#5a5852" />
                    <Label x={promptBox.x + promptBox.w / 2} y={mid + 0.35 * fs} anchor="middle" fill="#cfcac0">
                      q
                    </Label>
                  </g>
                )}
                {cells.map((cell, j) => {
                  const off = cell.kind === 'pad' || cell.kind === 'masked';
                  return (
                    <g key={j}>
                      <rect
                        x={cell.x}
                        y={cellY}
                        width={cell.w}
                        height={cellH}
                        rx="3"
                        fill={off ? 'url(#dapo-tensor-hatch)' : '#232220'}
                        stroke={cell.flat ? ink.flat : cell.kind === 'eos' ? '#ffffff' : off ? '#6a665e' : colour}
                        strokeWidth={cell.kind === 'eos' || cell.flat || cell.focus ? 2.6 : 1.5}
                        strokeDasharray={cell.flat || off ? '5 3' : undefined}
                      />
                      {cell.focus && (
                        <rect x={cell.x - 3} y={cellY - 3} width={cell.w + 6} height={cellH + 6} rx="4" fill="none" stroke="#fff" strokeWidth="1.5" />
                      )}
                      <Label
                        x={cell.x + cell.w / 2}
                        y={mid + 0.35 * fs}
                        anchor="middle"
                        fill={off ? ink.muted : cell.flat ? ink.flat : colour}
                      >
                        {cell.text}
                      </Label>
                    </g>
                  );
                })}
                {lastSelected && (
                  <line x1={end + 2} y1={mid} x2={braceX} y2={mid} stroke="#8a857c" strokeWidth="1.3" />
                )}
              </g>
            );
          })}
          <line x1={braceX} y1={top + cellH / 2} x2={braceX} y2={gridBottom - cellH / 2} stroke="#8a857c" strokeWidth="1.6" />
          <Pointer x1={braceX} y1={gridBottom - cellH / 2} x2={braceX} y2={sumY - 2} colour="#8a857c" head={6} />
          <rect x={sumX} y={sumY} width={sumW} height={cellH} rx="4" fill="#1c1b19" stroke="#e4e0d8" strokeWidth="1.6" />
          <Label x={sumX + sumW / 2} y={sumY + cellH / 2 + 0.35 * fs} anchor="middle">
            {sumLabel}
          </Label>
          {matrix && (
            <g>
              {[0, 1, 2].map((r) =>
                [0, 1, 2].map((c) => (
                  <rect
                    key={`${r}/${c}`}
                    x={matrix.x + c * (matrix.cell + 3)}
                    y={matrix.y + r * (matrix.cell * 0.7 + 3) - 0.6 * fs}
                    width={matrix.cell}
                    height={matrix.cell * 0.7}
                    fill="#2c2b28"
                    stroke="#efb66b"
                  />
                )),
              )}
              <Pointer
                x1={sumX - 3}
                y1={sumY + cellH / 2}
                x2={matrix.x + 3 * (matrix.cell + 3) + 4}
                y2={sumY + cellH / 2}
                colour="#efb66b"
                dash="6 4"
                head={7}
              />
              <Label x={matrix.x} y={matrix.y + 3 * (matrix.cell * 0.7 + 3) - 0.6 * fs + 1.05 * fs} fill="#efb66b">
                shared weights θ
              </Label>
            </g>
          )}
        </g>
      )}
    </Canvas>
  );
}
