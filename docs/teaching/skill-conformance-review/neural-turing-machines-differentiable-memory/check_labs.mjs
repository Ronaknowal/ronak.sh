// node check_labs.mjs > lab_values.json : the lab model on a grid of its controls, for check_claims.py
import * as m from '../../../../src/learn/data/ntm-model.js';
const g = (a, b, s) => Array.from({ length: Math.round((b - a) / s) + 1 }, (_, i) => Math.round((a + i * s) * 100) / 100);
const write = [], dials = [], walks = [], ring = [];
for (const aim of g(0, 1, 0.05)) for (const erase of g(0, 1, 0.1)) { const w = [0, 1 - aim, aim, 0]; write.push([aim, erase, m.read(m.addSlip(m.rubOut(m.RACK, w, [erase, erase, erase]), w, m.NEW_SLIP), w)]); }
for (const b of g(0, 20, 2.5)) for (const gate of [0, 0.5, 1]) for (const on of [0, 0.4, 0.9, 1]) for (const gamma of [1, 3, 6]) dials.push([b, gate, on, gamma, m.sharpen(m.shift(m.gated(gate, m.byContent(m.STORED, m.KEY, b), [0, 0, 1, 0]), 0, 1 - on, on), gamma)]);
for (const on of g(0.5, 1, 0.05)) for (const gamma of g(1, 3, 0.1)) for (const n of [1, 13, 40]) walks.push([n, on, gamma, m.walk(n, on, gamma)]);
for (let k = 1; k <= 8; k += 1) { let s = m.newRack(); for (let t = 0; t < 200; t += 1) s = m.rackTurn(s, k, m.draws[t]); ring.push([k, m.ringChance(k), s.turn, s.collected, s.ring.lost, s.free.lost]); }
process.stdout.write(JSON.stringify({ write, dials, walks, ring, soft: g(-1, 3, 0.5).map(z => [z, m.softLoss([0, z, 1.2, 0]), m.hardLoss([0, z, 1.2, 0])]) }));
