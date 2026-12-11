// Browser models for the GraphRAG & Agentic RAG lesson. They port the lesson's Python
// programmes (public/learn-code/graphrag/) line for line, so every drawing and lab state
// is computed from the same corpus, rules and orderings as the saved programme output.

export const CHUNKS = {
  c01: 'Acme Corp is a logistics company based in Harbor City. Alice Moreno is the CEO of Acme Corp.',
  c02: 'Acme Corp acquired Finco in 2023. The purchase gave Acme a payments arm.',
  c03: 'Bob Ellis founded Finco in 2015 and ran it for eight years until the sale.',
  c04: 'Finco acquired Waystone in 2021. Dave Okafor led Waystone before that deal.',
  c05: 'Waystone builds fraud-scoring software for small banks.',
  c06: 'Northbank lends to Finco through a revolving credit line.',
  c07: 'Globex is an energy trader. Carol Hughes is the CEO of Globex.',
  c08: 'Acme Corp partners with Globex on fuel contracts for its truck fleet.',
  c09: 'Globex acquired Helios Labs in 2022. Ivan Petrov founded Helios Labs.',
  c10: 'Helios Labs supplies battery forecasts to Globex and to Tarn Grid.',
  c11: 'Northbank lends to Globex for its storage projects.',
  c12: 'Tarn Grid is a regional power operator. Ruth Adeyemi is the CEO of Tarn Grid.',
  c13: 'Tarn Grid partners with Globex on peak-demand contracts.',
  c14: 'Kestrel Bank lends to Tarn Grid for new substations.',
  c15: 'The accounts of Finco are checked each year by Ledgerline, an audit firm.',
  c16: "Acme's board appointed Alice Moreno as chief executive in 2019.",
  c17: 'Finco Labs, a startup unrelated to the payments firm, was founded by Mara Lind.',
  c18: 'Mara Lind founded Finco Labs to build budgeting apps for students.',
};

export const ENTITIES = {
  'Acme Corp': ['organization', ['Acme Corp', 'Acme']],
  'Alice Moreno': ['person', ['Alice Moreno']],
  Finco: ['organization', ['Finco']],
  'Bob Ellis': ['person', ['Bob Ellis']],
  Waystone: ['organization', ['Waystone']],
  'Dave Okafor': ['person', ['Dave Okafor']],
  Northbank: ['organization', ['Northbank']],
  Globex: ['organization', ['Globex']],
  'Carol Hughes': ['person', ['Carol Hughes']],
  'Helios Labs': ['organization', ['Helios Labs']],
  'Ivan Petrov': ['person', ['Ivan Petrov']],
  'Tarn Grid': ['organization', ['Tarn Grid']],
  'Ruth Adeyemi': ['person', ['Ruth Adeyemi']],
  'Kestrel Bank': ['organization', ['Kestrel Bank']],
  Ledgerline: ['organization', ['Ledgerline']],
  'Finco Labs': ['organization', ['Finco Labs']],
  'Mara Lind': ['person', ['Mara Lind']],
};

export const QUESTIONS = [
  { id: 'single', kind: 'single-hop', text: 'Who is the CEO of Tarn Grid?',
    evidence: { c12: 'Ruth Adeyemi is the CEO of Tarn Grid.' } },
  { id: 'founder', kind: 'multi-hop', text: 'Who founded the company that Acme Corp acquired?',
    evidence: { c02: 'Acme Corp acquired Finco in 2023.',
      c03: 'Bob Ellis founded Finco in 2015 and ran it for eight years until the sale.' } },
  { id: 'lender', kind: 'multi-hop', text: 'Which bank lends to the company that acquired Helios Labs?',
    evidence: { c09: 'Globex acquired Helios Labs in 2022.',
      c11: 'Northbank lends to Globex for its storage projects.' } },
  { id: 'loans', kind: 'aggregation', text: 'Which banks lend to which companies?',
    evidence: { c06: 'Northbank lends to Finco through a revolving credit line.',
      c11: 'Northbank lends to Globex for its storage projects.',
      c14: 'Kestrel Bank lends to Tarn Grid for new substations.' } },
  { id: 'auditor', kind: 'extraction gap', text: 'Who checks the accounts of Finco?',
    evidence: { c15: 'The accounts of Finco are checked each year by Ledgerline, an audit firm.' } },
];

