import {
  ArchitectureSelection,
  OPTION_CATALOG,
  ProjectTypeId,
  StepCategory
} from './architecture.models';
import {
  FlowChip,
  FlowModel,
  FlowNode,
  FlowPhaseTotals,
  FlowScenario,
  FlowStep,
  Hop
} from './flow.models';

export interface FlowInput {
  routeId: ProjectTypeId;
  selection: ArchitectureSelection;
  categories: readonly StepCategory[];
}

/* ───────────────────────── Rules ───────────────────────── */

const EXTERNAL_AUTH = new Set([
  'supabase_auth', 'auth0', 'cognito', 'keycloak', 'firebase_auth', 'clerk', 'oauth2'
]);
const EDGE_HOSTING = new Set(['vercel', 'netlify', 'cloudflare_pages', 'static_pages']);

const ZONE_BY_OPTION: Record<string, string> = {
  cloudflare_dns: 'cloudflare',
  cloudflare_pages: 'cloudflare',
  hostinger_domains: 'hostinger',
  hostinger_vps: 'hostinger',
  route53: 'aws',
  aws_ecs: 'aws',
  cognito: 'aws',
  aws: 'aws',
  dynamodb: 'aws',
  azure: 'azure',
  gcp: 'gcp',
  firebase_firestore: 'firebase',
  firebase_auth: 'firebase',
  vercel: 'vercel',
  netlify: 'netlify',
  static_pages: 'github',
  railway: 'railway',
  render: 'render',
  fly_io: 'fly',
  heroku: 'heroku',
  digitalocean: 'digitalocean',
  openshift: 'openshift',
  kubernetes_containers: 'kubernetes',
  coolify: 'coolify',
  docker_compose: 'vps',
  docker_k8s: 'kubernetes',
  supabase_auth: 'supabase',
  supabase_postgres: 'supabase',
  postgres_managed: 'postgres',
  mysql: 'mysql',
  planetscale: 'planetscale',
  mongodb: 'mongodb',
  keycloak: 'keycloak',
  clerk: 'clerk',
  auth0: 'auth0',
  registrar: 'registrar'
};

const SHORT_LABEL: Record<string, string> = {
  cloudflare_dns: 'Cloudflare DNS',
  hostinger_domains: 'Hostinger DNS',
  route53: 'Route 53',
  registrar: 'Registrador',
  vercel: 'Vercel Edge',
  netlify: 'Netlify Edge',
  cloudflare_pages: 'Cloudflare Pages',
  static_pages: 'GitHub Pages',
  railway: 'Railway',
  render: 'Render',
  fly_io: 'Fly.io',
  heroku: 'Heroku',
  digitalocean: 'DigitalOcean',
  openshift: 'OpenShift',
  aws: 'AWS',
  azure: 'Azure',
  gcp: 'Google Cloud',
  coolify: 'Coolify',
  hostinger_vps: 'VPS Hostinger',
  docker_compose: 'Docker Compose',
  docker_k8s: 'Kubernetes',
  kubernetes_containers: 'Kubernetes',
  aws_ecs: 'AWS ECS',
  react: 'React SPA',
  nextjs: 'Next.js',
  vue: 'Vue SPA',
  nuxt: 'Nuxt',
  angular: 'Angular SPA',
  svelte: 'SvelteKit',
  astro: 'Astro',
  htmx: 'HTMX',
  html_css_js: 'HTML/CSS/JS',
  react_native: 'React Native',
  flutter: 'Flutter',
  ionic: 'Ionic',
  dotnet_maui: '.NET MAUI',
  pwa: 'PWA',
  swift_xcode: 'Swift / Xcode',
  objectivec_xcode: 'Objective-C / Xcode',
  kotlin_android: 'Kotlin / Android',
  java_android: 'Java / Android',
  express: 'Express API',
  nestjs: 'NestJS API',
  fastapi: 'FastAPI',
  django: 'Django',
  laravel: 'Laravel',
  spring_boot: 'Spring Boot',
  rails: 'Rails',
  aspnet: 'ASP.NET Core',
  supabase_auth: 'Supabase Auth',
  auth0: 'Auth0 / Clerk',
  cognito: 'AWS Cognito',
  keycloak: 'Keycloak',
  firebase_auth: 'Firebase Auth',
  clerk: 'Clerk',
  supabase_postgres: 'Supabase Postgres',
  postgres_managed: 'PostgreSQL',
  mysql: 'MySQL',
  mongodb: 'MongoDB',
  firebase_firestore: 'Firestore',
  dynamodb: 'DynamoDB'
};

