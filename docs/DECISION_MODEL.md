# Decision Model

A `CodeReviewDecision` records the outcome of a code review.

## Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | `string` | yes | Unique identifier |
| `requestId` | `string` | yes | Associated review request |
| `value` | `DecisionValue` | yes | Decision outcome |
| `rationale` | `string` | yes | Explanation for the decision |
| `evidence` | `string[]` | yes | Evidence supporting the decision |
| `decidedBy` | `string` | yes | Identity of the decider |
| `decidedAt` | `string` | yes | ISO 8601 timestamp |
| `requiredChanges` | `string[]` | yes | Changes that must be made |
| `suggestions` | `string[]` | yes | Optional improvements |
| `questions` | `string[]` | yes | Open questions |
| `praise` | `string[]` | yes | Positive feedback |
| `unresolvedRisks` | `string[]` | yes | Acknowledged unresolved risks |
| `metadata` | `Record<string, unknown>` | yes | Extensible metadata |

## Decision values

| Value | When to use |
|-------|-------------|
| `approve` | Changes are acceptable to proceed |
| `request_changes` | Changes needed before approval |
| `reject` | Changes should not proceed |
| `defer` | Decision postponed |
| `needs_more_evidence` | Insufficient information to decide |

## Enforced rules

`validateReviewDecision()` enforces:

### 1. Do not approve without evidence

Approval requires at least one entry in `evidence`.

### 2. Blockers must prevent approval

Approval is invalid when:

- Any finding has `blocking: true`
- `requiredChanges` is non-empty

### 3. Risk must be explicit

Approval requires a `ReviewRiskAssessment` and rejects:

- `overallRisk === 'unknown'`
- `overallRisk === 'critical'`

### 4. Unknowns must remain unknown

Approval is invalid when:

- `unresolvedRisks` is non-empty
- Risk assessment has `unresolvedUnknowns`

## Distinguishing feedback kinds

A decision separates:

- **Required changes** — blocking items
- **Suggestions** — non-blocking improvements
- **Questions** — need answers before confidence increases
- **Praise** — positive acknowledgment
- **Unresolved risks** — known risks accepted or deferred

## Creation

Use `createReviewDecision()` with optional arrays defaulting to `[]`.
