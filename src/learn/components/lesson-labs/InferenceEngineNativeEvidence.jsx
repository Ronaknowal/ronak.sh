import React, { useState } from 'react';
import {
  Figure,
  Controls,
  Select,
  Slider,
  Readout,
  Table,
  Drawing,
  Wire,
  Box,
  Label,
  Evidence,
  colours,
  fmt,
} from './InferenceEngineElements.jsx';
import {
  qkvPermutation,
  reusablePrefix,
  composedCost,
  nativeRequest,
} from '../../data/inference-engine-models.js';
import nativeInputPieces from '../../data/inference-engine-input-pieces.json';

const requests = Object.keys(colours).map((id) => [id, id]);
const T = (x, y, value, colour = '#ddd', anchor = 'start', size = 14) => (
  <Label x={x} y={y} colour={colour} anchor={anchor} size={size}>
    {value}
  </Label>
);
const shortHash = (hash) => (
  <span title={hash}>
    {hash.slice(0, 12)}…{hash.slice(-4)}
  </span>
);

function weightGrid(x, y) {
  return Array.from({ length: 4 }, (_, row) =>
    Array.from({ length: 7 }, (_, column) => (
      <rect
        key={`${row}-${column}`}
        x={x + column * 18}
        y={y + row * 12}
        width="15"
        height="9"
        fill="#203242"
        stroke={colours.D}
        strokeWidth=".5"
      />
    )),
  );
}
function kvCells(x, y, gap = 25) {
  return [0, 1].map((row) => (
    <g key={row}>
      {T(x - 24, y + 17 + row * 30, row ? 'V' : 'K')}
      {Array.from({ length: 5 }, (_, i) => (
        <rect
          key={i}
          x={x + i * gap}
          y={y + row * 30}
          width="20"
          height="24"
          fill="#262138"
          stroke={colours.B}
        />
      ))}
    </g>
  ));
}
function boundaryLayout(selected, narrow) {
  const request = selected === 'request',
    load = selected === 'load';
  if (!narrow)
    return {
      width: 900,
      height: 365,
      children: (
        <>
          <rect
            x="220"
            y="20"
            width="655"
            height="315"
            fill="none"
            stroke="#bbb"
            strokeDasharray="6 4"
          />
          {T(235, 44, 'Engine process · owns unfinished requests', '#ddd', 'start', 17)}
          <Box
            x={15}
            y={140}
            w={170}
            h={55}
            label="Client connection"
            colour={colours.A}
            selected={request}
          />
          <Box x={255} y={130} w={160} h={65} label="Queue: A, B" colour={colours.A} />
          <Box x={480} y={130} w={150} h={65} label="Model runner" colour={colours.D} />
          <rect x="680" y="115" width="170" height="120" fill="#191919" stroke={colours.B} />
          {T(695, 141, 'KV position storage', colours.B, 'start', 15)}
          {kvCells(715, 154)}
          {T(723, 222, 'Positions 0…4', '#ddd', 'start', 13)}
          <Wire x1={185} y1={158} x2={253} y2={158} colour={colours.A} />
          <Wire x1={415} y1={158} x2={478} y2={158} colour={colours.A} />
          <Wire x1={630} y1={158} x2={678} y2={158} colour={colours.B} />
          <path
            d="M555 200V265H100V200"
            fill="none"
            stroke={colours.A}
            strokeWidth={request ? 3 : 1.5}
          />
          {T(
            285,
            290,
            'Repeated request path: IDs → scores → selected IDs → bytes',
            colours.A,
            'start',
            15,
          )}
          <rect
            x="20"
            y="20"
            width="165"
            height="92"
            fill="#191919"
            stroke={load ? '#fff' : colours.D}
            strokeWidth={load ? 3 : 1.5}
          />
          {T(40, 44, 'Weight tensors', colours.D, 'start', 16)}
          {weightGrid(40, 54)}
          <path
            d="M185 62H555V123"
            fill="none"
            stroke={colours.D}
            strokeWidth={load ? 3 : 1.5}
            strokeDasharray="5 4"
          />
          {T(240, 92, 'Startup load · distinct from each request', colours.D)}
          {T(22, 355, 'Disk files persist after this connection or process ends.')}
        </>
      ),
    };
  return {
    width: 380,
    height: 590,
    children: (
      <>
        <rect
          x="10"
          y="10"
          width="165"
          height="86"
          fill="#191919"
          stroke={load ? '#fff' : colours.D}
          strokeWidth={load ? 3 : 1.5}
        />
        {T(24, 32, 'Weight tensors', colours.D)}
        {weightGrid(24, 44)}
        {T(190, 34, 'Startup load:', colours.D)}
        {T(190, 54, 'once, distinct from', colours.D)}
        {T(190, 74, 'each request', colours.D)}
        <path
          d="M92 96V104H275V160"
          fill="none"
          stroke={colours.D}
          strokeWidth={load ? 3 : 1.5}
          strokeDasharray="5 4"
        />
        <Wire x1={275} y1={150} x2={275} y2={170} colour={colours.D} />
        <rect
          x="10"
          y="118"
          width="360"
          height="300"
          fill="none"
          stroke="#bbb"
          strokeDasharray="6 4"
        />
        {T(22, 140, 'Engine process ·')}
        {T(22, 158, 'owns unfinished requests')}
        <Box x={24} y={172} w={140} h={44} label="Queue: A, B" colour={colours.A} size={14} />
        <Box x={205} y={172} w={150} h={44} label="Model runner" colour={colours.D} size={14} />
        <Wire x1={164} y1={194} x2={203} y2={194} colour={colours.A} />
        <rect x="195" y="250" width="165" height="112" fill="#191919" stroke={colours.B} />
        {T(207, 270, 'KV position storage', colours.B)}
        {kvCells(232, 280, 24)}
        {T(207, 352, 'Positions 0…4')}
        <Wire x1={280} y1={216} x2={280} y2={248} colour={colours.B} />
        <path
          d="M205 206H184V436H150"
          fill="none"
          stroke={colours.A}
          strokeWidth={request ? 3 : 1.5}
        />
        <Wire x1={150} y1={436} x2={150} y2={452} colour={colours.A} />
        <Wire x1={60} y1={454} x2={60} y2={218} colour={colours.A} />
        <Box
          x={10}
          y={454}
          w={170}
          h={44}
          label="Client connection"
          colour={colours.A}
          selected={request}
          size={14}
        />
        {T(200, 470, 'Repeated request', colours.A)}
        {T(200, 490, 'path: IDs → scores →', colours.A)}
        {T(200, 510, 'selected IDs → bytes', colours.A)}
        {T(10, 556, 'Disk files persist after this')}
        {T(10, 576, 'connection or process ends.')}
      </>
    ),
  };
}
export function EngineBoundaryFigure() {
  const [selected, setSelected] = useState('request');
  return (
    <Figure id="D01" label="Files, process and request connection">
      <Drawing
        label="Client bytes enter a process containing the queue, runner and KV storage. Weights load from a separate file store."
        {...boundaryLayout(selected, false)}
        narrow={boundaryLayout(selected, true)}
      />
      <Controls reset={() => setSelected('request')}>
        <Select
          label="Follow path"
          value={selected}
          onChange={setSelected}
          options={[
            ['request', 'Repeated request'],
            ['load', 'Startup weight load'],
          ]}
        />
      </Controls>
      <Readout>
        Weights on disk, a running engine and a client connection are separate objects. The
        highlighted path changes emphasis; both paths remain visible.
      </Readout>
    </Figure>
  );
}

