import React, { useRef } from 'react';
import { useClearLabels } from './label-placement.js';
import { affinityFigures } from './AffinityFigures.jsx';
import { geometryFigures } from './GeometryFigures.jsx';
export const figures = { ...geometryFigures, ...affinityFigures };
// Each drawing is named by what it shows; the stable data-drawing key stays for anchors and checks.
export const figureNames = {
  D01: 'Source 30 from its 8 by 8 counts to a feature row and a saved map row',
  D02: 'Source 30 input neighbours compared with its saved PCA map neighbours',
  D03: 'A shared PCA ruler compared with a jointly chosen graph layout',
  D04: 'Rolled sheet with a surface route, a through-air chord and a local tangent patch',
  D05: 'U-shaped graph at radius 1 with relaxation distances',
  D06: 'The U graph at radii .75, 1, 1.5 and 2, and a noisy bridge',
  D07: 'Six objects carried by PCA, MDS, Isomap, LLE, t-SNE and UMAP',
  D08: 'Directed nearest neighbours of four records in input and map',
  D09: 'Input and map rank ladders that price intrusions and omissions',
  D10: 'Gaussian selection probabilities from one record to three candidates',
  D11: 'Effective neighbour count for uniform and tied rows',
  D12: 'Two conditional rows merging into one symmetric pair weight',
  D13: 'Four-point conditional matrix, its transpose and the joint matrix P',
  D14: 'Cube corners and a planar ring competing for the same radius',
  D15: 'Gaussian and Student kernels on one distance ruler',
  D16: 'Moving C changes the normalized weight of the unmoved pair AB',
  D17: 'Signed force contributions at A and one simultaneous step',
  D18: 'Exaggerated attraction mass and an oversized learning-rate step',
  D19: 'Six scalar observations and their self-first neighbour array',
  D20: 'One UMAP row: offset, clipped excess and memberships',
  D21: 'Calibration boundaries: duplicates, absent neighbours and the scale floor',
  D22: 'Two directed memberships combined by fuzzy union and by mean',
  D23: 'UMAP map membership curve and its target plateau',
  D24: 'Ideal pair cross-entropy at radius 1 and radius 2',
  D25: 'One positive event and two negative events moving six map points',
  D26: 'Membership-weighted local radius for densMAP',
  D27: 'Saved PCA, t-SNE and UMAP digit maps with their collection scores',
  D28: 'Source 30 neighbours in the saved PCA and t-SNE maps',
  D29: 'Seed comparison: identical PCA-initialized maps and changed random-initialized maps',
  D30: 'Train-only fitting: split, fitted PCA state, transforms and classifier',
  D31: 'Projection operator, fixed reference and trained encoder for new rows',
  D32: 'Storage of a row buffer, a full pair matrix, a sparse graph and an offset tensor',
  D33: 'Approximate neighbours, a quadtree and a grid convolution',
  D34: 'Double-centering a three-point distance table into a Gram matrix',
  D35: 'Strain, stress and disparities, with a non-Euclidean triangle',
  D36: 'Graph route matrix becoming one-dimensional coordinates',
  D37: 'Affine recipe offsets, an extrapolating recipe and a mapped query',
  D38: 'Local ridge solve and the global LLE matrix',
  D39: 'Graph energy on a chain and two null signals',
  D40: 'Five-point tangent patch, its residuals and a patch alignment',
  D41: 'Random walk on a three-node chain over two steps',
  D42: 'Rips complexes of a unit square and a projection that loses the loop',
  D43: 'Ordered pair derivatives feeding the common normalizer Z',
  D44: 'Initial and final coordinates of the small t-SNE run',
  D45: 'Normalized candidate scoring compared with noise discrimination'
};
export function ManifoldFigure({ id }) {
  const Figure = figures[id];
  const host = useRef(null);
  useClearLabels(host);
  if (!Figure) throw new Error(`Missing manifold drawing ${id}`);
  return <section ref={host} className="manifold-figure" data-drawing={id} aria-label={figureNames[id] || 'Manifold drawing'}><Figure /></section>;
}
