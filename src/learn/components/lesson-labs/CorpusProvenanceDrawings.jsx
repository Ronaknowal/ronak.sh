import { CORPUS, record } from '../../data/corpus-provenance-model.js';
import './corpus-provenance.css';

// Visual vocabulary for this lesson: hue = source identity (labelled wherever it appears);
// policy decisions use words plus outline style: include solid, review dashed amber,
// exclude grey with a strike line; a white outline marks the selected item.
export const SOURCE_COLOR = {
  'gutenberg-alice': '#60a5fa',
  'requests-docs': '#fb923c',
  'attrs-docs': '#f472b6',
  'idna-docs': '#22d3ee',
  'certifi-docs': '#94a3b8',
  'lantern-forum': '#c084fc',
  'fan-mirror': '#8b8f98',
};
export const AMBER = '#f3d48f';
export const GREY = '#8b8f98';
export const short = hash => `${hash.slice(0, 6)}…`;

export function Figure({ name, label, children, caption }) {
  return <figure className="cpv-figure" data-cpv-figure={name} aria-label={label}>
    {children}{caption && <figcaption>{caption}</figcaption>}
  </figure>;
}

// A text label with a dark halo so it stays readable over any mark.
export function T({ x, y, children, size = 13, anchor = 'middle', fill = '#ececec', weight = 400, mono = false, ...rest }) {
  return <text x={x} y={y} fontSize={size} textAnchor={anchor} fill={fill} fontWeight={weight}
    className={mono ? 'cpv-mono' : undefined} paintOrder="stroke" stroke="#101010" strokeWidth={3} strokeLinejoin="round" {...rest}>{children}</text>;
}

export function ArrowDefs({ id = 'cpv-arrow', color = '#d6d6d6' }) {
  return <defs><marker id={id} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
    <path d="M0,0 L8,4 L0,8 z" fill={color} /></marker></defs>;
}

// A policy decision chip: the word carries the meaning; outline style repeats it.
export function Decision({ x, y, w = 76, h = 24, decision }) {
  const style = decision === 'include' ? { stroke: '#d6d6d6', dash: undefined, fill: '#ececec' }
    : decision === 'review' ? { stroke: AMBER, dash: '5 3', fill: AMBER } : { stroke: GREY, dash: '2 3', fill: '#b9b9b9' };
  return <g>
    <rect x={x} y={y} width={w} height={h} rx={12} fill="none" stroke={style.stroke} strokeWidth={1.4} strokeDasharray={style.dash} />
    <T x={x + w / 2} y={y + h / 2 + 4.5} fill={style.fill}>{decision}</T>
  </g>;
}

function Tick({ x, y, color = '#d6d6d6' }) {
  return <path d={`M${x - 6},${y} l4,5 l8,-10`} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />;
}

/* 1. Two records with identical bytes and different provenance. */
export function ProvenanceChainFigure() {
  const al = record('al01'); const m = record('m01');
  const cols = [
    { x: 8, src: 'Gutenberg eBook #11', detail: 'file sha256 01b38e…', color: SOURCE_COLOR['gutenberg-alice'], loc: 'ch. I, para. 0', id: 'al01', hash: al.text_sha256, terms: 'eBook header', decision: 'include' },
    { x: 196, src: 'fan mirror page', detail: 'robots: Allow /', color: SOURCE_COLOR['fan-mirror'], loc: 'block 0', id: 'm01', hash: m.text_sha256, terms: 'none found', decision: 'exclude' },
  ];
  const w = 156;
  return <Figure name="provenance-chain" label="Two records with the same text hash but different sources, terms and decisions"
    caption="Each column follows one record upward to its source and downward to the policy decision. The two texts are byte-for-byte equal, so their SHA-256 hashes match; only the provenance record tells them apart.">
    <svg viewBox="0 0 360 300" className="cpv-svg cpv-svg--narrow" role="img"
      aria-label={`al01 from the Gutenberg eBook and m01 from a fan mirror both hash to ${short(al.text_sha256)}. The eBook header gives terms, so al01 is included; the mirror states none, so m01 is excluded.`}>
      <ArrowDefs />
      {cols.map(c => <g key={c.id}>
        <rect x={c.x} y={8} width={w} height={50} rx={6} fill={c.color} fillOpacity={0.14} stroke={c.color} strokeWidth={1.5} />
        <T x={c.x + w / 2} y={29} weight={600}>{c.src}</T>
        <T x={c.x + w / 2} y={48} fill="#c9c9c9" mono size={12.5}>{c.detail}</T>
        <line x1={c.x + 30} y1={60} x2={c.x + 30} y2={92} stroke="#d6d6d6" strokeWidth={1.3} markerEnd="url(#cpv-arrow)" />
        <T x={c.x + 42} y={81} anchor="start" fill="#c9c9c9">{c.loc}</T>
        <rect x={c.x} y={96} width={w} height={50} rx={6} fill="none" stroke={c.color} strokeWidth={1.5} />
        <T x={c.x + w / 2} y={117} weight={600} mono>record {c.id}</T>
        <T x={c.x + w / 2} y={137} fill={AMBER} mono size={12.5}>text {short(c.hash)}</T>
        <line x1={c.x + 30} y1={148} x2={c.x + 30} y2={200} stroke="#d6d6d6" strokeWidth={1.3} markerEnd="url(#cpv-arrow)" />
        <T x={c.x + 42} y={170} anchor="start" fill="#c9c9c9">terms:</T>
        <T x={c.x + 42} y={188} anchor="start">{c.terms}</T>
        <T x={c.x + 8} y={226} anchor="start" fill="#c9c9c9">policy</T>
        <Decision x={c.x + 62} y={210} decision={c.decision} />
      </g>)}
      <line x1={166} y1={118} x2={194} y2={118} stroke={AMBER} strokeWidth={1.4} />
      <line x1={166} y1={125} x2={194} y2={125} stroke={AMBER} strokeWidth={1.4} />
      <T x={180} y={272} fill={AMBER}>same text hash, different provenance</T>
    </svg>
  </Figure>;
}