// ---------------------------------------------------------------- extraction
const E = '<(\\d+)>';
const PATTERNS = [
  [new RegExp(`^${E} is the CEO of ${E}$`), m => [[m[1], 'ceo_of', m[2]]]],
  [new RegExp(`^${E} acquired ${E} in \\d{4}$`), m => [[m[1], 'acquired', m[2]]]],
  [new RegExp(`^${E} founded ${E}`), m => [[m[1], 'founded', m[2]]]],
  [new RegExp(`^${E}(?:, [^<]*,)? was founded by ${E}$`), m => [[m[2], 'founded', m[1]]]],
  [new RegExp(`^${E} led ${E}`), m => [[m[1], 'led', m[2]]]],
  [new RegExp(`^${E} lends to ${E}`), m => [[m[1], 'lends_to', m[2]]]],
  [new RegExp(`^${E} partners with ${E}`), m => [[m[1], 'partners_with', m[2]]]],
  [new RegExp(`^${E} supplies [^<]* to ${E}(?: and to ${E})?$`),
    m => [m[2], m[3]].filter(t => t !== undefined).map(t => [m[1], 'supplies', t])],
];
export const VERBS = { ceo_of: 'is CEO of', acquired: 'acquired', founded: 'founded', led: 'led',
  lends_to: 'lends to', partners_with: 'partners with', supplies: 'supplies' };

const ALIASES = Object.entries(ENTITIES)
  .flatMap(([name, [, aliases]]) => aliases.map(alias => [alias, name]))
  .map((pair, i) => [...pair, i])
  .sort((a, b) => b[0].length - a[0].length || a[2] - b[2]);
const isAlnum = ch => /[A-Za-z0-9]/.test(ch);

export const sentences = text => text.split(/(?<=\.)\s+/).map(s => s.trim()).filter(Boolean);

export function findMentions(sentence) {
  const names = []; let out = ''; let i = 0;
  while (i < sentence.length) {
    let hit = null;
    for (const [alias, name] of ALIASES) {
      const end = i + alias.length;
      if (sentence.startsWith(alias, i) && (i === 0 || !isAlnum(sentence[i - 1]))
        && (end === sentence.length || !isAlnum(sentence[end]))) { hit = [alias, name]; break; }
    }
    if (hit) { out += `<${names.length}>`; names.push(hit[1]); i += hit[0].length; }
    else { out += sentence[i]; i += 1; }
  }
  return [out.replace(/\.+$/, ''), names];
}

export function extract(chunks) {
  const mentions = [], triples = [];
  for (const [chunkId, text] of Object.entries(chunks)) {
    for (const sentence of sentences(text)) {
      const [slotted, names] = findMentions(sentence);
      for (const name of names) mentions.push([name, sentence, chunkId]);
      for (const [pattern, emit] of PATTERNS) {
        const m = slotted.match(pattern);
        if (m) {
          for (const [s, predicate, t] of emit(m)) triples.push([names[+s], predicate, names[+t], sentence, chunkId]);
          break;
        }
      }
    }
  }
  return [mentions, triples];
}

