import type {
  CodeReviewDecision,
  CodeReviewFinding,
  CodeReviewRequest,
  FindingCategory,
  ReviewRiskAssessment,
  ValidationResult,
} from './types.js';
import { SEVERITY_ORDER } from './finding.js';

const FINDING_CATEGORIES: readonly FindingCategory[] = [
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

const REVIEW_STATUSES: readonly string[] = [
  'requested',
  'in_review',
  'changes_requested',
  'approved',
  'rejected',
  'cancelled',
  'superseded',
] as const;

const DECISION_VALUES: readonly string[] = [
  'approve',
  'request_changes',
  'reject',
  'defer',
  'needs_more_evidence',
] as const;

/**
 * Validate a code review request structure.
 */
export function validateReviewRequest(
  request: CodeReviewRequest,
): ValidationResult {
  const errors: string[] = [];

  if (!request.id.trim()) {
    errors.push('Request id is required');
  }
  if (!request.title.trim()) {
    errors.push('Request title is required');
  }
  if (!request.baseRef.trim()) {
    errors.push('Request baseRef is required');
  }
  if (!request.targetRef.trim()) {
    errors.push('Request targetRef is required');
  }
  if (!request.requestedBy.trim()) {
    errors.push('Request requestedBy is required');
  }
  if (!request.requestedAt.trim()) {
    errors.push('Request requestedAt is required');
  }
  if (!REVIEW_STATUSES.includes(request.status)) {
    errors.push(`Invalid status: ${request.status}`);
  }

  for (const finding of request.findings) {
    const result = validateReviewFinding(finding);
    if (!result.valid) {
      errors.push(...result.errors.map((e) => `Finding ${finding.id}: ${e}`));
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Validate a code review finding structure.
 */
export function validateReviewFinding(
  finding: CodeReviewFinding,
): ValidationResult {
  const errors: string[] = [];

  if (!finding.id.trim()) {
    errors.push('Finding id is required');
  }
  if (!finding.message.trim()) {
    errors.push('Finding message is required');
  }
  if (!finding.filePath.trim()) {
    errors.push('Finding filePath is required');
  }
  if (!finding.evidence.trim()) {
    errors.push('Finding evidence is required');
  }
  if (!finding.recommendation.trim()) {
    errors.push('Finding recommendation is required');
  }
  if (!SEVERITY_ORDER.includes(finding.severity)) {
    errors.push(`Invalid severity: ${finding.severity}`);
  }
  if (!FINDING_CATEGORIES.includes(finding.category)) {
    errors.push(`Invalid category: ${finding.category}`);
  }
  if (finding.line < 1) {
    errors.push('Finding line must be >= 1');
  }
  if (finding.confidence < 0 || finding.confidence > 1) {
    errors.push('Finding confidence must be between 0 and 1');
  }
  if (typeof finding.blocking !== 'boolean') {
    errors.push('Finding blocking must be a boolean');
  }

  return { valid: errors.length === 0, errors };
}

export interface ValidateReviewDecisionOptions {
  findings?: CodeReviewFinding[];
  risk?: ReviewRiskAssessment;
}

/**
 * Validate a code review decision, enforcing review decision rules.
 */
export function validateReviewDecision(
  decision: CodeReviewDecision,
  options: ValidateReviewDecisionOptions = {},
): ValidationResult {
  const errors: string[] = [];
  const { findings = [], risk } = options;

  if (!decision.id.trim()) {
    errors.push('Decision id is required');
  }
  if (!decision.requestId.trim()) {
    errors.push('Decision requestId is required');
  }
  if (!decision.rationale.trim()) {
    errors.push('Decision rationale is required');
  }
  if (!decision.decidedBy.trim()) {
    errors.push('Decision decidedBy is required');
  }
  if (!decision.decidedAt.trim()) {
    errors.push('Decision decidedAt is required');
  }
  if (!DECISION_VALUES.includes(decision.value)) {
    errors.push(`Invalid decision value: ${decision.value}`);
  }

  // Rule: Do not approve without evidence.
  if (decision.value === 'approve' && decision.evidence.length === 0) {
    errors.push('Cannot approve without evidence');
  }

  // Rule: Blockers must prevent approval.
  const blockingFindings = findings.filter((f) => f.blocking);
  if (decision.value === 'approve' && blockingFindings.length > 0) {
    errors.push(
      `Cannot approve with ${blockingFindings.length} blocking finding(s): ${blockingFindings.map((f) => f.id).join(', ')}`,
    );
  }

  if (decision.value === 'approve' && decision.requiredChanges.length > 0) {
    errors.push('Cannot approve with required changes outstanding');
  }

  // Rule: Risk must be explicit.
  if (decision.value === 'approve' && risk === undefined) {
    errors.push('Risk assessment is required for approval decisions');
  }

  if (
    decision.value === 'approve' &&
    risk !== undefined &&
    risk.overallRisk === 'unknown'
  ) {
    errors.push('Cannot approve with unknown overall risk');
  }

  if (
    decision.value === 'approve' &&
    risk !== undefined &&
    risk.overallRisk === 'critical'
  ) {
    errors.push('Cannot approve with critical overall risk');
  }

  // Rule: Unknowns must remain unknown — unresolved risks block approval.
  if (decision.value === 'approve' && decision.unresolvedRisks.length > 0) {
    errors.push('Cannot approve with unresolved risks');
  }

  if (
    decision.value === 'approve' &&
    risk !== undefined &&
    risk.unresolvedUnknowns.length > 0
  ) {
    errors.push('Cannot approve with unresolved unknowns in risk assessment');
  }

  return { valid: errors.length === 0, errors };
}

export { FINDING_CATEGORIES, REVIEW_STATUSES, DECISION_VALUES };
