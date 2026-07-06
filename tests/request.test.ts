import { describe, expect, it } from 'vitest';
import { createCodeReviewRequest } from '../src/request.js';
import { validateReviewRequest } from '../src/validate.js';

describe('createCodeReviewRequest', () => {
  it('creates a request with defaults', () => {
    const request = createCodeReviewRequest({
      id: 'review-001',
      title: 'Add authentication',
      description: 'Review auth middleware',
      baseRef: 'main',
      targetRef: 'feature/auth',
      requestedBy: 'engineer@example.com',
    });

    expect(request.id).toBe('review-001');
    expect(request.status).toBe('requested');
    expect(request.findings).toEqual([]);
    expect(request.metadata).toEqual({});
    expect(request.requestedAt).toBeTruthy();
  });

  it('accepts custom status and findings', () => {
    const request = createCodeReviewRequest({
      id: 'review-002',
      title: 'Fix bug',
      description: '',
      baseRef: 'main',
      targetRef: 'fix/bug',
      requestedBy: 'dev@example.com',
      status: 'in_review',
      metadata: { priority: 'high' },
    });

    expect(request.status).toBe('in_review');
    expect(request.metadata).toEqual({ priority: 'high' });
  });

  it('throws when id is empty', () => {
    expect(() =>
      createCodeReviewRequest({
        id: '  ',
        title: 'Test',
        description: '',
        baseRef: 'main',
        targetRef: 'feature',
        requestedBy: 'dev@example.com',
      }),
    ).toThrow('CodeReviewRequest id is required');
  });

  it('throws when baseRef is empty', () => {
    expect(() =>
      createCodeReviewRequest({
        id: 'review-003',
        title: 'Test',
        description: '',
        baseRef: '',
        targetRef: 'feature',
        requestedBy: 'dev@example.com',
      }),
    ).toThrow('CodeReviewRequest baseRef is required');
  });
});

describe('validateReviewRequest', () => {
  it('validates a correct request', () => {
    const request = createCodeReviewRequest({
      id: 'review-001',
      title: 'Test review',
      description: 'Scope',
      baseRef: 'main',
      targetRef: 'feature',
      requestedBy: 'dev@example.com',
    });

    const result = validateReviewRequest(request);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('fails validation for missing title', () => {
    const request = createCodeReviewRequest({
      id: 'review-001',
      title: 'Test',
      description: '',
      baseRef: 'main',
      targetRef: 'feature',
      requestedBy: 'dev@example.com',
    });
    request.title = '';

    const result = validateReviewRequest(request);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Request title is required');
  });
});
