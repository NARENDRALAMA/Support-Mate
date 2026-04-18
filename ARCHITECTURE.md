# SupportMate Architecture Notes

SupportMate is built as a compact full-stack prototype optimized for demo quality and clear AI-system reasoning.

## Request Flow

1. The user completes intake in `/onboarding`.
2. The `SupportMateProvider` saves the unified profile to local storage.
3. The provider posts the profile to `/api/orchestrate`.
4. The API validates the profile with Zod and runs `orchestrateSupport`.
5. The UI receives recommendations, action plan, automation artifacts, activity log, and transparency summary.

If the API route is unavailable during development, the provider falls back to the same orchestrator locally so the demo remains usable.

## Orchestration Layers

- Intake: `profileSchema` validates parent, baby, household, documents, and consent data.
- Matching: `serviceDefinitions` are filtered to the user's jurisdiction plus Commonwealth pathways.
- Rules: each service has simple deterministic rule objects with explainable reason text.
- Eligibility: rule pass rate becomes `likely_eligible`, `needs_more_information`, or `not_likely_eligible`.
- Planning: service recommendations become tasks with dependencies, blockers, effort, and next best action.
- Automation: artifacts are created for mock forms and draft messages using reusable fields.
- Trust: transparency data and activity logs are generated alongside each result.

## Real Versus Simulated Boundary

Implemented in the prototype:

- UI flows
- Local demo data
- API orchestration
- Validation
- Recommendation logic
- Mock packet generation
- Progress and audit logging
- Voice assistant fallback architecture

Simulated for demonstration:

- Official service submission
- Payment claim lodgement
- Registry update
- Agency messaging
- Identity verification
- Live government rule lookup

Each service definition includes an `official_boundary` field, and the UI surfaces that text on recommendation and automation screens.

## Extending the Prototype

Good next additions:

- Add a database-backed profile store.
- Add authentication for demo users.
- Add an LLM explanation adapter after deterministic rules run.
- Add richer service datasets by state or country.
- Add export to PDF from the action plan.
- Add multilingual content dictionaries for the intake and explanation copy.
