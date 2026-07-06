import type {
  CreateCodeReviewFindingInput,
  CodeReviewFinding,
  ReviewSeverity,
} from './types.js';

/** Ordered from lowest to highest severity. */
export const SEVERITY_ORDER: readonly ReviewSeverity[] = [
  'note',
  'suggestion',
  'concern',
  'blocker',
  'critical',
] as const;

/**
 * Compare two severities. Returns negative if a < b, positive if a > b, zero if equal.
 */
export function compareSeverity(a: ReviewSeverity, b: ReviewSeverity): number {
  return SEVERITY_ORDER.indexOf(a) - SEVERITY_ORDER.indexOf(b);
}

/**
 * Returns true if severity a is at least as severe as severity b.
 */
export function isAtLeastSeverity(
  a: ReviewSeverity,
  b: ReviewSeverity,
): boolean {
  return compareSeverity(a, b) >= 0;
}

/**
 * Sort findings by severity descending (most severe first).
 */
export function sortFindingsBySeverity(
  findings: CodeReviewFinding[],
): CodeReviewFinding[] {
  return [...findings].sort((a, b) => compareSeverity(b.severity, a.severity));
}

/**
 * Create a code review finding with defaults applied.
 */
export function createCodeReviewFinding(
  input: CreateCodeReviewFindingInput,
): CodeReviewFinding {
  if (!input.id.trim()) {
    throw new Error('CodeReviewFinding id is required');
  }
  if (!input.message.trim()) {
    throw new Error('CodeReviewFinding message is required');
  }
  if (!input.filePath.trim()) {
    throw new Error('CodeReviewFinding filePath is required');
  }
  if (!input.evidence.trim()) {
    throw new Error('CodeReviewFinding evidence is required');
  }
  if (!input.recommendation.trim()) {
    throw new Error('CodeReviewFinding recommendation is required');
  }
  if (input.line < 1) {
    throw new Error('CodeReviewFinding line must be >= 1');
  }
  if (!SEVERITY_ORDER.includes(input.severity)) {
    throw new Error(`Invalid severity: ${input.severity}`);
  }

  const confidence = input.confidence ?? 1;
  if (confidence < 0 || confidence > 1) {
    throw new Error('CodeReviewFinding confidence must be between 0 and 1');
  }

  const blocking =
    input.blocking ?? (input.severity === 'blocker' || input.severity === 'critical');

  return {
    id: input.id,
    severity: input.severity,
    category: input.category,
    message: input.message,
    filePath: input.filePath,
    line: input.line,
    evidence: input.evidence,
    recommendation: input.recommendation,
    blocking,
    confidence,
    metadata: input.metadata ?? {},
  };
}