function capLayout(cap, id, narrow) {
  if (!narrow)
    return {
      width: 650,
      height: 130,
      children: (
        <>
          {T(20, 28, 'Separate constructed cap: maximum new output positions', '#ddd', 'start', 16)}
          {Array.from({ length: cap }, (_, i) => (
            <Box
              key={i}
              x={20 + i * 70}
              y={55}
              w={58}
              h={38}
              label={`+${i + 1}`}
              colour={colours.D}
            />
          ))}
        </>
      ),
    };
  const rows = Math.ceil(cap / 5);
  return {
    width: 380,
    height: 64 + rows * 52,
    children: (
      <>
        {T(10, 20, 'Separate constructed cap:')}
        {T(10, 40, 'maximum new output positions')}
        {Array.from({ length: cap }, (_, i) => (
          <Box
            key={i}
            x={10 + (i % 5) * 72}
            y={56 + Math.floor(i / 5) * 52}
            w={60}
            h={40}
            label={`+${i + 1}`}
            colour={colours.D}
            size={14}
          />
        ))}
      </>
    ),
  };
}
export function RequestFieldsFigure() {
  const [id, setId] = useState('A');
  const [cap, setCap] = useState(3);
  return (
    <Figure id="D02" label="Literal completion request and result">
      <Controls reset={() => setId('A')}>
        <Select label="Native request" value={id} onChange={setId} options={requests} />
      </Controls>
      <Evidence>
        {(data) => {
          const row = nativeRequest(data, id);
          return (
            <Table
              label={`Native request ${id}: fields sent and fields returned`}
              headers={['Field', 'Direction', 'Value']}
              rows={[
                ['content', 'returned', row.output],
                ['prompt', 'sent', row.input_ids.join(', ')],
                ['n_predict', 'sent', 16],
                ['stream', 'sent', 'true'],
                ['samplers', 'sent', 'temperature'],
                ['output ID count', 'returned', row.output_ids.length],
                ['stop_type', 'returned', row.terminal.stop_type],
                ['terminal tokens', 'returned', '[]'],
              ]}
            />
          );
        }}
      </Evidence>
      <Drawing
        label={`Constructed output-slot budget: ${cap} new outputs allowed; this does not alter the native result above.`}
        {...capLayout(cap, id, false)}
        narrow={capLayout(cap, id, true)}
      />
      <Controls reset={() => setCap(3)}>
        <Slider
          label="Constructed new-token cap"
          value={cap}
          onChange={setCap}
          min={1}
          max={8}
          step={1}
        />
      </Controls>
      <Readout>
        Every native request ran with cap 16. The editable {cap}-slot example illustrates a budget
        only; EOS can stop before all slots are used.
      </Readout>
    </Figure>
  );
}

function inputLayout(ids, actual, narrow) {
  const colour = colours[actual?.id ?? 'A'];
  const pieces = actual ? nativeInputPieces[actual.id] : null;
  const name = (token, i) =>
    pieces ? JSON.stringify(pieces[i].piece) : token === 1 ? 'BOS' : `token ${i}`;
  if (!narrow)
    return {
      width: Math.max(650, ids.length * 82 + 70),
      height: 180,
      children: (
        <>
          {T(12, 33, 'Position')}
          {T(12, 97, 'ID')}
          {T(12, 146, pieces ? 'Piece' : 'Name')}
          {ids.map((token, i) => (
            <g key={i}>
              {T(110 + i * 80, 33, i, '#ddd', 'middle', 16)}
              <Wire x1={110 + i * 80} y1={42} x2={110 + i * 80} y2={70} />
              <Box x={78 + i * 80} y={72} w={65} h={43} label={token} colour={colour} />
              {T(110 + i * 80, 146, name(token, i), '#ddd', 'middle')}
            </g>
          ))}
        </>
      ),
    };
  return {
    width: 380,
    height: 48 + ids.length * 46,
    children: (
      <>
        {T(10, 22, 'Position')}
        {T(125, 22, 'Token ID')}
        {T(225, 22, pieces ? 'Exact piece' : 'Name')}
        {ids.map((token, i) => {
          const y = 36 + i * 46;
          return (
            <g key={i}>
              {T(40, y + 24, i, '#ddd', 'middle', 15)}
              <Wire x1={62} y1={y + 19} x2={108} y2={y + 19} />
              <Box x={110} y={y} w={100} h={38} label={token} colour={colour} size={14} />
              {T(225, y + 24, name(token, i))}
            </g>
          );
        })}
      </>
    ),
  };
}
export function InputIdentityFigure() {
  const [source, setSource] = useState('constructed');
  const [bos, setBos] = useState('no');
  return (
    <Figure id="D03" label="Pieces, token IDs and positions">
      <Evidence>
        {(data) => {
          const actual = source === 'constructed' ? null : nativeRequest(data, source);
          const ids = actual ? actual.input_ids : [...(bos === 'yes' ? [1] : []), 11, 12, 13];
          return (
            <>
              <p>
                {actual
                  ? `Prompt text: ${actual.terminal.prompt}`
                  : 'Constructed IDs: an optional beginning token (ID 1), then 11, 12 and 13.'}
              </p>
              <Drawing
                label="Every token ID has its own sequence position, including an inserted special token when present."
                {...inputLayout(ids, actual, false)}
                narrow={inputLayout(ids, actual, true)}
              />
              <Controls
                reset={() => {
                  setSource('constructed');
                  setBos('no');
                }}
              >
                <Select
                  label="Sequence source (native request A–D)"
                  value={source}
                  onChange={setSource}
                  options={[['constructed', 'Constructed'], ...requests]}
                />
                <Select
                  label="Constructed beginning token"
                  value={bos}
                  onChange={setBos}
                  options={[
                    ['no', 'Absent'],
                    ['yes', 'Insert BOS (ID 1)'],
                  ]}
                  disabled={source !== 'constructed'}
                />
              </Controls>
              <Readout>
                {ids.length} input IDs.{' '}
                {actual
                  ? 'Native tokenization with add_special=true; this checkpoint inserted no extra beginning ID, so the beginning-token choice is disabled.'
                  : 'These constructed IDs are not Pythia tokenization. Adding the declared beginning ID shifts later positions and increases the count.'}
              </Readout>
            </>
          );
        }}
      </Evidence>
    </Figure>
  );
}

