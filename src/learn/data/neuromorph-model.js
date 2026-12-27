/* Arithmetic models of the lesson Neuromorphic Computing, computed live by its labs.
 * The same formulas are printed by public/learn-code/neuromorph/energy.py; check_claims.py compares them.
 *
 * odinPower: ODIN's measured power model (Frenkel et al. 2019, eq. 2, 0.55 V, 24 °C):
 *   P = P_leak + P_idle f_clk + E_SOP r_SOP, with r_SOP at most f_clk / 2 (two clock cycles per operation).
 * layerStep: one layer, one time step, under the per-operation table (45 nm; Horowitz as quoted by
 *   Lemaire et al. 2022 and Sze et al. 2017), with a per-event routing cost added to every input spike. */

export const ODIN = { leak: 27.3e-6, idlePerMHz: 1.78e-6, sop: 8.43e-12, fMax: 75 };

export function odinPower(fMHz, rate) {
  const leak = ODIN.leak, clock = ODIN.idlePerMHz * fMHz, ops = ODIN.sop * rate, total = leak + clock + ops;
  return { leak, clock, ops, total, globalPerOp: total / rate, possible: rate <= fMHz * 1e6 / 2 };
}

export const TABLE = { add: 0.1, mul: 3.1, rd: 10.0 };   // pJ: 32-bit integer add, multiply, one SRAM access (8 kB)
export const LAYER = { inputs: 16 };

/** Energies (pJ) for one step of a layer of 16 inputs, each feeding kFan targets, inputs spiking with share rIn. */
export function layerStep(rIn, kFan, route) {
  const { add, mul, rd } = TABLE, n = LAYER.inputs;
  const updates = kFan * (mul + 2 * rd);
  const dense = n * kFan * (add + mul + rd);
  const event = rIn * n * (route + kFan * (add + 3 * rd));
  const skip = n * add + rIn * n * kFan * (add + 3 * rd);
  const crossover = (add + mul + rd) / (add + 3 * rd + route / kFan);
  return { updates, dense, event, skip, crossover: Math.min(crossover, 1), crossoverRaw: crossover };
}