export function buildGraph(chunks = CHUNKS) {
  const [mentions, triples] = extract(chunks);
  const entityText = {}, entityUnits = {};
  for (const [name, sentence, chunkId] of mentions) {
    (entityText[name] ||= []).includes(sentence) || entityText[name].push(sentence);
    (entityUnits[name] ||= []).includes(chunkId) || entityUnits[name].push(chunkId);
  }
  const edges = new Map();
  for (const [source, predicate, target, sentence, chunkId] of triples) {
    const key = `${source}|${predicate}|${target}`;
    if (!edges.has(key)) edges.set(key, { source, predicate, target, phrase: `${source} ${VERBS[predicate]} ${target}`, sources: [], text_units: [], weight: 0 });
    const edge = edges.get(key);
    edge.weight += 1; edge.sources.push(sentence); edge.text_units.push(chunkId);
  }
  const degree = {}, facts = {};
  for (const edge of edges.values()) for (const name of [edge.source, edge.target]) {
    degree[name] = (degree[name] || 0) + 1; (facts[name] ||= []).push(edge.phrase);
  }
  const entities = Object.keys(ENTITIES).filter(n => entityUnits[n]).map(name => ({
    title: name, type: ENTITIES[name][0],
    description: facts[name] ? facts[name].join('; ') : entityText[name].join(' '),
    text_units: entityUnits[name], degree: degree[name] || 0 }));
  return { entities, relationships: [...edges.values()], chunks };
}

// ---------------------------------------------------------------- lexical retrieval
const STOP = new Set('a an and the of to in on for its it is was by that which who what with from each this before after until at as be are'.split(' '));
export function terms(text) {
  const out = [];
  for (let word of text.toLowerCase().match(/[a-z0-9]+/g) || []) {
    if (STOP.has(word)) continue;
    if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) word = word.slice(0, -1);
    out.push(word);
  }
  return out;
}
const counter = xs => xs.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map());
export const words = text => text.split(/\s+/).filter(Boolean).length;
const cmpStr = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

export class TfIdf {
  constructor(docs) {
    this.ids = Object.keys(docs);
    const counts = Object.fromEntries(this.ids.map(i => [i, counter(terms(docs[i]))]));
    const df = new Map();
    for (const c of Object.values(counts)) for (const t of c.keys()) df.set(t, (df.get(t) || 0) + 1);
    const n = this.ids.length;
    this.idf = new Map([...df].map(([t, d]) => [t, Math.log((1 + n) / (1 + d)) + 1]));
    this.vectors = Object.fromEntries(this.ids.map(i => [i, this.unit(counts[i])]));
  }
  unit(count) {
    const v = new Map();
    for (const [t, c] of count) if (this.idf.has(t)) v.set(t, c * this.idf.get(t));
    const norm = Math.sqrt([...v.values()].reduce((s, x) => s + x * x, 0)) || 1;
    return new Map([...v].map(([t, x]) => [t, x / norm]));
  }
  rank(query) {
    const q = this.unit(counter(terms(query)));
    return this.ids.map(i => {
      let s = 0; for (const [t, w] of q) s += w * (this.vectors[i].get(t) || 0);
      return [i, s];
    }).sort((a, b) => b[1] - a[1] || cmpStr(a[0], b[0]));
  }
}

