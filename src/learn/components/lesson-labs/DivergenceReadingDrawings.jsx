import { LawAnatomy, OneExpectation, WeightedPenalty, ConvexAverage, AffineCancellation, SixGenerators, SupportCases, RatioInvestigation, CommonMeasure, ConditionalRatios, SharedChannel, ProcessingComparisons, JointMixture } from './DivergenceRatioDrawings.jsx';
import { SignedEvent, FairClassification, PinskerMechanism, RootsAndTriangles, HellingerCoordinates, EventScores, LegalClasses, MeanBlindSpot, CumulativeImbalance, SummationByParts, FeatureBlindness, MovingAtoms, FiniteObservation, PointFeatures, BestUnitCritic } from './DivergenceObserverDrawings.jsx';
import { GaussianPair, GramAnatomy, ReproducingOperation, NormExpansion, WitnessQuery, MomentCollision, KernelLocality, KernelAtoms } from './DivergenceKernelDrawings.jsx';
import { EmpiricalLaws, BiasedPairAnatomy, UnbiasedEstimator, ExpectationBias, PermutationAllocations, ExactTail, CompleteSelection, StreamingBlocks } from './DivergenceSamplingDrawings.jsx';
import { ConjugateLine, RewardPenalty, ShiftGap, DonskerVaradhanShift, ThreeObjectives, OptimalDiscriminator, TvCeilings } from './DivergenceCriticDrawings.jsx';
import { ImportanceCorrection, LocalCurvature, RareCostlyMiss, MarginalPairing, IrisGeometry } from './DivergenceApplicationDrawings.jsx';

const drawings = {
  D01: LawAnatomy, D02: OneExpectation, D03: WeightedPenalty, D04: ConvexAverage, D05: AffineCancellation,
  D06: SixGenerators, D07: SupportCases, D08: CommonMeasure, D09: ConditionalRatios, D10: SharedChannel,
  D11: ProcessingComparisons, D12: JointMixture, D13: SignedEvent, D14: FairClassification, D15: PinskerMechanism,
  D16: RootsAndTriangles, D17: HellingerCoordinates, D18: EventScores, D19: LegalClasses, D20: MeanBlindSpot,
  D21: CumulativeImbalance, D22: SummationByParts, D23: FeatureBlindness, D24: MovingAtoms, D25: FiniteObservation,
  D26: PointFeatures, D27: BestUnitCritic, D28: GaussianPair, D29: GramAnatomy, D30: ReproducingOperation,
  D31: NormExpansion, D32: WitnessQuery, D33: MomentCollision, D34: KernelLocality, D35: KernelAtoms,
  D36: EmpiricalLaws, D37: BiasedPairAnatomy, D38: UnbiasedEstimator, D39: ExpectationBias, D40: PermutationAllocations,
  D41: ExactTail, D42: CompleteSelection, D43: StreamingBlocks, D44: ConjugateLine, D45: RewardPenalty,
  D46: ShiftGap, D47: ThreeObjectives, D48: OptimalDiscriminator, D49: ImportanceCorrection, D50: LocalCurvature,
  D51: RareCostlyMiss, D52: MarginalPairing, D53: IrisGeometry, D54: DonskerVaradhanShift, D55: TvCeilings, D56: RatioInvestigation,
};

export default function Drawing({ id }) {
  const Component = drawings[id];
  if (!Component) throw new Error('Unknown divergence drawing ' + id);
  return <Component />;
}
