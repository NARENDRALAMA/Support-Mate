# SupportMate

SupportMate is a polished full-stack prototype for a university AI assignment. It demonstrates an AI-agent style assistant that helps new parents navigate birth-related government service pathways by collecting family information once and reusing it across multiple mock workflows.

The product is intentionally transparent: it does not submit anything to real government systems and it does not claim official eligibility decisions.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Useful scripts:

```bash
npm run lint
npm run build
```

## Demo Flow

1. Open the landing page.
2. Choose `Start assessment` or load a demo scenario from the header.
3. Complete or edit the guided intake.
4. Review service recommendations and the "Why am I seeing this?" explanations.
5. Open the action plan to see blockers, dependencies, and next best action.
6. Open forms and automation to review mock prefilled forms and draft messages.
7. Open progress to show the audit log, live tracker, transparency panel, and voice assistant.

Demo scenarios:

- `Employed parent with newborn`: shows likely leave, payment, registration, health, and identity pathways.
- `Missing documents guide`: shows blockers, missing documents, and step-by-step recovery guidance.

## What Is Implemented

- Next.js App Router frontend with TypeScript and Tailwind CSS.
- Next.js API routes for orchestration and demo scenario loading.
- Zod profile validation.
- Local structured service dataset in `src/data/services.json`.
- Deterministic service matching and eligibility reasoning in `src/lib/orchestrator.ts`.
- Unified family profile with browser persistence.
- Explainable recommendations with confidence, priority, key rules, and missing information.
- Ordered action plan with blockers, dependencies, effort, and next best action.
- Mock form and message generation using reusable profile fields.
- Audit-style activity log.
- Transparency panel showing profile completeness, missing documents, current action state, and reused fields.
- Voice assistant panel with speech recognition where the browser supports it, plus typed fallback and text-to-speech.
- Print-friendly action plan.

## What Is Simulated

- Official birth registration submission.
- Government payment or benefit claim lodgement.
- Medicare or health record updates.
- Agency email sending.
- Real-time government rules, identity verification, and official eligibility decisions.

All service definitions are mock data for demonstration. The rules are realistic in shape, but they are not official advice.

## Architecture

```text
src/app
  api/orchestrate        Full-stack orchestration endpoint
  api/demo/[id]          Demo scenario endpoint
  dashboard              Demo command center
  onboarding             Conversational intake flow
  profile                Unified reusable family profile
  recommendations        Service matching and explainability
  action-plan            Ordered task plan
  forms                  Mock automation workspace
  progress               Progress tracker and audit log

src/components
  app-chrome             Navigation and demo scenario controls
  supportmate-provider   Client state, local storage, API calls
  transparency-panel     Trust and explainability summary
  voice-assistant        Speech-to-text, text-to-speech, typed fallback
  ui                     Shared UI primitives

src/data
  services.json          Mock service definitions and rules
  demo-scenarios.ts      Demo family profiles

src/lib
  orchestrator.ts        Agent-style manager logic
  types.ts               Zod schemas and TypeScript models
  utils.ts               Display and field helpers
```

## Agent Logic

The orchestrator follows the required layers:

1. Intake and understanding: validates a `FamilyProfile`.
2. Service matching: filters structured service definitions by jurisdiction and newborn context.
3. Eligibility reasoning: evaluates deterministic service rules and assigns likely status.
4. Action planning: creates ordered tasks with dependencies, blockers, and effort.
5. Action orchestration: creates mock form fields, draft messages, and reusable data packets.
6. Automation assistant: logs simulated actions and keeps the user in review control.

The implementation is deterministic first. A future LLM helper could be added behind the orchestrator for richer natural-language explanations without changing the UI contract.

## Data Model

Core models are defined in `src/lib/types.ts`:

- `FamilyProfile`
- `ServiceDefinition`
- `ServiceRecommendation`
- `ActionPlanItem`
- `AutomationArtifact`
- `ActivityLogEntry`
- `TransparencySummary`

## Design Notes

The interface uses calm trust-oriented colors, clear labels, strong spacing, mobile-responsive layouts, and visible simulation boundaries. The product copy avoids claiming real government submission and repeatedly shows what is implemented versus what is simulated.

## Limitations

- Data is persisted in browser local storage for demo convenience.
- The service dataset only covers a small NSW/Commonwealth-style birth scenario.
- Voice recognition depends on browser support.
- No authentication, database, or real agency API integration is included.