// ---------------------------------------------------------------- communities
export function undirected(graph) {
  const weights = new Map();
  for (const r of graph.relationships) {
    const [a, b] = [r.source, r.target].sort(cmpStr);
    const key = `${a}|${b}`; weights.set(key, (weights.get(key) || 0) + r.weight);
  }
  const adj = {};
  for (const [key, w] of weights) { const [a, b] = key.split('|'); (adj[a] ||= {})[b] = w; (adj[b] ||= {})[a] = w; }
  return adj;
}
export function largestComponent(adj) {
  const seen = new Set(); let best = [];
  for (const start of Object.keys(adj).sort(cmpStr)) {
    if (seen.has(start)) continue;
    const stack = [start], part = []; seen.add(start);
    while (stack.length) { const u = stack.pop(); part.push(u); for (const v of Object.keys(adj[u])) if (!seen.has(v)) { seen.add(v); stack.push(v); } }
    if (part.length > best.length) best = part;
  }
  const keep = new Set(best), out = {};
  for (const u of Object.keys(adj)) if (keep.has(u)) out[u] = Object.fromEntries(Object.entries(adj[u]).filter(([v]) => keep.has(v)));
  return out;
}
const degreeOf = adj => Object.fromEntries(Object.keys(adj).map(u => [u, Object.values(adj[u]).reduce((s, w) => s + w, 0)]));
export function modularity(adj, communities, gamma = 1) {
  const degree = degreeOf(adj); const m = Object.values(degree).reduce((s, d) => s + d, 0) / 2;
  let q = 0;
  for (const members of communities) {
    const inside = new Set(members); let l = 0, d = 0;
    for (const u of members) { d += degree[u]; for (const [v, w] of Object.entries(adj[u])) if (inside.has(v)) l += w; }
    q += (l / 2) / m - gamma * (d / (2 * m)) ** 2;
  }
  return q;
}
function localMoving(adj, gamma) {
  const degree = degreeOf(adj); const m = Object.values(degree).reduce((s, d) => s + d, 0) / 2;
  const community = Object.fromEntries(Object.keys(adj).map(u => [u, u]));
  const total = { ...degree };
  let moved = true;
  while (moved) {
    moved = false;
    for (const u of Object.keys(adj).sort(cmpStr)) {
      const here = community[u]; const links = {};
      for (const [v, w] of Object.entries(adj[u])) if (v !== u) links[community[v]] = (links[community[v]] || 0) + w;
      total[here] -= degree[u];
      const gain = c => (links[c] || 0) / m - gamma * (total[c] || 0) * degree[u] / (2 * m * m);
      let best = here, bestGain = gain(here);
      for (const c of Object.keys(links).sort(cmpStr)) if (gain(c) > bestGain + 1e-12) { best = c; bestGain = gain(c); }
      total[best] = (total[best] || 0) + degree[u];
      if (best !== here) { community[u] = best; moved = true; }
    }
  }
  return community;
}
function aggregate(adj, community) {
  const out = {};
  for (const u of Object.keys(adj)) for (const [v, w] of Object.entries(adj[u])) {
    const a = community[u], b = community[v]; (out[a] ||= {}); out[a][b] = (out[a][b] || 0) + w;
  }
  return out;
}
function connectedParts(adj, members) {
  const set = new Set(members), parts = [], seen = new Set();
  for (const start of [...set].sort(cmpStr)) {
    if (seen.has(start)) continue;
    const stack = [start], part = []; seen.add(start);
    while (stack.length) { const u = stack.pop(); part.push(u); for (const v of Object.keys(adj[u])) if (set.has(v) && !seen.has(v)) { seen.add(v); stack.push(v); } }
    parts.push(part.sort(cmpStr));
  }
  return parts;
}
const byPartition = (a, b) => b.length - a.length || cmpStr(a.join('\u0000'), b.join('\u0000'));
export function louvain(adj, gamma = 1) {
  let members = Object.fromEntries(Object.keys(adj).map(u => [u, [u]]));
  let level = adj;
  for (;;) {
    const community = localMoving(level, gamma);
    if (Object.keys(level).every(u => community[u] === u)) break;
    const grouped = {};
    for (const [u, c] of Object.entries(community)) (grouped[c] ||= []).push(...members[u]);
    members = grouped; level = aggregate(level, community);
  }
  return Object.values(members).flatMap(g => connectedParts(adj, g)).sort(byPartition);
}
export function hierarchy(adj, gamma = 1, maxSize = 4) {
  const levels = [louvain(adj, gamma)];
  for (;;) {
    const next = []; let changed = false;
    for (const part of levels[levels.length - 1]) {
      if (part.length > maxSize) {
        const inside = new Set(part); const sub = {};
        for (const u of part) sub[u] = Object.fromEntries(Object.entries(adj[u]).filter(([v]) => inside.has(v)));
        const pieces = louvain(sub, gamma); if (pieces.length > 1) changed = true; next.push(...pieces);
      } else next.push(part);
    }
    if (!changed) return levels;
    levels.push(next.sort(byPartition));
  }
}