const DNS_RECORD: Record<string, string> = {
  vercel: 'A · 76.76.21.21',
  netlify: 'A · 75.2.60.5',
  cloudflare_pages: 'CNAME · *.pages.dev',
  static_pages: 'CNAME · *.github.io',
  railway: 'CNAME · *.up.railway.app',
  render: 'CNAME · *.onrender.com',
  fly_io: 'CNAME · *.fly.dev',
  heroku: 'CNAME · *.herokuapp.com',
  digitalocean: 'A · IP del droplet',
  openshift: 'CNAME · ruta de OpenShift',
  aws: 'A · IP o ALB de AWS',
  azure: 'CNAME · *.azurewebsites.net',
  gcp: 'A · IP de Google Cloud',
  coolify: 'A · IP del VPS',
  hostinger_vps: 'A · IP del VPS',
  docker_compose: 'A · IP del VPS',
  docker_k8s: 'A · IP del balanceador',
  aws_ecs: 'CNAME · ALB de AWS'
};

const DEFAULT_DOMAIN = 'stack.midominio.com';

const labelOf = (optionId: string): string =>
  SHORT_LABEL[optionId] ?? OPTION_CATALOG[optionId]?.name ?? optionId;

const zoneOf = (optionId: string): string | undefined => ZONE_BY_OPTION[optionId];

/* ───────────────────────── Helpers ───────────────────────── */

interface FlowContext {
  nodes: Map<string, FlowNode>;
  hostingId: string;
  authId: string;
  databaseId: string;
}

const step = (
  id: string,
  title: string,
  caption: string,
  hops: Hop[],
  chips?: FlowChip[]
): FlowStep => ({ id, title, caption, hops, chips });

const sumMs = (steps: readonly FlowStep[]): number =>
  steps.reduce(
    (total, current) =>
      total + current.hops.reduce((stepTotal, hop) => stepTotal + hop.ms, 0),
    0
  );

const appendChip = (steps: FlowStep[], chip: FlowChip): void => {
  const last = steps[steps.length - 1];
  if (!last) return;
  last.chips = [...(last.chips ?? []), chip];
};

const requestRoute = (ctx: FlowContext, from: string, to: string, label: string, baseMs = 40): Hop[] => {
  const relays = ['cdn', 'edge', 'load_balancer'].filter(key => ctx.nodes.has(key));
  const path = [from, ...relays, to];
  return path.slice(1).map((next, index) => ({
    from: path[index],
    to: next,
    kind: 'request',
    label: index === 0 ? label : `forward · ${label}`,
    ms: relays.length ? 8 : baseMs,
    note: relays.length
      ? `${ctx.nodes.get(path[index])?.label} deriva la petición a ${ctx.nodes.get(next)?.label}.`
      : 'El frontend pide datos con el JWT de la sesión.',
    phase: 'server'
  }));
};

const responseRoute = (ctx: FlowContext, from: string, to: string, label: string): Hop[] => {
  const relays = ['load_balancer', 'edge', 'cdn'].filter(key => ctx.nodes.has(key));
  const path = [from, ...relays, to];
  return path.slice(1).map((next, index) => ({
    from: path[index],
    to: next,
    kind: 'response',
    label: index === 0 ? label : `response · ${label}`,
    ms: relays.length ? 7 : 38,
    note: relays.length
      ? `${ctx.nodes.get(path[index])?.label} entrega la respuesta a ${ctx.nodes.get(next)?.label}.`
      : 'El frontend pinta la lista con los datos recibidos.',
    phase: 'server'
  }));
};

/* ───────────────────────── First load ───────────────────────── */