function chainLayout(narrow) {
  const names = [
    ['Embedding', colours.A],
    ...Array.from({ length: 6 }, (_, i) => [`Block ${i}`, colours.D]),
    ['Norm', colours.B],
    ['Head', colours.C],
  ];
  if (!narrow)
    return {
      width: 940,
      height: 190,
      children: (
        <>
          {T(
            20,
            25,
            'Pythia: hidden 128 · four heads · head dimension 32 · MLP 512',
            '#ddd',
            'start',
            15,
          )}
          <Box x={15} y={60} w={95} label="Embedding" colour={colours.A} />
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i}>
              <Wire x1={110 + i * 105} y1={78} x2={124 + i * 105} y2={78} head={6} />
              <Box x={125 + i * 105} y={60} w={90} label={`Block ${i}`} colour={colours.D} />
            </g>
          ))}
          <Wire x1={740} y1={78} x2={759} y2={78} head={6} />
          <Box x={760} y={60} w={75} label="Norm" colour={colours.B} />
          <Wire x1={835} y1={78} x2={853} y2={78} head={6} />
          <Box x={855} y={60} w={75} label="Head" colour={colours.C} />
          {T(
            20,
            135,
            'Each block: residual + attention(norm input) + MLP(norm input), parallel branches.',
            '#ddd',
            'start',
            15,
          )}
          {T(
            20,
            165,
            'QKV weight reshape [4, 3, 32, 128] · rotary channels 0.25 × 32 = 8',
            '#ddd',
            'start',
            15,
          )}
        </>
      ),
    };
  return {
    width: 380,
    height: 350,
    children: (
      <>
        {T(10, 20, 'Pythia: hidden 128 · four heads')}
        {T(10, 40, 'head dimension 32 · MLP 512')}
        {names.map(([name, colour], i) => {
          const row = Math.floor(i / 3),
            col = i % 3,
            x = 10 + col * 128,
            y = 60 + row * 62;
          return (
            <g key={name}>
              <Box x={x} y={y} w={104} h={36} label={name} colour={colour} size={14} />
              {col < 2 && i < names.length - 1 && (
                <Wire x1={x + 104} y1={y + 18} x2={x + 126} y2={y + 18} head={6} />
              )}
              {col === 2 && i < names.length - 1 && (
                <>
                  <path
                    d={`M${x + 52} ${y + 36}V${y + 48}H62`}
                    fill="none"
                    stroke="#bbb"
                    strokeWidth="1.6"
                  />
                  <Wire x1={62} y1={y + 48} x2={62} y2={y + 60} head={6} />
                </>
              )}
            </g>
          );
        })}
        {T(10, 268, 'Each block: residual + attention(norm x)')}
        {T(10, 288, '+ MLP(norm x), parallel branches.')}
        {T(10, 316, 'QKV weight reshape [4, 3, 32, 128]')}
        {T(10, 336, 'rotary channels 0.25 × 32 = 8')}
      </>
    ),
  };
}
function blockLayout(narrow) {
  if (!narrow)
    return {
      width: 800,
      height: 265,
      children: (
        <>
          <Box x={20} y={108} w={85} h={43} label="Input x" colour={colours.A} />
          <path
            d="M105 130H145V48H205M145 130V210H205"
            fill="none"
            stroke={colours.A}
            strokeWidth="1.7"
          />
          <Box x={210} y={27} w={130} h={42} label="Attention norm" colour={colours.D} />
          <Wire x1={340} y1={48} x2={383} y2={48} />
          <Box x={385} y={27} w={140} h={42} label="4-head attention" colour={colours.D} />
          <Box x={210} y={189} w={130} h={42} label="MLP norm" colour={colours.B} />
          <Wire x1={340} y1={210} x2={383} y2={210} />
          <Box x={385} y={189} w={140} h={42} label="128→512→128" colour={colours.B} />
          <path
            d="M525 48H595V112M525 210H595V148M145 130H572"
            fill="none"
            stroke="#ddd"
            strokeWidth="1.7"
          />
          <circle cx="595" cy="130" r="21" fill="#191919" stroke="#eee" />
          {T(595, 137, '+', '#eee', 'middle', 21)}
          <Wire x1={616} y1={130} x2={668} y2={130} />
          <Box x={670} y={108} w={100} h={43} label="Block output" colour={colours.C} />
          {T(305, 118, 'Residual x')}
          {T(
            20,
            258,
            "The MLP does not consume attention output in this checkpoint's parallel-residual block.",
          )}
        </>
      ),
    };
  return {
    width: 380,
    height: 400,
    children: (
      <>
        <Box x={130} y={10} w={120} h={40} label="Input x" colour={colours.A} size={14} />
        <path d="M190 50V70H92V86M190 70H287V86" fill="none" stroke={colours.A} strokeWidth="1.7" />
        <Box x={10} y={88} w={165} h={40} label="Attention norm" colour={colours.D} size={14} />
        <Wire x1={92} y1={128} x2={92} y2={158} />
        <Box x={10} y={160} w={165} h={40} label="4-head attention" colour={colours.D} size={14} />
        <Box x={205} y={88} w={165} h={40} label="MLP norm" colour={colours.B} size={14} />
        <Wire x1={287} y1={128} x2={287} y2={158} />
        <Box x={205} y={160} w={165} h={40} label="128→512→128" colour={colours.B} size={14} />
        <path
          d="M92 200V250H169M287 200V250H211M190 70V229"
          fill="none"
          stroke="#ddd"
          strokeWidth="1.7"
        />
        <circle cx="190" cy="250" r="21" fill="#191919" stroke="#eee" />
        {T(190, 257, '+', '#eee', 'middle', 21)}
        {T(196, 222, 'Residual x')}
        <Wire x1={190} y1={271} x2={190} y2={292} />
        <Box x={130} y={294} w={120} h={40} label="Block output" colour={colours.C} size={14} />
        {T(10, 364, 'The MLP does not consume attention')}
        {T(10, 384, 'output in this parallel-residual block.')}
      </>
    ),
  };
}
function permutationLayout(rows, head, narrow) {
  if (!narrow)
    return {
      width: 690,
      height: 440,
      children: (
        <>
          {T(25, 25, 'Head-major source rows', '#ddd', 'start', 16)}
          {T(420, 25, 'Projection-major destination', '#ddd', 'start', 16)}
          {rows.map((row) => {
            const colour = row.head === 0 ? colours.A : colours.B;
            return (
              <g key={row.source}>
                <Wire
                  x1={240}
                  y1={52 + row.source * 30}
                  x2={420}
                  y2={52 + row.destination * 30}
                  colour={colour}
                  dashed={head !== row.head}
                />
                <Box
                  x={25}
                  y={38 + row.source * 30}
                  w={210}
                  h={27}
                  label={`${row.source}: H${row.head} ${row.projection}${row.channel}`}
                  colour={colour}
                  selected={head === row.head}
                />
                <Box
                  x={423}
                  y={38 + row.destination * 30}
                  w={220}
                  h={27}
                  label={`${row.destination}: ${row.projection} H${row.head} c${row.channel}`}
                  colour={colour}
                  selected={head === row.head}
                />
              </g>
            );
          })}
          {T(
            25,
            421,
            'Toy dimensions only; the converter performs the actual four-head permutation.',
          )}
        </>
      ),
    };
  return {
    width: 380,
    height: 470,
    children: (
      <>
        {T(10, 18, 'Source rows')}
        {T(10, 36, '(head-major)')}
        {T(220, 18, 'Destination rows')}
        {T(220, 36, '(projection-major)')}
        {rows.map((row) => {
          const colour = row.head === 0 ? colours.A : colours.B;
          return (
            <g key={row.source}>
              <Wire
                x1={160}
                y1={63 + row.source * 30}
                x2={218}
                y2={63 + row.destination * 30}
                colour={colour}
                dashed={head !== row.head}
                head={6}
              />
              <Box
                x={10}
                y={50 + row.source * 30}
                w={150}
                h={26}
                label={`${row.source}: H${row.head} ${row.projection}${row.channel}`}
                colour={colour}
                selected={head === row.head}
                size={14}
              />
              <Box
                x={220}
                y={50 + row.destination * 30}
                w={150}
                h={26}
                label={`${row.destination}: ${row.projection} H${row.head} c${row.channel}`}
                colour={colour}
                selected={head === row.head}
                size={14}
              />
            </g>
          );
        })}
        {T(10, 434, 'Toy dimensions only; the converter')}
        {T(10, 454, 'performs the four-head permutation.')}
      </>
    ),
  };
}
export function ConversionFigure() {
  const [head, setHead] = useState(0);
  const rows = qkvPermutation();
  return (
    <Figure id="D17" label="Tensor layout conversion and actual model structure">
      <Drawing
        label="The checkpoint has six sequential decoder blocks, final normalization and an output head."
        {...chainLayout(false)}
        narrow={chainLayout(true)}
      />
      <Drawing
        label="Expanded GPTNeoX block: parallel attention and MLP branches use the same block input, then sum with its residual."
        {...blockLayout(false)}
        narrow={blockLayout(true)}
      />
      <Drawing
        label="Toy two-head, two-channel QKV row permutation. Every source row connects to its exact destination."
        {...permutationLayout(rows, head, false)}
        narrow={permutationLayout(rows, head, true)}
      />
      <Controls reset={() => setHead(0)}>
        <Select
          label="Highlight toy head"
          value={head}
          onChange={(x) => setHead(Number(x))}
          options={[
            [0, 'Head 0'],
            [1, 'Head 1'],
          ]}
        />
      </Controls>
      <Evidence>
        {(data) => (
          <Readout>
            Exported inventory: {data.gguf_inventory.tensor_types.F16} F16 and{' '}
            {data.gguf_inventory.tensor_types.F32} F32 tensors. The endpoint label “(guessed) all
            F32” counts tensor types because general.file_type is absent; it does not mean every
            tensor is F32.
          </Readout>
        )}
      </Evidence>
    </Figure>
  );
}

