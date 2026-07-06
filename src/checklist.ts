import type {
  ChecklistItem,
  CreateReviewChecklistInput,
  FindingCategory,
  ReviewChecklist,
} from './types.js';

const DEFAULT_CHECKLIST_CATEGORIES: readonly FindingCategory[] = [
  'correctness',
  'maintainability',
  'security',
  'performance',
  'architecture',
  'documentation',
  'testing',
  'boundaries',
  'dependencies',
  'usability',
] as const;

const DEFAULT_PROMPTS: Record<FindingCategory, string> = {
  correctness: 'Does the change behave correctly for intended and edge cases?',
  maintainability: 'Is the code readable, structured, and easy to change later?',
  security: 'Are there security risks introduced or left unaddressed?',
  performance: 'Are there performance regressions or scalability concerns?',
  architecture: 'Does the change align with system architecture and patterns?',
  documentation: 'Is behavior documented where non-obvious?',
  testing: 'Are tests adequate for the risk introduced by this change?',
  boundaries: 'Does the change respect repository and module boundaries?',
  dependencies: 'Are new or changed dependencies justified and safe?',
  usability: 'Does the change affect user-facing behavior clearly and safely?',
};

function createDefaultItem(category: FindingCategory): ChecklistItem {
  return {
    id: `checklist-${category}`,
    category,
    prompt: DEFAULT_PROMPTS[category],
    checked: false,
    notes: '',
    metadata: {},
  };
}

/**
 * Create a review checklist with optional custom items or defaults for all categories.
 */
export function createReviewChecklist(
  input: CreateReviewChecklistInput,
): ReviewChecklist {
  if (!input.id.trim()) {
    throw new Error('ReviewChecklist id is required');
  }
  if (!input.requestId.trim()) {
    throw new Error('ReviewChecklist requestId is required');
  }

  const items =
    input.items ??
    DEFAULT_CHECKLIST_CATEGORIES.map((category) => createDefaultItem(category));

  return {
    id: input.id,
    requestId: input.requestId,
    items,
    metadata: input.metadata ?? {},
  };
}

export { DEFAULT_CHECKLIST_CATEGORIES, DEFAULT_PROMPTS };
