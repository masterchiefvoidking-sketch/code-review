import type {
  FindingCategory,
  ReviewProvider,
  ReviewProviderKind,
} from './types.js';

/** All supported provider kinds. */
export const PROVIDER_KINDS: readonly ReviewProviderKind[] = [
  'github_pull_request',
  'gitlab_merge_request',
  'local_diff',
  'patch',
  'ai_assisted',
  'human',
] as const;

const REQUIRED_PROVIDER_FIELDS: (keyof ReviewProvider)[] = [
  'id',
  'name',
  'kind',
  'version',
  'supportedCategories',
  'review',
];

/**
 * Validate that an object has the shape of a ReviewProvider without executing it.
 */
export function validateReviewProviderShape(
  provider: unknown,
): provider is ReviewProvider {
  if (typeof provider !== 'object' || provider === null) {
    return false;
  }

  const p = provider as Record<string, unknown>;

  for (const field of REQUIRED_PROVIDER_FIELDS) {
    if (!(field in p)) {
      return false;
    }
  }

  if (!PROVIDER_KINDS.includes(p.kind as ReviewProviderKind)) {
    return false;
  }

  if (!Array.isArray(p.supportedCategories)) {
    return false;
  }

  if (typeof p.review !== 'function') {
    return false;
  }

  return true;
}

/**
 * Type guard for ReviewProvider.
 */
export function isReviewProvider(provider: unknown): provider is ReviewProvider {
  return validateReviewProviderShape(provider);
}

/**
 * Create a stub provider for testing and interface validation.
 */
export function createStubProvider(
  overrides: Partial<ReviewProvider> = {},
): ReviewProvider {
  const defaultCategories: FindingCategory[] = ['correctness', 'maintainability'];

  return {
    id: overrides.id ?? 'stub-provider',
    name: overrides.name ?? 'Stub Review Provider',
    kind: overrides.kind ?? 'human',
    version: overrides.version ?? '0.0.0',
    supportedCategories: overrides.supportedCategories ?? defaultCategories,
    review:
      overrides.review ??
      (async () => ({
        findings: [],
        recommendations: [],
        metadata: { stub: true },
      })),
  };
}