function eventsLayout(row, event, id, narrow) {
  const label = (e) => (e.data.stop ? 'stop' : e.data.tokens[0]);
  if (!narrow)
    return {
      width: 910,
      height: 215,
      children: (
        <>
          {T(20, 27, 'SSE event number · token ID beneath (no terminal ID)', '#ddd', 'start', 15)}
          {row.events.map((e, i) => (
            <g key={i}>
              <Box
                x={20 + i * 51}
                y={45}
                w={45}
                h={38}
                label={i + 1}
                colour={colours[id]}
                selected={i === event}
                dashed={e.data.stop}
              />
              {T(42 + i * 51, 109, label(e), '#ddd', 'middle', 13)}
            </g>
          ))}
          {T(
            20,
            155,
            `First content ${fmt(row.first_content_seconds, 6)} s → terminal ${fmt(row.terminal_seconds, 6)} s`,
            '#ddd',
            'start',
            15,
          )}
          {T(
            20,
            186,
            `EOF ${fmt(row.connection_end_seconds, 6)} s · client perf_counter, one-byte reads`,
            '#ddd',
            'start',
            15,
          )}
        </>
      ),
    };
  return {
    width: 380,
    height: 380,
    children: (
      <>
        {T(10, 18, 'SSE event number; token ID beneath')}
        {T(10, 38, '(the terminal event carries no ID)')}
        {row.events.map((e, i) => {
          const x = 10 + (i % 6) * 61,
            y = 54 + Math.floor(i / 6) * 76;
          return (
            <g key={i}>
              <Box
                x={x}
                y={y}
                w={52}
                h={34}
                label={i + 1}
                colour={colours[id]}
                selected={i === event}
                dashed={e.data.stop}
                size={14}
              />
              {T(x + 26, y + 56, label(e), '#ddd', 'middle')}
            </g>
          );
        })}
        {T(10, 296, `First content ${fmt(row.first_content_seconds, 6)} s`)}
        {T(10, 316, `Terminal event ${fmt(row.terminal_seconds, 6)} s`)}
        {T(10, 336, `Connection EOF ${fmt(row.connection_end_seconds, 6)} s`)}
        {T(10, 360, 'Client perf_counter, one-byte reads')}
      </>
    ),
  };
}
export function NativeObservationFigure() {
  const [id, setId] = useState('A');
  const [event, setEvent] = useState(0);
  return (
    <Figure id="D18" label="Native event correspondence">
      <Evidence>
        {(data) => {
          const row = nativeRequest(data, id);
          const selected = row.events[event];
          return (
            <>
              <Drawing
                label="Sixteen one-ID native events followed by an empty terminal event; separate client timestamps."
                {...eventsLayout(row, event, id, false)}
                narrow={eventsLayout(row, event, id, true)}
              />
              <Controls
                reset={() => {
                  setId('A');
                  setEvent(0);
                }}
              >
                <Select label="Native request" value={id} onChange={setId} options={requests} />
                <Slider
                  label="Inspect event"
                  value={event + 1}
                  onChange={(v) => setEvent(v - 1)}
                  min={1}
                  max={17}
                  step={1}
                />
              </Controls>
              <Readout>
                <strong style={{ color: colours[id] }}>Native request {id}</strong>: {row.prompt}.
                Event {event + 1} of 17:{' '}
                {selected.data.stop ? 'terminal' : `token ${selected.data.tokens[0]}`}.
              </Readout>
              <Table
                label="Selected event and the native run's identity"
                headers={['Field', 'Value']}
                rows={[
                  ['Saved output', <span className="engine-output">{row.output}</span>],
                  ['Selected event', event + 1],
                  ['Content', JSON.stringify(selected.data.content)],
                  ['Token IDs', selected.data.tokens.join(', ') || '[]'],
                  ['Receive seconds', fmt(selected.receive_seconds, 9)],
                  ['Stop', String(selected.data.stop)],
                  ['Prompt IDs', row.input_ids.join(', ')],
                  ['GGUF SHA-256', shortHash(data.conversion.gguf.sha256)],
                  [
                    'Server exit code after the supervisor stopped it',
                    data.native.server_final_exit_code,
                  ],
                ]}
              />
              <p>
                All 17 events stay visible; the slider inspects one exact record. Empty terminal IDs
                are not counted twice. Native output quality is poor and unscored. Exit code 1 after
                termination shows that the process exited, not a graceful application shutdown.
              </p>
            </>
          );
        }}
      </Evidence>
    </Figure>
  );
}

