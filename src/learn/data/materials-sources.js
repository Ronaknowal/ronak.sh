/* Figures quoted from papers in the lesson "Neural Interface Materials, Mechanics and
 * Foreign-Body Response". Each value is typed from the source named beside it; table values were
 * checked on the page image (Stiller et al. 2018 Tables 1 and 2; Guljakow and Lang 2023 Table 1).
 * Nothing here is a measurement or a simulation of ours. */

/* Stiller et al. 2018, Micromachines 9:443, Table 1: devices of the nine studies, the modulus the
 * meta-analysis used and the stiffness k_b it computed (cantilever, shank length). */
export const stillerDevices = [
  { study: 'Mercanzini 2008', material: 'polyimide', modulus: 2.5e9, csa: 4200, kTip: 0.00024, weeks: 1 },
  { study: 'Harris 2011', material: 'nanocomposite', modulus: 12e6, csa: 51200, kTip: 0.49, weeks: 4 },
  { study: 'Biran 2005', material: 'silicon', modulus: 179e9, csa: 3000, kTip: 1.12, weeks: 4 },
  { study: 'Knaack 2016', material: 'silicon', modulus: 179e9, csa: 1875, kTip: 0.15, weeks: 4 },
  { study: 'Lee 2017', material: 'soft thiol-ene-epoxy', modulus: 6e6, csa: 5600, kTip: 0.00016, weeks: 4 },
  { study: 'Lewitus 2014', material: 'agarose with nanotubes', modulus: 85e6, csa: 8220, kTip: 0.02, weeks: 4 },
  { study: 'Kozai 2012', material: 'carbon fibre', modulus: 234e9, csa: 38, kTip: 0.01, weeks: 2 },
  { study: 'Thelin 2011, 50 µm', material: 'stainless steel', modulus: 200e9, csa: 1963, kTip: 32, weeks: 12 },
  { study: 'Thelin 2011, 200 µm', material: 'stainless steel', modulus: 200e9, csa: 31416, kTip: 8080, weeks: 12 },
  { study: 'Lind 2010', material: 'tungsten wires in gelatin', modulus: 411e9, csa: 70686, kTip: 7940, weeks: 6 },
];

/* Stiller et al. 2018, Table 2: Spearman's rho in the 0-50 µm band. */
export const stillerRho = {
  gfap: { stiffness: [0.89, 0.001], modulus: [0.62, 0.06], area: [0.42, 0.23], n: 10 },
  neun: { stiffness: [-0.92, 0.01], modulus: [-0.09, 0.85], area: [-0.5, 0.27], n: 7 },
};

/* Barrese et al. 2013, J Neural Eng 10:066014, abstract: Utah-type silicon arrays, rhesus macaques. */
export const barrese = {
  arrays: 78, monkeys: 27, maxDays: 2104, meanDays: 387, medianDays: 182,
  failed: 62, failMean: 332, failMedian: 133, withinYear: 56, acuteMechanical: 48, connectors: 83,
  biological: 24, meningeal: 14.5,
};

/* Sankar et al. 2014, Front Neuroeng 7:13: one rat, 16 tungsten wires of 50 µm, polyimide about 10 µm, 216 days. */
export const sankar = { wires: 16, diameter: 50, days: 216, rise: 100, fallLo: 25, fallHi: 50, depth: 38.8, depthSd: 9.4, crack: 30, comsolUp: 14, comsolDown: 7 };

/* Thelin et al. 2011, PLoS ONE 6:e16267: 24 rats, stainless-steel shams, 6 and 12 weeks. */
export const thelin = { rats: 24, df: 256, gfapTether: [38.24, 0.13], ed1Tether: [4.52, 0.02], gfapSize: [110.7, 0.30], tetheredMm: 3, untetheredMm: 1.8 };

/* Sohal et al. 2016, PLoS ONE 11:e0165606: 4 rabbits. */
export const sohal = { rabbits: 4, depth: 20, width: 35, wire: 50 };

/* Weltman, Yoo and Meng 2016, Micromachines 7:180 (a review; species of the motion figures not in what we read). */
export const weltman = {
  breath: [2, 25], heart: [1, 3], brainGPa: 1e-6, ratMPa: [0.1, 1.2],
  penSilicon: [0.54, 2.48, 1.25], penW50: [0.85, 0.33], penW150: [1.15, 0.51], shuttleArea: 70,
};

/* Guljakow and Lang 2023, Sensors 23:6263: polyimide-coated test structures in Ringer's solution. */
export const guljakow = { n37: 16, n57: 23, median37: 363, median57: 138, ratio: 2.63, predicted: 4 };
