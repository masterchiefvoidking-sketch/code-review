# Architecture Decisions

## ADR-001: Model-first, no provider integration

**Decision:** Ship the domain model, validation rules, and provider interface without GitHub, GitLab, AI, or local diff implementations.

**Rationale:** Establishes the canonical review vocabulary before coupling to external systems. Matches the pattern used by linting, testing, and build machines.

## ADR-002: Findings require evidence

**Decision:** Every `CodeReviewFinding` requires non-empty `evidence` and `recommendation` fields.

**Rationale:** Review findings are judgment artifacts, not bare assertions. Evidence grounds findings for auditability and downstream qualification.

## ADR-003: Approval requires explicit risk

**Decision:** `validateReviewDecision()` rejects approval without a `ReviewRiskAssessment`, with unknown or critical overall risk, or with unresolved unknowns.

**Rationale:** Prevents silent approval of risky changes. Unknowns remain unknown rather than being assumed low risk.

## ADR-004: Blockers prevent approval

**Decision:** Findings with `blocking: true` and non-empty `requiredChanges` prevent approval decisions.

**Rationale:** Enforces that blocking issues are resolved before merge, without implementing merge logic.

## ADR-005: Severity distinct from lint severity

**Decision:** Use review-specific severities (`note`, `suggestion`, `concern`, `blocker`, `critical`) rather than reusing lint severities.

**Rationale:** Review judgment spans broader categories than rule violations. Severity semantics differ from lint error/warning/info.

## ADR-006: Recommendations as first-class kinds

**Decision:** Distinguish `required_change`, `suggestion`, `question`, `praise`, and `unresolved_risk` in summaries and decisions.

**Rationale:** Reviews are not only negative findings. Decisions must separate required changes from suggestions and acknowledged risks.

## ADR-007: ESM with NodeNext

**Decision:** Use TypeScript ESM (`"type": "module"`, `module: NodeNext`) consistent with sibling ecosystem packages.

**Rationale:** Aligns with linting, testing, build, and git machines.

## ADR-008: No persistence in baseline

**Decision:** No database, file store, or event log in the initial release.

**Rationale:** Persistence belongs in workbench or provider integrations. The model layer stays pure.
