import { describe, expect, it } from 'vitest';
import { createCodeReviewFinding } from '../src/finding.js';
import { calculateReviewRisk, severityToRiskLevel } from '../src/risk.js';

describe('calculateReviewRisk', () => {
  it('returns low risk for no findings', () => {
    const risk = calculateReviewRisk({
      requestId: 'review-001',
      findings: [],
    });

    expect(risk.overallRisk).toBe('low');
    expect(risk.factors).toEqual([]);
    expect(risk.blockers).toEqual([]);
  });

  it('elevates risk for concern findings', () => {
    const finding = createCodeReviewFinding({
      id: 'f1',
      severity: 'concern',
      category: 'performance',
      message: 'N+1 query pattern',
      filePath: 'src/api.ts',
      line: 30,
      evidence: 'Loop issues individual queries',
      recommendation: 'Use batch query',
    });

    const risk = calculateReviewRisk({
      requestId: 'review-001',
      findings: [finding],
    });

    expect(risk.overallRisk).toBe('medium');
    expect(risk.factors).toHaveLength(1);
    expect(risk.factors[0]?.level).toBe('medium');
  });

  it('collects blockers and elevates to high', () => {
    const blocker = createCodeReviewFinding({
      id: 'f-blocker',
      severity: 'blocker',
      category: 'security',
      message: 'Auth bypass',
      filePath: 'src/auth.ts',
      line: 15,
      evidence: 'Missing auth check on endpoint',
      recommendation: 'Add auth middleware',
    });

    const risk = calculateReviewRisk({
      requestId: 'review-001',
      findings: [blocker],
    });

    expect(risk.overallRisk).toBe('high');
    expect(risk.blockers).toEqual(['f-blocker']);
  });

  it('sets unknown risk for unresolved unknowns', () => {
    const risk = calculateReviewRisk({
      requestId: 'review-001',
      findings: [],
      unresolvedUnknowns: ['Impact on downstream service unknown'],
    });

    expect(risk.overallRisk).toBe('unknown');
    expect(risk.unresolvedUnknowns).toHaveLength(1);
    expect(risk.factors.some((f) => f.level === 'unknown')).toBe(true);
  });

  it('maps critical severity to critical risk', () => {
    const critical = createCodeReviewFinding({
      id: 'f-critical',
      severity: 'critical',
      category: 'security',
      message: 'Data exposure',
      filePath: 'src/api.ts',
      line: 1,
      evidence: 'PII logged in plaintext',
      recommendation: 'Remove PII from logs',
    });

    const risk = calculateReviewRisk({
      requestId: 'review-001',
      findings: [critical],
    });

    expect(risk.overallRisk).toBe('critical');
  });

  it('ignores note and suggestion for risk factors', () => {
    const note = createCodeReviewFinding({
      id: 'f-note',
      severity: 'note',
      category: 'documentation',
      message: 'Minor doc issue',
      filePath: 'README.md',
      line: 1,
      evidence: 'Typo in heading',
      recommendation: 'Fix typo',
    });

    const risk = calculateReviewRisk({
      requestId: 'review-001',
      findings: [note],
    });

    expect(risk.overallRisk).toBe('low');
    expect(risk.factors).toHaveLength(0);
  });
});

describe('severityToRiskLevel', () => {
  it('maps severities to risk levels', () => {
    expect(severityToRiskLevel('critical')).toBe('critical');
    expect(severityToRiskLevel('blocker')).toBe('high');
    expect(severityToRiskLevel('concern')).toBe('medium');
    expect(severityToRiskLevel('suggestion')).toBe('low');
    expect(severityToRiskLevel('note')).toBe('low');
  });
});
