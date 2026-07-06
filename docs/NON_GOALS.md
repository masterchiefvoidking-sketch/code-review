# Non-Goals

Explicit boundaries for the code-review engineering machine.

## code-review does NOT

### Lint
- Run ESLint, markdownlint, or any linter
- Define lint rules or profiles
- Replace the `linting` repository

### Test
- Execute unit, integration, or e2e tests
- Report test pass/fail status
- Replace the `testing` repository

### Build
- Compile TypeScript or bundle assets
- Manage build artifacts
- Replace the `build` repository

### Debug
- Investigate runtime failures
- Attach debuggers or collect stack traces
- Replace debugging tooling

### Merge
- Merge pull requests or branches
- Enforce branch protection rules
- Act as a merge bot

### Manage pull requests
- Create, update, or close PRs/MRs
- Comment on PR threads via API
- Replace `provider-github` or `provider-gitlab`

### Qualify repositories
- Score overall repository readiness
- Produce qualification reports
- Replace the `qualification` repository

### Provide AI review
- Call LLM APIs
- Generate findings automatically
- Replace the `reasoning` repository

### Persist or serve
- Store review history in a database
- Expose HTTP APIs
- Provide a UI

## What code-review DOES

- Model review requests, findings, summaries, decisions, and risk
- Enforce review decision rules
- Define provider interfaces for future integration
- Validate review artifacts structurally and semantically

## Boundary principle

If the task is **evaluating a proposed change** with structured judgment artifacts, it belongs here. If the task is **executing tooling** or **managing infrastructure**, it belongs elsewhere.
