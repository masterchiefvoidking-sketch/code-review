import { describe, expect, it } from 'vitest';
import { createReviewDecision, hasBlockingIssues, isApprovalDecision } from '../src/decision.js';
import { createCodeReviewFinding } from '../src/finding.js';
import { calculateReviewRisk } from '../src/risk.js';
import { validateReviewDecision } from '../src/validate.js';

const baseDecisionInput = {
  id: 'decision-001',
  requestId: 'review-001',
  rationale: 'Changes look good after review',
  decidedBy: 'reviewer@example.com',
};

const lowRiskFinding = createCodeReviewFinding({
  id: 'f1',
  severity: 'suggestion',
  category: 'maintainability',
  message: 'Consider renaming',
  filePath: 'src/util.ts',
  line: 5,
  evidence: 'Variable name is unclear',
  recommendation: 'Rename to descriptive name',
});

describe('createReviewDecision', () => {
  it('creates a decision with defaults', () => {
    const decision = createReviewDecision({
      ...baseDecisionInput,
      value: 'request_changes',
    });

    expect(decision.evidence).toEqual([]);
    expect(decision.requiredChanges).toEqual([]);
    expect(decision.unresolvedRisks).toEqual([]);
    expect(decision.decidedAt).toBeTruthy();
  });

  it('identifies approval decisions', () => {
    const decision = createReviewDecision({
      ...baseDecisionInput,
      value: 'approve',
      evidence: ['Reviewed all files'],
    });
    expect(isApprovalDecision(decision)).toBe(true);
  });

  it('detects blocking issues', () => {
    const decision = createReviewDecision({
      ...baseDecisionInput,
      value: 'request_changes',
      requiredChanges: ['Fix validation'],
    });
    expect(hasBlockingIssues(decision)).toBe(true);
  });
});

describe('validateReviewDecision', () => {
  it('validates a request_changes decision', () => {
    const decision = createReviewDecision({
      ...baseDecisionInput,
      value: 'request_changes',
      requiredChanges: ['Add tests'],
    });

    const result = validateReviewDecision(decision);
    expect(result.valid).toBe(true);
  });

  it('rejects approval without evidence', () => {
    const decision = createReviewDecision({
      ...baseDecisionInput,
      value: 'approve',
    });

    const risk = calculateReviewRisk({
      requestId: 'review-001',
      findings: [],
    });

    const result = validateReviewDecision(decision, { risk });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Cannot approve without evidence');
  });

  it('rejects approval with blocking findings', () => {
    const blocker = createCodeReviewFinding({
      id: 'blocker-1',
      severity: 'blocker',
      category: 'security',
      message: 'SQL injection risk',
      filePath: 'src/db.ts',
      line: 20,
      evidence: 'Unsanitized input in query',
      recommendation: 'Use parameterized queries',
    });

    const decision = createReviewDecision({
      ...baseDecisionInput,
      value: 'approve',
      evidence: ['Reviewed code'],
    });

    const risk = calculateReviewRisk({
      requestId: 'review-001',
      findings: [blocker],
    });

    const result = validateReviewDecision(decision, {
      findings: [blocker],
      risk,
    });

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('blocking finding'))).toBe(true);
  });

  it('rejects approval with required changes', () => {
    const decision = createReviewDecision({
      ...baseDecisionInput,
      value: 'approve',
      evidence: ['Reviewed code'],
      requiredChanges: ['Fix typo'],
    });

    const risk = calculateReviewRisk({
      requestId: 'review-001',
      findings: [lowRiskFinding],
    });

    const result = validateReviewDecision(decision, {
      findings: [lowRiskFinding],
      risk,
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Cannot approve with required changes outstanding');
  });

  it('rejects approval without risk assessment', () => {
    const decision = createReviewDecision({
      ...baseDecisionInput,
      value: 'approve',
      evidence: ['Reviewed code'],
    });

    const result = validateReviewDecision(decision, {
      findings: [lowRiskFinding],
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Risk assessment is required for approval decisions');
  });

  it('rejects approval with unresolved risks', () => {
    const decision = createReviewDecision({
      ...baseDecisionInput,
      value: 'approve',
      evidence: ['Reviewed code'],
      unresolvedRisks: ['Possible race condition under load'],
    });

    const risk = calculateReviewRisk({
      requestId: 'review-001',
      findings: [lowRiskFinding],
    });

    const result = validateReviewDecision(decision, {
      findings: [lowRiskFinding],
      risk,
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Cannot approve with unresolved risks');
  });

  it('allows valid approval with evidence and low risk', () => {
    const decision = createReviewDecision({
      ...baseDecisionInput,
      value: 'approve',
      evidence: ['Reviewed all changed files', 'No security concerns'],
      praise: ['Clean implementation'],
    });

    const risk = calculateReviewRisk({
      requestId: 'review-001',
      findings: [lowRiskFinding],
    });

    const result = validateReviewDecision(decision, {
      findings: [lowRiskFinding],
      risk,
    });

    expect(result.valid).toBe(true);
  });
});
