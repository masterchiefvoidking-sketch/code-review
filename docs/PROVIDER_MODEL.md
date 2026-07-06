# Provider Model

Future provider interface for external code review integrations.

## Interface

```typescript
interface ReviewProvider {
  id: string;
  name: string;
  kind: ReviewProviderKind;
  version: string;
  supportedCategories: FindingCategory[];
  review(context: ReviewProviderContext): Promise<ReviewProviderResult>;
}
```

## Provider kinds

| Kind | Description | Status |
|------|-------------|--------|
| `github_pull_request` | Review via GitHub Pull Requests | Not implemented |
| `gitlab_merge_request` | Review via GitLab Merge Requests | Not implemented |
| `local_diff` | Review local working tree diff | Not implemented |
| `patch` | Review a patch file | Not implemented |
| `ai_assisted` | AI-assisted review | Not implemented |
| `human` | Human reviewer workflow | Not implemented |

## Context and result

**ReviewProviderContext** passes:

- `request` — the `CodeReviewRequest`
- `rootPath` — repository root path
- `metadata` — extensible context

**ReviewProviderResult** returns:

- `findings` — `CodeReviewFinding[]`
- `recommendations` — `ReviewRecommendation[]`
- `metadata` — extensible result data

## Validation utilities

- `validateReviewProviderShape()` — structural validation
- `isReviewProvider()` — type guard
- `createStubProvider()` — stub for testing

## Future integrations

Planned consumer repositories:

- `provider-github` — GitHub Pull Request integration
- `provider-gitlab` — GitLab Merge Request integration
- `workbench` — unified engineering UI
- `automation` — automated review workflows

## Non-goals for providers

Providers must not:

- Run linters or tests directly (consume their output instead)
- Merge or approve PRs automatically without decision model
- Replace the code-review domain model with provider-specific types
