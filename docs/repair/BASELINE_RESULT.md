# Baseline Result

Baseline delivery for the `code-review` engineering machine.

## What was built

### Package

- `@ecosystem/code-review` v0.1.0 — TypeScript ESM library
- Node.js >= 20

### Source modules (`src/`)

| Module | Exports |
|--------|---------|
| `types.ts` | All domain types and input interfaces |
| `request.ts` | `createCodeReviewRequest()` |
| `finding.ts` | `createCodeReviewFinding()`, severity ordering utilities |
| `summary.ts` | `createReviewSummary()` |
| `decision.ts` | `createReviewDecision()`, approval helpers |
| `risk.ts` | `calculateReviewRisk()`, `severityToRiskLevel()` |
| `checklist.ts` | `createReviewChecklist()` with default category prompts |
| `provider.ts` | Provider interface validation and stub |
| `validate.ts` | `validateReviewRequest()`, `validateReviewFinding()`, `validateReviewDecision()` |
| `index.ts` | Barrel exports |

### Core types

- `CodeReviewRequest`
- `CodeReviewFinding`
- `CodeReviewSummary`
- `CodeReviewDecision`
- `ReviewRiskAssessment`
- `ReviewChecklist`
- `ReviewProvider` (interface only)
- `ReviewRecommendation`
- `ReviewStatus`, `ReviewSeverity`, `DecisionValue`, `RiskLevel`

### Review decision rules (enforced)

1. Do not approve without evidence
2. Blockers prevent approval
3. Risk must be explicit for approval
4. Unknowns remain unknown (unresolved unknowns block approval)

### Documentation (`docs/`)

- `CODE_REVIEW_MODEL.md`
- `REVIEW_REQUEST.md`
- `FINDING_MODEL.md`
- `DECISION_MODEL.md`
- `RISK_MODEL.md`
- `REVIEW_CHECKLIST.md`
- `PROVIDER_MODEL.md`
- `NON_GOALS.md`
- `DECISIONS.md`

### Tests (`tests/`)

47 tests across 7 test files covering:

- Request creation and validation
- Finding creation and severity ordering
- Summary generation
- Decision validation (including blocker prevents approval)
- Risk calculation and unresolved unknown handling
- Checklist creation
- Provider shape validation

## Exact verification results

```
$ npm install
added 154 packages, and audited 155 packages
found 0 vulnerabilities

$ npm test
 Test Files  7 passed (7)
      Tests  47 passed (47)

$ npm run build
(success, no errors)

$ npm run typecheck
(success, no errors)

$ npm run lint
(success, no errors)

$ npm audit
found 0 vulnerabilities
```

## Known limitations

- No GitHub API integration
- No GitLab API integration
- No AI review execution
- No local diff or patch parsing
- No persistence layer
- No UI or HTTP server
- Provider interface defined but not implemented
- No lifecycle orchestration (start/complete review run) — model focuses on artifacts
- No integration with identity, contracts, or git machines yet

## Intentionally excluded

- Linting execution
- Test execution
- Build execution
- Debugging tooling
- PR/MR management
- Merge automation
- Repository qualification
- AI/LLM dependencies
- Cloud dependencies
- Provider implementations (GitHub, GitLab, local diff, patch, AI, human workflows)

## Next recommended engineering machine

**workbench** — unified engineering UI and orchestration layer that consumes code-review artifacts alongside linting, testing, build, and qualification results. Alternatively, **provider-github** if provider integration is prioritized before workbench.
