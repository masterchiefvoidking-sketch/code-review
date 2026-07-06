import type {
  CodeReviewSummary,
  CreateReviewSummaryInput,
  FindingCategory,
  ReviewSeverity,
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

function emptySeverityCounts(): Record<ReviewSeverity, number> {
  return {
    note: 0,
    suggestion: 0,
    concern: 0,
    blocker: 0,
    critical: 0,
  };
}

function emptyCategoryCounts(): Record<FindingCategory, number> {
  const counts = {} as Record<FindingCategory, number>;
  for (const category of FINDING_CATEGORIES) {
    counts[category] = 0;
  }
  return counts;
}

/**
 * Create an aggregated summary from a review request and optional recommendations.
 */
export function createReviewSummary(
  input: CreateReviewSummaryInput,
): CodeReviewSummary {
  const { request, recommendations = [] } = input;
  const bySeverity = emptySeverityCounts();
  const byCategory = emptyCategoryCounts();

  for (const finding of request.findings) {
    bySeverity[finding.severity] += 1;
    byCategory[finding.category] += 1;
  }

  let blockingCount = 0;
  let criticalCount = 0;
  for (const finding of request.findings) {
    if (finding.blocking) {
      blockingCount += 1;
    }
    if (finding.severity === 'critical') {
      criticalCount += 1;
    }
  }

  const requiredChangesCount = recommendations.filter(
    (r) => r.kind === 'required_change',
  ).length;
  const suggestionCount = recommendations.filter(
    (r) => r.kind === 'suggestion',
  ).length;
  const questionCount = recommendations.filter(
    (r) => r.kind === 'question',
  ).length;
  const praiseCount = recommendations.filter((r) => r.kind === 'praise').length;
  const unresolvedRiskCount = recommendations.filter(
    (r) => r.kind === 'unresolved_risk',
  ).length;

  return {
    requestId: request.id,
    status: request.status,
    totalFindings: request.findings.length,
    bySeverity,
    byCategory,
    blockingCount,
    criticalCount,
    requiredChangesCount,
    suggestionCount,
    questionCount,
    praiseCount,
    unresolvedRiskCount,
  };
}

export { SEVERITY_ORDER, FINDING_CATEGORIES };