// ---------------------------------------------------------------- search
export function reports(graph, communities, level) {
  return communities.map((members, i) => {
    const inside = new Set(members);
    const facts = graph.relationships.filter(r => inside.has(r.source) || inside.has(r.target)).map(r => r.phrase);
    return { id: `${level}.${i}`, members, facts,
      text: `Community ${level}.${i}: ${members.join(', ')}. ${facts.join('; ')}.` };
  });
}
export function fill(rows, budget) {
  const taken = []; let used = 0;
  for (const row of rows) { if (used + words(row) > budget) break; taken.push(row); used += words(row); }
  return taken;
}
export function chunkSearch(graph, query, budget) {
  const ranked = new TfIdf(graph.chunks).rank(query);
  return fill(ranked.map(([c]) => graph.chunks[c]), budget);
}
export function localSearch(graph, communityReports, query, budget, topK = 3, communityProp = 0.15, textUnitProp = 0.5) {
  const entities = Object.fromEntries(graph.entities.map(e => [e.title, e]));
  const ranked = new TfIdf(Object.fromEntries(Object.entries(entities).map(([t, e]) => [t, `${t}. ${e.description}`]))).rank(query);
  const chosen = ranked.slice(0, topK).map(([t]) => t); const picked = new Set(chosen);
  const matches = communityReports.map(r => [r.members.filter(m => picked.has(m)).length, r]);
  const communityRows = matches.map((x, i) => [...x, i]).sort((a, b) => b[0] - a[0] || b[1].members.length - a[1].members.length || a[2] - b[2])
    .filter(([n]) => n > 0).map(([, r]) => r.text);
  const entityRows = chosen.map(t => `${t}: ${entities[t].description}`);
  const rels = graph.relationships.filter(r => picked.has(r.source) || picked.has(r.target));
  const inside = rels.filter(r => picked.has(r.source) && picked.has(r.target));
  const outside = rels.filter(r => !inside.includes(r));
  const other = r => (picked.has(r.source) ? r.target : r.source);
  const links = {}; for (const r of outside) links[other(r)] = (links[other(r)] || 0) + 1;
  const outsideSorted = outside.map((r, i) => [r, i]).sort((a, b) => links[other(b[0])] - links[other(a[0])] || b[0].weight - a[0].weight || a[1] - b[1]).map(([r]) => r);
  const relationRows = [...inside, ...outsideSorted].map(r => r.phrase);
  const units = []; const seen = new Set();
  chosen.forEach((t, order) => {
    const mine = graph.relationships.filter(r => r.source === t || r.target === t);
    for (const unit of entities[t].text_units) if (!seen.has(unit)) {
      seen.add(unit); units.push([order, -mine.filter(r => r.text_units.includes(unit)).length, unit]);
    }
  });
  units.sort((a, b) => a[0] - b[0] || a[1] - b[1] || cmpStr(a[2], b[2]));
  const communityBudget = Math.floor(budget * communityProp), textBudget = Math.floor(budget * textUnitProp);
  const localBudget = budget - communityBudget - textBudget;
  return { entities: chosen, budgets: { community: communityBudget, local: localBudget, text: textBudget },
    community: fill(communityRows, communityBudget), local: fill([...entityRows, ...relationRows], localBudget),
    text_units: fill(units.map(([, , u]) => graph.chunks[u]), textBudget) };
}
export function globalSearch(communityReports, query, budget) {
  const q = new Set(terms(query)); const points = [];
  communityReports.forEach(report => {
    for (const fact of report.facts) {
      const shared = new Set(terms(fact).filter(t => q.has(t))).size;
      const score = Math.round(100 * shared / q.size);
      if (score > 0) points.push([score, report.id, fact, points.length]);
    }
  });
  points.sort((a, b) => b[0] - a[0] || a[3] - b[3]);
  const unique = [];
  for (const p of points) if (!unique.some(u => u[2] === p[2])) unique.push(p.slice(0, 3));
  return { mapCalls: communityReports.length, mapWords: communityReports.reduce((s, r) => s + words(r.text), 0),
    points: unique, context: fill(unique.map(p => p[2]), budget) };
}
export function covered(graph, question, rows) {
  const text = rows.join(' ');
  return Object.entries(question.evidence).filter(([, sentence]) => {
    const phrases = graph.relationships.filter(r => r.sources.includes(sentence)).map(r => r.phrase);
    return text.includes(sentence) || phrases.some(p => text.includes(p));
  }).map(([c]) => c);
}

