import { describe, expect, it } from 'vitest';
import { createCodeReviewFinding } from '../src/finding.js';
import { createCodeReviewRequest } from '../src/request.js';
import { calculateReviewRisk } from '../src/risk.js';
import { createReviewDecision } from '../src/decision.js';
import {
  validateReviewRequest,
  validateReviewFinding,
  validateReviewDecision,
} from '../src/validate.js';
import {
  createStubProvider,
  isReviewProvider,
  validateReviewProviderShape,
} from '../src/provider.js';

describe('validateReviewRequest', () => {
  it('validates nested findings', () => {
    const request = createCodeReviewRequest({
      id: 'review-001',
      title: 'Test',
      description: '',
      baseRef: 'main',
      targetRef: 'feature',
      requestedBy: 'dev@example.com',
    });

    request.findings.push(
      createCodeReviewFinding({
        id: 'f1',
        severity: 'concern',
        category: 'correctness',
        message: 'Bug',
        filePath: 'a.ts',
        line: 1,
        evidence: 'evidence',
        recommendation: 'fix',
      }),
    );

    const result = validateReviewRequest(request);
    expect(result.valid).toBe(true);
  });

  it('reports invalid nested finding', () => {
    const request = createCodeReviewRequest({
      id: 'review-001',
      title: 'Test',
      description: '',
      baseRef: 'main',
      targetRef: 'feature',
      requestedBy: 'dev@example.com',
    });

    const finding = createCodeReviewFinding({
      id: 'f1',
      severity: 'concern',
      category: 'correctness',
      message: 'Bug',
      filePath: 'a.ts',
      line: 1,
      evidence: 'evidence',
      recommendation: 'fix',
    });
    finding.evidence = '';
    request.findings.push(finding);

    const result = validateReviewRequest(request);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('Finding f1'))).toBe(true);
  });
});

describe('validateReviewFinding', () => {
  it('fails for invalid confidence', () => {
    const finding = createCodeReviewFinding({
      id: 'f1',
      severity: 'note',
      category: 'documentation',
      message: 'Note',
      filePath: 'a.ts',
      line: 1,
      evidence: 'evidence',
      recommendation: 'fix',
    });
    finding.confidence = 2;

    const result = validateReviewFinding(finding);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Finding confidence must be between 0 and 1');
  });
});

describe('validateReviewDecision unresolved risk handling', () => {
  it('rejects approval with unresolved unknowns in risk', () => {
    const decision = createReviewDecision({
      id: 'd1',
      requestId: 'review-001',
      value: 'approve',
      rationale: 'Looks fine',
      evidence: ['Checked code'],
      decidedBy: 'reviewer@example.com',
    });

    const risk = calculateReviewRisk({
      requestId: 'review-001',
      findings: [],
      unresolvedUnknowns: ['Deployment impact unclear'],
    });

    const result = validateReviewDecision(decision, { risk });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain(
      'Cannot approve with unresolved unknowns in risk assessment',
    );
  });

  it('rejects approval with critical risk', () => {
    const critical = createCodeReviewFinding({
      id: 'f-critical',
      severity: 'critical',
      category: 'security',
      message: 'Critical issue',
      filePath: 'a.ts',
      line: 1,
      evidence: 'evidence',
      recommendation: 'fix immediately',
    });

    const decision = createReviewDecision({
      id: 'd2',
      requestId: 'review-001',
      value: 'approve',
      rationale: 'Approved',
      evidence: ['Checked'],
      decidedBy: 'reviewer@example.com',
    });

    const risk = calculateReviewRisk({
      requestId: 'review-001',
      findings: [critical],
    });

    const result = validateReviewDecision(decision, {
      findings: [critical],
      risk,
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Cannot approve with critical overall risk');
  });
});

describe('provider shape validation', () => {
  it('validates stub provider', () => {
    const provider = createStubProvider();
    expect(validateReviewProviderShape(provider)).toBe(true);
    expect(isReviewProvider(provider)).toBe(true);
  });

  it('rejects invalid provider', () => {
    expect(validateReviewProviderShape({})).toBe(false);
    expect(validateReviewProviderShape(null)).toBe(false);
  });
});
