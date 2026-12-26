/* The jam kitchen: one number on the wall, two farms, one correction. Everything is in closed form. */

export const SOUR = { name: 'sour', trial: 2, big: 2, needs: 8 }, SWEET = { name: 'sweet', trial: 1, big: 2, needs: 5 };
export const ALPHA = 0.1;

/** One outer step at the number `wall`, with one mistake. Returns each farm's walk, the slope handed out and the miss printed. */
export function kitchen(wall, mistake = 'right', farms = [SOUR, SWEET]) {
  let start = wall, kept = 0, added = 0;
  const rows = farms.map(farm => {
    const [t, b, c] = [farm.trial ** 2, farm.big ** 2, farm.needs];
    const from = mistake === 'overwritten' ? start : wall;
    let slope = t * (from - c), curve = t;
    if (mistake === 'both') { slope = (t + b) / 2 * (from - c); curve = (t + b) / 2; }
    if (mistake === 'backward') { added += slope; kept += t; slope = added; curve = kept; }
    const phi = from - ALPHA * slope, judged = mistake === 'trial' ? t : b;
    if (mistake === 'overwritten') start = phi;
    const v = judged * (phi - c), factor = mistake === 'unrecorded' || mistake === 'overwritten' ? 1 : 1 - ALPHA * curve;
    return { ...farm, from, slope, phi, v, factor, felt: v * factor, miss: judged * (phi - c) ** 2 / 2 };
  });
  const mean = key => rows.reduce((sum, row) => sum + row[key], 0) / rows.length;
  return { rows, slope: mean('felt') + (mistake === 'backward' ? added : 0), miss: mean('miss'), wall: start };
}

/** Two steps with momentum for each farm. `shared`: the second farm goes on with the memory of the first. */
export function memory(wall, momentum, shared, farms = [SOUR, SWEET]) {
  let speed = 0, bend = 0;
  const rows = farms.map(farm => {
    if (!shared) { speed = 0; bend = 0; }
    const t = farm.trial ** 2, walk = [wall];
    let w = wall, share = 1;
    for (let step = 0; step < 2; step += 1) {
      speed = momentum * speed + t * (w - farm.needs);
      bend = momentum * bend + t * share;
      w -= ALPHA * speed;
      share -= ALPHA * bend;
      walk.push(w);
    }
    return { ...farm, walk, felt: farm.big ** 2 * (w - farm.needs) * share };
  });
  return { rows, slope: rows.reduce((sum, row) => sum + row.felt, 0) / rows.length };
}
