# Finding Model

A `CodeReviewFinding` captures a single observation from a code review.

## Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | `string` | yes | Unique identifier |
| `severity` | `ReviewSeverity` | yes | Severity level |
| `category` | `FindingCategory` | yes | Finding category |
| `message` | `string` | yes | Human-readable summary |
| `filePath` | `string` | yes | File path relative to repository root |
| `line` | `number` | yes | Line number (1-based) |
| `evidence` | `string` | yes | Supporting evidence for the finding |
| `recommendation` | `string` | yes | Recommended action |
| `blocking` | `boolean` | yes | Whether this finding blocks approval |
| `confidence` | `number` | yes | Confidence score 0–1 |
| `metadata` | `Record<string, unknown>` | yes | Extensible metadata |

## Severity ordering

Findings are ordered by severity using `compareSeverity()` and `sortFindingsBySeverity()`:

```
note < suggestion < concern < blocker < critical
```

Use `isAtLeastSeverity(a, b)` to check if severity `a` is at least as severe as `b`.

## Blocking behavior

- `blocker` and `critical` severities default `blocking` to `true`
- Other severities default `blocking` to `false`
- `blocking` can be explicitly overridden at creation time

## Categories

| Category | Focus |
|----------|-------|
| `correctness` | Logic errors, edge cases, regressions |
| `maintainability` | Readability, structure, technical debt |
| `security` | Vulnerabilities, auth, data exposure |
| `performance` | Latency, memory, scalability |
| `architecture` | Design patterns, coupling, layering |
| `documentation` | Comments, README, API docs |
| `testing` | Test coverage, test quality |
| `boundaries` | Module/repo boundary violations |
| `dependencies` | New or changed dependencies |
| `usability` | User-facing behavior and UX |

## Distinction from lint findings

Lint findings are **rule violations** produced by automated static analysis. Code review findings are **judgment artifacts** that may incorporate lint output, test results, reasoning, and human observation — but are modeled independently.

## Creation and validation

- `createCodeReviewFinding()` — create with defaults
- `validateReviewFinding()` — validate structure
