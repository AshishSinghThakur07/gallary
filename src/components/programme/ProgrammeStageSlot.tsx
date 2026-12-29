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
  ResultDeclarationAnimation,
  StallAllotmentAnimation,
} from './ExhibitionPhaseAnimations';
import { PrizeClosingFinaleAnimation } from './ExhibitionFinaleAnimation';

/**
 * Architectural visual slot router across all 12 Event Programme stages (`01`–`12`).
 * - Batch B (`01`–`03`): `OnlinePhaseAnimations.tsx`
 * - Batch C (`04`–`05`): `PreparationPhaseAnimations.tsx`
 * - Batch D (`06`–`12`): `ExhibitionPhaseAnimations.tsx` + `ExhibitionFinaleAnimation.tsx`
 */
export function ProgrammeStageSlot({
  id,
}: {
  id: ProgrammeStageVisualId;
  ariaLabel?: string;
  tone?: 'light' | 'blueprint' | 'navy';
}) {
  switch (id) {
    // Phase 01 — Online Phase (B01–B03)
    case 'registration':
      return <RegistrationAnimation />;
    case 'ppt':
      return <PptSubmissionAnimation />;
    case 'selection':
      return <OnlineSelectionAnimation />;

    // Phase 02 — Confirmation & Preparation (C01–C02)
    case 'confirmation':
      return <SelectionConfirmationAnimation />;
    case 'preparation':
      return <ProjectPreparationAnimation />;

    // Phase 03 — Physical Exhibition Day (D01–D08)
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
    case 'result-declaration':
      return <ResultDeclarationAnimation />;
    case 'finale':
      return <PrizeClosingFinaleAnimation />;
  }
}