function firstLoadSteps(ctx: FlowContext): FlowStep[] {
  const dns = ctx.nodes.get('dns');
  const hosting = ctx.nodes.get('hosting');
  const frontend = ctx.nodes.get('frontend');
  const backend = ctx.nodes.get('backend');
  const origin = hosting ?? backend ?? frontend;
  const steps: FlowStep[] = [];

  if (dns) {
    steps.push(
      step('dns-query', 'Consulta DNS', 'El navegador pregunta dónde vive el sitio.', [
        {
          from: 'user',
          to: 'dns',
          kind: 'dns',
          label: DEFAULT_DOMAIN,
          ms: 18,
          note: 'El navegador pregunta dónde vive el sitio.',
          phase: 'dns'
        }
      ])
    );
  }

  if (dns && origin) {
    const record = hosting
      ? DNS_RECORD[ctx.hostingId] ?? `A · IP de ${hosting.label}`
      : `A · IP de ${origin.label}`;

    steps.push(
      step('dns-resolve', 'Resolución DNS', `${dns.label} apunta al destino del sitio.`, [
        {
          from: 'dns',
          to: origin.key,
          kind: 'dns',
          label: record,
          ms: 6,
          note: `${dns.label} responde con la dirección de ${origin.label}.`,
          phase: 'dns'
        }
      ])
    );
  }

  if (!origin) return steps;

  steps.push(
    step('tls', 'Conexión segura', 'Se abre un canal cifrado con el destino.', [
      {
        from: 'user',
        to: origin.key,
        kind: 'handshake',
        label: 'TLS 1.3 · handshake',
        ms: 35,
        note: `Se abre un canal cifrado con ${origin.label}.`,
        phase: 'connection'
      }
    ])
  );

  if (frontend) {
    const hops: Hop[] = [];
    if (hosting) {
      hops.push({
        from: 'hosting',
        to: 'frontend',
        kind: 'response',
        label: 'App servida',
        ms: 5,
        note: `${hosting.label} sirve la app desde el edge.`,
        phase: 'server'
      });
    }
    hops.push({
      from: 'frontend',
      to: 'user',
      kind: 'response',
      label: 'HTML · 120 KB',
      ms: 45,
      note: 'El navegador recibe el documento.',
      phase: 'server'
    });

    const cacheChips: FlowChip[] = hosting
      ? [
          {
            node: 'hosting',
            text: EDGE_HOSTING.has(ctx.hostingId) ? 'en caché · 5 min' : 'servidor activo'
          }
        ]
      : [];

    steps.push(
      step('html', 'Entrega del HTML', 'El hosting entrega la app al navegador.', hops, cacheChips)
    );

    steps.push(
      step('assets-request', 'Petición de assets', 'El navegador pide JS y CSS.', [
        {
          from: 'user',
          to: 'frontend',
          kind: 'request',
          label: 'GET /assets/*',
          ms: 20,
          note: 'El navegador pide JS y CSS.',
          phase: 'download',
          burst: 6
        }
      ])
    );

    steps.push(
      step('assets-download', 'Descarga de assets', 'Los assets llegan en paralelo.', [
        {
          from: 'frontend',
          to: 'user',
          kind: 'download',
          label: 'JS/CSS · 40 archivos',
          ms: 60,
          note: 'Los assets llegan en paralelo desde el edge.',
          phase: 'download',
          burst: 6
        }
      ])
    );
  } else if (backend) {
    steps.push(
      step('health', 'Primer request', 'El cliente comprueba que la API responde.', [
        {
          from: 'user',
          to: 'backend',
          kind: 'request',
          label: 'GET /health',
          ms: 25,
          note: 'El cliente pide el estado de la API.',
          phase: 'server'
        },
        {
          from: 'backend',
          to: 'user',
          kind: 'response',
          label: '200 OK · JSON',
          ms: 30,
          note: 'La API confirma que está lista.',
          phase: 'server'
        }
      ])
    );
  }

  appendChip(steps, {
    node: frontend?.key ?? origin.key,
    text: `página lista · ${sumMs(steps)} ms`
  });

  return steps;
}

/* ───────────────────────── Login ───────────────────────── */

interface AuthRecipe {
  request: string;
  requestMs: number;
  requestNote: string;
  token: string;
  tokenMs: number;
  tokenNote: string;
}

