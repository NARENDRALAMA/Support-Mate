import { z } from "zod";

export type EligibilityStatus =
  | "likely_eligible"
  | "needs_more_information"
  | "not_likely_eligible";

export type ActionStatus =
  | "not_started"
  | "ready"
  | "blocked"
  | "in_progress"
  | "prepared"
  | "awaiting_confirmation"
  | "complete";

export type ActivityKind =
  | "profile"
  | "matching"
  | "eligibility"
  | "planning"
  | "automation"
  | "voice";

export const documentSchema = z.object({
  id: z.string(),
  label: z.string(),
  available: z.boolean(),
  notes: z.string().optional(),
});

export const profileSchema = z.object({
  id: z.string(),
  parent: z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    email: z.string().email(),
    phone: z.string().min(6),
    dateOfBirth: z.string(),
    address: z.string().min(3),
  }),
  baby: z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    dateOfBirth: z.string(),
    placeOfBirth: z.string().min(2),
    birthRegistered: z.boolean(),
  }),
  household: z.object({
    jurisdiction: z.string(),
    residencyStatus: z.string(),
    incomeRange: z.string(),
    employmentStatus: z.string(),
    partnerEmploymentStatus: z.string(),
    medicareEnrolled: z.boolean(),
    consentToReuseProfile: z.boolean(),
  }),
  documents: z.array(documentSchema),
  completedTasks: z.array(z.string()),
  updatedAt: z.string(),
});

export type FamilyProfile = z.infer<typeof profileSchema>;

export type ServiceRule = {
  field: string;
  operator: "equals" | "not_equals" | "includes" | "is_true" | "is_false" | "exists";
  value?: string | boolean;
  reason: string;
  missingMessage?: string;
};

export type ServiceDefinition = {
  id: string;
  service_name: string;
  service_type: "registration" | "payment" | "health" | "leave" | "identity";
  jurisdiction: string;
  description: string;
  integration_level: "implemented_mock" | "simulated_packet" | "guide_only";
  likely_required_fields: string[];
  likely_documents: string[];
  reusable_fields: string[];
  rule_summary: string[];
  rules: ServiceRule[];
  blockers: string[];
  dependencies: string[];
  priority_hint: "first" | "high" | "medium" | "later";
  official_boundary: string;
};

export type ServiceRecommendation = {
  serviceId: string;
  serviceName: string;
  serviceType: ServiceDefinition["service_type"];
  jurisdiction: string;
  description: string;
  status: EligibilityStatus;
  confidence: number;
  priority: number;
  priorityHint: ServiceDefinition["priority_hint"];
  whyRecommended: string[];
  whatIsSimulated: string;
  keyRules: string[];
  missingInformation: string[];
  blockers: string[];
  dependencies: string[];
  reusableFields: string[];
  requiredDocuments: string[];
};

export type ActionPlanItem = {
  id: string;
  title: string;
  serviceId?: string;
  serviceName?: string;
  description: string;
  status: ActionStatus;
  dependsOn: string[];
  blockers: string[];
  missingInformation: string[];
  estimatedEffort: string;
  nextBestAction: string;
};

export type PrefilledField = {
  label: string;
  value: string;
  source: "unified_profile" | "derived" | "user_confirmation_needed";
  sharedAcross: string[];
};

export type AutomationArtifact = {
  id: string;
  serviceId: string;
  title: string;
  type: "mock_form" | "submission_packet" | "draft_message" | "explanation";
  status: ActionStatus;
  fields: PrefilledField[];
  body: string;
  simulationNotice: string;
};

export type ActivityLogEntry = {
  id: string;
  timestamp: string;
  kind: ActivityKind;
  title: string;
  detail: string;
  simulated: boolean;
};

export type TransparencySummary = {
  profileCompleteness: number;
  recommendedServiceCount: number;
  missingDocuments: string[];
  currentActionState: string;
  reusedFieldCount: number;
  simulatedIntegrationCount: number;
};

export type OrchestrationResult = {
  profile: FamilyProfile;
  recommendations: ServiceRecommendation[];
  actionPlan: ActionPlanItem[];
  automationArtifacts: AutomationArtifact[];
  activityLog: ActivityLogEntry[];
  transparency: TransparencySummary;
};

export type DemoScenario = {
  id: string;
  name: string;
  summary: string;
  profile: FamilyProfile;
};
