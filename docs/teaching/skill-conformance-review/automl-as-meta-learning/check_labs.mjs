// node check_labs.mjs : what the lab models compute, for check_claims.py
import * as m from '../../../../src/learn/data/automl-meta-model.js'; import d from '../../../../src/learn/data/automl-meta-results.js';
const T = [[4, 5, 1, 2], [10, 15, 14, 11], [38, 28, 48, 40]], E = [60, 12, 45], G = [[10, 14, 12], [30, 22, 27], [8, 9, 16]], S = [[8, 18, 17, 10], [30, 6, 13, 26], [22, 17, 23, 22], [7, 27, 7, 24]];
process.stdout.write(JSON.stringify({ small: m.averages(T), withE: m.averages(T.map((r, i) => [...r, E[i]])), garden: m.averages(G), lists: { garden: m.coveringList(G, 3), four: m.coveringList(S, 3), lab: m.coveringList(d.coverLab.errors, 6), singles: m.singlesInOrder(d.coverLab.errors, 6) }, names: Array.from({ length: 72 }, (_, j) => m.settingName(j)), data: d }));
