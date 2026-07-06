import type {
  CodeReviewDecision,
  CreateReviewDecisionInput,
} from './types.js';

/**
 * Create a code review decision with defaults applied.
 */
export function createReviewDecision(
  input: CreateReviewDecisionInput,
): CodeReviewDecision {
  if (!input.id.trim()) {
    throw new Error('CodeReviewDecision id is required');
  }
  if (!input.requestId.trim()) {
    throw new Error('CodeReviewDecision requestId is required');
  }
  if (!input.rationale.trim()) {
    throw new Error('CodeReviewDecision rationale is required');
  }
  if (!input.decidedBy.trim()) {
    throw new Error('CodeReviewDecision decidedBy is required');
  }

  return {
    id: input.id,
    requestId: input.requestId,
    value: input.value,
    rationale: input.rationale,
    evidence: input.evidence ?? [],
    decidedBy: input.decidedBy,
    decidedAt: input.decidedAt ?? new Date().toISOString(),
    requiredChanges: input.requiredChanges ?? [],
    suggestions: input.suggestions ?? [],
    questions: input.questions ?? [],
    praise: input.praise ?? [],
    unresolvedRisks: input.unresolvedRisks ?? [],
    metadata: input.metadata ?? {},
  };
}

/**
 * Returns true if the decision value represents approval.
 */
export function isApprovalDecision(decision: CodeReviewDecision): boolean {
  return decision.value === 'approve';
}

/**
 * Returns true if the decision has blocking issues that prevent approval.
 */
export function hasBlockingIssues(decision: CodeReviewDecision): boolean {
  return decision.requiredChanges.length > 0 || decision.unresolvedRisks.length > 0;
}