// ---------------------------------------------------------------- agent loop
const TEMPLATES = [
  [/^Who founded the company that (.+) acquired\?$/, [['{0} acquired', 'acquired', 'source'], ['founded ?', 'founded', 'target']]],
  [/^Which bank lends to the company that acquired (.+)\?$/, [['acquired {0}', 'acquired', 'target'], ['lends to ?', 'lends_to', 'target']]],
  [/^Who is the CEO of (.+)\?$/, [['CEO of {0}', 'ceo_of', 'target']]],
  [/^Who checks the accounts of (.+)\?$/, [['accounts of {0} checked', 'checks', 'target']]],
];
export function decompose(question) {
  for (const [pattern, steps] of TEMPLATES) {
    const m = question.match(pattern);
    if (m) return [steps.map(([q, p, k]) => [q.replace('{0}', m[1]), p, k]), m[1]];
  }
  return [[[question, null, null]], null];
}
export function grade(chunkId, known, predicate, side, query, checkEntity = true) {
  const [mentions, triples] = extract({ [chunkId]: CHUNKS[chunkId] });
  for (const [source, pred, target] of triples) {
    if (pred === predicate && (!checkEntity || (side === 'source' ? source : target) === known)) {
      return ['correct', side === 'source' ? target : source];
    }
  }
  const named = new Set(mentions.map(m => m[0]));
  const known_ = new Set(terms(known || ''));
  const keywords = terms(query).filter(t => !known_.has(t));
  const chunkTerms = new Set(terms(CHUNKS[chunkId]));
  if (named.has(known) && keywords.some(t => chunkTerms.has(t))) return ['ambiguous', null];
  return ['incorrect', null];
}
const INDEX = new TfIdf(CHUNKS);
export function runAgent(question, maxSteps = 4, stopWhenAnswered = true, checkEntity = true) {
  const [plan, entity] = decompose(question);
  const trace = [], kept = [], seen = new Set(), answers = [];
  let step = 0;
  while (step < maxSteps) {
    const done = answers.length === plan.length;
    if (done && stopWhenAnswered) break;
    const current = Math.min(answers.length, plan.length - 1);
    let [query, predicate, side] = plan[current];
    const known = current > 0 ? answers[current - 1] : entity;
    if (current > 0) query = query.replace('?', known);
    const chunk = INDEX.rank(query).find(([c]) => !seen.has(c))[0];
    seen.add(chunk);
    const [verdict, answer] = grade(chunk, known, predicate, side, query, checkEntity);
    step += 1;
    if (verdict === 'correct' || verdict === 'ambiguous') kept.push(chunk);
    if (verdict === 'correct' && !done) answers.push(answer);
    trace.push({ step, query, chunk, verdict, answer });
  }
  return { plan: plan.map(p => p[0]), trace, answers, answered: answers.length === plan.length, kept,
    contextWords: kept.reduce((s, c) => s + words(CHUNKS[c]), 0),
    readWords: trace.reduce((s, t) => s + words(CHUNKS[t.chunk]), 0) };
}

// ---------------------------------------------------------------- shared lesson state
export const GRAPH = buildGraph();
export const ADJ = largestComponent(undirected(GRAPH));
export const LEVELS = hierarchy(ADJ, 1, 4);
export const LEAF_REPORTS = reports(GRAPH, LEVELS[LEVELS.length - 1], LEVELS.length - 1);
export const ROOT_REPORTS = reports(GRAPH, LEVELS[0], 0);
