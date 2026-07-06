# Code Review Model

The canonical domain model for the code-review engineering machine.

## Purpose

Model the lifecycle of evaluating proposed code changes — from request through findings, risk assessment, and decision — without executing linting, testing, building, or provider integrations.

## Core entities

```
CodeReviewRequest
  ├── findings: CodeReviewFinding[]
  ├── status: ReviewStatus
  └── metadata

CodeReviewSummary (derived)
  ├── bySeverity
  ├── byCategory
  └── recommendation counts

ReviewRiskAssessment (derived)
  ├── overallRisk: RiskLevel
  ├── factors: RiskFactor[]
  ├── blockers: string[]
  └── unresolvedUnknowns: string[]

CodeReviewDecision
  ├── value: DecisionValue
  ├── evidence: string[]
  ├── requiredChanges / suggestions / questions / praise / unresolvedRisks
  └── metadata

ReviewChecklist
  └── items: ChecklistItem[]

ReviewProvider (interface, not implemented)
```

## Review statuses

| Status | Meaning |
|--------|---------|
| `requested` | Review has been requested but not started |
| `in_review` | Review is actively in progress |
| `changes_requested` | Reviewer requested changes before approval |
| `approved` | Changes approved for merge or integration |
| `rejected` | Changes rejected |
| `cancelled` | Review cancelled before completion |
| `superseded` | Replaced by a newer review request |

## Review severities

Ordered from lowest to highest:

1. `note` — informational observation
2. `suggestion` — optional improvement
3. `concern` — issue worth addressing, not necessarily blocking
4. `blocker` — must be resolved before approval
5. `critical` — severe issue requiring immediate attention

## Finding categories

`correctness` · `maintainability` · `security` · `performance` · `architecture` · `documentation` · `testing` · `boundaries` · `dependencies` · `usability`

## Decision values

| Value | Meaning |
|-------|---------|
| `approve` | Changes are acceptable |
| `request_changes` | Changes needed before approval |
| `reject` | Changes should not proceed |
| `defer` | Decision deferred to a later point |
| `needs_more_evidence` | Insufficient evidence to decide |

## Review decision rules

1. **Do not approve without evidence** — approval decisions require explicit evidence.
2. **Blockers must prevent approval** — findings marked blocking prevent approval.
3. **Risk must be explicit** — approval requires a risk assessment.
4. **Unknowns must remain unknown** — unresolved unknowns block approval; risk level becomes `unknown`.

## Recommendation kinds

Reviews distinguish:

- `required_change` — must be addressed
- `suggestion` — optional improvement
- `question` — needs clarification
- `praise` — positive feedback
- `unresolved_risk` — acknowledged but not resolved risk

## Related documentation

- [REVIEW_REQUEST.md](REVIEW_REQUEST.md)
- [FINDING_MODEL.md](FINDING_MODEL.md)
- [DECISION_MODEL.md](DECISION_MODEL.md)
- [RISK_MODEL.md](RISK_MODEL.md)
- [REVIEW_CHECKLIST.md](REVIEW_CHECKLIST.md)
- [PROVIDER_MODEL.md](PROVIDER_MODEL.md)
- [NON_GOALS.md](NON_GOALS.md)
