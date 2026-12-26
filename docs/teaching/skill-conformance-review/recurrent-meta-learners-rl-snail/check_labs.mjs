// node check_labs.mjs <py.json> : the page's model against Python. py.json comes from check_model.py.
import fs from 'fs';
import { FISH_CATS, lookAhead, watch, ucb } from '../../../../src/learn/data/recurrent-meta-model.js';
import net from '../../../../src/learn/data/recurrent-meta-network.js';
const py = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); let worst = 0, flips = 0, n = 0, closest = 1;
for (const [story, chance] of py.stories) { // the network's own bowls, every eaten/refused sequence of up to ten meals
  const here = watch(net, story).fish; worst = Math.max(worst, Math.abs(here - chance)); flips += (here > 0.5) !== (chance > 0.5); closest = Math.min(closest, Math.abs(chance - 0.5)); n++; }
let plan = 0; for (const [counts, left, d, f] of py.plan) { const [a, b] = lookAhead(FISH_CATS, counts, left); plan = Math.max(plan, Math.abs(a - d), Math.abs(b - f)); }
let wide = 0; for (const [counts, fish] of py.ucb) { const [a, b] = ucb(counts, 0.15); wide += (Math.abs(a - b) > 1e-12) && ((b > a) !== (fish > 0.5)); }
console.log({ stories: n, worstChance: worst, otherChoice: flips, closestToHalf: closest, planStates: py.plan.length, worstPlan: plan, ucbStates: py.ucb.length, ucbOther: wide });
if (worst > 5e-5 || flips || plan > 1e-9 || wide) process.exit(1);
