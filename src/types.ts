/** Lifecycle status of a code review. */
export type ReviewStatus =
  | 'requested'
  | 'in_review'
  | 'changes_requested'
  | 'approved'
  | 'rejected'
  | 'cancelled'
  | 'superseded';

/** Severity level for a review finding. */
export type ReviewSeverity =
  | 'note'
  | 'suggestion'
  | 'concern'
  | 'blocker'
  | 'critical';

/** Category of a review finding. */
export type FindingCategory =
  | 'correctness'
  | 'maintainability'
  | 'security'
  | 'performance'
  | 'architecture'
  | 'documentation'
  | 'testing'
  | 'boundaries'
  | 'dependencies'
  | 'usability';

/** Overall risk level for a review. */
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical' | 'unknown';

/** Decision value for a completed review. */
export type DecisionValue =
  | 'approve'
  | 'request_changes'
  | 'reject'
  | 'defer'
  | 'needs_more_evidence';

/** Kind of review recommendation. */
export type ReviewRecommendationKind =
  | 'required_change'
  | 'suggestion'
  | 'question'
  | 'praise'
  | 'unresolved_risk';

/** Supported future provider kinds. */
export type ReviewProviderKind =
  | 'github_pull_request'
  | 'gitlab_merge_request'
  | 'local_diff'
  | 'patch'
  | 'ai_assisted'
  | 'human';

/** A request to review proposed code changes. */
export interface CodeReviewRequest {
  id: string;
  status: ReviewStatus;
  title: string;
  description: string;
  baseRef: string;
  targetRef: string;
  requestedBy: string;
  requestedAt: string;
  findings: CodeReviewFinding[];
  metadata: Record<string, unknown>;
}

/** A single finding from a code review. */
export interface CodeReviewFinding {
  id: string;
  severity: ReviewSeverity;
  category: FindingCategory;
  message: string;
  filePath: string;
  line: number;
  evidence: string;
  recommendation: string;
  blocking: boolean;
  confidence: number;
  metadata: Record<string, unknown>;
}

/** Aggregated summary of a code review. */
export interface CodeReviewSummary {
  requestId: string;
  status: ReviewStatus;
  totalFindings: number;
  bySeverity: Record<ReviewSeverity, number>;
  byCategory: Record<FindingCategory, number>;
  blockingCount: number;
  criticalCount: number;
  requiredChangesCount: number;
  suggestionCount: number;
  questionCount: number;
  praiseCount: number;
  unresolvedRiskCount: number;
}

/** A structured recommendation from a review. */
export interface ReviewRecommendation {
  id: string;
  kind: ReviewRecommendationKind;
  message: string;
  findingId?: string;
  metadata: Record<string, unknown>;
}

/** A decision on a code review request. */
export interface CodeReviewDecision {
  id: string;
  requestId: string;
  value: DecisionValue;
  rationale: string;
  evidence: string[];
  decidedBy: string;
  decidedAt: string;
  requiredChanges: string[];
  suggestions: string[];
  questions: string[];
  praise: string[];
  unresolvedRisks: string[];
  metadata: Record<string, unknown>;
}

/** A factor contributing to review risk. */
export interface RiskFactor {
  id: string;
  description: string;
  level: RiskLevel;
  source: string;
  metadata: Record<string, unknown>;
}

/** Explicit risk assessment for a code review. */
export interface ReviewRiskAssessment {
  requestId: string;
  overallRisk: RiskLevel;
  factors: RiskFactor[];
  unresolvedUnknowns: string[];
  blockers: string[];
  assessedAt: string;
  metadata: Record<string, unknown>;
}

/** A single checklist item for structured review. */
export interface ChecklistItem {
  id: string;
  category: FindingCategory;
  prompt: string;
  checked: boolean;
  notes: string;
  metadata: Record<string, unknown>;
}

/** A structured review checklist. */
export interface ReviewChecklist {
  id: string;
  requestId: string;
  items: ChecklistItem[];
  metadata: Record<string, unknown>;
}

/** Context passed to a review provider during execution. */
export interface ReviewProviderContext {
  request: CodeReviewRequest;
  rootPath: string;
  metadata: Record<string, unknown>;
}

/** Result returned by a review provider after execution. */
export interface ReviewProviderResult {
  findings: CodeReviewFinding[];
  recommendations: ReviewRecommendation[];
  metadata: Record<string, unknown>;
}

/** Future provider interface for external review integrations. */
export interface ReviewProvider {
  id: string;
  name: string;
  kind: ReviewProviderKind;
  version: string;
  supportedCategories: FindingCategory[];
  review(context: ReviewProviderContext): Promise<ReviewProviderResult>;
}

/** Result of a validation operation. */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/** Input for creating a code review request. */
export interface CreateCodeReviewRequestInput {
  id: string;
  title: string;
  description: string;
  baseRef: string;
  targetRef: string;
  requestedBy: string;
  requestedAt?: string;
  status?: ReviewStatus;
  findings?: CodeReviewFinding[];
  metadata?: Record<string, unknown>;
}

/** Input for creating a code review finding. */
export interface CreateCodeReviewFindingInput {
  id: string;
  severity: ReviewSeverity;
  category: FindingCategory;
  message: string;
  filePath: string;
  line: number;
  evidence: string;
  recommendation: string;
  blocking?: boolean;
  confidence?: number;
  metadata?: Record<string, unknown>;
}

/** Input for creating a review summary. */
export interface CreateReviewSummaryInput {
  request: CodeReviewRequest;
  recommendations?: ReviewRecommendation[];
}

/** Input for creating a review decision. */
export interface CreateReviewDecisionInput {
  id: string;
  requestId: string;
  value: DecisionValue;
  rationale: string;
  evidence?: string[];
  decidedBy: string;
  decidedAt?: string;
  requiredChanges?: string[];
  suggestions?: string[];
  questions?: string[];
  praise?: string[];
  unresolvedRisks?: string[];
  metadata?: Record<string, unknown>;
}

/** Input for calculating review risk. */
export interface CalculateReviewRiskInput {
  requestId: string;
  findings: CodeReviewFinding[];
  unresolvedUnknowns?: string[];
  assessedAt?: string;
  metadata?: Record<string, unknown>;
}

/** Input for creating a review checklist. */
export interface CreateReviewChecklistInput {
  id: string;
  requestId: string;
  items?: ChecklistItem[];
  metadata?: Record<string, unknown>;
}
