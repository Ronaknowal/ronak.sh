import { useState } from 'react';
import { FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Fruit, L, R, T, fixed, ink } from './SsvShared.jsx';
import { PAIRS, look, survive } from '../../../data/ssv-model.js';

const NAMES = ['ripe', 'kind', 'side'];
const WORD = { kept: 'kept', tie: 'tie', out: 'no room', none: 'no reward' };
const SAY = { ripe: 'ripeness', kind: 'kind', side: 'side' };
const list = keys => { const names = keys.map(key => SAY[key]); return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`; };

function sentence(result, room) {
  const by = state => NAMES.filter(name => result[name].state === state), parts = [];
  const kept = by('kept'), tie = by('tie'), out = by('out'), none = by('none'), left = room - kept.length;
  if (kept.length) parts.push(`Training rewards keeping ${list(kept)}.`);
  if (tie.length) parts.push(`${list(tie)} ${tie.length === 2 && left === 1 ? 'are equally good for the one place left' : `are equally good for ${left} ${left === 1 ? 'place' : 'places'}`}: nothing here decides between them.`);
  if (out.length) parts.push(`Two views still share something of ${list(out)}, but there is no room left.`);
  if (none.length) parts.push(`Nothing rewards ${list(none)}: two views agree on ${none.length > 1 ? 'them' : 'it'} no more often than chance.`);
  return parts.map(part => part[0].toUpperCase() + part.slice(1)).join(' ');
}

export function SurviveLab() {
  const [q, setQ] = useState(0.5), [f, setF] = useState(0), [room, setRoom] = useState(2);
  const result = survive(q, f, room), text = sentence(result, room);
  return <FlowLab id="ssvo-survive" label="Which properties does training still reward?">
    <Canvas max={300} height={146} label={`Four pairs of views of drawn fruit, and how much two views share of each property: ${NAMES.map(name => `${name} ${fixed(result[name].value, 2)}, ${WORD[result[name].state]}`).join('; ')}.`}>
      {E => { const step = E / 4, w = (step - 8) / 2, bar = E - 34 - 100;
        return <g>
          <T x={0} y={10} a="start">four pairs of views</T><T x={E} y={10} a="end" c={ink.ripe}>dot = ripe</T>
          {PAIRS.map((pair, i) => pair.views.map((v, j) => { const s = look(pair, v, q, f);
            return <Fruit key={`${i}${j}`} x={i * step + j * w + 2} y={16} w={w} ripe={s.ripe} long={s.long} leaf={s.right ? 'right' : 'left'} dx={j ? 1 : -1} mark />; }))}
          <T x={0} y={74} a="start">what a pair shares</T>
          {NAMES.map((name, i) => { const { value, state } = result[name], y = 84 + i * 20;
            return <g key={name}>
              <T x={0} y={y + 10} a="start" c={ink[name]}>{name}</T>
              <R x={34} y={y} w={bar * value} h={12} r={0} c={ink[name]} fill={ink[name]} o={state === 'kept' ? 0.75 : 0.2} dash={state === 'tie' ? '4 3' : undefined} />
              <L plain c={ink.axis} sw={1} p={[[34, y - 3], [34, y + 15]]} />
              <T x={E - 64} y={y + 10} a="end" c={ink.text}>{fixed(value, 2)}</T>
              <T x={E} y={y + 10} a="end" c={state === 'kept' ? ink.text : ink.muted}>{WORD[state]}</T>
            </g>; })}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Chance that a view redraws ripeness, q" value={q} min={0} max={1} step={0.05} onChange={setQ} />
      <FlowSlider name="Chance that a view is mirrored, f" value={f} min={0} max={1} step={0.05} onChange={setF} />
      <FlowSlider name="Room for how many numbers" value={room} min={1} max={3} step={1} onChange={setRoom} />
    </FlowControls>
    <FlowReadout>{text}</FlowReadout>
  </FlowLab>;
}