/* 2. Fetchable versus permitted: the decision comes from recorded terms and a policy. */
const TERMS_SHORT = {
  'gutenberg-alice': ['eBook header text'], 'requests-docs': ['License: Apache-2.0'], 'attrs-docs': ['License-Expression:', 'MIT'],
  'idna-docs': ['classifier: BSD family', 'file: BSD 3-Clause'], 'certifi-docs': ['License: MPL-2.0'],
  'lantern-forum': ['created for lesson'], 'fan-mirror': ['none found'],
};
export function TermsGateFigure() {
  const rows = CORPUS.sources.map(s => s.source_id);
  let y = 40;
  const placed = rows.map(id => { const h = TERMS_SHORT[id].length > 1 ? 46 : 32; const r = { id, y, h }; y += h; return r; });
  return <Figure name="terms-gate" label="Seven sources: all could be fetched; their declared terms and the policy decision differ"
    caption="Every source could be fetched, so the first column says nothing about use. The declared terms are copied from each source's own text or package metadata; the decision applies the lesson's example policy to those words.">
    <svg viewBox={`0 0 360 ${y + 8}`} className="cpv-svg cpv-svg--narrow" role="img"
      aria-label="Rows: Gutenberg, requests, attrs, idna and the forum are included; certifi (MPL-2.0) is held for review; the fan mirror (no terms found) is excluded. All seven were fetchable.">
      <T x={6} y={18} anchor="start" fill="#c9c9c9">source</T>
      <T x={112} y={18} fill="#c9c9c9">fetched</T>
      <T x={140} y={18} anchor="start" fill="#c9c9c9">declared terms</T>
      <T x={318} y={18} fill="#c9c9c9">policy</T>
      <line x1={4} y1={28} x2={356} y2={28} stroke="#4d4d4d" />
      {placed.map(({ id, y: ry, h }) => {
        const d = CORPUS.decisions[id].decision;
        const label = id.replace('-docs', '').replace('gutenberg-alice', 'gutenberg').replace('lantern-forum', 'forum').replace('fan-mirror', 'mirror');
        const mid = ry + h / 2;
        return <g key={id}>
          <rect x={4} y={mid - 9} width={8} height={18} rx={2} fill={SOURCE_COLOR[id]} />
          <T x={18} y={mid + 4.5} anchor="start">{label}</T>
          <Tick x={112} y={mid + 2} />
          {TERMS_SHORT[id].map((line, k) => <T key={k} x={140} y={mid + 4.5 + (k - (TERMS_SHORT[id].length - 1) / 2) * 17} anchor="start" size={12.5}
            fill={id === 'fan-mirror' ? '#b9b9b9' : '#ececec'}>{line}</T>)}
          <Decision x={282} y={mid - 12} w={72} decision={d} />
        </g>;
      })}
    </svg>
  </Figure>;
}

