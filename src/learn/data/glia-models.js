/* Arithmetic of the lesson "Neural Cell Biology: Glia, Myelin, Metabolism and the Blood-Brain
 * Barrier", as the two computing labs run it.  The same formulas as
 * public/learn-code/glia-myelin/budget.py; check_claims.py compares the two on a grid.
 *
 * Every temperature here is arithmetic on other groups' model inputs.  Nothing was measured. */

/** Inputs of Hong et al.'s simulation (2021, Table 1) [source, assumed there]. */
export const tissue = { kappa: 0.528, density: 1041, bloodDensity: 1060, bloodHeat: 3840 };

/** Blood flow per second: the ends of Hong et al.'s range and Marblestone et al.'s value. */
export const flows = [[0.003, 'slow (0.003 per s)'], [0.0097, 'middle (0.0097 per s)'], [0.0154, 'fast (0.0154 per s)']];

/** What blood carries away, in W per gram per kelvin. */
export const sink = flow => tissue.bloodDensity * tissue.bloodHeat * flow / tissue.density / 1000;

/** How far heat conducts before blood has taken it, in metres. */
export const bloodLength = flow => Math.sqrt(tissue.kappa / (tissue.bloodDensity * tissue.bloodHeat * flow));

/** Temperature rise in K at the surface of a sphere (radius in m) giving off power (W). */
export const riseBoth = (power, radius, flow) => power / (4 * Math.PI * tissue.kappa * radius * (1 + radius / bloodLength(flow)));
export const riseConductionOnly = (power, radius) => power / (4 * Math.PI * tissue.kappa * radius);
export const riseBloodOnly = (power, radius, flow) => power / (sink(flow) * tissue.density * 1000 * 4 / 3 * Math.PI * radius ** 3);

/** Blood flow and wall area of the barrier (Wong et al. 2013: 800 mL/min, 1500 g). */
export const barrierFlow = 800 / 1500;

/** Share of a molecule taken up in one pass: permeability in cm/s, wall area in cm² per gram. */
export const onePass = (permeability, area, flow = barrierFlow) => 1 - Math.exp(-permeability * area * 60 / flow);