const atlas = {
  vLLM: {
    note: 'Offline LLM is an alternative entrypoint; V1 roles are source-specific.',
    wide: (
      <>
        <Box x={10} y={20} w={160} label="HTTP API" colour={colours.A} />
        <Box x={10} y={100} w={160} label="Offline LLM" colour={colours.A} />
        <Wire x1={170} y1={38} x2={248} y2={78} />
        <Wire x1={170} y1={118} x2={248} y2={86} />
        <Box x={250} y={60} w={170} h={44} label="Engine core" colour={colours.B} />
        <Wire x1={420} y1={82} x2={518} y2={42} />
        <Wire x1={420} y1={82} x2={518} y2={123} />
        <Box x={520} y={20} w={210} label="Worker / execution" colour={colours.D} />
        <Box x={520} y={105} w={210} label="Worker / execution" colour={colours.D} />
        <Wire x1={335} y1={104} x2={335} y2={162} colour={colours.C} />
        {T(200, 186, 'KV page manager', colours.C, 'start', 15)}
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x={330 + i * 38}
            y={166}
            width={29}
            height={25}
            fill="none"
            stroke={colours.C}
          />
        ))}
        {T(10, 229, 'Two alternative entrypoints; worker count depends on the deployment.')}
      </>
    ),
    narrow: (
      <>
        <Box x={10} y={10} w={150} label="HTTP API" colour={colours.A} size={14} />
        <Box x={220} y={10} w={150} label="Offline LLM" colour={colours.A} size={14} />
        <Wire x1={85} y1={46} x2={85} y2={86} />
        <Wire x1={295} y1={46} x2={150} y2={86} />
        <Box x={10} y={88} w={170} h={40} label="Engine core" colour={colours.B} size={14} />
        <Wire x1={180} y1={108} x2={213} y2={108} colour={colours.C} />
        {T(215, 90, 'KV page manager', colours.C)}
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x={215 + i * 36}
            y={98}
            width={29}
            height={22}
            fill="none"
            stroke={colours.C}
          />
        ))}
        <Wire x1={60} y1={128} x2={60} y2={163} />
        <Wire x1={150} y1={128} x2={270} y2={163} />
        <Box x={10} y={165} w={170} label="Worker / execution" colour={colours.D} size={14} />
        <Box x={200} y={165} w={170} label="Worker / execution" colour={colours.D} size={14} />
        {T(10, 228, 'Two alternative entrypoints; worker')}
        {T(10, 248, 'count depends on the deployment.')}
      </>
    ),
    height: 258,
  },
  SGLang: {
    note: 'Native /generate sends cumulative text, so a client must keep only each new suffix.',
    wide: (
      <>
        <Box x={10} y={20} w={180} label="Request frontend" colour={colours.A} />
        <Wire x1={190} y1={38} x2={258} y2={38} />
        <Box x={260} y={20} w={180} label="Scheduler" colour={colours.B} />
        <Wire x1={440} y1={38} x2={523} y2={38} />
        <Box x={525} y={20} w={210} label="Model runner" colour={colours.D} />
        <Wire x1={350} y1={56} x2={350} y2={93} colour={colours.C} />
        <Box x={300} y={95} w={100} label="prefix" colour={colours.C} />
        <Wire x1={330} y1={131} x2={257} y2={172} colour={colours.C} />
        <Wire x1={375} y1={131} x2={453} y2={172} colour={colours.C} />
        <Box x={210} y={175} w={90} label="suffix A" colour={colours.A} />
        <Box x={410} y={175} w={90} label="suffix B" colour={colours.B} />
        {T(15, 152, 'Radix ancestry', colours.C, 'start', 15)}
        {T(530, 130, 'Native text records:', '#ddd', 'start', 15)}
        {T(530, 162, '“a” → “ab” → “abc”', '#ddd', 'start', 15)}
        {T(530, 194, 'Cumulative, not deltas')}
      </>
    ),
    narrow: (
      <>
        <Box
          x={10}
          y={10}
          w={110}
          h={42}
          label={['Request', 'frontend']}
          colour={colours.A}
          size={14}
        />
        <Wire x1={120} y1={31} x2={138} y2={31} head={6} />
        <Box x={140} y={10} w={100} h={42} label="Scheduler" colour={colours.B} size={14} />
        <Wire x1={240} y1={31} x2={258} y2={31} head={6} />
        <Box
          x={260}
          y={10}
          w={110}
          h={42}
          label={['Model', 'runner']}
          colour={colours.D}
          size={14}
        />
        <Wire x1={190} y1={52} x2={190} y2={83} colour={colours.C} />
        <Box x={140} y={85} w={100} h={34} label="prefix" colour={colours.C} size={14} />
        {T(10, 107, 'Radix ancestry', colours.C)}
        <Wire x1={170} y1={119} x2={112} y2={148} colour={colours.C} />
        <Wire x1={210} y1={119} x2={268} y2={148} colour={colours.C} />
        <Box x={60} y={150} w={100} h={34} label="suffix A" colour={colours.A} size={14} />
        <Box x={220} y={150} w={100} h={34} label="suffix B" colour={colours.B} size={14} />
        {T(10, 216, 'Native text records:')}
        {T(10, 236, '“a” → “ab” → “abc”')}
        {T(10, 256, 'Cumulative, not deltas')}
      </>
    ),
    height: 266,
  },
  'TensorRT-LLM': {
    note: 'At this pin the TensorRT engine backend is removed.',
    wide: (
      <>
        <Box x={10} y={80} w={175} label="trtllm-serve" colour={colours.A} />
        <Wire x1={185} y1={98} x2={283} y2={98} />
        <rect
          x={265}
          y={20}
          width={470}
          height={180}
          fill="none"
          stroke={colours.B}
          strokeDasharray="5 4"
        />
        {T(285, 48, 'Current PyTorch executor route', colours.B, 'start', 15)}
        <Box x={285} y={80} w={180} label="Executor" colour={colours.B} />
        <Wire x1={465} y1={98} x2={538} y2={98} />
        <Box x={540} y={80} w={175} label="PyTorch model" colour={colours.D} />
        <Box x={540} y={148} w={175} label="Checkpoint" colour={colours.C} />
        <Wire x1={625} y1={148} x2={625} y2={118} colour={colours.C} />
        {T(10, 231, 'The pinned version removed the older TensorRT engine backend.')}
      </>
    ),
    narrow: (
      <>
        <Box x={10} y={10} w={150} label="trtllm-serve" colour={colours.A} size={14} />
        <Wire x1={85} y1={46} x2={85} y2={101} />
        <rect
          x={10}
          y={70}
          width={360}
          height={170}
          fill="none"
          stroke={colours.B}
          strokeDasharray="5 4"
        />
        <Box x={22} y={103} w={150} label="Executor" colour={colours.B} size={14} />
        <Wire x1={172} y1={121} x2={203} y2={121} />
        <Box x={205} y={103} w={150} label="PyTorch model" colour={colours.D} size={14} />
        <Box x={205} y={170} w={150} label="Checkpoint" colour={colours.C} size={14} />
        <Wire x1={280} y1={170} x2={280} y2={141} colour={colours.C} />
        {T(22, 230, 'Current PyTorch executor route', colours.B)}
        {T(10, 266, 'The pinned version removed the older')}
        {T(10, 286, 'TensorRT engine backend.')}
      </>
    ),
    height: 296,
  },
  TGI: {
    note: 'Pinned README: maintenance mode; the image digest is a separate identity.',
    wide: (
      <>
        <Box x={10} y={50} w={150} label="HTTP client" colour={colours.A} />
        <Wire x1={160} y1={62} x2={238} y2={62} />
        <Wire x1={240} y1={76} x2={162} y2={76} colour={colours.C} />
        <Box x={240} y={50} w={170} label="Router" colour={colours.B} />
        <Wire x1={410} y1={68} x2={518} y2={68} />
        <rect
          x={500}
          y={15}
          width={235}
          height={145}
          fill="none"
          stroke={colours.D}
          strokeDasharray="5 4"
        />
        <Box x={520} y={50} w={195} label="Model service" colour={colours.D} />
        <Box x={540} y={111} w={155} label="Model execution" colour={colours.D} />
        <Wire x1={618} y1={86} x2={618} y2={109} />
        {T(
          10,
          199,
          'Rose arrow: the router streams SSE events back to the client',
          colours.C,
          'start',
          15,
        )}
        {T(10, 232, 'Role/service boundary; maintenance mode is a release-status distinction.')}
      </>
    ),
    narrow: (
      <>
        <Box x={10} y={10} w={140} h={40} label="HTTP client" colour={colours.A} size={14} />
        <Wire x1={150} y1={22} x2={208} y2={22} />
        <Wire x1={210} y1={38} x2={152} y2={38} colour={colours.C} />
        <Box x={210} y={10} w={160} h={40} label="Router" colour={colours.B} size={14} />
        <Wire x1={290} y1={50} x2={290} y2={88} />
        <rect
          x={150}
          y={70}
          width={220}
          height={124}
          fill="none"
          stroke={colours.D}
          strokeDasharray="5 4"
        />
        <Box x={165} y={90} w={190} label="Model service" colour={colours.D} size={14} />
        <Box x={165} y={148} w={190} label="Model execution" colour={colours.D} size={14} />
        <Wire x1={260} y1={126} x2={260} y2={146} />
        {T(10, 222, 'Rose arrow: the router streams', colours.C)}
        {T(10, 242, 'SSE events back to the client.', colours.C)}
        {T(10, 270, 'Role/service boundary; maintenance')}
        {T(10, 290, 'mode is a release-status distinction.')}
      </>
    ),
    height: 300,
  },
  'llama.cpp': {
    note: 'The Windows CPU route run for this lesson uses one slot; other backends were not tested.',
    wide: (
      <>
        <Box x={10} y={28} w={175} label="HTTP server" colour={colours.A} />
        <Wire x1={185} y1={46} x2={263} y2={46} />
        <Box x={265} y={28} w={185} label="Slot / context" colour={colours.B} />
        <Wire x1={450} y1={46} x2={533} y2={46} />
        <Box x={535} y={28} w={195} label="GGML CPU" colour={colours.D} />
        <Wire x1={350} y1={64} x2={350} y2={130} colour={colours.C} />
        {T(245, 154, 'KV context', colours.C, 'start', 15)}
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x={345 + i * 37}
            y={132}
            width={28}
            height={36}
            fill="none"
            stroke={colours.C}
          />
        ))}
        <Box x={545} y={132} w={175} label="GGUF weights" colour={colours.D} />
        <Wire x1={630} y1={132} x2={630} y2={66} colour={colours.D} />
        {T(10, 223, 'Run for this lesson: one slot, CPU, one request at a time.')}
      </>
    ),
    narrow: (
      <>
        <Box x={10} y={10} w={110} h={40} label="HTTP server" colour={colours.A} size={14} />
        <Wire x1={120} y1={30} x2={138} y2={30} head={6} />
        <Box x={140} y={10} w={110} h={40} label="Slot / context" colour={colours.B} size={14} />
        <Wire x1={250} y1={30} x2={268} y2={30} head={6} />
        <Box x={270} y={10} w={100} h={40} label="GGML CPU" colour={colours.D} size={14} />
        <Wire x1={195} y1={50} x2={195} y2={88} colour={colours.C} />
        {T(10, 112, 'KV context', colours.C)}
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x={140 + i * 30}
            y={90}
            width={24}
            height={34}
            fill="none"
            stroke={colours.C}
          />
        ))}
        <Box x={250} y={150} w={120} h={40} label="GGUF weights" colour={colours.D} size={14} />
        <Wire x1={320} y1={150} x2={320} y2={52} colour={colours.D} />
        {T(10, 222, 'Run for this lesson: one slot, CPU,')}
        {T(10, 242, 'one request at a time.')}
      </>
    ),
    height: 252,
  },
  'DeepSpeed-MII': {
    note: 'The offline pipeline and a persistent gRPC deployment have different lifetimes.',
    wide: (
      <>
        {T(10, 24, 'Offline lifetime', '#ddd', 'start', 15)}
        <Box x={10} y={42} w={175} label="mii.pipeline" colour={colours.A} />
        <Wire x1={185} y1={60} x2={273} y2={60} />
        <Box x={275} y={42} w={310} label="In-process FastGen execution" colour={colours.D} />
        {T(10, 127, 'Persistent service lifetime', '#ddd', 'start', 15)}
        <Box x={10} y={148} w={175} label="Client" colour={colours.A} />
        <Wire x1={185} y1={166} x2={263} y2={166} />
        <Box x={265} y={148} w={195} label="gRPC deployment" colour={colours.B} />
        <Wire x1={460} y1={166} x2={538} y2={166} />
        <Box x={540} y={148} w={195} label="FastGen worker" colour={colours.D} />
        {T(10, 229, 'Alternative interfaces; a client call does not create the offline pipeline.')}
      </>
    ),
    narrow: (
      <>
        {T(10, 20, 'Offline lifetime')}
        <Box x={10} y={30} w={140} h={44} label="mii.pipeline" colour={colours.A} size={14} />
        <Wire x1={150} y1={52} x2={178} y2={52} />
        <Box
          x={180}
          y={30}
          w={190}
          h={44}
          label={['In-process', 'FastGen execution']}
          colour={colours.D}
          size={14}
        />
        {T(10, 108, 'Persistent service lifetime')}
        <Box x={10} y={118} w={80} h={44} label="Client" colour={colours.A} size={14} />
        <Wire x1={90} y1={140} x2={113} y2={140} head={6} />
        <Box
          x={115}
          y={118}
          w={145}
          h={44}
          label={['gRPC', 'deployment']}
          colour={colours.B}
          size={14}
        />
        <Wire x1={260} y1={140} x2={283} y2={140} head={6} />
        <Box
          x={285}
          y={118}
          w={85}
          h={44}
          label={['FastGen', 'worker']}
          colour={colours.D}
          size={14}
        />
        {T(10, 196, 'Alternative interfaces; a client call')}
        {T(10, 216, 'does not create the offline pipeline.')}
      </>
    ),
    height: 226,
  },
};
export function EngineAtlasFigure() {
  const [selected, setSelected] = useState('llama.cpp');
  return (
    <Figure id="D19" label="Six engine architecture boundaries">
      <div className="engine-atlas">
        {Object.entries(atlas).map(([name, entry]) => (
          <div key={name} className="engine-atlas-entry" data-selected={selected === name}>
            <h3>{name}</h3>
            <Drawing
              width={780}
              height={250}
              label={`${name}: documented entrypoints, state and execution relationships.`}
              narrow={{ width: 380, height: entry.height, children: entry.narrow }}
            >
              {entry.wide}
            </Drawing>
            <p>{entry.note}</p>
          </div>
        ))}
      </div>
      <Controls reset={() => setSelected('llama.cpp')}>
        <Select
          label="Outline an engine"
          value={selected}
          onChange={setSelected}
          options={Object.keys(atlas).map((name) => [name, name])}
        />
      </Controls>
      <Readout>
        All six remain visible; the outline marks {selected}. These diagrams locate documented
        roles; they do not assign speed, support scores or identical internals. Section 10 links
        each exact source pin and complete ordinary recipe.
      </Readout>
    </Figure>
  );
}

