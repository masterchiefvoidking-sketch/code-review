# Risk Model

A `ReviewRiskAssessment` makes risk explicit for a code review.

## Fields

| Field | Type | Description |
|-------|------|-------------|
| `requestId` | `string` | Associated review request |
| `overallRisk` | `RiskLevel` | Aggregated risk level |
| `factors` | `RiskFactor[]` | Individual risk factors |
| `unresolvedUnknowns` | `string[]` | Known unknowns not yet resolved |
| `blockers` | `string[]` | Finding IDs that block approval |
| `assessedAt` | `string` | ISO 8601 timestamp |
| `metadata` | `Record<string, unknown>` | Extensible metadata |

## Risk levels

| Level | Meaning |
|-------|---------|
| `low` | Minimal risk; routine change |
| `medium` | Moderate risk; warrants attention |
| `high` | Significant risk; careful review required |
| `critical` | Severe risk; approval strongly discouraged |
| `unknown` | Insufficient information; unknowns present |

## Risk factors

Each `RiskFactor` includes:

- `id` — unique identifier
- `description` — what the risk is
- `level` — factor-level risk
- `source` — finding ID or source reference
- `metadata` — additional context

## Calculation

Use `calculateReviewRisk()` with:

- `findings` — review findings (concern+ severities become factors)
- `unresolvedUnknowns` — optional list of unresolved questions

### Rules

1. Findings at `concern` or above generate risk factors
2. `blocker` and `critical` findings are collected in `blockers`
3. Any `unresolvedUnknowns` set `overallRisk` to `unknown`
4. Presence of blockers elevates risk to at least `high` (unless unknown)
5. Overall risk is the highest factor level

## Unknowns must remain unknown

When unresolved unknowns exist, the assessment does not guess. `overallRisk` becomes `unknown`, and approval decisions are blocked by `validateReviewDecision()`.

## Severity to risk mapping

| Finding severity | Factor risk level |
|----------------|-------------------|
| `note` | (not a factor) |
| `suggestion` | (not a factor) |
| `concern` | `medium` |
| `blocker` | `high` |
| `critical` | `critical` |
