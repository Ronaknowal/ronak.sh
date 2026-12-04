import React from 'react';
import { CoreFigure } from './PreparationCoreFigures.jsx';
import { DeeperFigure } from './PreparationDeeperFigures.jsx';

export function PreparationFigure({ id }) {
  return id === 'D41b' || Number(id.slice(1)) > 23 ? <DeeperFigure id={id} /> : <CoreFigure id={id} />;
}