const chars = (value) => Array.from(value);
function stripRow(x, y, value, colour, cell = 22) {
  return chars(value).map((ch, i) => (
    <g key={i}>
      <rect
        x={x + i * cell}
        y={y}
        width={cell - 3}
        height={26}
        fill={colour}
        fillOpacity=".18"
        stroke={colour}
      />
      {T(x + i * cell + (cell - 3) / 2, y + 18, ch === ' ' ? '␣' : ch, colour, 'middle')}
    </g>
  ));
}
export function CumulativeRecordsFigure() {
  const records = [
    ['Par', colours.A],
    ['Paris', colours.B],
    ['Paris is', colours.C],
  ];
  let previous = 0;
  const deltas = records.map(([text, colour]) => {
    const piece = text.slice(previous);
    previous = text.length;
    return [piece, colour];
  });
  let cursor = 0;
  const deltaCells = deltas.map(([piece, colour], i) => {
    const start = cursor;
    cursor += chars(piece).length;
    return <g key={i}>{stripRow(10 + start * 22, 262, piece, colour)}</g>;
  });
  cursor = 0;
  const wrongCells = records.map(([text, colour], i) => {
    const start = cursor;
    cursor += chars(text).length;
    return <g key={i}>{stripRow(10 + start * 20.5, 350, text, colour, 20.5)}</g>;
  });
  return (
    <Figure id="D33" label="Cumulative stream records and two adapters">
      <Drawing
        width={380}
        height={430}
        label="Three records each repeat all text so far. Taking each suffix after the previous length gives the text once; appending whole records repeats it."
      >
        {T(10, 18, 'Each native record repeats all text so far')}
        {records.map(([text, colour], i) => (
          <g key={text}>
            {T(10, 46 + i * 56, `record ${i + 1}`, colour)}
            {stripRow(90, 30 + i * 56, text, colour)}
          </g>
        ))}
        {T(10, 216, 'Delta adapter: keep the suffix after')}
        {T(10, 236, 'the previous length (Par · is · ␣is)')}
        {deltaCells}
        {T(196, 280, '= Paris is')}
        {T(10, 322, 'Wrong adapter: append every record')}
        {wrongCells}
        {T(10, 402, 'Same HTTP content type; only the adapter')}
        {T(10, 422, 'decides which characters are new.')}
      </Drawing>
      <Readout>
        Colours keep each record's identity. The delta adapter emits 3 + 2 + 3 = 8 characters; the
        appending adapter emits 3 + 5 + 8 = 16 and repeats “Par” and “Paris”, which looks like model
        repetition but is a transport adapter error.
      </Readout>
    </Figure>
  );
}

