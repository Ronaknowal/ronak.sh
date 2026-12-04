import useLessonViewport from './useLessonViewport.js';
import RemoteCodeBlock from '../content/RemoteCodeBlock.jsx';
import { useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowReadout } from './LessonFlow.jsx';
import { Table } from './transfer-reading-flow/TransferShared.jsx';
import experiment from '../../data/transfer-learning-experiment.json';
import { adapterBudget } from '../../data/transfer-learning-model.js';
import programUrl from '../../assets/transfer-learning/transfer-experiments.py?url';
import dataUrl from '../../assets/transfer-learning/digits-400.csv?url';
import provenanceUrl from '../../assets/transfer-learning/data-provenance.md?url';
import './transfer-learning.css';

export { programUrl, dataUrl, provenanceUrl };

const partitionNames = { source_train: 'Source training', source_holdout: 'Source holdout', target_train: 'Target training', target_validation: 'Target validation', target_test: 'Target test' };
const partitionRows = { source_train: 'digits 0–4, first 30 rows of each digit', source_holdout: 'digits 0–4, last 10 rows of each digit', target_train: 'digits 5–9, first 8 rows of each digit', target_validation: 'digits 5–9, next 12 rows of each digit', target_test: 'digits 5–9, last 20 rows of each digit' };
const partitionPurposes = { source_train: 'learn the backbone and the original head', source_holdout: 'measure retention with the original head; never used to choose', target_train: 'fit every adaptation candidate', target_validation: 'compare candidates and choose one', target_test: 'report the one chosen model, once' };

/** Section 3: the five fixed groups of rows and the job of each. */
export function TransferPartitionsFigure() {
  const [teachingSection, ready] = useLessonViewport();
  const groups = Object.entries(experiment.splits_source_ids);
  return <figure className="transfer-partitions-figure" data-figure="transfer-partitions">
    <Table caption="The five groups of rows" headings={['Group', 'Images', 'Rows', 'Job']} rows={groups.map(([key, ids]) => [partitionNames[key], String(ids.length), partitionRows[key], partitionPurposes[key]])} />
    <figcaption>All 400 images belong to exactly one group; the groups are fixed row blocks, not the official UCI benchmark split. Target labels are stored as digit − 5, so index 0 of the new head means 5 while index 0 of the source head means 0.</figcaption>
    <section data-lesson-teaching="" ref={teachingSection} className="lesson-teaching-section"><details><summary className="transfer-part-title">Every image’s group, by source ID (all 400 IDs)</summary>{ready && <div className="transfer-id-groups">{groups.map(([key, ids]) => <p key={key}><strong>{partitionNames[key]} ({ids.length}):</strong> {ids.join(', ')}</p>)}</div>}</details></section>
  </figure>;
}

export function TransferProgram() {
  return <div className="transfer-downloads">
    <p><a href={programUrl} download="transfer-experiments.py">Download the complete Python program</a> · <a href={dataUrl} download="digits-400.csv">Download all 400 digit rows</a> · <a href={provenanceUrl} download="data-provenance.md">Dataset provenance and license</a></p>
    <RemoteCodeBlock source={programUrl} language="python" filename="transfer-experiments.py" title="Read the full executable Python program" />
  </div>;
}

/** Section 4: does low rank save parameters for our lower layer? */
export function TransferLoraCountLab() {
  const [rank, setRank] = useState(2);
  const d = 32, k = 64, factors = rank * (d + k), full = d * k;
  return <FlowLab id="transfer-lora-count" label="Factor count against the full weight matrix">
    <div className="transfer-count-bars" aria-hidden="true">
      <div><span>full weight matrix W, 32 × 64</span><i className="is-frozen" style={{ width: '100%' }} /><b>{full.toLocaleString('en-US')}</b></div>
      <div><span>factors A and B at rank {rank}</span><i className="is-added" style={{ width: `${Math.min(100, 100 * factors / full)}%` }} /><b>{factors.toLocaleString('en-US')}</b></div>
    </div>
    <FlowControls><FlowSlider name="Rank r" value={rank} min={1} max={32} step={1} format={v => String(v)} onChange={setRank} /></FlowControls>
    <FlowReadout><span data-testid="transfer-lora-count">Rank {rank} needs r(d + k) = {rank} × 96 = <strong>{factors.toLocaleString('en-US')}</strong> factor values against <strong>{full.toLocaleString('en-US')}</strong> in W. {factors < full ? `That saves ${(full - factors).toLocaleString('en-US')}.` : 'This rank saves nothing: the factors are at least as large as W.'} The saving disappears at r = 22, where 22 × 96 = 2,112 exceeds 2,048.</span></FlowReadout>
  </FlowLab>;
}

/** Section 5: count the adapter and its head before trusting a "parameter-efficient" label. */
export function TransferAdapterCountLab() {
  const [width, setWidth] = useState(4);
  const budget = adapterBudget(16, width, true);
  return <FlowLab id="transfer-budget" label="Adapter parameter count">
    <div className="transfer-count-bars" aria-hidden="true">
      <div><span>down-projection D and b<sub>D</sub></span><i className="is-added" style={{ width: `${100 * budget.down / budget.count}%` }} /><b>{budget.down}</b></div>
      <div><span>up-projection U and b<sub>U</sub></span><i className="is-added" style={{ width: `${100 * budget.up / budget.count}%` }} /><b>{budget.up}</b></div>
      <div><span>new head</span><i className="is-added" style={{ width: `${100 * budget.head / budget.count}%` }} /><b>{budget.head}</b></div>
    </div>
    <FlowControls><FlowSlider name="Bottleneck width m" value={width} min={1} max={16} step={1} format={v => String(v)} onChange={setWidth} /></FlowControls>
    <FlowReadout><span data-testid="transfer-adapter-count">With d = 16 and m = {width}: down {budget.down} + up {budget.up} = adapter <strong>{budget.adapter}</strong>, plus the 85-value head = <strong>{budget.count}</strong> trainable values. Their FP32 gradients and two Adam moments take 12 bytes each: <strong>{budget.bytes.toLocaleString('en-US')} bytes</strong>, before counting any weights or activations.</span></FlowReadout>
  </FlowLab>;
}
