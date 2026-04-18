import { serviceDefinitions } from "@/lib/service-data";
import {
  ActivityLogEntry,
  ActionPlanItem,
  AutomationArtifact,
  EligibilityStatus,
  FamilyProfile,
  OrchestrationResult,
  PrefilledField,
  ServiceDefinition,
  ServiceRecommendation,
  ServiceRule,
  profileSchema
} from "@/lib/types";
import { babyFullName, getByPath, parentFullName, unique, valueAsDisplay } from "@/lib/utils";

function nowIso() {
  return new Date().toISOString();
}

function activity(kind: ActivityLogEntry["kind"], title: string, detail: string, simulated = false): ActivityLogEntry {
  return {
    id: `${kind}-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    timestamp: nowIso(),
    kind,
    title,
    detail,
    simulated
  };
}

function evaluateRule(profile: FamilyProfile, rule: ServiceRule) {
  const value = getByPath(profile, rule.field);
  const hasValue = value !== undefined && value !== null && value !== "";

  switch (rule.operator) {
    case "equals":
      return value === rule.value;
    case "not_equals":
      return hasValue && value !== rule.value;
    case "includes":
      return typeof value === "string" && typeof rule.value === "string"
        ? value.toLowerCase().includes(rule.value.toLowerCase())
        : false;
    case "is_true":
      return value === true;
    case "is_false":
      return value === false;
    case "exists":
      return hasValue;
    default:
      return false;
  }
}

function statusFromScore(score: number, rules: ServiceRule[]): EligibilityStatus {
  if (rules.length === 0 || score >= 0.75) {
    return "likely_eligible" satisfies EligibilityStatus;
  }
  if (score >= 0.35) {
    return "needs_more_information" satisfies EligibilityStatus;
  }
  return "not_likely_eligible" satisfies EligibilityStatus;
}

function priorityWeight(priority: ServiceDefinition["priority_hint"]) {
  return {
    first: 1,
    high: 2,
    medium: 3,
    later: 4
  }[priority];
}

export function buildRecommendations(profile: FamilyProfile): ServiceRecommendation[] {
  return serviceDefinitions
    .filter((service) => service.jurisdiction === profile.household.jurisdiction || service.jurisdiction === "Commonwealth")
    .map((service) => {
      const outcomes = service.rules.map((rule) => ({
        rule,
        passed: evaluateRule(profile, rule)
      }));
      const passedCount = outcomes.filter((outcome) => outcome.passed).length;
      const score = service.rules.length ? passedCount / service.rules.length : 1;
      const missingInformation = outcomes
        .filter((outcome) => !outcome.passed)
        .map((outcome) => outcome.rule.missingMessage ?? `Needs review: ${outcome.rule.field}`);

      const whyRecommended = [
        `${service.service_name} is relevant because the profile includes a newborn event in ${profile.household.jurisdiction}.`,
        ...outcomes.filter((outcome) => outcome.passed).map((outcome) => outcome.rule.reason)
      ];

      return {
        serviceId: service.id,
        serviceName: service.service_name,
        serviceType: service.service_type,
        jurisdiction: service.jurisdiction,
        description: service.description,
        status: statusFromScore(score, service.rules),
        confidence: Math.round(score * 100),
        priority: priorityWeight(service.priority_hint),
        priorityHint: service.priority_hint,
        whyRecommended,
        whatIsSimulated: service.official_boundary,
        keyRules: service.rule_summary,
        missingInformation,
        blockers: service.blockers.filter((blocker) =>
          missingInformation.some((missing) => blocker.toLowerCase().includes(missing.split(" ")[0].toLowerCase())) ||
          missingInformation.length > 0
        ),
        dependencies: service.dependencies,
        reusableFields: service.reusable_fields,
        requiredDocuments: service.likely_documents
      };
    })
    .sort((a, b) => a.priority - b.priority || b.confidence - a.confidence);
}

function buildCoreTasks(profile: FamilyProfile, recommendations: ServiceRecommendation[]): ActionPlanItem[] {
  const missingDocs = profile.documents.filter((document) => !document.available).map((document) => document.label);

  const tasks: ActionPlanItem[] = [
    {
      id: "confirm-profile",
      title: "Confirm unified family profile",
      description: "Review the parent, baby, household, and document details that will be reused across pathways.",
      status: profile.household.consentToReuseProfile ? "complete" : "blocked",
      dependsOn: [],
      blockers: profile.household.consentToReuseProfile ? [] : ["Consent to reuse profile data is not confirmed"],
      missingInformation: profile.household.consentToReuseProfile ? [] : ["Confirm data reuse consent"],
      estimatedEffort: "3 minutes",
      nextBestAction: "Open the profile page and confirm the shared data package."
    },
    {
      id: "gather-documents",
      title: "Gather missing documents",
      description: "Resolve document gaps before preparing service packets.",
      status: missingDocs.length ? "blocked" : "complete",
      dependsOn: ["confirm-profile"],
      blockers: missingDocs,
      missingInformation: missingDocs,
      estimatedEffort: missingDocs.length ? "15-30 minutes" : "Done",
      nextBestAction: missingDocs.length
        ? `Start with ${missingDocs[0]}.`
        : "Documents are ready for the current demo flow."
    }
  ];

  for (const recommendation of recommendations) {
    const blockers = unique([...recommendation.missingInformation, ...recommendation.blockers]);
    tasks.push({
      id: `task-${recommendation.serviceId}`,
      title: recommendation.serviceName,
      serviceId: recommendation.serviceId,
      serviceName: recommendation.serviceName,
      description: `Prepare the ${recommendation.serviceType} pathway using the unified profile and a review step before any simulated packet is created.`,
      status:
        recommendation.status === "likely_eligible" && blockers.length === 0
          ? "ready"
          : recommendation.status === "not_likely_eligible"
            ? "blocked"
            : "awaiting_confirmation",
      dependsOn: recommendation.dependencies.length
        ? recommendation.dependencies.map((dependency) => `task-${dependency}`)
        : ["confirm-profile"],
      blockers,
      missingInformation: recommendation.missingInformation,
      estimatedEffort: recommendation.priorityHint === "first" ? "8 minutes" : "6-12 minutes",
      nextBestAction:
        blockers.length > 0
          ? `Resolve: ${blockers[0]}`
          : `Review and prepare the ${recommendation.serviceName.toLowerCase()}.`
    });
  }

  return tasks;
}

function field(label: string, value: string, sharedAcross: string[], source: PrefilledField["source"] = "unified_profile"): PrefilledField {
  return { label, value, source, sharedAcross };
}

function buildFields(profile: FamilyProfile, recommendation: ServiceRecommendation): PrefilledField[] {
  const serviceName = recommendation.serviceName;
  const shared = recommendation.reusableFields;
  return [
    field("Parent full name", parentFullName(profile), shared),
    field("Parent email", profile.parent.email, [serviceName, "Messages"]),
    field("Parent phone", profile.parent.phone, [serviceName, "Messages"]),
    field("Parent address", profile.parent.address, shared),
    field("Baby full name", babyFullName(profile), shared),
    field("Baby date of birth", profile.baby.dateOfBirth, shared),
    field("Place of birth", profile.baby.placeOfBirth, shared),
    field("Jurisdiction", profile.household.jurisdiction, shared),
    field("Residency status", profile.household.residencyStatus, shared),
    field("Income range", profile.household.incomeRange, shared, "user_confirmation_needed"),
    field("Employment status", profile.household.employmentStatus, shared)
  ].filter((item) =>
    recommendation.reusableFields.some((candidate) =>
      item.label.toLowerCase().includes(candidate.split(".").at(-1)?.toLowerCase() ?? "")
    ) ||
    ["Parent full name", "Baby full name", "Baby date of birth"].includes(item.label) ||
    item.sharedAcross.includes(serviceName)
  );
}

export function buildAutomationArtifacts(profile: FamilyProfile, recommendations: ServiceRecommendation[]): AutomationArtifact[] {
  return recommendations.flatMap((recommendation) => {
    const fields = buildFields(profile, recommendation);
    const reusableList = fields
      .filter((item) => item.source === "unified_profile")
      .map((item) => `${item.label}: ${item.value}`)
      .join("\n");

    return [
      {
        id: `form-${recommendation.serviceId}`,
        serviceId: recommendation.serviceId,
        title: `${recommendation.serviceName} mock form`,
        type: "mock_form",
        status: recommendation.status === "likely_eligible" ? "prepared" : "awaiting_confirmation",
        fields,
        body: `Prepared with reusable profile fields.\n\n${reusableList}`,
        simulationNotice: recommendation.whatIsSimulated
      },
      {
        id: `message-${recommendation.serviceId}`,
        serviceId: recommendation.serviceId,
        title: `${recommendation.serviceName} draft message`,
        type: "draft_message",
        status: "prepared",
        fields: [
          field("Recipient", `${recommendation.jurisdiction} service contact`, [recommendation.serviceName], "derived"),
          field("Subject", `Question about ${recommendation.serviceName.toLowerCase()}`, [recommendation.serviceName], "derived")
        ],
        body: `Hello,\n\nI am preparing next steps after the birth of ${babyFullName(profile)} on ${profile.baby.dateOfBirth}. Could you please confirm the documents needed for the ${recommendation.serviceName.toLowerCase()}?\n\nI have the following details ready: ${recommendation.requiredDocuments.map((document) => valueAsDisplay(profile.documents.find((item) => item.id === document)?.label)).join(", ")}.\n\nThank you,\n${parentFullName(profile)}`,
        simulationNotice: "This is a draft only. SupportMate does not send messages automatically."
      }
    ];
  });
}

function buildTransparency(profile: FamilyProfile, recommendations: ServiceRecommendation[], actionPlan: ActionPlanItem[]) {
  const requiredValues = [
    profile.parent.firstName,
    profile.parent.lastName,
    profile.parent.email,
    profile.parent.phone,
    profile.parent.address,
    profile.baby.firstName,
    profile.baby.lastName,
    profile.baby.dateOfBirth,
    profile.baby.placeOfBirth,
    profile.household.jurisdiction,
    profile.household.residencyStatus,
    profile.household.incomeRange,
    profile.household.employmentStatus
  ];
  const completenessBase = Math.round((requiredValues.filter(Boolean).length / requiredValues.length) * 70);
  const docCompleteness = Math.round((profile.documents.filter((document) => document.available).length / profile.documents.length) * 30);
  const missingDocuments = profile.documents.filter((document) => !document.available).map((document) => document.label);
  const currentAction = actionPlan.find((item) => item.status === "blocked" || item.status === "awaiting_confirmation" || item.status === "ready");

  return {
    profileCompleteness: Math.min(100, completenessBase + docCompleteness),
    recommendedServiceCount: recommendations.length,
    missingDocuments,
    currentActionState: currentAction?.title ?? "All demo actions are ready",
    reusedFieldCount: unique(recommendations.flatMap((recommendation) => recommendation.reusableFields)).length,
    simulatedIntegrationCount: recommendations.filter((recommendation) => recommendation.whatIsSimulated.length > 0).length
  };
}

export function orchestrateSupport(profileInput: FamilyProfile): OrchestrationResult {
  const profile = profileSchema.parse({
    ...profileInput,
    updatedAt: profileInput.updatedAt || nowIso()
  });
  const recommendations = buildRecommendations(profile);
  const actionPlan = buildCoreTasks(profile, recommendations);
  const automationArtifacts = buildAutomationArtifacts(profile, recommendations);
  const transparency = buildTransparency(profile, recommendations, actionPlan);

  return {
    profile,
    recommendations,
    actionPlan,
    automationArtifacts,
    transparency,
    activityLog: [
      activity("profile", "Profile completed", `Unified profile for ${parentFullName(profile)} and ${babyFullName(profile)} is ready.`),
      activity("matching", "Services matched", `${recommendations.length} birth-related service pathways were matched from structured rules.`, true),
      activity("eligibility", "Eligibility checked", "Likely status was calculated with deterministic mock rules, not live government systems.", true),
      activity("planning", "Action plan built", `${actionPlan.length} tasks were ordered with blockers and dependencies.`, true),
      activity("automation", "Forms prepared", `${automationArtifacts.length} mock forms and messages are ready for review.`, true)
    ]
  };
}
