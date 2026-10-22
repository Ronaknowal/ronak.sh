import { Children, useEffect } from 'react';
import { Prose } from '../content';
import { RunnableExample } from './RunnableExample.jsx';
import * as state from './DynamicalSystemsStateDrawings.jsx';
import * as landscape from './DynamicalSystemsLandscapeDrawings.jsx';
import * as plane from './DynamicalSystemsPlaneDrawings.jsx';
import * as maps from './DynamicalSystemsMapDrawings.jsx';
import * as tent from './DynamicalSystemsTentDrawings.jsx';
import * as numerics from './DynamicalSystemsNumericsDrawings.jsx';
import { resetAllFamilies } from './DynamicalSystemsReadingPrimitives.jsx';

export { DynMath } from './DynamicalSystemsReadingPrimitives.jsx';

export const dynamicsMechanisms = {
  D01: state.CompleteState, D02: state.RateAndIncrement, D03: state.ExactAndEulerSamples, D04: state.LocalLifetime,
  D05: state.StabilityTube, D06: state.FourScalarRules, D07: state.JacobianDisturbance, D08: state.StabilityRegions,
  D09: landscape.CubicPhaseLine, D10: landscape.PotentialLandscape, D11: landscape.BasinStarts, D12: landscape.LocalSublevel,
  D13: landscape.PitchforkBranches, D14: landscape.TiltedWells, D15: landscape.Hysteresis,
  D16: plane.PhasePlaneAndClock, D17: plane.ComponentZeroLines, D18: plane.CentreSpiralSaddle, D19: plane.CoordinateTransfer,
  D20: plane.TransientNorm, D21: plane.RadialTangential, D22: plane.AttractingRadius, D23: plane.SquaredRadius,
  D24: plane.OrbitalPhase, D25: plane.ReturnSection, D26: plane.TrappingAnnulus,
  D27: maps.FeedbackCobweb, D28: maps.FixedPointMultiplier, D29: maps.TwoCycleDerivative, D30: maps.ParameterAtlas,
  D31: maps.TangentProduct, D32: maps.PairAndTangent, D33: maps.CriticalState, D34: maps.UnstableFixedReference, D35: maps.GrowthBudget,
  D36: tent.StretchAndFold, D37: tent.InverseComposition, D38: tent.NestedCylinder, D39: tent.CylinderCovers,
  D40: tent.ConjugateSquare, D41: tent.TwoPreimages, D42: tent.PushForward, D43: tent.FiniteGrid,
  D44: numerics.LorenzProjections, D45: numerics.LorenzEquilibria, D46: numerics.RungeKuttaProbes, D47: numerics.SolverClocks,
  D48: numerics.NumericalCooling, D49: numerics.EulerIncrements, D50: numerics.KickDrift, D51: numerics.UpdateArea,
  D52: numerics.LevelSets, D53: numerics.EnergyComparison, D54: numerics.GradientMultiplier, D55: numerics.OrderedTransfer,
  D56: numerics.RolloutDefect, D57: numerics.LorenzSeparation,
};

export function DynMechanism({ id }) {
  const Drawing = dynamicsMechanisms[id];
  if (!Drawing) throw new RangeError(`Unknown dynamics mechanism ${id}.`);
  return <Drawing />;
}

// Mounted once at the top of the lesson so every investigation starts from its defaults.
export function DynFreshStart() {
  useEffect(() => { resetAllFamilies(); }, []);
  return null;
}

// A complete programme between its lead paragraph and its interpretation.
export function DynProgramme({ example, children }) {
  const [before, ...after] = Children.toArray(children);
  return <>{before}<RunnableExample example={example} />{after}</>;
}

// An in-text distinction check; the answer stays one click away.
export function DynCheck({ prompt, children }) {
  return <div className="flow-check"><Prose><strong>Check the distinction.</strong> {prompt}</Prose>
    <details><summary>Show the answer</summary><div>{children}</div></details></div>;
}
