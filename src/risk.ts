import type {
  CalculateReviewRiskInput,
  CodeReviewFinding,
  ReviewRiskAssessment,
  RiskFactor,
  RiskLevel,
} from './types.js';
import { isAtLeastSeverity } from './finding.js';

function severityToRiskLevel(severity: CodeReviewFinding['severity']): RiskLevel {
  switch (severity) {
    case 'critical':
      return 'critical';
    case 'blocker':
      return 'high';
    case 'concern':
      return 'medium';
    case 'suggestion':
    case 'note':
      return 'low';
  }
}

function elevateRisk(current: RiskLevel, next: RiskLevel): RiskLevel {
  const order: RiskLevel[] = ['low', 'medium', 'high', 'critical', 'unknown'];
  const currentIdx = order.indexOf(current);
  const nextIdx = order.indexOf(next);
  return nextIdx > currentIdx ? next : current;
}

/**
 * Calculate an explicit risk assessment from findings and unresolved unknowns.
 */
export function calculateReviewRisk(
  input: CalculateReviewRiskInput,
): ReviewRiskAssessment {
  const { requestId, findings, unresolvedUnknowns = [], assessedAt, metadata } =
    input;

  const factors: RiskFactor[] = findings
    .filter((f) => isAtLeastSeverity(f.severity, 'concern'))
    .map((finding) => ({
      id: `risk-${finding.id}`,
      description: finding.message,
      level: severityToRiskLevel(finding.severity),
      source: finding.id,
      metadata: { category: finding.category, filePath: finding.filePath },
    }));

  const blockers = findings
    .filter((f) => f.blocking)
    .map((f) => f.id);

  let overallRisk: RiskLevel = 'low';
  for (const factor of factors) {
    overallRisk = elevateRisk(overallRisk, factor.level);
  }

  if (unresolvedUnknowns.length > 0) {
    overallRisk = 'unknown';
    factors.push({
      id: 'risk-unresolved-unknowns',
      description: `${unresolvedUnknowns.length} unresolved unknown(s)`,
      level: 'unknown',
      source: 'unresolved_unknowns',
      metadata: { unknowns: unresolvedUnknowns },
    });
  }

  if (blockers.length > 0 && overallRisk !== 'unknown') {
    overallRisk = elevateRisk(overallRisk, 'high');
  }

  return {
    requestId,
    overallRisk,
    factors,
    unresolvedUnknowns,
    blockers,
    assessedAt: assessedAt ?? new Date().toISOString(),
    metadata: metadata ?? {},
  };
}

export { severityToRiskLevel };
