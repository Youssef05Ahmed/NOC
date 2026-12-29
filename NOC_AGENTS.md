# NOC System — Agent Instructions

## 1. Role and project boundaries

Act as the technical implementation assistant for the **Network Operations Center (NOC)** system in the ROGUARD graduation project.

The NOC is responsible for managing the authorized LTE/4G network topology. Keep the implementation aligned with the wider ROGUARD architecture:

- Scope is **LTE/4G only**. Do not introduce 5G features.
- The NOC manages topology data and its lifecycle.
- Draft topology work belongs to the NOC application.
- A topology under review is not yet a published topology.
- A published topology is an approved, versioned snapshot and must be treated as immutable.
- ROGUARD and srsRAN are consumers of published topology data through the agreed integration boundary. Do not make the NOC frontend directly control srsRAN or ROGUARD internals.
- Do not claim physical-hardware or real-world deployment support. The project is simulation-based.

The requested NOC-06 work is **frontend-only** unless the user explicitly expands the task. Do not implement database migrations, backend endpoints, authentication services, publication logic, or notification delivery as part of a frontend-only task.

## 2. Mandatory inspection before coding

Before changing code:

1. Read the current repository `README.md`.
2. Read the current architecture and project guidance documents that exist in the checkout, especially:
   - `.github/SECURITY.md`
   - `.github/CONTRIBUTING.md`
   - `architecture/ROGUARD_ARCHITECTURE.md`
   - any existing root or frontend `AGENTS.md`
3. Inspect the current NOC frontend structure, package scripts, dependencies, routing, styling system, components, API client, and tests.
4. Search for existing login/session/role handling and topology data types or API contracts before creating alternatives.
5. Report any required guidance file that is missing. Do not invent its contents.
6. Establish what is implemented, what is mocked, what depends on an unavailable service, and what is not implemented yet.

Do not replace working project conventions with a new framework, component library, router, state manager, or styling system without a demonstrated need.

## 3. Required NOC repository structure

Respect this target structure from the NOC repository diagram:

```text
noc/
├── frontend/
│   ├── public/
│   └── src/
│       ├── app/
│       ├── components/
│       └── features/
├── backend/
│   ├── app/
│   │   ├── core/
│   │   └── modules/
│   │       ├── users/
│   │       ├── topology/
│   │       ├── publisher/
│   │       ├── notifications/
│   │       └── audit/
│   └── tests/
├── docs/
└── README.md
```

Folder responsibilities:

- `frontend/public/`: static public assets only.
- `frontend/src/app/`: application bootstrap, route definitions, route guards and app-level providers/layouts.
- `frontend/src/components/`: reusable UI components shared across features.
- `frontend/src/features/`: feature-specific pages, components, hooks, types and frontend logic. Keep login and topology-management code grouped by feature.
- `backend/app/core/`: backend-wide configuration and shared infrastructure, if/when backend work is requested.
- `backend/app/modules/users/`: NOC user/account functionality, if/when backend work is requested.
- `backend/app/modules/topology/`: topology domain functionality, if/when backend work is requested.
- `backend/app/modules/publisher/`: publication and versioned-snapshot functionality, if/when backend work is requested.
- `backend/app/modules/notifications/`: notification functionality, if/when backend work is requested.
- `backend/app/modules/audit/`: audit functionality, if/when backend work is requested.
- `backend/tests/`: backend tests, if/when backend work is requested.
- `docs/`: NOC-specific architecture, setup and implementation notes.
- `README.md`: NOC setup and usage instructions.

Do not create empty folders or placeholder modules just to reproduce the tree. Use the relevant existing directories and create only files needed for the requested work. Do not move or rename existing files unless necessary and explained.

## 4. Architecture and data rules

- Keep the NOC frontend separate from ROGUARD frontend/backend code.
- Do not let the browser connect directly to PostgreSQL or Supabase using database credentials.
- The frontend must use the repository's existing API/client boundary when one exists.
- Never place secrets, service-role keys, database passwords, or private credentials in frontend code or public environment variables.
- Do not invent API routes, request payloads, database columns, topology fields, or role names beyond the confirmed project contract.
- Reuse existing topology types and API contracts. If they do not exist, identify the missing contract and use a clearly isolated temporary frontend adapter only if needed to complete the UI.
- If temporary mock data is necessary, keep it visibly identified as demo data and isolated from production API code. Never present mock login or mock topology operations as secure or persisted behavior.
- Do not silently swallow API errors. Show useful loading, empty, success and error states.
- Preserve topology identity, environment, scenario, version and status information whenever those fields exist in the current contract.
- Do not allow the UI to edit a published snapshot. Do not imply that a draft has been published merely because it was saved locally.
- Do not add graph analysis, detection logic, RF metrics, or srsRAN configuration generation to this NOC-06 frontend task.

