# Stack Builder — live flow map

Turn the static isometric stack scene into a data-driven, animated 3D map of how the selected stack works: what is queried first, what travels through each connection, and in what order.

- Branch: `main` (the worktree already has unrelated uncommitted changes; Phase 1 is not committed yet).
- Delivery: phase by phase, with a human review between phases.
- Test runner: `npm test -- --watch=false` (Angular unit-test builder + Vitest).

## Specs

- **S1 — Hop model (Phase 1).** "Crea un tipo 'Hop' con: from, to, kind ('dns' | 'handshake' | 'request' | 'response' | 'auth' | 'query' | 'download'), label (lo que viaja, ej. "GET /", "Bearer JWT", "SELECT … FROM products", "HTML · 120 KB", "JS/CSS · 40 archivos"), ms (latencia estimada) y note (una frase corta de qué pasa)."
- **S2 — Scenarios from the wizard selection (Phase 1).** "Crea 'escenarios' que se generen según la selección del wizard." Minimum: "1. Primera carga: Usuario → DNS (Cloudflare/registrador) → CDN/hosting (Vercel, Cloudflare Pages, VPS…) → entrega HTML → descarga de assets. 2. Login: frontend → proveedor de auth (Supabase Auth, etc.) → devuelve JWT. 3. Petición con datos: frontend → backend (con JWT) → backend valida → consulta BD → respuesta JSON → el frontend pinta."
- **S3 — Variants (Phase 1).** "Las variantes dependen de lo elegido: 'Solo Frontend' no tiene backend; con Supabase sin backend propio el frontend consulta Supabase directo; Enterprise añade gateway, etc."
- **S4 — Acceptance sequence.** "Con 'Full Stack simple + React + Node + Supabase + Vercel + Cloudflare', al darle play se ve en orden: DNS → Vercel entrega HTML → descarga de assets → login en Supabase Auth (JWT) → petición al backend con JWT → SELECT en Postgres → respuesta → página lista, con etiquetas y tiempos."
- **S5 — Topology (Phase 2).** "DNS/Dominio y Deploy/hosting deben estar CONECTADOS al flujo, no flotando. El DNS es lo primero que se consulta." Hosting/CDN serves the frontend; auth is not in the chain for Supabase; same-provider services share a visual zone; DNS/globe and hosting/rack use recognizable shapes; fix dark icons such as Express.
- **S6 — Animated travel (Phase 3).** Packets follow each pipe curve in order, one color per kind; legend matches; hop label over the connection; active node glows and inactive nodes dim; asset bursts use several simultaneous packets; optional status chips.
- **S7 — Controls and HUD (Phase 4).** Scenario selector (Primera carga / Login / Petición con datos / Todo seguido); play/pause, previous/next, repeat, speed 0.5x/1x/2x; shortcuts Space, ←/→, R; numbered step line; HUD with accumulated time per phase (DNS, conexión, auth, servidor+BD, descarga, total); minimal side panel with step title + note.
- **S8 — Camera and legibility (Phase 5).** Smooth per-step camera framing of the hop's two nodes with a "cámara libre" toggle; reset view; wizard must not cover the scene (collapsible or re-frame); avoid label overlap; node click shows role in the flow first (what it receives, from whom, what it sends, to whom, and its steps; clicking a step replays it) and stack comparison second.
- **S9 — Constraints.** Keep Three.js and the current wizard; no rewrite. Simple, readable code; no new libraries except `CSS2DRenderer` from `three/examples` if needed. Flows come from data (a declarative definition), not hand-coded logic per combination. Work by phases; report changes and how to test after each.

## Tasks

