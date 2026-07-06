# Review Checklist

A `ReviewChecklist` provides structured prompts across review categories.

## Fields

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` | Unique identifier |
| `requestId` | `string` | Associated review request |
| `items` | `ChecklistItem[]` | Checklist items |
| `metadata` | `Record<string, unknown>` | Extensible metadata |

## Checklist items

Each `ChecklistItem` includes:

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` | Unique identifier |
| `category` | `FindingCategory` | Review category |
| `prompt` | `string` | Review question |
| `checked` | `boolean` | Whether item was reviewed |
| `notes` | `string` | Reviewer notes |
| `metadata` | `Record<string, unknown>` | Extensible metadata |

## Default checklist

`createReviewChecklist()` without custom items generates one item per category:

| Category | Default prompt |
|----------|----------------|
| `correctness` | Does the change behave correctly for intended and edge cases? |
| `maintainability` | Is the code readable, structured, and easy to change later? |
| `security` | Are there security risks introduced or left unaddressed? |
| `performance` | Are there performance regressions or scalability concerns? |
| `architecture` | Does the change align with system architecture and patterns? |
| `documentation` | Is behavior documented where non-obvious? |
| `testing` | Are tests adequate for the risk introduced by this change? |
| `boundaries` | Does the change respect repository and module boundaries? |
| `dependencies` | Are new or changed dependencies justified and safe? |
| `usability` | Does the change affect user-facing behavior clearly and safely? |

## Usage

Checklists guide reviewers but do not auto-generate findings or decisions. Findings and decisions are recorded separately through their respective models.

## Relationship to qualification

Checklists support thorough review. Qualification scores repository readiness holistically. A completed checklist does not imply qualification.