const SUPABASE_AUTH_RECIPE: AuthRecipe = {
  request: 'POST /auth/v1/token · password',
  requestMs: 90,
  requestNote: 'Supabase Auth valida las credenciales.',
  token: 'JWT · exp 1 h',
  tokenMs: 12,
  tokenNote: 'Vuelve un token firmado y se guarda en la sesión.'
};

const AUTH_RECIPES: Record<string, AuthRecipe> = {
  supabase_auth: SUPABASE_AUTH_RECIPE,
  auth0: {
    request: 'GET /authorize?… · OAuth',
    requestMs: 80,
    requestNote: 'El navegador redirige al proveedor de identidad.',
    token: 'JWT · id_token',
    tokenMs: 15,
    tokenNote: 'El proveedor devuelve el token de sesión.'
  },
  cognito: {
    request: 'POST /oauth2/token · password',
    requestMs: 95,
    requestNote: 'Cognito valida las credenciales del usuario.',
    token: 'JWT · access token',
    tokenMs: 14,
    tokenNote: 'Cognito emite el token de acceso.'
  }
};

function loginSteps(ctx: FlowContext): FlowStep[] {
  const frontend = ctx.nodes.get('frontend');
  const auth = ctx.nodes.get('auth');
  const backend = ctx.nodes.get('backend');
  const database = ctx.nodes.get('database');
  const originKey = frontend?.key ?? 'user';
  const steps: FlowStep[] = [];

  if (auth) {
    const recipe = AUTH_RECIPES[ctx.authId] ?? SUPABASE_AUTH_RECIPE;

    steps.push(
      step('login-request', 'Login', recipe.requestNote, [
        {
          from: originKey,
          to: 'auth',
          kind: 'request',
          label: recipe.request,
          ms: recipe.requestMs,
          note: recipe.requestNote,
          phase: 'auth'
        }
      ])
    );

    steps.push(
      step(
        'login-token',
        'Token emitido',
        recipe.tokenNote,
        [
          {
            from: 'auth',
            to: originKey,
            kind: 'auth',
            label: recipe.token,
            ms: recipe.tokenMs,
            note: recipe.tokenNote,
            phase: 'auth'
          }
        ],
        [{ node: 'auth', text: 'token válido · 1 h' }]
      )
    );

    return steps;
  }

  if (ctx.authId !== 'jwt_custom' || !backend) return steps;

  steps.push(
    step('login-request', 'Login', 'La API valida las credenciales.', [
      {
        from: originKey,
        to: 'backend',
        kind: 'request',
        label: 'POST /auth/login · password',
        ms: 80,
        note: 'La API valida las credenciales.',
        phase: 'auth'
      }
    ])
  );

  if (database) {
    steps.push(
      step('login-lookup', 'Búsqueda del usuario', 'La API busca el usuario en la base.', [
        {
          from: 'backend',
          to: 'database',
          kind: 'query',
          label: 'SELECT id, password_hash FROM users WHERE email = $1',
          ms: 12,
          note: 'La API busca el usuario por email.',
          phase: 'auth'
        },
        {
          from: 'database',
          to: 'backend',
          kind: 'response',
          label: '1 fila · hash',
          ms: 6,
          note: 'La base devuelve las credenciales guardadas.',
          phase: 'auth'
        }
      ])
    );
  }

  steps.push(
    step(
      'login-token',
      'Token firmado',
      'La API firma un JWT para la sesión.',
      [
        {
          from: 'backend',
          to: originKey,
          kind: 'auth',
          label: 'JWT · exp 15 min',
          ms: 20,
          note: 'La API firma un JWT para la sesión.',
          phase: 'auth'
        }
      ],
      [{ node: 'backend', text: 'token firmado · 15 min' }]
    )
  );

    return steps;
  }

  /* ───────────────────────── Signup ───────────────────────── */

  function signupSteps(ctx: FlowContext): FlowStep[] {
    const frontend = ctx.nodes.get('frontend');
    const auth = ctx.nodes.get('auth');
    const backend = ctx.nodes.get('backend');
    const database = ctx.nodes.get('database');
    const originKey = frontend?.key ?? 'user';
    const steps: FlowStep[] = [];

    if (auth) {
      const recipe = AUTH_RECIPES[ctx.authId] ?? SUPABASE_AUTH_RECIPE;

      steps.push(
        step('signup-request', 'Registro', 'El usuario crea su cuenta.', [
          {
            from: originKey,
            to: 'auth',
            kind: 'request',
            label: recipe.request.replace('password', 'email · password'),
            ms: recipe.requestMs + 20,
            note: 'El proveedor de auth registra al usuario.',
            phase: 'auth'
          }
        ])
      );

      steps.push(
        step(
          'signup-token',
          'Token emitido',
          'El proveedor devuelve sesión tras registro.',
          [
            {
              from: 'auth',
              to: originKey,
              kind: 'auth',
              label: recipe.token,
              ms: recipe.tokenMs,
              note: 'Token de sesión para el usuario recién creado.',
              phase: 'auth'
            }
          ],
          [{ node: 'auth', text: 'cuenta creada · token 1 h' }]
        )
      );

      return steps;
    }

    if (ctx.authId !== 'jwt_custom' || !backend) return steps;

    steps.push(
      step('signup-request', 'Registro', 'La API crea el usuario.', [
        {
          from: originKey,
          to: 'backend',
          kind: 'request',
          label: 'POST /auth/register · email · password',
          ms: 90,
          note: 'La API hashea la contraseña y guarda el usuario.',
          phase: 'auth'
        }
      ])
    );

    if (database) {
      steps.push(
        step('signup-db', 'Guarda usuario', 'La API escribe en la base.', [
          {
            from: 'backend',
            to: 'database',
            kind: 'query',
            label: 'INSERT INTO users (email, hash) VALUES (?, ?)',
            ms: 18,
            note: 'La base persiste el nuevo usuario.',
            phase: 'server'
          },
          {
            from: 'database',
            to: 'backend',
            kind: 'response',
            label: 'OK · 1 fila',
            ms: 6,
            note: 'Usuario guardado.',
            phase: 'server'
          }
        ])
      );
    }

    if (backend) {
      steps.push(
        step('signup-token', 'Token emitido', 'La API firma el JWT.', [
          {
            from: 'backend',
            to: originKey,
            kind: 'auth',
            label: 'JWT · exp 1 h',
            ms: 8,
            note: 'Token listo para usar.',
            phase: 'auth'
          }
        ])
      );
    }

    return steps;
  }

  /* ───────────────────────── Data ───────────────────────── */

  function dataSteps(ctx: FlowContext): FlowStep[] {
  const frontend = ctx.nodes.get('frontend');
  const auth = ctx.nodes.get('auth');
  const gateway = ctx.nodes.get('gateway');
  const backend = ctx.nodes.get('backend');
  const database = ctx.nodes.get('database');
  const cache = ctx.nodes.get('cache');
  const sessions = ctx.nodes.get('sessions');
  const objects = ctx.nodes.get('objects');
  const originKey = frontend?.key ?? 'user';
  const steps: FlowStep[] = [];

  if (!backend && !database) return steps;

  if (!backend && database) {
    const direct = ctx.databaseId === 'supabase_postgres';
    steps.push(
      step('data-direct', 'Consulta directa', 'La app consulta los datos con su token.', [
        {
          from: originKey,
          to: 'database',
          kind: 'query',
          label: direct
            ? 'GET /rest/v1/products · Bearer JWT'
            : 'GET /api/products · Bearer JWT',
          ms: 18,
          note: direct
            ? 'El frontend consulta Supabase directo con su JWT y RLS.'
            : 'La app consulta los datos directamente con su token.',
          phase: 'server'
        },
        {
          from: 'database',
          to: originKey,
          kind: 'response',
          label: '28 filas · 6 KB',
          ms: 10,
          note: 'La base responde solo con las filas permitidas.',
          phase: 'server'
        }
      ])
    );
    appendChip(steps, { node: originKey, text: `datos listos · ${sumMs(steps)} ms` });
    return steps;
  }

  if (gateway) {
    steps.push(
      step('data-request', 'Petición al gateway', 'El gateway recibe la petición con el token.', [
        {
          from: originKey,
          to: 'gateway',
          kind: 'request',
          label: 'GET /api/products · Bearer JWT',
          ms: 15,
          note: 'El gateway recibe la petición con el token.',
          phase: 'server'
        }
      ])
    );

    if (auth) {
      steps.push(
        step('data-verify', 'Validación del token', 'El gateway valida el token con el proveedor.', [
          {
            from: 'gateway',
            to: 'auth',
            kind: 'auth',
            label: 'verify JWT',
            ms: 6,
            note: 'El gateway consulta el token al proveedor.',
            phase: 'auth'
          },
          {
            from: 'auth',
            to: 'gateway',
            kind: 'auth',
            label: 'válido · exp 42 min',
            ms: 4,
            note: 'El proveedor confirma que el token sigue vigente.',
            phase: 'auth'
          }
        ])
      );
    }

    steps.push(
      step('data-forward', 'Paso al backend', 'El gateway reenvía la petición autenticada.', [
        {
          from: 'gateway',
          to: 'backend',
          kind: 'request',
          label: 'GET /api/products · X-User-Id',
          ms: 8,
          note: 'El gateway reenvía la petición autenticada.',
          phase: 'server'
        }
      ])
    );
  } else {
    steps.push(
      step('data-request', 'Petición con datos', 'El frontend pide datos con el JWT.', [
        {
          from: originKey,
          to: 'backend',
          kind: 'request',
          label: 'GET /api/products · Bearer JWT',
          ms: 40,
          note:
            ctx.authId === 'jwt_custom'
              ? 'El backend valida el JWT que firmó en el login.'
              : 'El frontend pide datos con el JWT de la sesión.',
          phase: 'server'
        }
      ])
    );

    if (auth) {
      steps.push(
        step('data-verify', 'Validación del token', 'El backend valida el token con el proveedor.', [
          {
            from: 'backend',
            to: 'auth',
            kind: 'auth',
            label: 'verify JWT',
            ms: 6,
            note: 'El backend consulta el token al proveedor.',
            phase: 'auth'
          },
          {
            from: 'auth',
            to: 'backend',
            kind: 'auth',
            label: 'válido · exp 42 min',
            ms: 4,
            note: 'El proveedor confirma que el token sigue vigente.',
            phase: 'auth'
          }
        ])
      );
    }
  }

  if (database) {
    if (sessions && backend) {
      steps.push(
        step('session-check', 'Consultar sesión compartida', 'La API valida el estado de sesión compartido entre réplicas.', [
          {
            from: 'backend',
            to: 'sessions',
            kind: 'query',
            label: 'GET session · user:42',
            ms: 4,
            note: `La API consulta ${sessions.label} para recuperar el estado compartido.`,
            phase: 'auth'
          },
          {
            from: 'sessions',
            to: 'backend',
            kind: 'response',
            label: 'sesión válida · TTL 30 min',
            ms: 3,
            note: 'El estado de sesión vuelve a la instancia que atiende la petición.',
            phase: 'auth'
          }
        ])
      );
    }

    if (cache && backend) {
      steps.push(
        step('data-cache-check', 'Buscar en caché', `${cache.label} comprueba si ya tiene el resultado.`, [
          {
            from: 'backend',
            to: 'cache',
            kind: 'query',
            label: 'GET products:page:1',
            ms: 3,
            note: 'La API consulta primero el dato caliente antes de ir a la base.',
            phase: 'server'
          },
          {
            from: 'cache',
            to: 'backend',
            kind: 'response',
            label: 'MISS · consultar origen',
            ms: 2,
            note: cache.label.includes('Bloom')
              ? 'El filtro indica que el dato podría existir; se confirma consultando el origen.'
              : 'No hay una copia vigente; la API continúa hacia la base.',
            phase: 'server'
          }
        ])
      );
    }

    steps.push(
      step('data-query', 'Consulta a la base', 'El backend consulta los productos.', [
        {
          from: 'backend',
          to: 'database',
          kind: 'query',
          label: 'SELECT id, name, price FROM products',
          ms: 14,
          note: 'El backend consulta los productos.',
          phase: 'server'
        },
        {
          from: 'database',
          to: 'backend',
          kind: 'response',
          label: '28 filas · 6 KB',
          ms: 9,
          note: 'La base devuelve las filas pedidas.',
          phase: 'server'
        }
      ])
    );
  }

  if (cache && backend) {
    steps.push(
      step('data-cache-fill', 'Actualizar caché', 'La respuesta de la base queda lista para la siguiente petición.', [
        {
          from: 'backend',
          to: 'cache',
          kind: 'response',
          label: 'SET products:page:1 · TTL 60 s',
          ms: 3,
          note: 'La API guarda el resultado con una expiración corta.',
          phase: 'server'
        }
      ])
    );
  }

  if (objects && backend) {
    steps.push(
      step('data-object', 'Leer archivo de objetos', 'La API recupera un archivo asociado al registro.', [
        {
          from: 'backend',
          to: 'objects',
          kind: 'request',
          label: 'GET /media/product-42',
          ms: 12,
          note: `${objects.label} sirve el archivo por fuera de la base transaccional.`,
          phase: 'server'
        },
        {
          from: 'objects',
          to: 'backend',
          kind: 'download',
          label: 'imagen · 240 KB',
          ms: 22,
          note: 'El archivo llega separado de los datos estructurados.',
          phase: 'download'
        }
      ])
    );
  }

  if (gateway) {
    steps.push(
      step('data-response', 'Respuesta', 'La respuesta vuelve al frontend.', [
        {
          from: 'backend',
          to: 'gateway',
          kind: 'response',
          label: 'JSON · 8 KB · 200 OK',
          ms: 30,
          note: 'El backend responde al gateway.',
          phase: 'server'
        },
        {
          from: 'gateway',
          to: originKey,
          kind: 'response',
          label: 'JSON · 8 KB · 200 OK',
          ms: 12,
          note: 'El gateway entrega la respuesta al frontend.',
          phase: 'server'
        }
      ])
    );
  } else {
    steps.push(
      step('data-response', 'Respuesta', 'El frontend recibe los datos.', [
        {
          from: 'backend',
          to: originKey,
          kind: 'response',
          label: 'JSON · 8 KB · 200 OK',
          ms: 38,
          note: 'El frontend pinta la lista con los datos recibidos.',
          phase: 'server'
        }
      ])
    );
  }

  const dataRequest = steps.find(current => current.id === 'data-request' && current.hops[0]?.to === 'backend');
  if (dataRequest && (ctx.nodes.has('cdn') || ctx.nodes.has('edge') || ctx.nodes.has('load_balancer'))) {
    dataRequest.hops = requestRoute(ctx, originKey, 'backend', dataRequest.hops[0].label);
  }

  const dataResponse = steps.find(current => current.id === 'data-response' && current.hops[0]?.from === 'backend');
  if (dataResponse && (ctx.nodes.has('cdn') || ctx.nodes.has('edge') || ctx.nodes.has('load_balancer'))) {
    dataResponse.hops = responseRoute(ctx, 'backend', originKey, dataResponse.hops[0].label);
  }

  appendChip(steps, { node: originKey, text: `datos listos · ${sumMs(steps)} ms` });
  return steps;
}

