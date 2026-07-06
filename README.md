# code-review

The canonical **code review machine** for the personal digital ecosystem.

`code-review` evaluates proposed code changes for correctness, maintainability, risk, clarity, safety, and alignment with repository boundaries. It models review requests, findings, summaries, decisions, risk assessments, and recommendations — without running linters, tests, builds, or provider integrations.

## What code-review is

A **model-first TypeScript library** that future engineering tools can use to:

- Represent a **code review request** against a proposed change
- Record **findings** with severity, evidence, and recommendations
- Summarize review outcomes by severity, category, and recommendation kind
- Make explicit **decisions** with enforced review rules
- Calculate **risk assessments** from findings and unresolved unknowns
- Structure reviews with **checklists**
- Define a **provider interface** for future GitHub, GitLab, local diff, patch, AI, and human review integrations

## What code-review is not

| This repository | Is NOT |
|-----------------|--------|
| code-review | A linter |
| code-review | A test runner |
| code-review | A build system |
| code-review | CI orchestration |
| code-review | A pull request manager |
| code-review | A GitHub or GitLab client |
| code-review | A merge bot |
| code-review | A qualification system |
| code-review | An AI reviewer |

`code-review` **reviews changes**. It does not execute them, qualify entire repositories, or replace human or automated judgment engines.

## How code-review differs from related machines

| Machine | Role | code-review relationship |
|---------|------|--------------------------|
| **linting** | Automated static analysis against rules | Consumes lint findings as review input; does not run linters |
| **testing** | Executes tests and reports pass/fail | Consumes test context; does not run tests |
| **build** | Compiles and packages artifacts | Consumes build context; does not build |
| **debugging** | Investigates runtime failures | Out of scope; review may reference debug evidence |
| **reasoning** | Structured inference and explanation | Consumes reasoning output; does not infer |
| **qualification** | Scores repository readiness holistically | Produces review artifacts for qualification; does not score repos |

## Example usage

```typescript
import {
  createCodeReviewRequest,
  createCodeReviewFinding,
  createReviewSummary,
  calculateReviewRisk,
  createReviewDecision,
  validateReviewDecision,
} from '@ecosystem/code-review';

const request = createCodeReviewRequest({
  id: 'review-001',
  title: 'Add user authentication',
  description: 'Review JWT-based auth middleware',
  baseRef: 'main',
  targetRef: 'feature/auth',
  requestedBy: 'engineer@example.com',
});

const finding = createCodeReviewFinding({
  id: 'finding-001',
  severity: 'concern',
  category: 'security',
  message: 'Token expiry not validated on refresh path',
  filePath: 'src/auth/refresh.ts',
  line: 42,
  evidence: 'refreshToken() accepts expired tokens without checking exp claim',
  recommendation: 'Validate exp claim before issuing new access token',
});

request.findings.push(finding);

const summary = createReviewSummary({ request });
const risk = calculateReviewRisk({
  requestId: request.id,
  findings: request.findings,
});

const decision = createReviewDecision({
  id: 'decision-001',
  requestId: request.id,
  value: 'request_changes',
  rationale: 'Security concern on token refresh must be addressed',
  evidence: ['Reviewed refresh.ts token validation logic'],
  decidedBy: 'reviewer@example.com',
  requiredChanges: ['Add exp claim validation in refreshToken()'],
});

const validation = validateReviewDecision(decision, {
  findings: request.findings,
  risk,
});
```

## Core types

| Type | Purpose |
|------|---------|
| `CodeReviewRequest` | A request to review proposed changes between base and target refs |
| `CodeReviewFinding` | A single review finding with severity, evidence, and recommendation |
| `CodeReviewSummary` | Aggregated counts by severity, category, and recommendation kind |
| `CodeReviewDecision` | A structured decision with rationale, evidence, and categorized feedback |
| `ReviewRiskAssessment` | Explicit risk level with factors, blockers, and unresolved unknowns |
| `ReviewChecklist` | Structured checklist items across review categories |
| `ReviewProvider` | Future interface for external review integrations |

## Review statuses

`requested` · `in_review` · `changes_requested` · `approved` · `rejected` · `cancelled` · `superseded`

## Review severities

`note` · `suggestion` · `concern` · `blocker` · `critical`

## Decision values

`approve` · `request_changes` · `reject` · `defer` · `needs_more_evidence`

## Ecosystem relationships

**Consumes:** identity, contracts, repositories, git, linting, testing, build, documentation, reasoning, qualification

**Produces:** `CodeReviewRequest`, `CodeReviewFinding`, `CodeReviewSummary`, `CodeReviewDecision`, `ReviewRiskAssessment`, `ReviewRecommendation`

**Future integrations:** workbench, provider-github, provider-gitlab, automation, releases

## Current limitations

- No GitHub API integration
- No GitLab API integration
- No AI dependency or AI review execution
- No local diff or patch parsing
- No persistence layer
- No UI or server
- Provider interface defined but not implemented

## Development

```bash
npm install
npm test
npm run build
npm run typecheck
npm run lint
```

See [docs/](docs/) for detailed model documentation.