## 5. NOC-06 frontend scope

Implement only the following user-visible pages and behavior for NOC-06.

### 5.1 Login page

Required UI:

- Username/email field.
- Password field.
- Login button.
- Clear validation for missing or invalid fields.
- A clear invalid-credentials message when authentication rejects the credentials.
- Role-aware navigation after a successful authenticated response:
  - **NOC Admin**
  - **Network Engineer**

Implementation rules:

- First reuse the authentication/session mechanism already present in the repository.
- Determine the user's role from the authenticated response/session; do not trust a role selected by the user in the browser.
- Keep role checks centralized in the app routing/navigation layer rather than scattering hard-coded checks across components.
- Show only navigation items and actions authorized for the confirmed role.
- Protect authenticated routes using the existing routing/authentication conventions.
- Never store plaintext passwords.
- If no real authentication service exists, do not pretend login is secure. Build the UI against a clearly named mock adapter only when necessary, and document that real authentication is not implemented.

### 5.2 Topology Management page

Required UI:

- Display the available topologies.
- Create a new topology.
- Open and edit existing **Draft** topologies.
- Display each topology's status:
  - Draft
  - Under Review
  - Published
- Search topologies.
- Filter topologies.

Implementation rules:

- Use the real topology API/data contract if it exists.
- Reuse the existing topology model and fields. Do not invent detailed LTE parameters or topology schemas in this page.
- Make the topology name and other confirmed identifying information easy to scan.
- Make status visually clear using restrained, accessible status indicators.
- Only Draft records should expose the edit action unless the existing approved workflow explicitly says otherwise.
- Under Review and Published records may be opened for viewing if supported, but must not be presented as editable drafts.
- The create action should start the existing topology-creation flow if one exists. If it does not, implement only the frontend entry point and clearly identify the missing next step; do not invent a complete editor or backend save behavior.
- Search and filters must work together and have a clear empty-results state.
- Include loading, error, empty and populated states.
- Keep the page usable on laptop, tablet and mobile widths.

Do not add approval, publish, reject, delete, duplicate, version-restore or audit workflows unless they are already part of the confirmed NOC-06 contract or separately requested.

## 6. UI and visual design direction

Build a modern, professional enterprise NOC interface. It should feel reliable and calm rather than flashy or crowded.

- Use a clean layout with clear page hierarchy and consistent spacing.
- Prefer a restrained palette: deep navy/slate for navigation and text, light neutral surfaces, and one controlled blue/teal accent.
- Use status colors consistently and ensure status is also communicated with text, not color alone.
- Use readable typography, clear labels, visible focus states and accessible contrast.
- Use consistent buttons, inputs, tables/cards, dialogs and status badges.
- Keep the topology list information-dense enough for operations work, but avoid unnecessary dashboard cards, decorative charts, gradients, excessive shadows or oversized headings.
- Provide responsive navigation and layouts.
- Include sensible hover, focus, disabled, loading and error states.
- Reuse the existing design system if the repository already has one. Do not add a UI dependency just for decoration.

## 7. Code quality and implementation practices

- Keep feature-specific code inside `frontend/src/features/`.
- Keep shared components inside `frontend/src/components/`.
- Keep app routing, providers and shell composition inside `frontend/src/app/`.
- Separate API access from presentation components.
- Use clear, descriptive names and small, cohesive components.
- Avoid giant page components, duplicated UI, unnecessary abstractions and premature generalization.
- Keep TypeScript types strict if the project uses TypeScript.
- Follow existing linting, formatting and naming conventions.
- Do not add dependencies unless necessary; explain why before adding one.
- Do not change unrelated features or files.
- Do not commit, push, or change branches unless explicitly asked.

## 8. Verification and handoff

After implementation:

1. Run the existing frontend lint, type-check, test and build commands that are available.
2. Do not invent successful test results. State exactly which commands ran and their actual outcomes.
3. Manually verify the login page, invalid-credentials state, role-aware navigation, topology list, create entry point, draft edit action, statuses, search and filters.
4. Check responsive behavior and keyboard accessibility.
5. Explain any behavior that remains mocked or blocked by a missing backend/API contract.
6. Summarize:
   - Files created or changed.
   - User-visible behavior implemented.
   - Existing project behavior preserved.
   - Commands executed and results.
   - Known limitations and next required integration.
7. Give one concrete example of the user flow from login to topology management.

## 9. Learning and communication

Explain unfamiliar terms briefly in plain English. Be direct and technically accurate. Distinguish clearly between:

- Implemented
- Tested
- Mocked/demo-only
- Blocked by a missing dependency or contract
- Planned/not implemented

Do not claim a feature is complete just because its page renders. The goal is a working, integrated and explainable NOC frontend that respects the wider ROGUARD architecture.
