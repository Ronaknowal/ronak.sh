import React from 'react';
import { foundationDrawings } from './CvFoundationFigures.jsx';
import { splitDrawings } from './CvSplitFigures.jsx';
import { selectionDrawings } from './CvSelectionFigures.jsx';
import { searchDrawings } from './CvSearchFigures.jsx';
import { experimentDrawings } from './CvExperimentFigures.jsx';
import { riskDrawings } from './CvRiskFigures.jsx';
import { adaptiveDrawings } from './CvAdaptiveFigures.jsx';
import { executionDrawings } from './CvExecutionFigures.jsx';
import './cv-reader.css';

const drawings = {
  ...foundationDrawings, ...splitDrawings, ...selectionDrawings, ...searchDrawings,
  ...experimentDrawings, ...riskDrawings, ...adaptiveDrawings, ...executionDrawings
};
export const implementedDrawingIds = Object.freeze(Object.keys(drawings));
export function Mechanism({ id }) {
  const Drawing = drawings[id];
  if (!Drawing) throw Error(`Unimplemented mechanism ${id}`);
  return id.startsWith('L') ? <div data-lab={id}><Drawing /></div> : <Drawing />;
}