/* ───────────────────────── Model ───────────────────────── */

function fullScenario(scenarios: FlowScenario[]): FlowScenario {
  const steps = scenarios.flatMap(scenario =>
    scenario.steps.map((current, index): FlowStep => ({
      ...current,
      id: `full-${scenario.id}-${index + 1}`,
      hops: current.hops.map(hop => ({ ...hop })),
      chips: current.chips?.map(chip => ({ ...chip }))
    }))
  );

  return { id: 'full', title: 'Todo seguido', steps };
}

export function buildFlowModel(input: FlowInput): FlowModel {
  const categories = new Set(input.categories);
  const pick = (category: StepCategory): string =>
    categories.has(category) ? input.selection[category] ?? '' : '';

  const dnsId = pick('domain');
  const hostingId = pick('devops');
  const frontendId = pick('frontend') || pick('mobile');
  const authId = pick('auth');
  const backendId = pick('backend');
  const databaseId = pick('database');
  const activeOption = (category: StepCategory, disabledId: string): string => {
    const optionId = pick(category);
    return optionId === disabledId ? '' : optionId;
  };
  const cacheId = activeOption('cache', 'no_cache');
  const edgeId = activeOption('edge', 'no_edge_compute');
  const cdnId = activeOption('cdn', 'no_cdn');
  const loadBalancerId = activeOption('load_balancer', 'no_load_balancer');
  const sessionId = activeOption('session_storage', 'no_shared_sessions');
  const objectId = activeOption('object_storage', 'no_object_storage');
  const hostingZone = hostingId ? zoneOf(hostingId) : undefined;

  const nodes: FlowNode[] = [{ key: 'user', role: 'user', label: 'Usuario' }];

  if (dnsId) {
    nodes.push({ key: 'dns', role: 'dns', optionId: dnsId, zone: zoneOf(dnsId), label: labelOf(dnsId) });
  }
  if (hostingId) {
    nodes.push({
      key: 'hosting',
      role: 'hosting',
      optionId: hostingId,
      zone: hostingZone,
      label: labelOf(hostingId)
    });
  }
  if (edgeId) {
    nodes.push({ key: 'edge', role: 'edge', optionId: edgeId, zone: zoneOf(edgeId), label: labelOf(edgeId) });
  }
  if (cdnId) {
    nodes.push({ key: 'cdn', role: 'cdn', optionId: cdnId, zone: zoneOf(cdnId), label: labelOf(cdnId) });
  }
  if (frontendId) {
    nodes.push({
      key: 'frontend',
      role: 'frontend',
      optionId: frontendId,
      zone: hostingZone,
      label: labelOf(frontendId),
      servedBy: hostingId ? 'hosting' : undefined
    });
  }
  if (authId && EXTERNAL_AUTH.has(authId)) {
    nodes.push({
      key: 'auth',
      role: 'auth',
      optionId: authId,
      zone: zoneOf(authId),
      label: labelOf(authId)
    });
  }
  if (input.routeId === 'fullstack-enterprise' && backendId) {
    nodes.push({ key: 'gateway', role: 'gateway', zone: hostingZone, label: 'API Gateway' });
  }
  if (backendId) {
    nodes.push({
      key: 'backend',
      role: 'backend',
      optionId: backendId,
      zone: hostingZone,
      label: labelOf(backendId)
    });
  }
  if (databaseId) {
    nodes.push({
      key: 'database',
      role: 'database',
      optionId: databaseId,
      zone: zoneOf(databaseId),
      label: labelOf(databaseId)
    });
  }
  if (cacheId) {
    nodes.push({ key: 'cache', role: 'cache', optionId: cacheId, zone: zoneOf(cacheId), label: labelOf(cacheId) });
  }
  if (loadBalancerId) {
    nodes.push({ key: 'load_balancer', role: 'load_balancer', optionId: loadBalancerId, zone: hostingZone, label: labelOf(loadBalancerId) });
  }
  if (sessionId) {
    nodes.push({ key: 'sessions', role: 'sessions', optionId: sessionId, zone: zoneOf(sessionId), label: labelOf(sessionId) });
  }
  if (objectId) {
    nodes.push({ key: 'objects', role: 'objects', optionId: objectId, zone: zoneOf(objectId), label: labelOf(objectId) });
  }

  const ctx: FlowContext = {
    nodes: new Map(nodes.map(node => [node.key, node])),
    hostingId,
    authId,
    databaseId
  };

  const firstLoad = firstLoadSteps(ctx);
  const login = loginSteps(ctx);
  const signup = signupSteps(ctx);
  const data = dataSteps(ctx);
  const scenarios: FlowScenario[] = [];

  if (firstLoad.length) {
    scenarios.push({ id: 'first-load', title: 'Primera carga', steps: firstLoad });
  }
  if (login.length) {
    scenarios.push({ id: 'login', title: 'Login', steps: login });
  }
  if (signup.length) {
    scenarios.push({ id: 'signup', title: 'Registro', steps: signup });
  }
  if (data.length) {
    scenarios.push({ id: 'data', title: 'Petición con datos', steps: data });
  }
  if (scenarios.length) {
    scenarios.push(fullScenario(scenarios));
  }

  return { nodes, scenarios };
}

export function summarizeFlow(steps: readonly FlowStep[]): FlowPhaseTotals {
  const totals: FlowPhaseTotals = {
    dns: 0,
    connection: 0,
    auth: 0,
    server: 0,
    download: 0,
    total: 0
  };

  for (const current of steps) {
    for (const hop of current.hops) {
      totals[hop.phase] += hop.ms;
      totals.total += hop.ms;
    }
  }

  return totals;
}
