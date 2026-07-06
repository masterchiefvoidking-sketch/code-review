import { describe, expect, it } from 'vitest';
import {
  compareSeverity,
  createCodeReviewFinding,
  isAtLeastSeverity,
  SEVERITY_ORDER,
  sortFindingsBySeverity,
} from '../src/finding.js';
import { validateReviewFinding } from '../src/validate.js';

const baseInput = {
  id: 'finding-001',
  severity: 'concern' as const,
  category: 'security' as const,
  message: 'Missing input validation',
  filePath: 'src/api.ts',
  line: 10,
  evidence: 'User input passed directly to query',
  recommendation: 'Add input validation',
};

describe('createCodeReviewFinding', () => {
  it('creates a finding with defaults', () => {
    const finding = createCodeReviewFinding(baseInput);

    expect(finding.id).toBe('finding-001');
    expect(finding.blocking).toBe(false);
    expect(finding.confidence).toBe(1);
    expect(finding.metadata).toEqual({});
  });

  it('defaults blocking to true for blocker severity', () => {
    const finding = createCodeReviewFinding({
      ...baseInput,
      severity: 'blocker',
    });
    expect(finding.blocking).toBe(true);
  });

  it('defaults blocking to true for critical severity', () => {
    const finding = createCodeReviewFinding({
      ...baseInput,
      severity: 'critical',
    });
    expect(finding.blocking).toBe(true);
  });

  it('throws when evidence is empty', () => {
    expect(() =>
      createCodeReviewFinding({ ...baseInput, evidence: '' }),
    ).toThrow('CodeReviewFinding evidence is required');
  });

  it('throws when confidence is out of range', () => {
    expect(() =>
      createCodeReviewFinding({ ...baseInput, confidence: 1.5 }),
    ).toThrow('CodeReviewFinding confidence must be between 0 and 1');
  });

  it('throws when line is less than 1', () => {
    expect(() =>
      createCodeReviewFinding({ ...baseInput, line: 0 }),
    ).toThrow('CodeReviewFinding line must be >= 1');
  });
});

describe('severity ordering', () => {
  it('orders severities correctly', () => {
    expect(SEVERITY_ORDER).toEqual([
      'note',
      'suggestion',
      'concern',
      'blocker',
      'critical',
    ]);
  });

  it('compares severities', () => {
    expect(compareSeverity('note', 'critical')).toBeLessThan(0);
    expect(compareSeverity('critical', 'note')).toBeGreaterThan(0);
    expect(compareSeverity('concern', 'concern')).toBe(0);
  });

  it('checks isAtLeastSeverity', () => {
    expect(isAtLeastSeverity('blocker', 'concern')).toBe(true);
    expect(isAtLeastSeverity('note', 'concern')).toBe(false);
  });

  it('sorts findings by severity descending', () => {
    const findings = [
      createCodeReviewFinding({ ...baseInput, id: 'f1', severity: 'note' }),
      createCodeReviewFinding({ ...baseInput, id: 'f2', severity: 'critical' }),
      createCodeReviewFinding({ ...baseInput, id: 'f3', severity: 'concern' }),
    ];

    const sorted = sortFindingsBySeverity(findings);
    expect(sorted.map((f) => f.severity)).toEqual([
      'critical',
      'concern',
      'note',
    ]);
  });
});

describe('validateReviewFinding', () => {
  it('validates a correct finding', () => {
    const finding = createCodeReviewFinding(baseInput);
    const result = validateReviewFinding(finding);
    expect(result.valid).toBe(true);
  });

  it('fails when message is empty', () => {
    const finding = createCodeReviewFinding(baseInput);
    finding.message = '';
    const result = validateReviewFinding(finding);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Finding message is required');
  });
});
