import { useId } from 'react';
import { csvBoundarySource, csvBoundaryFields } from '../../data/csv-parsing-model.js';
import './file-io.css';

// Drawings for the scientific file formats lesson. See file-io.css for the colour vocabulary.
// Every drawing is at most 360 units wide; its smallest label is 13 units.

export function useFioIds() {
  const id = useId().replace(/:/g, '');
  return { n: `fio-mn-${id}`, a: `fio-ma-${id}`, b: `fio-mb-${id}`, x: `fio-mx-${id}`, d: `fio-md-${id}` };
}

export function FioDefs({ ids }) {
  return <defs>
    {[['n', ''], ['a', ' fio-head--a'], ['b', ' fio-head--b'], ['x', ' fio-head--x'], ['d', ' fio-head--d']].map(([key, tone]) =>
      <marker key={key} id={ids[key]} viewBox="0 0 8 8" markerWidth="8" markerHeight="8" refX="7.5" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L8,4 L0,8 Z" className={`fio-head${tone}`} /></marker>)}
  </defs>;
}

export function Arrow({ ids, d, tone = 'n' }) {
  return <path d={d} className={`fio-ln${tone === 'n' ? '' : ` fio-ln--${tone}`}`} markerEnd={`url(#${ids[tone]})`} />;
}

/** A drawn x (two strokes) centred on (x, y). */
export function Cross({ x, y, r = 5 }) {
  return <path className="fio-cross" d={`M${x - r},${y - r} L${x + r},${y + r} M${x + r},${y - r} L${x - r},${y + r}`} />;
}

/** A drawn check mark centred on (x, y). */
export function Check({ x, y, r = 5 }) {
  return <path className="fio-check" d={`M${x - r},${y} L${x - r * 0.3},${y + r * 0.7} L${x + r},${y - r * 0.8}`} />;
}

export function Drawing({ W, H, label, children, interactive = false }) {
  return <svg className="fio-svg" viewBox={`-4 -4 ${W + 8} ${H + 8}`} role={interactive ? 'group' : 'img'} aria-label={label} style={{ '--fio-w': `${((W + 8) / 15.5).toFixed(2)}em` }}>{children}</svg>;
}

const hex = ch => ch.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0');

// Section 2: one record as bytes, the characters they decode to, and the fields a CSV parser finds.
function ByteLine({ y, chars, roles }) {
  return <g>
    {[...chars].map((ch, i) => {
      const x = 12 + i * 28, role = roles[i];
      const box = role === 'data' ? 'fio-box fio-box--a' : role === 'boundary' ? 'fio-box fio-box--edge' : role === 'quote' ? 'fio-box fio-box--ghost' : 'fio-box';
      return <g key={i}>
        <rect x={x} y={y} width="26" height="24" className={box} />
        <text x={x + 13} y={y + 17} textAnchor="middle" className={`fio-m ${role === 'data' ? 'fio-ta' : 'fio-s'}`}>{hex(ch)}</text>
        <rect x={x} y={y + 26} width="26" height="26" className={box} />
        <text x={x + 13} y={y + 45} textAnchor="middle" className={`fio-m fio-big${role === 'data' ? ' fio-ta' : ''}`}>{ch}</text>
      </g>;
    })}
  </g>;
}

function Bracket({ x1, x2, y, label, tone = '' }) {
  return <g>
    <path d={`M${x1 + 2},${y - 5} L${x1 + 2},${y} L${x2 - 2},${y} L${x2 - 2},${y - 5}`} className={`fio-ln${tone ? ` fio-ln--${tone}` : ''}`} />
    <text x={(x1 + x2) / 2} y={y + 18} textAnchor="middle" className={tone === 'a' ? 'fio-ta' : ''}>{label}</text>
  </g>;
}

export function BytesToFieldsFigure() {
  const cell = i => 12 + i * 28;
  return <figure className="fio-fig" data-fio-figure="bytes">
    <Drawing W={360} H={268} label="The record 001,18.5,C,quote room,north quote as 23 UTF-8 bytes in two rows. Each byte is shown in hex above the character it decodes to. First row: 30 30 31 decode to 001, the sample_id field; 2C is a comma; 31 38 2E 35 decode to 18.5, the temperature field; 2C; 43 decodes to C, the unit field; 2C. These three outlined 2C bytes are boundaries between fields. Second row: 22 is a quote mark, then r o o m, then 2C, a comma inside the quotes drawn in amber because it is data, then n o r t h, then a closing 22 quote. The site field is room,north; the parser removes the two quote marks.">
      <text x="0" y="12" className="fio-s">each byte in hex, above the character it decodes to</text>
      <ByteLine y={22} chars={'001,18.5,C,'} roles={['', '', '', 'boundary', '', '', '', '', 'boundary', '', 'boundary']} />
      <Bracket x1={cell(0)} x2={cell(3) - 2} y={84} label="sample_id" />
      <Bracket x1={cell(4)} x2={cell(8) - 2} y={84} label="temperature" />
      <Bracket x1={cell(9)} x2={cell(10) - 2} y={84} label="unit" />
      <text x="0" y="126">outlined <tspan className="fio-m">2C</tspan>: a comma between fields, a boundary</text>
      <ByteLine y={140} chars={'"room,north"'} roles={['quote', '', '', '', '', 'data', '', '', '', '', '', 'quote']} />
      <Bracket x1={cell(1)} x2={cell(11) - 2} y={202} label="site = room,north" tone="a" />
      <text x="0" y="244">amber <tspan className="fio-m fio-ta">2C</tspan>: inside the quotes, so it is data</text>
      <text x="0" y="262">dashed <tspan className="fio-m">22</tspan>: quote marks, removed by the parser</text>
    </Drawing>
  </figure>;
}

// Section 2: the same three bytes decoded with two encodings.
export function EncodingFigure() {
  const ids = useFioIds();
  const bx = [110, 160, 210];
  return <figure className="fio-fig" data-fio-figure="encoding">
    <Drawing W={360} H={248} label="The unit °C written as UTF-8 is three bytes, C2 B0 43. Read as UTF-8, C2 and B0 together decode to one character, the degree sign, and 43 decodes to C: two characters, °C, correct. Read as Latin-1, every byte becomes its own character: C2 becomes Â, B0 becomes the degree sign and 43 becomes C, giving three characters, Â°C, with no error raised but the wrong text. Going the other way, the Latin-1 bytes B0 43 read as UTF-8 raise UnicodeDecodeError, because B0 cannot start a UTF-8 character.">
      <FioDefs ids={ids} />
      <text x="0" y="12" className="fio-s">the unit °C, saved as UTF-8</text>
      <text x="100" y="42" textAnchor="end" className="fio-s">bytes</text>
      {['C2', 'B0', '43'].map((h, i) => <g key={h}><rect x={bx[i]} y="24" width="48" height="26" className="fio-box" /><text x={bx[i] + 24} y="42" textAnchor="middle" className="fio-m">{h}</text></g>)}
      <text x="100" y="94" textAnchor="end">read as UTF-8</text>
      <rect x="110" y="74" width="98" height="30" className="fio-box fio-box--a" />
      <text x="159" y="95" textAnchor="middle" className="fio-m fio-big fio-ta">°</text>
      <rect x="210" y="74" width="48" height="30" className="fio-box fio-box--a" />
      <text x="234" y="95" textAnchor="middle" className="fio-m fio-big fio-ta">C</text>
      <path d="M112,58 L112,64 L206,64 L206,58" className="fio-ln fio-ln--a" />
      <Check x={278} y={89} />
      <text x="292" y="94">°C</text>
      <text x="100" y="146" textAnchor="end">read as Latin-1</text>
      {['Â', '°', 'C'].map((ch, i) => <g key={ch}><rect x={bx[i]} y="126" width="48" height="30" className={i === 0 ? 'fio-box fio-box--x' : 'fio-box'} /><text x={bx[i] + 24} y="147" textAnchor="middle" className={`fio-m fio-big${i === 0 ? ' fio-tx' : ''}`}>{ch}</text></g>)}
      <Cross x={278} y={141} />
      <text x="292" y="146" className="fio-tx">Â°C</text>
      <text x="0" y="180">Latin-1 gives every byte its own character, so it</text>
      <text x="0" y="198">never fails: it silently returns the wrong text.</text>
      <text x="0" y="224">Latin-1 bytes <tspan className="fio-m">B0 43</tspan> read as UTF-8:</text>
      <Cross x={6} y={237} r={4.5} />
      <text x="18" y="242" className="fio-tx">UnicodeDecodeError, invalid start byte</text>
    </Drawing>
  </figure>;
}

// Section 2: the same record read by the CSV parser and by split(",").
export function CsvBoundaryDiagram() {
  const split = csvBoundarySource.split(',');
  const names = ['sample_id', 'temperature', 'unit', 'site'];
  const fw = [70, 84, 44, 112], fx = [0, 76, 166, 216];
  const pw = [56, 56, 56, 70, 80], px = [0, 62, 124, 186, 262];
  return <figure className="fio-fig" data-fio-figure="csv-split">
    <Drawing W={360} H={192} label={`The source text ${csvBoundarySource}. The CSV reader finds 4 fields, all strings: sample_id 001, temperature 18.5, unit C, and site room,north in amber, with the quotes removed and the inner comma kept. split at every comma finds 5 pieces, all strings, drawn dashed: 001, 18.5, C, quote room, and north quote.`}>
      <text x="0" y="16" className="fio-m fio-big" fontWeight="400">001<tspan className="fio-h">,</tspan>18.5<tspan className="fio-h">,</tspan>C<tspan className="fio-h">,</tspan><tspan className="fio-ta">"room,north"</tspan></text>
      <text x="0" y="46" className="fio-h">CSV reader: 4 fields, all str</text>
      {csvBoundaryFields.map((field, i) => <g key={i}>
        <rect x={fx[i]} y="54" width={fw[i]} height="46" className={i === 3 ? 'fio-box fio-box--a' : 'fio-box'} />
        <text x={fx[i] + 6} y="72" className="fio-s">{names[i]}</text>
        <text x={fx[i] + 6} y="92" className={`fio-m fio-big${i === 3 ? ' fio-ta' : ''}`} fontWeight="400">{field}</text>
      </g>)}
      <text x="0" y="134" className="fio-h"><tspan className="fio-m">split(",")</tspan>: 5 pieces, all str</text>
      {split.map((piece, i) => <g key={i}>
        <rect x={px[i]} y="142" width={pw[i]} height="46" className="fio-box fio-box--split" />
        <text x={px[i] + 6} y="160" className="fio-s">piece {i + 1}</text>
        <text x={px[i] + 6} y="180" className="fio-m fio-big" fontWeight="400">{piece}</text>
      </g>)}
    </Drawing>
  </figure>;
}

// Section 4: the envelope dict, its JSON text and the dict json.loads restores.
export function JsonEnvelopeFigure() {
  const ids = useFioIds();
  const rows = [["'001'", '18.5', "'C'", "'room,north'"], ["'002'", 'None', "'C'", "'room south'"], ["'003'", '0.0', "'C'", "'room south'"]];
  const json = ['{"schema_version": 1,', ' "temperature_unit": "C",', ' "records": [', '  {"sample_id": "001", …},', '  {"sample_id": "002",', '   "temperature": null, …},', '  {"sample_id": "003", …}]}'];
  return <figure className="fio-fig" data-fio-figure="json-envelope">
    <Drawing W={360} H={562} label="The envelope is a Python dict with schema_version 1, temperature_unit C and records, a list of three dicts: 001 with temperature 18.5, 002 with temperature None, 003 with temperature 0.0, all unit C. json.dumps with allow_nan=False turns it into JSON text, where record 002's None appears as null at the same position. json.loads turns that text back into a dict: null becomes None again and 001 is still a string, so restored equals envelope is True. Below, the same dumps call on a record whose temperature is float nan stops with ValueError: Out of range float values are not JSON compliant: nan.">
      <FioDefs ids={ids} />
      <rect x="0" y="0" width="360" height="170" className="fio-box" />
      <text x="10" y="20" className="fio-h">Python dict: the envelope</text>
      <text x="10" y="42" className="fio-m">schema_version: 1</text>
      <text x="10" y="60" className="fio-m">temperature_unit: 'C'</text>
      <text x="10" y="78" className="fio-m">records: a list of 3 dicts</text>
      {['sample_id', 'temperature', 'unit', 'site'].map((h, i) => <text key={h} x={[18, 100, 196, 238][i]} y="100" className="fio-s">{h}</text>)}
      <path d="M14,106 L346,106" className="fio-ln fio-ln--d" />
      {rows.map((row, r) => <g key={r}>
        {r === 1 && <rect x="96" y="128" width="44" height="20" className="fio-hl-a" />}
        {row.map((v, i) => <text key={i} x={[18, 100, 196, 238][i]} y={124 + r * 20} className={`fio-m${r === 1 && i === 1 ? ' fio-ta' : ''}`}>{v}</text>)}
      </g>)}
      <Arrow ids={ids} d="M24,172 L24,212" />
      <text x="36" y="197" className="fio-m">json.dumps(envelope, allow_nan=False)</text>
      <rect x="0" y="216" width="360" height="158" className="fio-box" />
      <text x="10" y="236" className="fio-h">JSON text <tspan className="fio-s" fontWeight="400">(one line; wrapped and shortened here)</tspan></text>
      {json.map((line, i) => i === 5
        ? <text key={i} x="10" y={258 + i * 18} className="fio-m fio-pre">{'   "temperature": '}<tspan className="fio-ta" fontWeight="700" textDecoration="underline">null</tspan>{', …},'}</text>
        : <text key={i} x="10" y={258 + i * 18} className="fio-m fio-pre">{line}</text>)}
      <Arrow ids={ids} d="M24,376 L24,416" />
      <text x="36" y="401" className="fio-m">json.loads(text)</text>
      <rect x="0" y="420" width="360" height="62" className="fio-box" />
      <text x="10" y="442">dict again: <tspan className="fio-m fio-ta">null</tspan> → <tspan className="fio-m fio-ta">None</tspan>, <tspan className="fio-m">'001'</tspan> still a str</text>
      <Check x={16} y={464} />
      <text x="28" y="469" className="fio-m">restored == envelope → True</text>
      <text x="0" y="510" className="fio-s">same dumps call, one temperature float('nan'):</text>
      <rect x="0" y="518" width="360" height="42" className="fio-box fio-box--x" />
      <Cross x={14} y={539} />
      <text x="28" y="535" className="fio-m fio-tx">ValueError: Out of range float</text>
      <text x="28" y="553" className="fio-m fio-tx">values are not JSON compliant: nan</text>
    </Drawing>
  </figure>;
}

// Section 5: the same three records stored record by record and field by field.
export function RowColumnFigure() {
  const records = [['001', '18.5', 'C', 'room,north'], ['002', '', 'C', 'room south'], ['003', '0.0', 'C', 'room south']];
  const fields = ['sample_id', 'temperature', 'unit', 'site'];
  const rowCells = records.flatMap((rec, r) => rec.map((v, f) => ({ v, f, r })));
  const colCells = fields.flatMap((_, f) => records.map((rec, r) => ({ v: rec[f], f, r })));
  const y = i => 44 + i * 24, X1 = 40, X2 = 166, W = 110;
  const cellBox = c => c.f === 1 ? (c.v === '' ? 'fio-box fio-box--ghost' : 'fio-box fio-box--read') : 'fio-box';
  const cellText = (c, x, i) => <text x={x + W / 2} y={y(i) + 16} textAnchor="middle" className={c.v === '' ? 'fio-s' : `fio-m${c.f === 1 ? ' fio-ta' : ''}`}>{c.v === '' ? 'missing' : c.v}</text>;
  return <figure className="fio-fig" data-fio-figure="row-column">
    <Drawing W={360} H={376} label="The three records stored two ways, from the start of the file at the top to the end at the bottom. Row-oriented storage keeps each record together: 001, 18.5, C, room,north, then 002, missing, C, room south, then 003, 0.0, C, room south. Columnar storage keeps each field together: the three sample IDs, then the three temperatures 18.5, missing and 0.0, then the three units, then the three sites. The query mean of temperature needs the amber temperature cells: in the row layout they are three separate cells, one inside each record; in the columnar layout they are one contiguous run of three cells.">
      <text x={X1 + W / 2} y="12" textAnchor="middle" className="fio-h">row-oriented</text>
      <text x={X1 + W / 2} y="30" textAnchor="middle" className="fio-s">record after record</text>
      <text x={X2 + W / 2} y="12" textAnchor="middle" className="fio-h">columnar</text>
      <text x={X2 + W / 2} y="30" textAnchor="middle" className="fio-s">field after field</text>
      {rowCells.map((c, i) => <g key={`r${i}`}><rect x={X1} y={y(i)} width={W} height="22" className={cellBox(c)} />{cellText(c, X1, i)}</g>)}
      {colCells.map((c, i) => <g key={`c${i}`}><rect x={X2} y={y(i)} width={W} height="22" className={cellBox(c)} />{cellText(c, X2, i)}</g>)}
      {records.map((_, r) => <g key={r}><path d={`M36,${y(r * 4) + 2} L33,${y(r * 4) + 2} L33,${y(r * 4 + 3) + 20} L36,${y(r * 4 + 3) + 20}`} className="fio-ln" /><text x="28" y={y(r * 4) + 52} textAnchor="end">rec {r + 1}</text></g>)}
      {fields.map((name, f) => <g key={name}><path d={`M282,${y(f * 3) + 2} L285,${y(f * 3) + 2} L285,${y(f * 3 + 2) + 20} L282,${y(f * 3 + 2) + 20}`} className="fio-ln" /><text x="290" y={y(f * 3) + 40} className={f === 1 ? 'fio-ta' : ''}>{name}</text></g>)}
      {[1, 5, 9].map(i => <rect key={i} x={X1 - 3} y={y(i) - 2} width={W + 6} height="26" className="fio-query" />)}
      <rect x={X2 - 3} y={y(3) - 2} width={W + 6} height="74" className="fio-query" />
      <text x="0" y="348">mean of temperature reads, outlined:</text>
      <text x={X1 + W / 2} y="370" textAnchor="middle">3 separate cells</text>
      <text x={X2 + W / 2} y="370" textAnchor="middle">one run of 3</text>
    </Drawing>
  </figure>;
}

// Section 6: an array with named axes, and the same metadata over transposed numbers.
function ArrayGrid({ y0, values, wrong }) {
  const xs = [150, 255];
  return <g>
    <text x="200" y={y0 + 14} textAnchor="middle" className="fio-ta">sensor 001</text>
    <text x="305" y={y0 + 14} textAnchor="middle" className="fio-tb">sensor 002</text>
    {[0, 1].map(r => <g key={r}>
      <text x="140" y={y0 + 49 + r * 46} textAnchor="end">minute {r}</text>
      {[0, 1].map(c => {
        const bad = wrong && wrong[0] === r && wrong[1] === c;
        return <g key={c}>
          <rect x={xs[c]} y={y0 + 22 + r * 46} width="100" height="42" className={bad ? 'fio-box fio-box--x' : c === 0 ? 'fio-box fio-box--a' : 'fio-box fio-box--b'} />
          <text x={xs[c] + 50} y={y0 + 44 + r * 46} textAnchor="middle" className={`fio-m fio-big${bad ? ' fio-tx' : ''}`}>{values[r][c]}</text>
          <text x={xs[c] + 50} y={y0 + 59 + r * 46} textAnchor="middle" className="fio-s fio-m">[{r}, {c}]</text>
        </g>;
      })}
    </g>)}
  </g>;
}

export function ArrayAxesFigure() {
  const ids = useFioIds();
  return <figure className="fio-fig" data-fio-figure="array-axes">
    <Drawing W={360} H={448} label="A 2 by 2 array. Rows are minute 0 and minute 1; columns are sensor 001 in amber and sensor 002 in blue. Minute 0 reads 18.5 for sensor 001 at index 0, 0 and 20.0 for sensor 002 at index 0, 1; minute 1 reads 19.0 and 21.5. Below it, two files: metadata.json names the axes minute and sensor, the sensor_ids 001 and 002 and the unit C, with an arrow to the labels; values.npy holds shape (2, 2), dtype float32 and the four numbers 18.5 20.0 19.0 21.5 row by row, with an arrow to the cells. Contrast: the same metadata.json over a values.npy that holds the transpose, 18.5 19.0 20.0 21.5. Under the same labels, minute 0 sensor 002 now reads 19.0, although that sensor measured 20.0. The shape (2, 2) and dtype still match.">
      <FioDefs ids={ids} />
      <ArrayGrid y0={0} values={[['18.5', '20.0'], ['19.0', '21.5']]} />
      <rect x="0" y="140" width="170" height="88" className="fio-box" />
      <text x="10" y="160" className="fio-m fio-h">metadata.json</text>
      <text x="10" y="180">axes: minute, sensor</text>
      <text x="10" y="198">sensor_ids: 001, 002</text>
      <text x="10" y="216">unit: C</text>
      <rect x="190" y="140" width="170" height="88" className="fio-box" />
      <text x="200" y="160" className="fio-m fio-h">values.npy</text>
      <text x="200" y="180">shape (2, 2), float32</text>
      <text x="200" y="198" className="fio-m">18.5 20.0 19.0 21.5</text>
      <text x="200" y="216">row by row</text>
      <Arrow ids={ids} d="M85,138 L112,104" />
      <Arrow ids={ids} d="M305,138 L305,114" />
      <text x="0" y="262" className="fio-s">contrast: the same metadata.json, but values.npy</text>
      <text x="0" y="280" className="fio-s">holds the transpose: <tspan className="fio-m">18.5 19.0 20.0 21.5</tspan></text>
      <ArrayGrid y0={292} values={[['18.5', '19.0'], ['20.0', '21.5']]} wrong={[0, 1]} />
      <Cross x={344} y={326} r={4.5} />
      <text x="0" y="420">minute 0, sensor 002 now reads 19.0, not 20.0</text>
      <text x="0" y="440">Shape (2, 2) and dtype float32 still match.</text>
    </Drawing>
  </figure>;
}

// Section 7: versioned folders and one pointer.
export function ManifestFigure() {
  const ids = useFioIds();
  return <figure className="fio-fig" data-fio-figure="manifest">
    <Drawing W={360} H={300} label="A pointer named current, drawn in amber, points to folder v1, which holds values.npy and metadata.json. A dashed arrow from current to folder v2, which holds its own values.npy and metadata.json, shows the one switch made only after both v2 files validate. Below, crossed out in salmon, the mixed state that replacing files one at a time can publish: values.npy from v2 next to metadata.json from v1.">
      <FioDefs ids={ids} />
      <rect x="120" y="0" width="120" height="34" className="fio-box fio-box--a" />
      <text x="180" y="22" textAnchor="middle" className="fio-m fio-ta">current</text>
      <Arrow ids={ids} d="M150,36 L90,82" tone="a" />
      <Arrow ids={ids} d="M210,36 L270,82" tone="d" />
      <rect x="0" y="86" width="170" height="86" className="fio-box" />
      <text x="10" y="106" className="fio-m fio-h">v1/</text>
      <text x="48" y="106" className="fio-s">published</text>
      <text x="10" y="132" className="fio-m">values.npy</text>
      <text x="10" y="156" className="fio-m">metadata.json</text>
      <rect x="190" y="86" width="170" height="86" className="fio-box fio-box--b" />
      <text x="200" y="106" className="fio-m fio-h">v2/</text>
      <text x="238" y="106" className="fio-s">new, validated</text>
      <text x="200" y="132" className="fio-m">values.npy</text>
      <text x="200" y="156" className="fio-m">metadata.json</text>
      <text x="0" y="198">dashed: one switch of current, made only after</text>
      <text x="0" y="216">both v2 files validate</text>
      <text x="0" y="244" className="fio-s">replacing the files one at a time can publish:</text>
      <rect x="0" y="252" width="360" height="48" className="fio-box fio-box--x" />
      <Cross x={16} y={276} />
      <text x="32" y="272" className="fio-m">values.npy <tspan className="fio-tb">from v2</tspan></text>
      <text x="32" y="292" className="fio-m">metadata.json <tspan className="fio-s">from v1</tspan></text>
      <text x="350" y="282" textAnchor="end" className="fio-tx">mixed versions</text>
    </Drawing>
  </figure>;
}

// Section 8: one query against two chunk layouts.
function ChunkGrid({ ids, x0, chunkRows, chunkCols, label1, label2, reads, chunks }) {
  const cw = 24, ch = 16, y0 = 62, qRow = 3;
  const touched = r => Math.floor(r / chunkRows) === Math.floor(qRow / chunkRows) || chunkRows === 8;
  return <g>
    <text x={x0 + 48} y="12" textAnchor="middle" className="fio-h">{label1}</text>
    <text x={x0 + 48} y="30" textAnchor="middle" className="fio-s">{label2}</text>
    <text x={x0 + 48} y="54" textAnchor="middle" className="fio-s">sensors →</text>
    <text x={x0 - 6} y={y0 + 12} textAnchor="end" className="fio-s">time</text>
    <Arrow ids={ids} d={`M${x0 - 14},${y0 + 22} L${x0 - 14},${y0 + 120}`} tone="d" />
    {Array.from({ length: 8 }, (_, r) => Array.from({ length: 4 }, (_, c) =>
      <rect key={`${r}-${c}`} x={x0 + c * cw} y={y0 + r * ch} width={cw} height={ch} className={touched(r) ? 'fio-box fio-box--read' : 'fio-box'} />))}
    {Array.from({ length: 8 / chunkRows }, (_, i) => Array.from({ length: 4 / chunkCols }, (_, j) =>
      <rect key={`k${i}-${j}`} x={x0 + j * chunkCols * cw} y={y0 + i * chunkRows * ch} width={chunkCols * cw} height={chunkRows * ch} className="fio-chunk" />))}
    <rect x={x0 - 4} y={y0 + qRow * ch - 3} width={4 * cw + 8} height={ch + 6} className="fio-query" />
    <text x={x0 + 48} y="216" textAnchor="middle">touches {chunks}</text>
    <text x={x0 + 48} y="234" textAnchor="middle" className="fio-ta">reads {reads} cells</text>
  </g>;
}

export function ChunkQueryFigure() {
  const ids = useFioIds();
  return <figure className="fio-fig" data-fio-figure="chunks">
    <Drawing W={328} H={284} label="Two grids of 8 time steps down by 4 sensors across, divided into chunks with heavy outlines. The same query, all sensors at one time step, is the dashed outlined row in both. Left: tall chunks, each 1 sensor by 8 times. The row touches all 4 chunks, so all 32 cells are read and decompressed, shaded amber. Right: wide chunks, each 4 sensors by 2 times. The row touches 1 chunk, so 8 cells are read. The query itself needs 4 cells.">
      <FioDefs ids={ids} />
      <ChunkGrid ids={ids} x0={40} chunkRows={8} chunkCols={1} label1="tall chunks" label2="1 sensor × 8 times" reads={32} chunks="4 chunks" />
      <ChunkGrid ids={ids} x0={216} chunkRows={2} chunkCols={4} label1="wide chunks" label2="4 sensors × 2 times" reads={8} chunks="1 chunk" />
      <text x="0" y="262">dashed row: the query, all sensors at one time</text>
      <text x="0" y="280" className="fio-s">amber: read and decompressed to answer it</text>
    </Drawing>
  </figure>;
}