/* 3. One forum post traced through redaction, chunking and sharding. */
export function StageTraceFigure() {
  const raw = record('f02').text.split(' ');
  const lin = CORPUS.builds.earliest.lineage.find(l => l.record_id === 'f02');
  const sensitive = raw.map(w => (w.includes('@') ? 'EMAIL' : /^\d{3}-\d{4}$/.test(w) ? 'PHONE' : null));
  const n = raw.length; const left = 8; const cw = (344) / n; const color = SOURCE_COLOR['lantern-forum'];
  const Strip = ({ y, cut = null, redacted = false, label }) => <g>
    <T x={left} y={y - 8} anchor="start" fill="#c9c9c9">{label}</T>
    {raw.map((_, k) => {
      const x = left + k * cw + (cut !== null && k >= cut ? 10 : 0);
      const s = sensitive[k];
      return <rect key={k} x={x} y={y} width={cw - 2} height={22} rx={2}
        fill={s ? (redacted ? '#101010' : AMBER) : color} fillOpacity={s ? (redacted ? 1 : 0.85) : 0.3}
        stroke={s ? AMBER : color} strokeWidth={1} strokeDasharray={s && redacted ? '3 2' : undefined} />;
    })}
  </g>;
  const emailX = left + sensitive.indexOf('EMAIL') * cw + cw / 2;
  const phoneX = left + sensitive.indexOf('PHONE') * cw + cw / 2;
  return <Figure name="stage-trace" label="Forum post f02: two contact details redacted, cut into two chunks, both stored in shard 0"
    caption={`Each cell is one word of post f02 (${n} words). Redaction replaces two words with placeholders and changes the text hash; chunking cuts after word 24; the shard comes from the hash of the record ID, so both chunks land together.`}>
    <svg viewBox="0 0 360 318" className="cpv-svg cpv-svg--narrow" role="img"
      aria-label={`Raw f02, hash ${short(lin.raw_sha256)}, with an email and a phone number. Redacted, hash ${short(lin.text_sha256)}. Chunks f02#0 with 24 words and f02#1 with 1 word, both in shard 0.`}>
      <ArrowDefs />
      <Strip y={36} label={`raw f02 · text ${short(lin.raw_sha256)}`} />
      <line x1={emailX} y1={60} x2={emailX} y2={72} stroke={AMBER} strokeWidth={1.2} />
      <T x={emailX} y={86} fill={AMBER} anchor="middle">email</T>
      <line x1={phoneX} y1={60} x2={phoneX} y2={72} stroke={AMBER} strokeWidth={1.2} />
      <T x={phoneX} y={86} fill={AMBER} anchor="middle">phone</T>
      <Strip y={124} redacted label={`redacted · text ${short(lin.text_sha256)} · 2 replaced`} />
      <T x={emailX} y={164} size={12.5} mono fill={AMBER}>{'<EMAIL>'}</T>
      <T x={phoneX + 8} y={180} size={12.5} mono fill={AMBER}>{'<PHONE>'}</T>
      <Strip y={216} cut={24} redacted label="chunked at 24 words" />
      <T x={left + 12 * cw} y={256} fill="#c9c9c9">f02#0</T>
      <T x={356} y={256} anchor="end" fill="#c9c9c9">#1</T>
      <rect x={4} y={268} width={352} height={44} rx={6} fill="none" stroke="#d6d6d6" strokeDasharray="5 3" />
      <T x={14} y={295} anchor="start">shard {lin.shard}: both chunks, because shard = hash(f02) mod 3</T>
    </svg>
  </Figure>;
}

