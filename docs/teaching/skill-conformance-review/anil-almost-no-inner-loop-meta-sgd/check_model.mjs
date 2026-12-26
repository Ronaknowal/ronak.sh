// node check_model.mjs <file> : states of the step lab, for check_model.py
import fs from 'fs';
import { REGIONS, START, meanMiss, step } from '../../../../src/learn/data/anil-model.js';
const out = [];
for (const [name, pools] of Object.entries(REGIONS)) for (let i = 0; i <= 30; i += 3) for (let j = -20; j <= 12; j += 2) { const a = [+(i * 0.001).toFixed(3), +(j * 0.005).toFixed(3)]; out.push({ name, a, miss: meanMiss(pools, a), ends: pools.map(p => step(START, p, a)) }); }
fs.writeFileSync(process.argv[2], JSON.stringify(out)); console.log(out.length, 'states');
