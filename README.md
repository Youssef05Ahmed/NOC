# ROGUARD NOC frontend

This standalone, dependency-free NOC-07 frontend extends the NOC-06 demo. The checkout contains no backend, authentication service or topology API.

## Run locally

Requirements: Node.js 18 or newer.

```sh
cd frontend
npm run dev
```

Open `http://localhost:5173` while the dev server is running. To create and serve a static build instead:

```sh
npm run build
python3 -m http.server 4173 --directory dist
```

Open `http://localhost:4173`.

Optional checks:

```sh
npm test
npm run check
```


## Demo sign-in accounts

| Role | Username | Password |
|---|---|---|
| NOC Admin | `admin@roguard.test` | `NocDemo!2026` |
| Network Engineer | `engineer@roguard.test` | `NocDemo!2026` |

These are public demo credentials for local UI exploration only. The mock adapter is not authentication and must not be used to protect data or deployed as a production sign-in. The selected role comes from the mock adapter response; the login form has no role selector. The demo session stores only the username and role in tab-scoped session storage, never the password.

## NOC-07 frontend walkthrough

1. Sign in with either demo account. Both roles land on their own Topology management route. Use the sidebar to open the dashboard or any demo view.
2. Choose Create new topology on Topology management or Create topology on Dashboard. Enter a unique name, then choose Create and open editor. Use Open draft to switch between drawings. You can also rename an existing draft in Topology management and choose Open editor. Add an eNodeB, LTE Cell, or UE (User Equipment/mobile device) from Components. Select a cell to choose its visual group. Select a UE and choose one optional Serving LTE cell to draw a separate dashed connection; each UE has at most one serving cell in this local demo. UEs can also be labeled, moved, and removed independently. Apply saves your changes in this browser. Moving a node also saves its position. Select a line to inspect or remove its relationship. Removing a cell clears any UE connections to it.
3. Drag the grid to pan. Drag a node or focus it and use arrow keys to reposition it. Use Fit to recover the entire drawing. Check diagram reports drawing errors and repeated label warnings. Select an issue to inspect the affected shape.
4. In Change review, open Urban mobility testbed. Compare the paired sample drawings. Select a shape to inspect changed properties or enable All properties. Review and publication decisions are disabled in confirmation previews.
5. In Publication & versions, view Core network baseline and filter the sample history by version. Both consumers lack acknowledgements.

## Data boundaries and missing dependencies

- The demo starts with three sample topologies. New drafts start empty. Draft names and diagrams persist in localStorage by demo username on this browser and origin, including after logout. They are not secure or synchronized. Use fictional data only. Clearing site data removes local changes. Review and publication use separate, read-only sample diagrams.
- Drawing keys, labels, eNodeB group lines, UE serving-cell links and coordinates support UI interactions only. UE links are a frontend demo relationship and are not an established backend topology contract. Sample dates and version labels are illustrative. No LTE schema, component identities, field constraints, relationship rules, server-side layout persistence or validation contract is available.
- Real integration needs authentication and permission rules for each action, including self-review and rejection requirements. Both demo roles can inspect the same previews. No privileges to make service decisions are assumed.
- Connect topology identity and revision retrieval, draft creation, save, reopen and submission once contracts exist. The review view needs an authoritative submitted revision and its matching published baseline. The version view needs approved revision publication, current and historical immutable snapshots and metadata. The UI makes no write requests and never advances a lifecycle status.
- ROGUARD and srsRAN each need independent, version-specific acknowledgement evidence with a source and confirmation time. Neither sample publication nor an outgoing request establishes receipt or application.
