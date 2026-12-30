import type { ProgrammeStageVisualId } from '@/config/programme';
import {
  OnlineSelectionAnimation,
  PptSubmissionAnimation,
  RegistrationAnimation,
} from './OnlinePhaseAnimations';
import {
  ProjectPreparationAnimation,
  SelectionConfirmationAnimation,
} from './PreparationPhaseAnimations';
import {
  ExhibitionEvaluationAnimation,
  InaugurationAnimation,
  LunchBreakAnimation,
  ProjectSetupAnimation,
  StallAllotmentAnimation,
} from './ExhibitionPhaseAnimations';
import { ResultsClosingCeremonyAnimation } from './ResultsClosingCeremony';

/**
 * Architectural visual slot router across all 11 Two-Day Programme visual tiles
 * (preserving all 12 original event activities cleanly).
 */
export function ProgrammeStageSlot({
  id,
}: {
  id: ProgrammeStageVisualId;
}) {
  switch (id) {
    // Day 1 · Online submissions (01–05)
    case 'registration':
      return <RegistrationAnimation />;
    case 'ppt':
      return <PptSubmissionAnimation />;
    case 'selection':
      return <OnlineSelectionAnimation />;
    case 'confirmation':
      return <SelectionConfirmationAnimation />;
    case 'preparation':
      return <ProjectPreparationAnimation />;

    // Day 2 · Campus exhibition (01–06)
    case 'inauguration':
      return <InaugurationAnimation />;
    case 'stall-allotment':
      return <StallAllotmentAnimation />;
    case 'project-setup':
      return <ProjectSetupAnimation />;
    case 'showcase':
      return <ExhibitionEvaluationAnimation />;
    case 'lunch-break':
      return <LunchBreakAnimation />;
    case 'results-ceremony':
      return <ResultsClosingCeremonyAnimation />;
  }
}