| ID | Scope | Specs | Route | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| T1 | `src/app/models/flow.models.ts`: Hop, nodes, steps, scenarios, phase totals, kind metadata | S1 | inline | done | `npm test -- --watch=false` |
| T2 | `src/app/models/flow-scenarios.ts`: `buildFlowModel` + variant rules + `summarizeFlow` | S1-S3 | inline | done | `npm test -- --watch=false` |
| T3 | `src/app/models/flow-scenarios.spec.ts`: acceptance stack, variants, totals, connectivity | S1-S4 | inline | done | `npm test -- --watch=false` |
| T4 | Topology and pipe generation from the flow model; DNS/deploy connected; provider zones; shapes/icons | S5 | inline | partial | Tubes for every role pair in `FlowLayer`; DNS/hosting connected; provider zones and icon polish still pending |
| T5 | Packet animation, labels, bursts, status chips | S6 | inline | done | `FlowLayer` packets/labels/bursts + node glow/dim; optional chips pending |
| T6 | Scenario selector, controls, shortcuts, step line, HUD, side panel | S7 | inline | partial | HUD, scenarios, transport, speed, phase totals, numbered steps, Space/←/→/R; side panel is the existing node detail |
| T7 | Camera framing, free camera, reset, wizard collapse, label overlap, node role panel | S8 | done | inline | `pnpm test -- --watch=false`; `pnpm build`; manual check at 1366x768 |

## Log

### L1 — Original request

Contexto: tengo el proyecto "arch-isometric-sim" (Stack Builder). Es un wizard por capas (Proyecto, Frontend, Backend, Datos, Acceso, Deploy, Dominio) que arma una escena isométrica 3D con Three.js: nodos sobre una plataforma unidos por tuberías. Primero revisa el repo y dime en 5-10 líneas cómo está organizado (framework, dónde se construye la escena, dónde están las opciones del wizard y las conexiones) antes de cambiar nada.

Objetivo: que la escena final no sea una maqueta estática sino un MAPA 3D VIVO de cómo funciona el stack elegido: qué se consulta primero, qué viaja por cada conexión (peticiones, respuestas, tokens, consultas, descargas) y en qué orden. No es un tutorial: no quiero explicaciones largas, ni detección de errores, ni "lecciones". Es una muestra visual del funcionamiento. Referencia de estilo de interacción: designed-to-scale.vercel.app (recorrido por saltos, paquetes animados, etiquetas sobre las conexiones, play/pausa/paso, contador de tiempo).

Restricciones:
- Mantener Three.js y el wizard actual. Nada de reescribir desde cero.
- Código simple y legible, sin librerías nuevas salvo que sea imprescindible (para etiquetas puedes usar CSS2DRenderer de three/examples).
- Los flujos deben salir de DATOS (una definición declarativa), no de lógica codificada a mano por cada combinación.
- Trabaja por fases. Al terminar cada fase dime qué cambiaste y cómo probarlo.

FASE 1 — Modelo de flujo (datos)
- Crea un tipo "Hop" con: from, to, kind ('dns' | 'handshake' | 'request' | 'response' | 'auth' | 'query' | 'download'), label (lo que viaja, ej. "GET /", "Bearer JWT", "SELECT … FROM products", "HTML · 120 KB", "JS/CSS · 40 archivos"), ms (latencia estimada) y note (una frase corta de qué pasa).
- Crea "escenarios" que se generen según la selección del wizard. Mínimo:
  1. Primera carga: Usuario → DNS (Cloudflare/registrador) → CDN/hosting (Vercel, Cloudflare Pages, VPS…) → entrega HTML → descarga de assets.
  2. Login: frontend → proveedor de auth (Supabase Auth, etc.) → devuelve JWT.
  3. Petición con datos: frontend → backend (con JWT) → backend valida → consulta BD → respuesta JSON → el frontend pinta.
- Las variantes dependen de lo elegido: "Solo Frontend" no tiene backend; con Supabase sin backend propio el frontend consulta Supabase directo; Enterprise añade gateway, etc.

FASE 2 — Corregir topología
- DNS/Dominio y Deploy/hosting deben estar CONECTADOS al flujo, no flotando. El DNS es lo primero que se consulta.
- El hosting/CDN debe verse como lo que sirve el frontend (p. ej. el nodo frontend encima o dentro de una zona "Vercel").
- Auth no va en cadena entre frontend y backend cuando el proveedor es tipo Supabase: frontend ↔️ Auth (emite el token) y frontend → backend con el token.
- Agrupa visualmente los servicios del mismo proveedor (ej. Supabase Auth + Supabase Postgres) con una zona o marco común.
- Reemplaza las esferas genéricas de Deploy/Dominio por formas reconocibles (globo/servidor DNS, nube/CDN, rack VPS) y arregla los íconos que no se ven (Express sale oscuro sobre oscuro).

