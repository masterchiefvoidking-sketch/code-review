import { describe, expect, it } from 'vitest';
import { createCodeReviewFinding } from '../src/finding.js';
import { createCodeReviewRequest } from '../src/request.js';
import { createReviewSummary } from '../src/summary.js';
import type { ReviewRecommendation } from '../src/types.js';

describe('createReviewSummary', () => {
  it('generates summary from request findings', () => {
    const request = createCodeReviewRequest({
      id: 'review-001',
      title: 'Test',
      description: '',
      baseRef: 'main',
      targetRef: 'feature',
      requestedBy: 'dev@example.com',
    });

    request.findings = [
      createCodeReviewFinding({
        id: 'f1',
        severity: 'concern',
        category: 'security',
        message: 'Issue 1',
        filePath: 'a.ts',
        line: 1,
        evidence: 'evidence 1',
        recommendation: 'fix 1',
      }),
      createCodeReviewFinding({
        id: 'f2',
        severity: 'blocker',
        category: 'correctness',
        message: 'Issue 2',
        filePath: 'b.ts',
        line: 2,
        evidence: 'evidence 2',
        recommendation: 'fix 2',
      }),
      createCodeReviewFinding({
        id: 'f3',
        severity: 'note',
        category: 'documentation',
        message: 'Issue 3',
        filePath: 'c.ts',
        line: 3,
        evidence: 'evidence 3',
        recommendation: 'fix 3',
      }),
    ];

    const summary = createReviewSummary({ request });

    expect(summary.requestId).toBe('review-001');
    expect(summary.totalFindings).toBe(3);
    expect(summary.bySeverity.concern).toBe(1);
    expect(summary.bySeverity.blocker).toBe(1);
    expect(summary.bySeverity.note).toBe(1);
    expect(summary.byCategory.security).toBe(1);
    expect(summary.byCategory.correctness).toBe(1);
    expect(summary.blockingCount).toBe(1);
    expect(summary.criticalCount).toBe(0);
  });

  it('counts recommendation kinds', () => {
    const request = createCodeReviewRequest({
      id: 'review-002',
      title: 'Test',
      description: '',
      baseRef: 'main',
      targetRef: 'feature',
      requestedBy: 'dev@example.com',
    });

    const recommendations: ReviewRecommendation[] = [
      { id: 'r1', kind: 'required_change', message: 'Fix auth', metadata: {} },
      { id: 'r2', kind: 'suggestion', message: 'Rename var', metadata: {} },
      { id: 'r3', kind: 'question', message: 'Why this approach?', metadata: {} },
      { id: 'r4', kind: 'praise', message: 'Good tests', metadata: {} },
      { id: 'r5', kind: 'unresolved_risk', message: 'Race condition possible', metadata: {} },
    ];

    const summary = createReviewSummary({ request, recommendations });

    expect(summary.requiredChangesCount).toBe(1);
    expect(summary.suggestionCount).toBe(1);
    expect(summary.questionCount).toBe(1);
    expect(summary.praiseCount).toBe(1);
    expect(summary.unresolvedRiskCount).toBe(1);
  });
});
