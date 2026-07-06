# Review Request Model

A `CodeReviewRequest` represents a request to review proposed code changes.

## Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | `string` | yes | Unique identifier |
| `status` | `ReviewStatus` | yes | Current review lifecycle status |
| `title` | `string` | yes | Short title for the review |
| `description` | `string` | no | Longer description of scope |
| `baseRef` | `string` | yes | Base reference (e.g. branch, commit) |
| `targetRef` | `string` | yes | Target reference with proposed changes |
| `requestedBy` | `string` | yes | Identity of the requester |
| `requestedAt` | `string` | yes | ISO 8601 timestamp |
| `findings` | `CodeReviewFinding[]` | yes | Findings accumulated during review |
| `metadata` | `Record<string, unknown>` | yes | Extensible metadata |

## Creation

Use `createCodeReviewRequest()` to create a request with defaults:

- `status` defaults to `requested`
- `requestedAt` defaults to current ISO timestamp
- `findings` defaults to `[]`
- `metadata` defaults to `{}`

## Validation

Use `validateReviewRequest()` to validate structure and nested findings.

## Scope

A review request scopes evaluation to a **change** between `baseRef` and `targetRef`. It does not represent an entire repository or qualification assessment.

## Future provider mapping

| Provider kind | baseRef / targetRef usage |
|---------------|---------------------------|
| `github_pull_request` | PR base branch / head branch |
| `gitlab_merge_request` | MR target / source branch |
| `local_diff` | Working tree base / current |
| `patch` | Pre-patch / post-patch state |

Provider integrations are not implemented in this baseline.