function prefixLayout(change, requested, count, stored, narrow) {
  const identity = change === 'adapter' ? 'ADAPTER DIFFERS' : 'same identity';
  if (!narrow)
    return {
      width: 760,
      height: 290,
      children: (
        <>
          <Box
            x={20}
            y={20}
            w={700}
            h={42}
            label={`Model + tokenizer + positions + adapter: ${identity}`}
            colour={colours.D}
          />
          {T(20, 108, 'Stored', '#ddd', 'start', 15)}
          {T(20, 198, 'Request', '#ddd', 'start', 15)}
          {stored.map((token, i) => (
            <g key={i}>
              <Box x={110 + i * 145} y={82} w={110} h={40} label={token} colour={colours.A} />
              <Box
                x={110 + i * 145}
                y={173}
                w={110}
                h={40}
                label={requested[i]}
                colour={colours.B}
                dashed={i >= count}
              />
              {i < 3 && (
                <>
                  <Wire
                    x1={220 + i * 145}
                    y1={101}
                    x2={253 + i * 145}
                    y2={101}
                    colour={colours.A}
                  />
                  <Wire
                    x1={220 + i * 145}
                    y1={193}
                    x2={253 + i * 145}
                    y2={193}
                    colour={colours.B}
                  />
                </>
              )}
              <Wire
                x1={165 + i * 145}
                y1={124}
                x2={165 + i * 145}
                y2={170}
                colour={i < count ? colours.D : colours.C}
                dashed={i >= count}
              />
            </g>
          ))}
          {T(
            20,
            260,
            `Reusable initial positions: ${count}/4. Matching later IDs cannot repair an earlier mismatch.`,
            '#ddd',
            'start',
            15,
          )}
        </>
      ),
    };
  return {
    width: 380,
    height: 320,
    children: (
      <>
        <Box
          x={10}
          y={10}
          w={360}
          h={50}
          label={['Model + tokenizer + positions + adapter:', identity]}
          colour={colours.D}
          size={14}
        />
        {T(10, 88, 'Stored')}
        {T(10, 180, 'Request')}
        {stored.map((token, i) => (
          <g key={i}>
            <Box x={10 + i * 92} y={96} w={70} h={36} label={token} colour={colours.A} size={14} />
            <Box
              x={10 + i * 92}
              y={188}
              w={70}
              h={36}
              label={requested[i]}
              colour={colours.B}
              dashed={i >= count}
              size={14}
            />
            {i < 3 && (
              <>
                <Wire
                  x1={80 + i * 92}
                  y1={114}
                  x2={100 + i * 92}
                  y2={114}
                  colour={colours.A}
                  head={6}
                />
                <Wire
                  x1={80 + i * 92}
                  y1={206}
                  x2={100 + i * 92}
                  y2={206}
                  colour={colours.B}
                  head={6}
                />
              </>
            )}
            <Wire
              x1={45 + i * 92}
              y1={134}
              x2={45 + i * 92}
              y2={164}
              colour={i < count ? colours.D : colours.C}
              dashed={i >= count}
            />
          </g>
        ))}
        {T(10, 256, `Reusable initial positions: ${count}/4.`)}
        {T(10, 280, 'Matching later IDs cannot repair')}
        {T(10, 300, 'an earlier mismatch.')}
      </>
    ),
  };
}
export function PrefixIdentityFigure() {
  const [change, setChange] = useState('none');
  const stored = [11, 12, 13, 14];
  const requested = change === 'token' ? [11, 99, 13, 14] : stored;
  const count = reusablePrefix(stored, requested, change !== 'adapter');
  return (
    <Figure id="D21" label="Prefix identity and ancestry">
      <Drawing
        label="Compatible identity and every preceding token are needed for reusable descendant KV."
        {...prefixLayout(change, requested, count, stored, false)}
        narrow={prefixLayout(change, requested, count, stored, true)}
      />
      <Controls reset={() => setChange('none')}>
        <Select
          label="Change request"
          value={change}
          onChange={setChange}
          options={[
            ['none', 'Exact prefix'],
            ['token', 'Change earlier ID'],
            ['adapter', 'Change adapter'],
          ]}
        />
      </Controls>
      <Readout>
        {change === 'adapter'
          ? 'A different adapter identity invalidates the complete match even though the visible IDs agree.'
          : change === 'token'
            ? 'Position 1 differs, so positions 1–3 need compatible recomputation; the matching suffix 13, 14 is insufficient.'
            : 'Identity and all four preceding IDs match in this constructed example.'}
      </Readout>
    </Figure>
  );
}

function commitLayout(narrow) {
  if (!narrow)
    return {
      width: 820,
      height: 370,
      children: (
        <>
          {T(
            20,
            28,
            'Constructed trace: committed prefix [11, 12], accept 21, reject 22, repair 24',
            '#ddd',
            'start',
            16,
          )}
          <Box x={20} y={65} w={140} h={45} label="Prefix 11, 12" colour={colours.A} />
          <Wire x1={160} y1={88} x2={218} y2={88} />
          <Box x={220} y={65} w={100} h={45} label="Draft 21" colour={colours.B} />
          <Wire x1={320} y1={88} x2={378} y2={88} />
          <Box x={380} y={65} w={110} h={45} label="Draft 22" colour={colours.B} dashed />
          <Wire x1={490} y1={88} x2={548} y2={88} dashed />
          <Box x={550} y={65} w={120} h={45} label="Suffix 23" colour={colours.B} dashed />
          <Box
            x={210}
            y={157}
            w={490}
            h={42}
            label="After 21: the same grammar allows {22, 24} for p and q"
            colour={colours.D}
          />
          <Wire x1={270} y1={111} x2={270} y2={155} colour={colours.D} />
          <Box x={20} y={244} w={190} h={45} label="Computed KV 11, 12, 21" colour={colours.A} />
          <Wire x1={210} y1={266} x2={293} y2={266} />
          <Box
            x={295}
            y={244}
            w={190}
            h={45}
            label="Committed output 24"
            colour={colours.C}
            dashed
          />
          {T(520, 261, '24 waits for its own forward', '#ddd', 'start', 15)}
          {T(520, 286, 'Discard provisional 22, 23 state', '#ddd', 'start', 15)}
          {T(
            20,
            336,
            'The rejection is a declared speculative outcome, not an illegal grammar proposal or a simulated probability.',
            '#ddd',
            'start',
            15,
          )}
        </>
      ),
    };
  return {
    width: 380,
    height: 440,
    children: (
      <>
        {T(10, 18, 'Constructed trace: committed prefix')}
        {T(10, 38, '[11, 12], accept 21, reject 22, repair 24')}
        <Box x={10} y={55} w={110} h={40} label="Prefix 11, 12" colour={colours.A} size={14} />
        <Wire x1={120} y1={75} x2={138} y2={75} head={6} />
        <Box x={140} y={55} w={100} h={40} label="Draft 21" colour={colours.B} size={14} />
        <Wire x1={240} y1={75} x2={258} y2={75} head={6} />
        <Box x={260} y={55} w={110} h={40} label="Draft 22" colour={colours.B} dashed size={14} />
        <Wire x1={315} y1={95} x2={315} y2={118} dashed head={6} />
        <Box x={260} y={120} w={110} h={40} label="Suffix 23" colour={colours.B} dashed size={14} />
        <Wire x1={190} y1={95} x2={190} y2={183} colour={colours.D} />
        <Box
          x={10}
          y={185}
          w={360}
          h={44}
          label={['After 21: the same grammar allows', '{22, 24} for p and q']}
          colour={colours.D}
          size={14}
        />
        <Box
          x={10}
          y={255}
          w={170}
          h={40}
          label="Computed KV 11, 12, 21"
          colour={colours.A}
          size={14}
        />
        <Wire x1={180} y1={275} x2={198} y2={275} head={6} />
        <Box
          x={200}
          y={255}
          w={170}
          h={40}
          label="Committed output 24"
          colour={colours.C}
          dashed
          size={14}
        />
        {T(10, 322, '24 waits for its own forward.')}
        {T(10, 342, 'Discard provisional 22, 23 state.')}
        {T(10, 376, 'The rejection is a declared speculative')}
        {T(10, 396, 'outcome, not an illegal grammar')}
        {T(10, 416, 'proposal or a simulated probability.')}
      </>
    ),
  };
}
export function CommitCompositionFigure() {
  return (
    <Figure id="D22" label="Grammar and speculative cache frontier">
      <Drawing
        label="Draft suffix and target commit follow the same prefix and grammar; a rejected candidate discards its later suffix."
        {...commitLayout(false)}
        narrow={commitLayout(true)}
      />
      <Readout>
        Both processed policies must use the grammar state of the same candidate prefix. A valid ID
        can still be rejected by speculative correction. Repair 24 changes later history; suffix 23
        cannot be reused. The full distribution proof belongs to the speculative-decoding lesson.
      </Readout>
    </Figure>
  );
}