/* 4. Manifest version 1 to version 2 after one removal. */
export function ManifestVersionFigure() {
  const v1 = CORPUS.builds.earliest.chunks;
  const dropped = new Set(CORPUS.versions.v2Dropped);
  const bar = (chunks, i, x0, y, scale) => {
    const rows = chunks.filter(c => c.shard === i);
    return rows.map((c, k) => <rect key={c.chunk_id} x={x0 + k * scale} y={y} width={scale - 1.5} height={18}
      fill={SOURCE_COLOR[c.source_id]} fillOpacity={0.55} stroke={SOURCE_COLOR[c.source_id]} strokeWidth={0.8} />);
  };
  const v2 = v1.filter(c => !dropped.has(c.chunk_id));
  const scale = 7.5;
  const hashes1 = CORPUS.builds.earliest.shardHashes; const hashes2 = CORPUS.versions.v2ShardHashes;
  return <Figure name="manifest-versions" label="Manifest version 1 and version 2 after removal request RR-01"
    caption={`Each small block is one chunk, coloured by its source as the key shows. Request ${CORPUS.versions.v2Request} drops ${dropped.size} chunks, so all three shards get new hashes. Version 2 stores the SHA-256 of the version-1 manifest as its parent, so the history cannot be rewritten without the hashes disagreeing.`}>
    <svg viewBox="0 0 360 372" className="cpv-svg cpv-svg--narrow" role="img"
      aria-label={`Version 1 shards hold 21, 11 and 7 chunks; version 2 holds ${[0, 1, 2].map(i => v2.filter(c => c.shard === i).length).join(', ')}. Every shard hash changes. Version 2 parent is ${short(CORPUS.versions.v2Parent)}.`}>
      <ArrowDefs />
      {[{ label: 'manifest v1', y: 8, chunks: v1, hashes: hashes1 }, { label: 'manifest v2', y: 186, chunks: v2, hashes: hashes2 }].map(v => <g key={v.label}>
        <T x={6} y={v.y + 14} anchor="start" weight={600}>{v.label}</T>
        {[0, 1, 2].map(i => {
          const y = v.y + 30 + i * 44;
          const count = v.chunks.filter(c => c.shard === i).length;
          return <g key={i}>
            <T x={6} y={y + 13} anchor="start" fill="#c9c9c9">shard {i}</T>
            {bar(v.chunks, i, 62, y, scale)}
            <T x={62} y={y + 34} anchor="start" size={12.5} fill="#c9c9c9">{count} chunks · <tspan className="cpv-mono" fill={AMBER}>{short(v.hashes[i])}</tspan></T>
          </g>;
        })}
      </g>)}
      {[['gutenberg-alice', 'Alice'], ['requests-docs', 'requests'], ['attrs-docs', 'attrs'], ['idna-docs', 'idna'], ['lantern-forum', 'forum']].map(([id, name], k) => <g key={id}>
        <rect x={6 + k * 70} y={351} width={12} height={12} rx={2} fill={SOURCE_COLOR[id]} fillOpacity={0.55} stroke={SOURCE_COLOR[id]} />
        <T x={22 + k * 70} y={362} anchor="start" size={12.5}>{name}</T>
      </g>)}
      <line x1={330} y1={196} x2={330} y2={20} stroke={AMBER} strokeWidth={1.3} markerEnd="url(#cpv-arrow)" strokeDasharray="5 3" />
      <T x={322} y={180} anchor="end" fill={AMBER}>parent {short(CORPUS.versions.v2Parent)}</T>
    </svg>
  </Figure>;
}

/* 5. A copied phrase cut by a chunk boundary. */
export function ChunkBoundaryFigure() {
  const words = ['what', 'is', 'the', 'use', 'of', 'a', 'book', 'thought'];
  const match = new Set([1, 2, 3, 4, 5, 6]);
  const widths = words.map(w => w.length * 7.6 + 14);
  const xs = widths.reduce((acc, w, k) => [...acc, k ? acc[k - 1] + widths[k - 1] + 3 : 6], []);
  const cut = xs[4] - 1.5;
  const color = SOURCE_COLOR['gutenberg-alice'];
  return <Figure name="chunk-boundary" label="The phrase is the use of a book crosses the boundary between chunks al01#1 and al01#2"
    caption="Upper row: the end of chunk al01#1 and the start of al01#2. Lower row: the six consecutive words that quiz item b1 shares with the record. Each chunk holds only three of them, so a chunk-level check at n = 5 misses an overlap that the whole record contains.">
    <svg viewBox="0 0 360 158" className="cpv-svg cpv-svg--narrow" role="img"
      aria-label="Training words: what is the use, then the chunk boundary, then of a book thought. Quiz b1 shares is the use of a book.">
      <T x={6} y={16} anchor="start" fill="#c9c9c9">training text al01</T>
      {words.map((w, k) => <g key={k}>
        <rect x={xs[k]} y={26} width={widths[k]} height={28} rx={4} fill={color} fillOpacity={match.has(k) ? 0.35 : 0.12} stroke={color} strokeWidth={1.2} />
        <T x={xs[k] + widths[k] / 2} y={45}>{w}</T>
        {match.has(k) && <g>
          <rect x={xs[k]} y={92} width={widths[k]} height={28} rx={4} fill="none" stroke={AMBER} strokeWidth={1.4} strokeDasharray="5 3" />
          <T x={xs[k] + widths[k] / 2} y={111} fill={AMBER}>{w}</T>
        </g>}
      </g>)}
      <line x1={cut} y1={20} x2={cut} y2={64} stroke="#ffffff" strokeWidth={2} />
      <T x={cut - 6} y={78} anchor="end" fill="#c9c9c9" size={12.5}>al01#1 ends</T>
      <T x={cut + 6} y={78} anchor="start" fill="#c9c9c9" size={12.5}>al01#2 starts</T>
      <T x={6} y={142} anchor="start" fill={AMBER}>quiz b1 shares these 6 words in a row</T>
    </svg>
  </Figure>;
}
