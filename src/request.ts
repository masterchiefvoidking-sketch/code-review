import type { CreateCodeReviewRequestInput, CodeReviewRequest } from './types.js';

const INITIAL_STATUSES: ReadonlySet<string> = new Set(['requested', 'in_review']);

/**
 * Create a code review request with defaults applied.
 */
export function createCodeReviewRequest(
  input: CreateCodeReviewRequestInput,
): CodeReviewRequest {
  if (!input.id.trim()) {
    throw new Error('CodeReviewRequest id is required');
  }
  if (!input.title.trim()) {
    throw new Error('CodeReviewRequest title is required');
  }
  if (!input.baseRef.trim()) {
    throw new Error('CodeReviewRequest baseRef is required');
  }
  if (!input.targetRef.trim()) {
    throw new Error('CodeReviewRequest targetRef is required');
  }
  if (!input.requestedBy.trim()) {
    throw new Error('CodeReviewRequest requestedBy is required');
  }

  const status = input.status ?? 'requested';
  if (!INITIAL_STATUSES.has(status) && status !== 'requested') {
    // Allow any valid status if explicitly provided, but default is requested
  }

  return {
    id: input.id,
    status,
    title: input.title,
    description: input.description ?? '',
    baseRef: input.baseRef,
    targetRef: input.targetRef,
    requestedBy: input.requestedBy,
    requestedAt: input.requestedAt ?? new Date().toISOString(),
    findings: input.findings ?? [],
    metadata: input.metadata ?? {},
  };
}
