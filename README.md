# Stack Builder

Interactive tool that builds a software architecture step by step and renders it as an isometric 3D factory with Three.js.

Pick a project type, then a stack (frontend, backend, data, auth, deploy, domain, CI/CD). Every choice updates the 3D scene in real time: pieces appear on their layer, animated connectors show the protocols between them, and a detail panel explains each decision.

## Stack

- Angular 22, standalone components, signals and `OnPush` change detection.
- Three.js (`OrbitControls`, `RoomEnvironment`, `MeshPhysicalMaterial`).
- Tailwind CSS 3 plus component-scoped CSS for the wizard.
- Vitest through the Angular unit-test builder.

## How it works

```
architecture.models.ts        Static catalog: steps, options, routes, affinities, layers
        │
        ▼
ArchitectureStateService      Single source of truth (signals)
        │
        ├── ArchitectureWizard    Writes the selection, shows recommendations
        ├── IsometricCanvas       Reads state and renders the 3D scene
        └── PieceDetail           Reads the selected piece and its rationale
```

- `ROUTES` defines one wizard flow per project type; each step maps to option ids.
- `affinities` score how well an option fits the current context (`route` plus previous choices). The strongest unique match is recommended and preselected.
- `ArchitectureStateService` owns navigation (`next`, `back`, `goToStep`, `reset`), the furthest reached step and the "built" flag. The wizard never mutates navigation state directly.
- `IsometricCanvasComponent` lays out one slot per step, builds a piece per option (`piece-models.ts`), draws protocol connectors (`connectors.ts`) and keeps the scene framed inside the free area left by the UI panels.

There is no backend, routing or persistence: the catalog is static and all state lives in memory.

## Project structure

```
src/app/
├── app.ts                     Shell: wizard vs. result view, detail panel, 3D canvas
├── models/architecture.models.ts   Catalog, routes, layers and affinity scoring
├── services/
│   ├── architecture-state.service.ts   Wizard state and recommendations
│   └── piece-detail.service.ts         Open/closed piece detail
└── components/
    ├── architecture-wizard/    Stepper, options, keyboard support
    ├── isometric-canvas/       Three.js scene, piece models, connectors
    └── piece-detail/           Detail panel for a chosen piece
```

## Development

```bash
pnpm install
pnpm start        # dev server on http://localhost:4200
pnpm build        # production build in dist/
pnpm test         # Vitest unit tests
pnpm icons:check  # audit every icon URL used by the catalog
```

## Tests

The suite covers the state machine (recommendations, navigation limits, build/reset) and the wizard's integration with it (preselection, recommendation badge, stepper limits).

`pnpm icons:check` expands the catalog's `icon()` calls with the pinned devicon version, collects the literal icon URLs and fails if any of them stops responding. Run it after editing the catalog or bumping `DEVICON_VERSION`.

`ng build` reports bundle-size warnings because Three.js is intentionally part of the initial bundle; they do not fail the build.