function workLayout(rows, narrow) {
  if (!narrow) {
    const x0 = 155,
      k = 5.6;
    return {
      width: 820,
      height: 300,
      children: (
        <>
          {rows.map(([name, p, d], i) => (
            <g key={name}>
              {T(15, 61 + i * 55, name, '#ddd', 'start', 15)}
              <rect x={x0} y={38 + i * 55} width={p * k} height="34" fill={colours.A} />
              <rect x={x0 + p * k} y={38 + i * 55} width={d * k} height="34" fill={colours.B} />
              {T(x0 + 10 + (p + d) * k, 61 + i * 55, `${fmt(p + d)} ms`)}
            </g>
          ))}
          <line x1={x0} x2={x0 + 100 * k} y1={262} y2={262} stroke="#888" />
          {[0, 20, 40, 60, 80, 100].map((tick) => (
            <g key={tick}>
              <line x1={x0 + tick * k} x2={x0 + tick * k} y1={262} y2={268} stroke="#888" />
              {T(x0 + tick * k, 288, tick, '#ddd', 'middle')}
            </g>
          ))}
        </>
      ),
    };
  }
  const x0 = 10,
    k = 3;
  return {
    width: 380,
    height: 310,
    children: (
      <>
        {rows.map(([name, p, d], i) => (
          <g key={name}>
            {T(x0, 18 + i * 62, name)}
            <rect x={x0} y={26 + i * 62} width={p * k} height="28" fill={colours.A} />
            <rect x={x0 + p * k} y={26 + i * 62} width={d * k} height="28" fill={colours.B} />
            {T(x0 + 6 + (p + d) * k, 45 + i * 62, `${fmt(p + d)} ms`)}
          </g>
        ))}
        <line x1={x0} x2={x0 + 100 * k} y1={268} y2={268} stroke="#888" />
        {[0, 20, 40, 60, 80, 100].map((tick) => (
          <g key={tick}>
            <line x1={x0 + tick * k} x2={x0 + tick * k} y1={268} y2={274} stroke="#888" />
            {T(x0 + tick * k, 294, tick, '#ddd', tick === 0 ? 'start' : 'middle')}
          </g>
        ))}
      </>
    ),
  };
}
export function WorkCompositionFigure() {
  const [prefill, setPrefill] = useState(0.5);
  const [decode, setDecode] = useState(0.5);
  const value = composedCost(prefill, decode);
  const rows = [
    ['Baseline', 20, 80],
    ['Prefix only', value.prefill, 80],
    ['Decode only', 20, value.decode],
    ['Combined', value.prefill, value.decode],
  ];
  return (
    <Figure id="D23" label="Combine changes to separate work portions">
      <Drawing
        label="Constructed separable milliseconds: each bar contains prefill and decode exactly once."
        {...workLayout(rows, false)}
        narrow={workLayout(rows, true)}
      />
      <p className="engine-key">
        <span className="engine-swatch" style={{ background: colours.A }} /> prefill{' '}
        <span className="engine-swatch" style={{ background: colours.B }} /> decode · constructed
        milliseconds, not a benchmark
      </p>
      <Controls
        reset={() => {
          setPrefill(0.5);
          setDecode(0.5);
        }}
      >
        <Slider
          label="Prefill fraction kept"
          value={prefill}
          onChange={(v) => setPrefill(Math.round(v * 10) / 10)}
          min={0}
          max={1}
          step={0.1}
        />
        <Slider
          label="Decode fraction kept"
          value={decode}
          onChange={(v) => setDecode(Math.round(v * 10) / 10)}
          min={0}
          max={1}
          step={0.1}
        />
      </Controls>
      <Readout>
        Combined {fmt(value.total)} ms; speedup{' '}
        {value.speedup === null ? 'not defined when no work remains' : `${fmt(value.speedup)}×`}.
        Product of the separate speedups:{' '}
        {value.independentProduct === null ? 'not defined' : `${fmt(value.independentProduct)}×`}.
        Distinct totals answer distinct questions; real features may interact beyond this separable
        teaching model.
      </Readout>
    </Figure>
  );
}

function wholeLayout(labels, stage, narrow) {
  if (!narrow)
    return {
      width: 910,
      height: 250,
      children: (
        <>
          {T(340, 16, 'One local engine owns A', '#ddd', 'start', 15)}
          <path d="M25 46V30H885V46" fill="none" stroke="#aaa" />
          {labels.map(([key, label], i) => (
            <g key={key}>
              <Box
                x={15 + i * 147}
                y={60}
                w={132}
                h={48}
                label={label}
                colour={colours.A}
                selected={stage === key}
              />
              {i < 5 && (
                <Wire
                  x1={147 + i * 147}
                  y1={84}
                  x2={161 + i * 147}
                  y2={84}
                  colour={colours.A}
                  head={6}
                />
              )}
              {T(81 + i * 147, 137, key, '#ddd', 'middle')}
            </g>
          ))}
          <path d="M300 175H885V221H300Z" fill="none" stroke={colours.D} strokeDasharray="6 4" />
          {T(
            322,
            204,
            'External: router / replicas / partial-output retry contract',
            '#ddd',
            'start',
            15,
          )}
          {T(20, 190, '3 outputs · 5 cached inputs')}
          {T(20, 218, 'Final EOS is not fed again.')}
        </>
      ),
    };
  return {
    width: 380,
    height: 480,
    children: (
      <>
        {T(10, 18, 'One local engine owns A')}
        <rect x="10" y="28" width="360" height="324" fill="none" stroke="#aaa" />
        {labels.map(([key, label], i) => (
          <g key={key}>
            {T(110, 63 + i * 52, key, '#ddd', 'end')}
            <Box
              x={125}
              y={40 + i * 52}
              w={180}
              h={38}
              label={label}
              colour={colours.A}
              selected={stage === key}
              size={14}
            />
            {i < 5 && (
              <Wire
                x1={215}
                y1={78 + i * 52}
                x2={215}
                y2={91 + i * 52}
                colour={colours.A}
                head={6}
              />
            )}
          </g>
        ))}
        {T(10, 376, '3 outputs · 5 cached inputs')}
        {T(10, 396, 'Final EOS is not fed again.')}
        <rect
          x="10"
          y="410"
          width="360"
          height="62"
          fill="none"
          stroke={colours.D}
          strokeDasharray="6 4"
        />
        {T(22, 436, 'External: router / replicas /')}
        {T(22, 458, 'partial-output retry contract')}
      </>
    ),
  };
}
export function WholeRequestFigure() {
  const [stage, setStage] = useState('commit');
  const labels = [
    ['input', 'IDs 11, 12, 13'],
    ['admit', 'Reserve 3 pages'],
    ['prefill', 'Feed 3 → 21'],
    ['decode', 'Feed 21 → 22'],
    ['commit', 'Feed 22 → EOS'],
    ['release', 'Free 3 pages'],
  ];
  return (
    <Figure id="D32" label="One complete request and the next system boundary">
      <Drawing
        label="A concrete request keeps identity through input, admission, three outputs and exactly-once logical release."
        {...wholeLayout(labels, stage, false)}
        narrow={wholeLayout(labels, stage, true)}
      />
      <Controls reset={() => setStage('commit')}>
        <Select
          label="Follow stage"
          value={stage}
          onChange={setStage}
          options={labels.map(([key]) => [key, key])}
        />
      </Controls>
      <Readout>
        Outlined stage: {stage}, {labels.find(([key]) => key === stage)[1]}. The whole local path
        stays visible. Neither three logical pages returned nor one terminal transition defines
        cross-replica replay or exactly-once delivery.
      </Readout>
    </Figure>
  );
}

export const nativeEvidenceFigures = {
  D01: EngineBoundaryFigure,
  D02: RequestFieldsFigure,
  D03: InputIdentityFigure,
  D17: ConversionFigure,
  D18: NativeObservationFigure,
  D19: EngineAtlasFigure,
  D21: PrefixIdentityFigure,
  D22: CommitCompositionFigure,
  D23: WorkCompositionFigure,
  D32: WholeRequestFigure,
  D33: CumulativeRecordsFigure,
};