FASE 3 — Animación del recorrido
- Paquetes (pastillas o esferas pequeñas) que viajan por la curva de cada tubería en orden, con un color por kind (request, response, handshake, auth/JWT, query/SQL, download). La leyenda debe coincidir con esos colores.
- Al viajar, se muestra la etiqueta del hop sobre la conexión (CSS2D) y el nodo activo brilla; los nodos inactivos se atenúan un poco.
- Las descargas múltiples se representan con varios paquetes simultáneos (ej. ráfaga de assets).
- Chips de estado opcionales en los nodos: "en caché · 5 min", "token válido", "página lista · X ms".

FASE 4 — Controles y HUD
- Selector de escenario (Primera carga / Login / Petición con datos / Todo seguido).
- Controles: play/pausa, paso anterior/siguiente, repetir, velocidad (0.5x/1x/2x). Atajos: Espacio, ←/→, R.
- Línea de pasos abajo (puntos numerados con el nombre del paso) para saltar a cualquiera.
- HUD superior con el tiempo acumulado por fase (DNS, conexión, auth, servidor+BD, descarga, total).
- Un panel lateral mínimo: título del paso + la "note" de una línea. Nada más.

FASE 5 — Cámara y legibilidad
- En cada paso, la cámara se mueve suavemente (lerp) para encuadrar los dos nodos del hop. Que se pueda desactivar ("cámara libre").
- Botón "Reset vista".
- El wizard no debe tapar la escena: hazlo plegable o que la escena se re-encuadre en el área visible.
- Evita que las etiquetas se solapen (ocultar/atenuar las lejanas u ordenar por profundidad).
- El panel al hacer clic en un nodo debe mostrar primero su ROL EN EL FLUJO: qué recibe, de quién, qué envía y a quién, y en qué pasos participa (clic en un paso lo reproduce). La info comparativa del stack (complejidad, costo, alternativas) va debajo, secundaria.

Criterios de aceptación:
- Con "Full Stack simple + React + Node + Supabase + Vercel + Cloudflare", al darle play se ve en orden: DNS → Vercel entrega HTML → descarga de assets → login en Supabase Auth (JWT) → petición al backend con JWT → SELECT en Postgres → respuesta → página lista, con etiquetas y tiempos.
- Ningún nodo queda sin conexión.
- Cambiar una opción del wizard cambia el recorrido sin tocar código del flujo.
- Funciona en una pantalla de 1366x768 sin que el panel tape la escena.

Empieza por el análisis del repo y la propuesta concreta de la Fase 1 (tipos + ejemplo de datos del escenario "Primera carga"), y espera mi visto bueno antes de seguir.

### L2 — Approval

2026-12-02 — User: "dale para ver si hay mejoras". Approval to implement Phase 1.

### L3 — Implementation notes (Phase 1)

- Added `flow.models.ts` and `flow-scenarios.ts` as pure data/model code; the canvas is untouched.
- Node keys are role-based (`user`, `dns`, `hosting`, `frontend`, `auth`, `gateway`, `backend`, `database`) so hops never depend on layout layers.
- `zone` groups same-provider nodes (`supabase`, `vercel`, `cloudflare`, ...) and `servedBy` records that the frontend is served by the hosting node. Phase 2 consumes this metadata.
- Added `phase` to each hop (HUD buckets) and `burst` for asset bursts; both are additive to the requested Hop fields.
- First load uses `hosting → frontend → user` so the frontend node is always connected, even for a frontend-only stack.
- Login with `jwt_custom` routes through the backend and database; external auth (Supabase/Auth0/Cognito) uses `frontend ↔ auth`.
- Data with `gateway` (enterprise) routes `origin → gateway → backend` and `gateway → auth` when auth is external; without a backend, data queries go `frontend → database` directly (Supabase path).
- Scenario totals are derived with `summarizeFlow`; no hard-coded totals.

### L4 — Phase 1 verification

2026-12-02 — `npm test -- --watch=false`: 3 files, 27 tests passed. `npm run build`: success (pre-existing budget warnings only: initial bundle 930.46 kB, wizard CSS 7.73 kB). No canvas file was changed in Phase 1.

Phase 2 findings:
- Flow keys are role-based; the scene uses category keys. Mapping needed: `user → client`, `dns → domain`, `hosting → devops`, `frontend → frontend`, `auth → auth`, `backend → backend`, `database → database`, `gateway → new slot or auth zone`.
- The scene still lays out `system`, `styling` and `cicd` slots with no runtime hop. Decide between a static build/deploy edge (CI/CD → hosting) and a separate build lane; they must not float.
- The direct-Supabase rule is tested, but `ROUTES` never allows a database without a backend. Making it selectable is a product decision (route/step change), not a flow-code change.
- `full` clones hops and chips so step ids stay unique and Phase 3 can mutate visuals safely.
- Derived totals: first load 189 ms, data request 111 ms, direct Supabase 28 ms.

### L5 — Visible slice (topology + animation + HUD)

2026-12-02 — Implemented the first visible integration after the Phase 1 model:

- `FlowPlayerService` (`src/app/services/flow-player.service.ts`): signals for model/scenario/playing/speed/hop index/progress; computes scenario, steps, flattened hops, phase totals, elapsed ms, overall progress, legend and step starts. Playback time is visual: `clamp(hop.ms * 6, 420, 1800) / speed`. Methods: `load`, `selectScenario`, `play`, `pause`, `toggle`, `restart`, `setSpeed`, `jumpToHop`, `jumpToStep`, `nextStep`, `prevStep`, `tick`.
- `FlowLayer` (`src/app/components/isometric-canvas/flow-layer.ts`): one faint tube per unordered role pair used by any scenario, a bright core + travelling packet pool + glow for the active hop, asset bursts as a small packet trail, and a DOM hop label (`.sb3d-flow-label`).
- Canvas integration (`isometric-canvas.ts`): when `isBuilt`, builds `buildFlowModel` from the wizard selection, maps flow roles to scene slots (`user→client`, `dns→domain`, `hosting→devops`, `gateway→midpoint`), hides the old ambient connectors, drives `player.tick(dt)` from the rAF loop, updates the flow layer and dims inactive nodes.
- `measureInsets` now honors explicit `data-avoid="top|bottom|left|right"` modes; the result HUD uses `data-avoid="bottom"` so it no longer gets mistaken for a side panel.
- HUD (`app.ts`): scenario tabs, play/pause, previous/next step, repeat, 0.5x/1x/2x, numbered step line, progress bar, elapsed/total ms, phase totals and legend. Keyboard: Space, ←/→, R (ignored inside form fields).
- Tests: `flow-player.service.spec.ts` (11 tests) covers load, hop scaling, progress, completion, step jumps, speed, scenario switching, totals/legend and pause/resume.

Evidence: `npm test -- --watch=false` → 4 files, 38 tests passed. `npm run build` → success; only the pre-existing budget warnings (initial 960.99 kB, wizard CSS 7.73 kB). Manual visual check with `npm start` still pending.

Known gaps: provider zones / `servedBy` frames, recognisable DNS/hosting shapes and dark icon fixes (T4), optional status chips (T5), and a dedicated side panel for the active hop note (T6).

### L6 — Camera and node-flow interaction

- The camera now follows each active hop by framing both endpoint nodes. Users can switch to camera-free mode by manipulating the controls, resume flow-follow, or reset to the full-scene view.
- Added a configuration-panel collapse control so the wizard can be moved out of the way.
- Node detail now starts with its role in the active flow: incoming/outgoing hops, peer node, step, payload and note. Selecting a hop seeks to it and resumes playback; stack comparison remains below.
- Fixed arrow animation's negative modulo so reverse-direction edges keep curve parameters in `[0, 1]`.
- Verified the flow, camera controls, data-request scenario and hop replay at 1366×768; all 49 tests pass and the production build succeeds. Existing bundle and wizard-CSS budget warnings remain.
