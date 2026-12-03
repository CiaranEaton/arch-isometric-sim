import type { StepOption } from './architecture.models';

/**
 * Extended technology catalog.
 *
 * Kept in its own file so the base catalog stays readable. The `architecture.models.ts`
 * module merges both maps into a single `OPTION_CATALOG`.
 *
 * Icons use Devicon when available; unknown names fall back to a related icon and the
 * wizard simply hides broken images.
 */
const DEVICON_VERSION = '2.18.0';
const icon = (name: string, variant = 'original'): string =>
  `https://cdn.jsdelivr.net/gh/devicons/devicon@${DEVICON_VERSION}/icons/${name}/${name}-${variant}.svg`;

const simple = (slug: string): string => `https://cdn.simpleicons.org/${slug}/FFFFFF`;

export const EXTRA_CATALOG: Record<string, Omit<StepOption, 'id'>> = {
  /* ───────────────────────── Frontend ───────────────────────── */

  html_css_js: {
    name: 'HTML + CSS + JavaScript',
    description: 'La base de la web sin framework: marcado, estilos y DOM a mano. Cero dependencias y control total.',
    tags: ['HTML5', 'CSS3', 'JavaScript'],
    iconUrl: icon('html5'),
    analogy: 'Construir la recepción con ladrillos y pintura. Más trabajo, pero sabés exactamente cómo está hecha cada pared.',
    metrics: { complexity: 'Baja', scalability: 'Media', cost: 'Gratis' },
    affinities: [
      { when: { route: ['frontend'] }, score: 2, reason: 'Ideal para sitios pequeños, landing pages o aprender los fundamentos sin capas extra.' }
    ]
  },
  php_frontend: {
    name: 'PHP + Blade / Livewire',
    description: 'Renderizado en servidor con PHP: HTML que llega listo y pequeñas interacciones sin SPA completa.',
    tags: ['PHP', 'Blade', 'Livewire'],
    iconUrl: icon('php'),
    analogy: 'La recepción se arma en la trastienda y llega armada al cliente. Menos JavaScript, más HTML servido.',
    metrics: { complexity: 'Baja', scalability: 'Media', cost: 'Gratis' },
    affinities: [{ when: { backend: ['laravel'] }, score: 3, reason: 'Blade y Livewire viven dentro de Laravel: un solo lenguaje y un solo despliegue.' }]
  },
  java_frontend: {
    name: 'Java + JSP / Thymeleaf',
    description: 'Vistas server-side dentro del ecosistema Java, útiles en aplicaciones empresariales con Spring.',
    tags: ['Java', 'Thymeleaf', 'JSP'],
    iconUrl: icon('java'),
    analogy: 'La recepción dentro del mismo edificio corporativo. Todo queda en el ecosistema Java, con reglas claras.',
    metrics: { complexity: 'Media', scalability: 'Alta', cost: 'Gratis' },
    affinities: [{ when: { backend: ['spring_boot'] }, score: 3, reason: 'Thymeleaf es la vista natural de Spring Boot: mismo lenguaje y mismo ciclo de vida.' }]
  },
  nextjs: {
    name: 'Next.js',
    description: 'Framework React con routing, renderizado híbrido (SSR/SSG) y server actions.',
    tags: ['React', 'SSR', 'App Router'],
    iconUrl: icon('nextjs'),
    analogy: 'La recepción con un conserje que prepara la sala antes de que llegue el cliente. Más rápido y mejor posicionado.',
    metrics: { complexity: 'Media', scalability: 'Excelente', cost: 'Gratis' },
    affinities: [
      { when: { route: ['frontend'] }, score: 2, reason: 'SSR y SEO listos sin montar un servidor propio.' },
      { when: { styling: ['tailwind'] }, score: 1, reason: 'Next.js y Tailwind son una combinación muy común y bien documentada.' }
    ]
  },
  nuxt: {
    name: 'Nuxt',
    description: 'Framework Vue con routing por archivos, SSR y módulos para datos y despliegue.',
    tags: ['Vue 3', 'SSR', 'Nitro'],
    iconUrl: icon('nuxtjs'),
    analogy: 'La recepción Vue con un conserje que ya conoce los pasillos. Más orden y menos configuración.',
    metrics: { complexity: 'Baja', scalability: 'Alta', cost: 'Gratis' },
    affinities: [{ when: { route: ['frontend'] }, score: 1, reason: 'Si ya elegís Vue, Nuxt te da routing y SSR con muy poca configuración.' }]
  },
  svelte: {
    name: 'SvelteKit',
    description: 'Componentes compilados sin runtime pesado, con routing y SSR integrados.',
    tags: ['Svelte', 'SSR', 'Vite'],
    iconUrl: icon('svelte'),
    analogy: 'Una recepción liviana que se arma sola en la obra. Menos peso, más velocidad.',
    metrics: { complexity: 'Baja', scalability: 'Alta', cost: 'Gratis' },
    affinities: [{ when: { route: ['frontend'] }, score: 1, reason: 'Muy poco peso en el cliente y una experiencia de desarrollo simple.' }]
  },
  astro: {
    name: 'Astro',
    description: 'Sitios centrados en contenido: HTML estático por defecto e islas interactivas cuando hacen falta.',
    tags: ['Contenido', 'Islands', 'SSG'],
    iconUrl: icon('astro'),
    analogy: 'Un edificio prefabricado: la mayoría es estático y solo las salas que lo necesitan tienen electricidad.',
    metrics: { complexity: 'Baja', scalability: 'Alta', cost: 'Gratis' },
    affinities: [{ when: { route: ['frontend'] }, score: 1, reason: 'Excelente para blogs, docs y marketing con muy poco JavaScript.' }]
  },
  threejs: {
    name: 'Three.js',
    description: 'Escenas 3D en el navegador con WebGL: producto, visualización o experiencias inmersivas.',
    tags: ['WebGL', '3D', 'Three.js'],
    iconUrl: icon('threejs'),
    analogy: 'Una sala de exhibición en 3D. Impresionante, pero necesita más cuidado con el rendimiento y la accesibilidad.',
    metrics: { complexity: 'Alta', scalability: 'Media', cost: 'Gratis' },
    affinities: [{ when: { route: ['frontend'] }, score: 1, reason: 'Si el producto es visual o 3D, Three.js evita depender de un motor propietario.' }]
  },
  htmx: {
    name: 'HTMX',
    description: 'Interactividad declarativa sobre HTML: peticiones y swaps sin escribir una SPA completa.',
    tags: ['HTML', 'Hypermedia', 'Sin build'],
    iconUrl: icon('html5'),
    analogy: 'Automatizar la recepción con formularios que se actualizan solos, sin contratar un equipo de JavaScript.',
    metrics: { complexity: 'Baja', scalability: 'Media', cost: 'Gratis' },
    affinities: [{ when: { route: ['fullstack-simple'] }, score: 1, reason: 'Menos JavaScript y menos estado: una opción sana para equipos chicos.' }]
  },
  blazor: {
    name: 'Blazor',
    description: 'Componentes C# que corren en WebAssembly o en el servidor, dentro del ecosistema .NET.',
    tags: ['C#', '.NET', 'WebAssembly'],
    iconUrl: icon('dotnetcore'),
    analogy: 'La recepción construida con el mismo material que la fábrica. Un solo lenguaje para todo.',
    metrics: { complexity: 'Media', scalability: 'Alta', cost: 'Gratis' },
    affinities: [{ when: { backend: ['aspnet'] }, score: 3, reason: 'Comparte C# y .NET con ASP.NET Core: tipos y lógica reutilizables.' }]
  },

  /* ───────────────────────── Estilos / UI ───────────────────────── */

  bootstrap: {
    name: 'Bootstrap',
    description: 'Grilla y componentes clásicos listos para usar; la curva más corta para un equipo sin diseñador.',
    tags: ['Grilla', 'Componentes', 'Responsive'],
    iconUrl: icon('bootstrap'),
    analogy: 'Comprar un kit de muebles estándar. Rápido y prolijo, aunque reconozcas el modelo en otras oficinas.',
    metrics: { complexity: 'Baja', scalability: 'Media', cost: 'Gratis' }
  },
  material_ui: {
    name: 'Material UI',
    description: 'Componentes React con el lenguaje visual de Material Design y theming profundo.',
    tags: ['React', 'Material', 'Theming'],
    iconUrl: icon('materialui'),
    analogy: 'Muebles de catálogo con un manual de estilo muy claro. Todo combina, pero se siente corporativo.',
    metrics: { complexity: 'Baja', scalability: 'Alta', cost: 'Gratis' },
    affinities: [{ when: { frontend: ['react', 'nextjs'] }, score: 2, reason: 'La librería de componentes más madura para React.' }]
  },
  chakra_ui: {
    name: 'Chakra UI',
    description: 'Componentes React accesibles y composables, con estilos por props y buen soporte de temas.',
    tags: ['React', 'Accesible', 'Props'],
    iconUrl: icon('react'),
    analogy: 'Muebles modulares fáciles de combinar. Menos piezas que Material, pero muy cómodos de ajustar.',
    metrics: { complexity: 'Baja', scalability: 'Alta', cost: 'Gratis' },
    affinities: [{ when: { frontend: ['react', 'nextjs'] }, score: 1, reason: 'Buena accesibilidad por defecto y una API de estilos muy directa.' }]
  },
  shadcn_ui: {
    name: 'shadcn/ui',
    description: 'Componentes copiados a tu repo (Radix + Tailwind): control total del código y del diseño.',
    tags: ['React', 'Radix', 'Tailwind'],
    iconUrl: icon('react'),
    analogy: 'Comprar los planos y armar los muebles a tu medida. Más control, más responsabilidad.',
    metrics: { complexity: 'Media', scalability: 'Alta', cost: 'Gratis' },
    affinities: [
      { when: { frontend: ['react', 'nextjs'], styling: ['tailwind'] }, score: 3, reason: 'Está pensado para React + Tailwind: componentes tuyos, sin dependencia de una librería cerrada.' }
    ]
  },
  ant_design: {
    name: 'Ant Design',
    description: 'Sistema empresarial para React con tablas, formularios y patrones de administración.',
    tags: ['React', 'Enterprise', 'Tablas'],
    iconUrl: icon('antdesign'),
    analogy: 'El mobiliario de una oficina grande: funcional, denso y preparado para mucha gente.',
    metrics: { complexity: 'Baja', scalability: 'Alta', cost: 'Gratis' },
    affinities: [{ when: { frontend: ['react', 'nextjs'] }, score: 1, reason: 'Si el producto es un panel administrativo, trae tablas y formularios resueltos.' }]
  },

  /* ───────────────────────── Backend ───────────────────────── */

  fastify: {
    name: 'Node.js + Fastify',
    description: 'Servidor Node con validación por esquemas y alto rendimiento; menos ceremonia que NestJS.',
    tags: ['Node.js', 'Fastify', 'Schemas'],
    iconUrl: icon('fastify'),
    analogy: 'Una línea de ensamblaje liviana y rápida. Menos manuales, más velocidad.',
    metrics: { complexity: 'Baja', scalability: 'Alta', cost: 'Gratis' },
    affinities: [{ when: { route: ['fullstack-simple'] }, score: 1, reason: 'Rápido de arrancar y con validación de esquemas incluida.' }]
  },
  django: {
    name: 'Python + Django',
    description: 'Framework completo con ORM, admin, migraciones y autenticación; batteries included.',
    tags: ['Python', 'ORM', 'Admin'],
    iconUrl: icon('django'),
    analogy: 'Una fábrica con todos los departamentos ya montados. Traés el producto y las reglas, el resto viene incluido.',
    metrics: { complexity: 'Media', scalability: 'Alta', cost: 'Gratis' },
    bestPractices: ['Usa migraciones versionadas.', 'Divide en apps por dominio.', 'No metas lógica en las vistas.'],
    affinities: [{ when: { route: ['backend'] }, score: 1, reason: 'ORM, admin y auth incluidos: mucha funcionalidad sin armar piezas.' }]
  },
  flask: {
    name: 'Python + Flask',
    description: 'Microframework Python: elegís ORM, auth y estructura; ideal para APIs pequeñas.',
    tags: ['Python', 'Micro', 'Flexible'],
    iconUrl: icon('flask'),
    analogy: 'Un taller vacío con las herramientas básicas. Podés armar lo que quieras, pero vos decidís todo.',
    metrics: { complexity: 'Baja', scalability: 'Media', cost: 'Gratis' }
  },
  spring_boot: {
    name: 'Java + Spring Boot',
    description: 'Ecosistema empresarial maduro: DI, seguridad, datos y observabilidad de serie.',
    tags: ['Java', 'Spring', 'JVM'],
    iconUrl: icon('spring'),
    analogy: 'Una fábrica corporativa con procedimientos para todo. Muy robusta, pero necesita gente que sepa operarla.',
    metrics: { complexity: 'Alta', scalability: 'Muy Alta', cost: 'Gratis' },
    bestPractices: ['Separa capas por dominio.', 'Usa Spring Security para auth.', 'Configura Actuator para salud.'],
    affinities: [{ when: { route: ['backend', 'fullstack-enterprise'] }, score: 1, reason: 'Si el equipo ya es Java, Spring Boot evita inventar arquitectura.' }]
  },
  rails: {
    name: 'Ruby on Rails',
    description: 'Convención sobre configuración: MVC, ORM y migraciones para lanzar producto rápido.',
    tags: ['Ruby', 'MVC', 'ActiveRecord'],
    iconUrl: icon('rails'),
    analogy: 'Una fábrica con el plano ya dibujado. Si seguís las convenciones, avanzás rapidísimo.',
    metrics: { complexity: 'Media', scalability: 'Alta', cost: 'Gratis' },
    affinities: [{ when: { route: ['backend'] }, score: 1, reason: 'Excelente para MVPs con mucho CRUD y un equipo chico.' }]
  },
  laravel: {
    name: 'PHP + Laravel',
    description: 'Framework PHP con Eloquent, colas, auth y un ecosistema enorme para producto web.',
    tags: ['PHP', 'Eloquent', 'Artisan'],
    iconUrl: icon('laravel'),
    analogy: 'Una fábrica completa y muy popular. Encontrás repuestos y operarios en todos lados.',
    metrics: { complexity: 'Media', scalability: 'Alta', cost: 'Gratis' },
    bestPractices: ['Usa colas para trabajo pesado.', 'Versiona las migraciones.', 'Cachea consultas costosas.'],
    affinities: [{ when: { route: ['backend', 'fullstack-simple'] }, score: 1, reason: 'Trae auth, ORM, colas y vistas: muchísimo resuelto para producto web.' }]
  },
  aspnet: {
    name: 'C# + ASP.NET Core',
    description: 'Framework .NET multiplataforma con DI, seguridad y alto rendimiento.',
    tags: ['C#', '.NET', 'ASP.NET'],
    iconUrl: icon('dotnetcore'),
    analogy: 'La fábrica corporativa de Microsoft: ordenada, tipada y con soporte de largo plazo.',
    metrics: { complexity: 'Media', scalability: 'Muy Alta', cost: 'Gratis' },
    affinities: [{ when: { route: ['backend', 'fullstack-enterprise'] }, score: 1, reason: 'Si el equipo viene de .NET, es el camino natural y muy maduro.' }]
  },
  gin: {
    name: 'Go + Gin',
    description: 'API en Go con muy bajo consumo de memoria y despliegues simples en un binario.',
    tags: ['Go', 'Gin', 'Binario'],
    iconUrl: icon('go'),
    analogy: 'Una línea de ensamblaje mínima y veloz. Poco personal, mucho rendimiento.',
    metrics: { complexity: 'Media', scalability: 'Muy Alta', cost: 'Gratis' }
  },
  axum: {
    name: 'Rust + Axum',
    description: 'API en Rust con seguridad de memoria y rendimiento extremo; curva de aprendizaje alta.',
    tags: ['Rust', 'Axum', 'Tokio'],
    iconUrl: icon('rust'),
    analogy: 'Una fábrica de precisión: casi imposible que algo falle, pero necesitás operarios muy entrenados.',
    metrics: { complexity: 'Alta', scalability: 'Muy Alta', cost: 'Gratis' }
  },
  symfony: {
    name: 'PHP + Symfony',
    description: 'Componentes PHP reutilizables y arquitectura empresarial; la base de muchos frameworks.',
    tags: ['PHP', 'Symfony', 'Componentes'],
    iconUrl: icon('symfony'),
    analogy: 'Un kit de ingeniería modular. Podés armar exactamente lo que necesitás, con más decisiones.',
    metrics: { complexity: 'Alta', scalability: 'Alta', cost: 'Gratis' }
  },

  /* ───────────────────────── Bases de datos ───────────────────────── */

  mysql: {
    name: 'MySQL / MariaDB',
    description: 'Base relacional clásica, simple de operar y con un ecosistema enorme.',
    tags: ['SQL', 'Relacional', 'MySQL'],
    iconUrl: icon('mysql'),
    analogy: 'Un almacén ordenado por estantes y cajas numeradas. Muy conocido y fácil de conseguir.',
    metrics: { complexity: 'Baja', scalability: 'Alta', cost: 'Gratis / Pago' },
    affinities: [
      { when: { backend: ['laravel', 'symfony'] }, score: 3, reason: 'El stack PHP clásico suele venir con MySQL/MariaDB y migraciones listas.' },
      { when: { backend: ['rails'] }, score: 2, reason: 'Rails soporta MySQL de forma nativa y es una elección habitual.' }
    ]
  },
  sqlserver: {
    name: 'SQL Server',
    description: 'Base relacional de Microsoft con herramientas de administración y BI integradas.',
    tags: ['SQL', 'Microsoft', 'Relacional'],
    iconUrl: icon('microsoftsqlserver'),
    analogy: 'El almacén corporativo de Microsoft: muy completo, con normas y herramientas de auditoría.',
    metrics: { complexity: 'Media', scalability: 'Muy Alta', cost: 'Pago' },
    affinities: [{ when: { backend: ['aspnet'] }, score: 3, reason: 'Se integra de forma natural con ASP.NET Core y el ecosistema .NET.' }]
  },
  oracle: {
    name: 'Oracle Database',
    description: 'Base relacional empresarial con transacciones, particionado y herramientas maduras.',
    tags: ['SQL', 'Enterprise', 'Transacciones'],
    iconUrl: icon('oracle'),
    analogy: 'Un almacén bancario: máxima garantía, máxima burocracia y costo.',
    metrics: { complexity: 'Alta', scalability: 'Muy Alta', cost: 'Pago' },
    affinities: [{ when: { route: ['fullstack-enterprise'] }, score: 1, reason: 'Común en empresas grandes con procesos y auditoría ya establecidos.' }]
  },
  sqlite: {
    name: 'SQLite',
    description: 'Base relacional embebida en un archivo; perfecta para prototipos y apps locales.',
    tags: ['SQL', 'Embebida', 'Cero config'],
    iconUrl: icon('sqlite'),
    analogy: 'Una caja fuerte portátil. No necesitás un edificio, pero no está pensada para miles de operarios a la vez.',
    metrics: { complexity: 'Baja', scalability: 'Baja', cost: 'Gratis' }
  },
  couchdb: {
    name: 'CouchDB',
    description: 'Documentos JSON con replicación multi-maestro y API HTTP nativa.',
    tags: ['NoSQL', 'Documentos', 'Replicación'],
    iconUrl: icon('couchdb'),
    analogy: 'Almacenes que se copian entre sí solos. Muy cómodo si hay sucursales desconectadas.',
    metrics: { complexity: 'Media', scalability: 'Alta', cost: 'Gratis' }
  },
  cassandra: {
    name: 'Cassandra',
    description: 'Base wide-column distribuida para escrituras masivas y alta disponibilidad.',
    tags: ['NoSQL', 'Wide-column', 'Distribuida'],
    iconUrl: icon('cassandra'),
    analogy: 'Una red de almacenes sin jefe central. Aguanta muchísimo volumen, pero el modelado es distinto.',
    metrics: { complexity: 'Alta', scalability: 'Muy Alta', cost: 'Pago' },
    affinities: [{ when: { route: ['fullstack-enterprise'] }, score: 1, reason: 'Pensada para volúmenes de escritura y disponibilidad que una base relacional única no cubre.' }]
  },
  neo4j: {
    name: 'Neo4j',
    description: 'Base de grafos con consultas de relaciones profundas (amigos, rutas, recomendaciones).',
    tags: ['Grafo', 'Cypher', 'Relaciones'],
    iconUrl: icon('neo4j'),
    analogy: 'Un mapa de personas y conexiones. Si la pregunta es "quién conoce a quién", es el mapa correcto.',
    metrics: { complexity: 'Alta', scalability: 'Alta', cost: 'Freemium / Pago' }
  },
  arangodb: {
    name: 'ArangoDB',
    description: 'Base multi-modelo: documentos, grafos y key-value en un mismo motor.',
    tags: ['Multi-modelo', 'Grafo', 'Documentos'],
    iconUrl: icon('arangodb'),
    analogy: 'Un almacén que guarda cajas, conexiones y llaves en el mismo lugar. Menos sistemas, más decisiones de modelado.',
    metrics: { complexity: 'Alta', scalability: 'Alta', cost: 'Freemium / Pago' }
  },
  dynamodb: {
    name: 'DynamoDB',
    description: 'Key-value gestionado de AWS con escala automática y latencia muy baja.',
    tags: ['AWS', 'Key-value', 'Serverless'],
    iconUrl: icon('amazonwebservices', 'plain'),
    analogy: 'Un almacén automático de AWS. Escala solo, pero tenés que diseñar bien las llaves.',
    metrics: { complexity: 'Media', scalability: 'Muy Alta', cost: 'Pago por uso' },
    affinities: [{ when: { devops: ['aws'] }, score: 3, reason: 'Se integra con el resto de AWS y escala sin administrar servidores.' }]
  },
  firebase_firestore: {
    name: 'Firebase Firestore',
    description: 'Documentos en tiempo real con SDK para web y mobile, auth y hosting integrados.',
    tags: ['Firebase', 'Realtime', 'Mobile'],
    iconUrl: icon('firebase'),
    analogy: 'Un almacén que avisa a todos cuando cambia una caja. Ideal para apps móviles y prototipos.',
    metrics: { complexity: 'Baja', scalability: 'Alta', cost: 'Freemium / Pago' },
    affinities: [
      { when: { route: ['mobile-ios', 'mobile-android', 'mobile-cross'] }, score: 3, reason: 'SDKs móviles, tiempo real y auth en un solo servicio.' }
    ]
  },
  planetscale: {
    name: 'PlanetScale',
    description: 'MySQL gestionado con branching de esquema y escalado horizontal.',
    tags: ['MySQL', 'Serverless', 'Branching'],
    iconUrl: icon('mysql'),
    analogy: 'Un MySQL con sucursales de prueba. Podés probar cambios de esquema sin tocar producción.',
    metrics: { complexity: 'Media', scalability: 'Muy Alta', cost: 'Pago por uso' }
  },

  /* ───────────────────────── Caché ───────────────────────── */

  redis: {
    name: 'Redis',
    description: 'Key-value en memoria para caché, sesiones, rate limiting y colas livianas.',
    tags: ['Key-value', 'Memoria', 'Caché'],
    iconUrl: icon('redis'),
    analogy: 'Una caja de accesorios al lado del mostrador. Todo lo que se repite sale en milisegundos.',
    metrics: { complexity: 'Baja', scalability: 'Muy Alta', cost: 'Gratis / Pago' },
    affinities: [
      { when: { backend: ['laravel', 'django', 'rails', 'spring_boot', 'nestjs', 'express'] }, score: 2, reason: 'Es la caché por defecto de la mayoría de estos stacks.' }
    ]
  },
  memcached: {
    name: 'Memcached',
    description: 'Caché distribuida simple, sin persistencia ni estructuras complejas.',
    tags: ['Caché', 'Memoria', 'Simple'],
    iconUrl: icon('redis'),
    analogy: 'Un estante rápido para hojas sueltas. Simple y veloz, pero no guarda nada para siempre.',
    metrics: { complexity: 'Baja', scalability: 'Alta', cost: 'Gratis / Pago' }
  },
  varnish: {
    name: 'Varnish',
    description: 'Caché HTTP delante del servidor: guarda respuestas completas y reduce carga.',
    tags: ['HTTP', 'Reverse proxy', 'Caché'],
    iconUrl: icon('nginx'),
    analogy: 'Un mostrador que entrega copias listas de los pedidos más comunes antes de llegar a la fábrica.',
    metrics: { complexity: 'Media', scalability: 'Alta', cost: 'Gratis' }
  },
  cdn_cache: {
    name: 'CDN cache',
    description: 'Caché en el borde global: assets y respuestas cerca del usuario.',
    tags: ['CDN', 'Edge', 'Assets'],
    iconUrl: icon('cloudflare'),
    analogy: 'Sucursales en cada ciudad. El cliente no viaja al depósito central.',
    metrics: { complexity: 'Baja', scalability: 'Muy Alta', cost: 'Freemium / Pago' },
    affinities: [{ when: { route: ['frontend'] }, score: 2, reason: 'Casi todo el contenido de un frontend puede servirse desde el borde.' }]
  },
  no_cache: {
    name: 'Sin caché dedicada',
    description: 'Todo va a la base o al backend; simple al principio, más caro cuando crece el tráfico.',
    tags: ['Simple', 'Sin capa extra', 'MVP'],
    iconUrl: icon('html5'),
    analogy: 'Cada cliente espera en la fila de la fábrica. Fácil de montar, pero la fila crece.',
    metrics: { complexity: 'Baja', scalability: 'Baja', cost: 'Gratis' }
  },
  negative_cache: {
    name: 'Caché negativa',
    description: 'Guarda respuestas de "no encontrado" o datos ausentes para evitar consultas repetidas de IDs inexistentes.',
    tags: ['Miss cache', 'TTL', 'Protección'],
    iconUrl: icon('redis'),
    analogy: 'Una lista de puertas que ya se sabe que están cerradas. Evita repetir la búsqueda en cada solicitud.',
    metrics: { complexity: 'Media', scalability: 'Alta', cost: 'Freemium / Pago' }
  },
  bloom_filter: {
    name: 'Filtro de Bloom',
    description: 'Filtro probabilístico que descarta rápidamente elementos inexistentes sin consultar caché ni disco.',
    tags: ['Probabilístico', 'Existencia', 'Protección'],
    iconUrl: icon('redis'),
    analogy: 'Una lista de posibles visitantes que puede asegurar que alguien no llegó, pero no garantiza identidad exacta.',
    metrics: { complexity: 'Alta', scalability: 'Muy Alta', cost: 'Gratis / Pago' }
  },

  /* ───────────────────────── Edge y CDN ───────────────────────── */

  cloudflare_edge: {
    name: 'Cloudflare Workers',
    description: 'Lógica serverless distribuida cerca del usuario para routing, auth ligera y personalización.',
    tags: ['Edge', 'Serverless', 'Global'],
    iconUrl: icon('cloudflare'),
    analogy: 'Un pequeño puesto de servicio en cada ciudad. Resuelve lo rápido sin llamar al depósito central.',
    metrics: { complexity: 'Media', scalability: 'Muy Alta', cost: 'Freemium / Pago' }
  },
  lambda_edge: {
    name: 'Lambda@Edge / CloudFront Functions',
    description: 'Funciones en la red CDN de AWS para transformar requests y respuestas en el borde.',
    tags: ['AWS', 'Edge', 'CDN'],
    iconUrl: icon('amazonwebservices', 'plain'),
    analogy: 'Un controlador automático pegado a la puerta de AWS. Mira el pedido antes de enviarlo adentro.',
    metrics: { complexity: 'Alta', scalability: 'Muy Alta', cost: 'Pago por uso' },
    affinities: [{ when: { devops: ['aws'] }, score: 3, reason: 'Se integra con CloudFront y la red global de AWS.' }]
  },
  deno_edge: {
    name: 'Deno Deploy',
    description: 'Funciones en JavaScript/TypeScript ejecutadas en la red de borde con arranque rápido.',
    tags: ['Deno', 'TypeScript', 'Edge'],
    iconUrl: icon('denojs'),
    analogy: 'Una oficina pequeña que abre al instante para atender peticiones livianas cerca del usuario.',
    metrics: { complexity: 'Baja', scalability: 'Muy Alta', cost: 'Freemium / Pago' }
  },
  no_edge_compute: {
    name: 'Sin cómputo en edge',
    description: 'Toda la lógica se ejecuta en el origen: más simple, con mayor latencia fuera de las regiones principales.',
    tags: ['Origen', 'Simple', 'MVP'],
    iconUrl: icon('html5'),
    analogy: 'Toda la atención ocurre en la oficina central. La sucursal solo sirve como pasarela.',
    metrics: { complexity: 'Baja', scalability: 'Media', cost: 'Gratis' }
  },
  cloudflare_cdn: {
    name: 'Cloudflare CDN',
    description: 'Distribución global, caché y protección de assets y sitios en la red de borde.',
    tags: ['CDN', 'Edge', 'WAF'],
    iconUrl: icon('cloudflare'),
    analogy: 'Sucursales globales que guardan copias y filtran problemas antes de que lleguen a casa.',
    metrics: { complexity: 'Baja', scalability: 'Muy Alta', cost: 'Freemium / Pago' }
  },
  cloudfront_cdn: {
    name: 'Amazon CloudFront',
    description: 'CDN administrada de AWS con integración con S3, Shield y Lambda@Edge.',
    tags: ['AWS', 'CDN', 'S3'],
    iconUrl: icon('amazonwebservices', 'plain'),
    analogy: 'La red de mensajería oficial de AWS para entregar los objetos desde la sucursal más cercana.',
    metrics: { complexity: 'Media', scalability: 'Muy Alta', cost: 'Pago por uso' },
    affinities: [{ when: { devops: ['aws'] }, score: 3, reason: 'Es la CDN nativa para el ecosistema AWS.' }]
  },
  fastly_cdn: {
    name: 'Fastly',
    description: 'CDN orientada a edge compute, purgado instantáneo y control fino de caché.',
    tags: ['CDN', 'Edge', 'Instant purge'],
    iconUrl: icon('cloudflare'),
    analogy: 'Una red logística avanzada que reemplaza copias al instante cuando el pedido cambia.',
    metrics: { complexity: 'Alta', scalability: 'Muy Alta', cost: 'Pago por uso' }
  },
  no_cdn: {
    name: 'Sin CDN dedicada',
    description: 'Assets y respuestas salen del origen o de la plataforma de hosting directamente.',
    tags: ['Origen', 'Simple', 'MVP'],
    iconUrl: icon('html5'),
    analogy: 'El cliente espera el pedido desde el depósito central, sin sucursales.',
    metrics: { complexity: 'Baja', scalability: 'Media', cost: 'Gratis' }
  },

  /* ───────────────────────── Balanceo y estado compartido ───────────────────────── */

  nginx_lb: {
    name: 'Nginx / HAProxy',
    description: 'Proxy y balanceador configurable para distribuir tráfico por health checks, pesos y políticas.',
    tags: ['L7/L4', 'Proxy', 'Health checks'],
    iconUrl: icon('nginx'),
    analogy: 'El conserje que decide qué operario atiende el siguiente cliente y deja fuera a quienes fallan.',
    metrics: { complexity: 'Media', scalability: 'Alta', cost: 'Gratis' }
  },
  envoy_lb: {
    name: 'Envoy',
    description: 'Proxy de aplicaciones y balanceo avanzado para sidecars y arquitecturas de servicios.',
    tags: ['Service mesh', 'L7', 'Observabilidad'],
    iconUrl: icon('istio'),
    analogy: 'Un conserje que acompaña a cada departamento y registra cada entrega entre servicios.',
    metrics: { complexity: 'Alta', scalability: 'Muy Alta', cost: 'Gratis' }
  },
  no_load_balancer: {
    name: 'Sin balanceador dedicado',
    description: 'Una sola instancia o routing directo de la plataforma; simple al inicio y con más riesgo de indisponibilidad.',
    tags: ['Simple', 'Única instancia', 'MVP'],
    iconUrl: icon('html5'),
    analogy: 'Un solo mostrador. Fácil de operar hasta que se congestiona o se rompe.',
    metrics: { complexity: 'Baja', scalability: 'Baja', cost: 'Gratis' }
  },
  redis_sessions: {
    name: 'Sesiones en Redis',
    description: 'Estado de sesión compartido con expiración, bloqueo y soporte para varias réplicas.',
    tags: ['Redis', 'Sesión', 'Compartido'],
    iconUrl: icon('redis'),
    analogy: 'Una taquilla común donde todas las cajas conocen la información del mismo cliente.',
    metrics: { complexity: 'Media', scalability: 'Muy Alta', cost: 'Freemium / Pago' },
    affinities: [{ when: { cache: ['redis'] }, score: 3, reason: 'Reutiliza Redis como caché y almacén de estado temporal.' }]
  },
  database_sessions: {
    name: 'Sesiones en la base',
    description: 'Persiste sesiones y datos temporales en PostgreSQL/MySQL u otra base transaccional.',
    tags: ['DB', 'Durable', 'Sesión'],
    iconUrl: icon('postgresql'),
    analogy: 'Guardar el pase del cliente en el archivo central. Más seguro, aunque consulta el almacén principal.',
    metrics: { complexity: 'Media', scalability: 'Media', cost: 'Variable' }
  },
  stateless_signed: {
    name: 'Sesiones sin estado / JWT',
    description: 'Los claims viajan firmados en el token y la app no guarda cada sesión activa.',
    tags: ['JWT', 'Stateless', 'Escalable'],
    iconUrl: icon('auth0'),
    analogy: 'Cada cliente lleva un pase firmado. La puerta lo verifica sin consultar una taquilla.',
    metrics: { complexity: 'Baja', scalability: 'Muy Alta', cost: 'Gratis' }
  },
  dynamodb_sessions: {
    name: 'DynamoDB para sesiones',
    description: 'Estado temporal administrado con TTL y alta disponibilidad, útil en AWS.',
    tags: ['AWS', 'TTL', 'Distribuido'],
    iconUrl: icon('dynamodb'),
    analogy: 'Una taquilla administrada que expira pases viejos automáticamente.',
    metrics: { complexity: 'Media', scalability: 'Muy Alta', cost: 'Pago por uso' },
    affinities: [{ when: { database: ['dynamodb'] }, score: 3, reason: 'Evita sumar otro almacén si ya usás DynamoDB.' }]
  },
  no_shared_sessions: {
    name: 'Sin sesión compartida',
    description: 'Sticky sessions o estado local a una instancia; rápido al principio pero frágil ante reinicios.',
    tags: ['Local', 'Sticky', 'Riesgo'],
    iconUrl: icon('html5'),
    analogy: 'Los clientes deben volver siempre al mismo mostrador. Si falla, pierden su turno.',
    metrics: { complexity: 'Baja', scalability: 'Baja', cost: 'Gratis' }
  },

  /* ───────────────────────── Objetos y escalado ───────────────────────── */

  s3_storage: {
    name: 'Amazon S3',
    description: 'Objetos duraderos para imágenes, videos, backups y archivos con políticas de acceso.',
    tags: ['AWS', 'S3', 'Durable'],
    iconUrl: icon('amazonwebservices', 'plain'),
    analogy: 'Un depósito masivo con llaves por cajón. Escala sin cambiar el plano.',
    metrics: { complexity: 'Baja', scalability: 'Muy Alta', cost: 'Pago por uso' },
    affinities: [{ when: { devops: ['aws'] }, score: 3, reason: 'Es el almacenamiento de objetos nativo de AWS.' }]
  },
  r2_storage: {
    name: 'Cloudflare R2',
    description: 'Objetos compatibles con S3 sin cargos de egreso, ideal para assets globales.',
    tags: ['S3 compatible', 'Edge', 'Sin egreso'],
    iconUrl: icon('cloudflare'),
    analogy: 'Un depósito global que entrega sin cobrar peaje por salir.',
    metrics: { complexity: 'Baja', scalability: 'Muy Alta', cost: 'Pago por uso' }
  },
  blob_storage: {
    name: 'Azure Blob Storage',
    description: 'Almacenamiento de objetos administrado para archivos, backups y datos sin estructura.',
    tags: ['Azure', 'Blob', 'Durable'],
    iconUrl: icon('azure'),
    analogy: 'Un depósito oficial de Azure con cajas grandes y políticas de vida.',
    metrics: { complexity: 'Baja', scalability: 'Muy Alta', cost: 'Pago por uso' },
    affinities: [{ when: { devops: ['azure'] }, score: 3, reason: 'Se integra con identidad, redes y monitoreo de Azure.' }]
  },
  gcs_storage: {
    name: 'Google Cloud Storage',
    description: 'Objetos administrados con clases de almacenamiento y acceso global.',
    tags: ['GCP', 'Objetos', 'Lifecycle'],
    iconUrl: icon('googlecloud'),
    analogy: 'Un depósito global con estantes de distintos precios según la frecuencia de uso.',
    metrics: { complexity: 'Baja', scalability: 'Muy Alta', cost: 'Pago por uso' },
    affinities: [{ when: { devops: ['gcp'] }, score: 3, reason: 'Es el objeto store nativo de Google Cloud.' }]
  },
  minio_storage: {
    name: 'MinIO',
    description: 'Almacenamiento de objetos compatible con S3 que puede alojarse en tu infraestructura.',
    tags: ['S3 compatible', 'Self-hosted', 'Kubernetes'],
    iconUrl: icon('minio'),
    analogy: 'Construir tu propio depósito compatible con S3. Control total, más operación.',
    metrics: { complexity: 'Media', scalability: 'Muy Alta', cost: 'Gratis / Pago' }
  },
  no_object_storage: {
    name: 'Sin almacenamiento de objetos',
    description: 'Archivos locales o dentro de la plataforma; suficiente al principio, difícil de compartir entre réplicas.',
    tags: ['Simple', 'Local', 'MVP'],
    iconUrl: icon('html5'),
    analogy: 'Guardar documentos dentro de cada oficina: rápido al inicio, imposible de compartir bien.',
    metrics: { complexity: 'Baja', scalability: 'Baja', cost: 'Gratis' }
  },
  vertical_scaling: {
    name: 'Escalado vertical',
    description: 'Aumenta CPU, memoria o disco de una instancia; simple, con límite físico.',
    tags: ['Más potencia', 'CPU', 'RAM'],
    iconUrl: icon('kubernetes'),
    analogy: 'Comprar un mostrador más grande con empleados más rápidos.',
    metrics: { complexity: 'Baja', scalability: 'Media', cost: 'Predecible' }
  },
  horizontal_scaling: {
    name: 'Escalado horizontal',
    description: 'Agrega o elimina réplicas idénticas detrás de un balanceador.',
    tags: ['Réplicas', 'LB', 'Fault tolerance'],
    iconUrl: icon('kubernetes'),
    analogy: 'Contratar más mostradores. El sistema sigue trabajando si uno cae.',
    metrics: { complexity: 'Media', scalability: 'Muy Alta', cost: 'Variable' }
  },
  elastic_scaling: {
    name: 'Escalado elástico',
    description: 'Aumenta y reduce capacidad automáticamente según métricas, tiempo o cola.',
    tags: ['Autoscaling', 'HPA', 'Colas'],
    iconUrl: icon('prometheus'),
    analogy: 'Abrir y cerrar mostradores según la fila que entra.',
    metrics: { complexity: 'Alta', scalability: 'Muy Alta', cost: 'Pago por uso' }
  },

  /* ───────────────────────── Colas y eventos ───────────────────────── */

  kafka: {
    name: 'Apache Kafka',
    description: 'Event streaming distribuido para pipelines, eventos de dominio y procesamiento en tiempo real.',
    tags: ['Eventos', 'Streaming', 'Distribuido'],
    iconUrl: icon('apachekafka'),
    analogy: 'Una cinta transportadora central donde todos los departamentos publican y leen lo que les interesa.',
    metrics: { complexity: 'Alta', scalability: 'Muy Alta', cost: 'Gratis / Pago' },
    affinities: [
      { when: { backend: ['spring_boot', 'nestjs'] }, score: 2, reason: 'Común en arquitecturas de eventos con equipos Java/Node.' },
      { when: { route: ['fullstack-enterprise'] }, score: 1, reason: 'Encaja cuando varios servicios necesitan reaccionar a los mismos eventos.' }
    ]
  },
  rabbitmq: {
    name: 'RabbitMQ',
    description: 'Colas de mensajes con routing flexible, reintentos y dead-letter queues.',
    tags: ['Colas', 'AMQP', 'Reintentos'],
    iconUrl: icon('rabbitmq'),
    analogy: 'Un cartero que reparte pedidos a la bandeja correcta y devuelve los que nadie recibió.',
    metrics: { complexity: 'Media', scalability: 'Alta', cost: 'Gratis / Pago' },
    affinities: [{ when: { backend: ['laravel', 'django', 'rails', 'symfony'] }, score: 2, reason: 'Estos frameworks tienen integración directa para trabajo en segundo plano.' }]
  },
  sqs: {
    name: 'AWS SQS',
    description: 'Cola gestionada de AWS: workers desacoplados sin administrar brokers.',
    tags: ['AWS', 'Cola', 'Serverless'],
    iconUrl: icon('amazonwebservices', 'plain'),
    analogy: 'Una bandeja de pedidos administrada por AWS. No ves el motor, solo recogés y entregás.',
    metrics: { complexity: 'Baja', scalability: 'Muy Alta', cost: 'Pago por uso' },
    affinities: [{ when: { devops: ['aws'] }, score: 2, reason: 'Se integra con el resto de AWS y no requiere operar un broker.' }]
  },
  zeromq: {
    name: 'ZeroMQ',
    description: 'Mensajería ligera embebida en la app, sin broker central.',
    tags: ['Ligera', 'Sin broker', 'Sockets'],
    iconUrl: icon('linux'),
    analogy: 'Walkie-talkies entre operarios. Muy directo, pero cada uno tiene que conocer al otro.',
    metrics: { complexity: 'Media', scalability: 'Media', cost: 'Gratis' }
  },
  nats: {
    name: 'NATS',
    description: 'Mensajería ligera y rápida para servicios y eventos en tiempo real.',
    tags: ['Mensajería', 'Ligera', 'Cloud native'],
    iconUrl: icon('go'),
    analogy: 'Un sistema de altavoces interno: rápido y simple, sin la infraestructura de una cinta transportadora.',
    metrics: { complexity: 'Media', scalability: 'Alta', cost: 'Gratis / Pago' }
  },
  redis_streams: {
    name: 'Redis Streams',
    description: 'Streams y consumer groups sobre Redis; simple si ya usás Redis.',
    tags: ['Redis', 'Streams', 'Consumer groups'],
    iconUrl: icon('redis'),
    analogy: 'Usar la misma caja de accesorios para dejar mensajes ordenados. Menos sistemas, más límites.',
    metrics: { complexity: 'Media', scalability: 'Alta', cost: 'Freemium / Pago' },
    affinities: [{ when: { cache: ['redis'] }, score: 2, reason: 'Si ya tenés Redis, evita sumar otro broker para flujos simples.' }]
  },
  no_queue: {
    name: 'Sin colas',
    description: 'Trabajo síncrono dentro del request; simple, pero castiga al usuario si tarda.',
    tags: ['Simple', 'Síncrono', 'MVP'],
    iconUrl: icon('html5'),
    analogy: 'El cliente espera a que la fábrica termine todo antes de llevarse el pedido.',
    metrics: { complexity: 'Baja', scalability: 'Baja', cost: 'Gratis' }
  },

  /* ───────────────────────── Búsqueda ───────────────────────── */

  elasticsearch: {
    name: 'Elasticsearch',
    description: 'Búsqueda full-text y analítica sobre grandes volúmenes de documentos.',
    tags: ['Full-text', 'Analytics', 'Índices'],
    iconUrl: icon('elasticsearch'),
    analogy: 'El índice de una biblioteca gigante. Encontrás agujas en pajares, pero hay que mantener el índice.',
    metrics: { complexity: 'Alta', scalability: 'Muy Alta', cost: 'Gratis / Pago' },
    affinities: [{ when: { queue: ['kafka'] }, score: 1, reason: 'Suele alimentarse desde eventos para mantener el índice actualizado.' }]
  },
  opensearch: {
    name: 'OpenSearch',
    description: 'Búsqueda y analítica open source derivada de Elasticsearch, con dashboards incluidos.',
    tags: ['Full-text', 'Open source', 'Dashboards'],
    iconUrl: icon('opensearch'),
    analogy: 'El mismo índice de biblioteca, pero con una licencia más abierta.',
    metrics: { complexity: 'Alta', scalability: 'Muy Alta', cost: 'Gratis / Pago' }
  },
  meilisearch: {
    name: 'Meilisearch',
    description: 'Buscador simple y rápido con typo-tolerance; ideal para producto y catálogos.',
    tags: ['Búsqueda', 'Typo-tolerant', 'Simple'],
    iconUrl: icon('meilisearch'),
    analogy: 'Un buscador de mostrador: chico, rápido y no necesita un equipo dedicado.',
    metrics: { complexity: 'Baja', scalability: 'Media', cost: 'Gratis / Pago' }
  },
  algolia: {
    name: 'Algolia',
    description: 'Búsqueda como servicio con relevancia, filtros y analytics listos.',
    tags: ['SaaS', 'Relevancia', 'Analytics'],
    iconUrl: icon('algolia'),
    analogy: 'Contratar un bibliotecario experto. Muy bueno, pero pagás por el servicio.',
    metrics: { complexity: 'Baja', scalability: 'Muy Alta', cost: 'Pago por uso' }
  },
  no_search: {
    name: 'Sin buscador dedicado',
    description: 'Búsquedas simples en la base principal; suficiente al principio.',
    tags: ['Simple', 'SQL', 'MVP'],
    iconUrl: icon('html5'),
    analogy: 'Buscar a mano en el depósito. Funciona hasta que el depósito crece.',
    metrics: { complexity: 'Baja', scalability: 'Baja', cost: 'Gratis' }
  },

  /* ───────────────────────── Servidor web ───────────────────────── */

  nginx_server: {
    name: 'Nginx',
    description: 'Servidor web y reverse proxy: TLS, estáticos, balanceo y caché.',
    tags: ['Reverse proxy', 'TLS', 'Estáticos'],
    iconUrl: icon('nginx'),
    analogy: 'El portero del edificio: recibe a todos, deriva a la oficina correcta y guarda copias de los folletos.',
    metrics: { complexity: 'Media', scalability: 'Muy Alta', cost: 'Gratis' },
    affinities: [{ when: { backend: ['laravel', 'django', 'rails', 'symfony'] }, score: 2, reason: 'El reverse proxy estándar para estos stacks en producción.' }]
  },
  apache_server: {
    name: 'Apache HTTP Server',
    description: 'Servidor web clásico con módulos maduros y configuración por directorios.',
    tags: ['Servidor web', 'Módulos', 'Clásico'],
    iconUrl: icon('apache'),
    analogy: 'El portero de toda la vida: conoce cada pasillo y tiene un módulo para casi todo.',
    metrics: { complexity: 'Media', scalability: 'Alta', cost: 'Gratis' }
  },
  caddy: {
    name: 'Caddy',
    description: 'Servidor web con HTTPS automático y configuración mínima.',
    tags: ['HTTPS', 'Simple', 'Reverse proxy'],
    iconUrl: icon('nginx'),
    analogy: 'Un portero que además instala la cerradura y renueva el certificado solo.',
    metrics: { complexity: 'Baja', scalability: 'Alta', cost: 'Gratis' }
  },
  traefik: {
    name: 'Traefik',
    description: 'Reverse proxy cloud-native que descubre servicios y gestiona certificados.',
    tags: ['Cloud native', 'Docker', 'TLS'],
    iconUrl: icon('traefik'),
    analogy: 'Un portero conectado a los planos del edificio: detecta habitaciones nuevas y les asigna puerta.',
    metrics: { complexity: 'Media', scalability: 'Muy Alta', cost: 'Gratis' },
    affinities: [{ when: { containers: ['docker_only', 'kubernetes_containers'] }, score: 2, reason: 'Pensado para descubrir contenedores y servicios automáticamente.' }]
  },
  cloud_lb: {
    name: 'Balanceador gestionado',
    description: 'Load balancer del proveedor cloud: TLS, health checks y distribución de tráfico.',
    tags: ['Cloud', 'Balanceo', 'TLS'],
    iconUrl: icon('cloudflare'),
    analogy: 'Un recepcionista central que reparte clientes entre mostradores sin que hagas fila.',
    metrics: { complexity: 'Baja', scalability: 'Muy Alta', cost: 'Pago por uso' }
  },
  no_server: {
    name: 'Sin servidor propio',
    description: 'Plataformas serverless o estáticas que ya manejan el borde y el TLS.',
    tags: ['Serverless', 'Edge', 'Simple'],
    iconUrl: icon('vercel'),
    analogy: 'Alquilar un local que ya viene con portero y mantenimiento incluido.',
    metrics: { complexity: 'Baja', scalability: 'Muy Alta', cost: 'Freemium / Pago' }
  },

  /* ───────────────────────── DevOps / Cloud ───────────────────────── */

  render: {
    name: 'Render',
    description: 'PaaS con servicios persistentes, bases gestionadas y deploy desde Git.',
    tags: ['PaaS', 'Deploy Git', 'Managed DB'],
    iconUrl: icon('render'),
    analogy: 'Un edificio con oficinas listas: llegás, conectás el repo y trabajás.',
    metrics: { complexity: 'Baja', scalability: 'Alta', cost: 'Pago por uso' },
    affinities: [{ when: { backend: ['rails', 'django'] }, score: 1, reason: 'Buen equilibrio entre simplicidad y servicios persistentes para estos stacks.' }]
  },
  fly_io: {
    name: 'Fly.io',
    description: 'Apps y contenedores cerca del usuario, con bases y volúmenes gestionados.',
    tags: ['Contenedores', 'Edge', 'Global'],
    iconUrl: icon('linux'),
    analogy: 'Sucursales con cocina propia en varias ciudades. Más cerca del cliente, más control.',
    metrics: { complexity: 'Media', scalability: 'Alta', cost: 'Pago por uso' }
  },
  aws: {
    name: 'AWS',
    description: 'La nube más completa: cómputo, datos, auth, colas, CDN y cientos de servicios.',
    tags: ['Cloud', 'Amplia', 'Managed'],
    iconUrl: icon('amazonwebservices', 'plain'),
    analogy: 'Un país entero de infraestructura. Podés construir cualquier cosa, pero necesitás saber dónde está cada cosa.',
    metrics: { complexity: 'Alta', scalability: 'Muy Alta', cost: 'Pago por uso' },
    affinities: [
      { when: { auth: ['cognito'] }, score: 2, reason: 'Cognito, ECS y Route 53 comparten el mismo ecosistema.' },
      { when: { backend: ['spring_boot', 'express', 'nestjs'] }, score: 1, reason: 'Cualquiera de estos backends corre bien en servicios gestionados de AWS.' }
    ]
  },
  azure: {
    name: 'Microsoft Azure',
    description: 'Cloud de Microsoft con integración fuerte a .NET, Active Directory y DevOps.',
    tags: ['Cloud', 'Microsoft', 'Enterprise'],
    iconUrl: icon('azure'),
    analogy: 'La ciudad corporativa de Microsoft: todo conectado con directorios y contratos.',
    metrics: { complexity: 'Alta', scalability: 'Muy Alta', cost: 'Pago por uso' },
    affinities: [{ when: { backend: ['aspnet'] }, score: 3, reason: 'La integración con .NET, Entra ID y Azure DevOps es de primera clase.' }]
  },
  gcp: {
    name: 'Google Cloud',
    description: 'Cloud de Google con BigQuery, Firebase y servicios de datos y Kubernetes.',
    tags: ['Cloud', 'Datos', 'Kubernetes'],
    iconUrl: icon('googlecloud'),
    analogy: 'La ciudad de los datos de Google: analítica, Firebase y Kubernetes en el mismo lugar.',
    metrics: { complexity: 'Alta', scalability: 'Muy Alta', cost: 'Pago por uso' },
    affinities: [{ when: { database: ['firebase_firestore'] }, score: 3, reason: 'Firebase es parte de Google Cloud: cuentas y facturación unificadas.' }]
  },
  digitalocean: {
    name: 'DigitalOcean',
    description: 'Cloud simple con droplets, bases gestionadas y Kubernetes; buena relación precio/simplicidad.',
    tags: ['Cloud', 'Simple', 'VPS'],
    iconUrl: icon('digitalocean'),
    analogy: 'Un barrio industrial ordenado y accesible. Menos servicios que AWS, pero mucho más simple.',
    metrics: { complexity: 'Media', scalability: 'Alta', cost: 'Pago por uso' }
  },
  heroku: {
    name: 'Heroku',
    description: 'PaaS clásico con dynos, add-ons y deploy desde Git; simple para equipos chicos.',
    tags: ['PaaS', 'Add-ons', 'Git'],
    iconUrl: icon('heroku'),
    analogy: 'Un edificio con todo incluido. Fácil de habitar, aunque los extras se pagan aparte.',
    metrics: { complexity: 'Baja', scalability: 'Media', cost: 'Pago por uso' },
    affinities: [{ when: { backend: ['rails'] }, score: 2, reason: 'Rails + Heroku es un camino histórico muy documentado.' }]
  },
  openshift: {
    name: 'OpenShift',
    description: 'Kubernetes empresarial de Red Hat con seguridad, rutas y pipelines integrados.',
    tags: ['Kubernetes', 'Enterprise', 'Red Hat'],
    iconUrl: icon('openshift'),
    analogy: 'Kubernetes con casco y chaleco: más reglas, más seguridad y soporte empresarial.',
    metrics: { complexity: 'Alta', scalability: 'Muy Alta', cost: 'Pago' },
    affinities: [{ when: { route: ['fullstack-enterprise'] }, score: 1, reason: 'Para organizaciones que ya operan contenedores con gobierno y soporte.' }]
  },

  /* ───────────────────────── Contenedores ───────────────────────── */

  docker_only: {
    name: 'Docker',
    description: 'Empaquetado reproducible de la app y sus dependencias, sin orquestador.',
    tags: ['Docker', 'Imágenes', 'Reproducible'],
    iconUrl: icon('docker'),
    analogy: 'Cada servicio viaja en su propia caja etiquetada. Simple y portable.',
    metrics: { complexity: 'Media', scalability: 'Media', cost: 'Gratis' }
  },
  kubernetes_containers: {
    name: 'Kubernetes',
    description: 'Orquestación de contenedores con escalado, service discovery y despliegues graduales.',
    tags: ['Kubernetes', 'Escalado', 'Helm'],
    iconUrl: icon('kubernetes'),
    analogy: 'Una flota de grúas automáticas. Si una falla, otra toma el trabajo sin que el cliente lo note.',
    metrics: { complexity: 'Alta', scalability: 'Muy Alta', cost: 'Alto' },
    affinities: [{ when: { route: ['fullstack-enterprise'] }, score: 2, reason: 'Es el estándar cuando hay varios servicios y equipos.' }]
  },
  openshift_containers: {
    name: 'OpenShift',
    description: 'Distribución empresarial de Kubernetes con seguridad y pipelines incluidos.',
    tags: ['Kubernetes', 'Enterprise', 'Red Hat'],
    iconUrl: icon('openshift'),
    analogy: 'La flota de grúas con inspector y SOP. Más control, más costo.',
    metrics: { complexity: 'Alta', scalability: 'Muy Alta', cost: 'Pago' }
  },
  nomad: {
    name: 'HashiCorp Nomad',
    description: 'Orquestador simple para contenedores y procesos, con menos complejidad que Kubernetes.',
    tags: ['Orquestación', 'Simple', 'HashiCorp'],
    iconUrl: icon('nomad'),
    analogy: 'Una flota más chica y directa. Menos funciones, menos mantenimiento.',
    metrics: { complexity: 'Media', scalability: 'Alta', cost: 'Gratis / Pago' }
  },
  no_containers: {
    name: 'Sin contenedores',
    description: 'Deploy directo en la plataforma o en un servidor con runtime instalado.',
    tags: ['Simple', 'MVP', 'Sin Docker'],
    iconUrl: icon('html5'),
    analogy: 'Mudarse sin cajas: más rápido al principio, más frágil cuando cambia el entorno.',
    metrics: { complexity: 'Baja', scalability: 'Media', cost: 'Gratis' }
  },

  /* ───────────────────────── Infraestructura como código ───────────────────────── */

  terraform: {
    name: 'Terraform',
    description: 'Infraestructura declarativa y versionada, con plan antes de aplicar.',
    tags: ['IaC', 'Declarativo', 'Multi-cloud'],
    iconUrl: icon('terraform'),
    analogy: 'El plano de la obra versionado. Ves qué va a cambiar antes de tocar un ladrillo.',
    metrics: { complexity: 'Media', scalability: 'Alta', cost: 'Gratis / Pago' },
    affinities: [{ when: { devops: ['aws', 'azure', 'gcp'] }, score: 3, reason: 'Gestiona recursos de cualquiera de estas nubes con el mismo flujo.' }]
  },
  ansible: {
    name: 'Ansible',
    description: 'Automatización de configuración y despliegues sobre servidores existentes.',
    tags: ['IaC', 'Configuración', 'Agentes'],
    iconUrl: icon('ansible'),
    analogy: 'Un capataz que recorre la obra y deja cada habitación como dice el manual.',
    metrics: { complexity: 'Media', scalability: 'Alta', cost: 'Gratis' },
    affinities: [{ when: { devops: ['hostinger_vps', 'digitalocean'] }, score: 2, reason: 'Muy útil cuando administrás servidores propios.' }]
  },
  chef: {
    name: 'Chef',
    description: 'Configuración de servidores como código con recetas y roles.',
    tags: ['IaC', 'Chef', 'Configuración'],
    iconUrl: icon('chef'),
    analogy: 'Recetas de cocina para cada servidor. Muy potente, pero hay que mantener las recetas.',
    metrics: { complexity: 'Alta', scalability: 'Alta', cost: 'Pago' }
  },
  pulumi: {
    name: 'Pulumi',
    description: 'Infraestructura como código en lenguajes reales (TypeScript, Python, Go).',
    tags: ['IaC', 'TypeScript', 'Multi-cloud'],
    iconUrl: icon('terraform'),
    analogy: 'El plano de la obra escrito en el mismo idioma que tu app. Más natural para developers.',
    metrics: { complexity: 'Media', scalability: 'Alta', cost: 'Freemium / Pago' }
  },
  cloudformation: {
    name: 'CloudFormation',
    description: 'Infraestructura declarativa nativa de AWS, integrada con IAM y el resto de servicios.',
    tags: ['AWS', 'IaC', 'Nativo'],
    iconUrl: icon('amazonwebservices', 'plain'),
    analogy: 'El plano oficial de AWS. Todo encaja, pero quedás dentro de ese país.',
    metrics: { complexity: 'Alta', scalability: 'Muy Alta', cost: 'Gratis' },
    affinities: [{ when: { devops: ['aws'] }, score: 2, reason: 'No agrega otra herramienta si ya vivís en AWS.' }]
  },
  no_iac: {
    name: 'Sin IaC',
    description: 'Configuración manual desde la consola del proveedor; rápida al principio, difícil de repetir.',
    tags: ['Manual', 'Consola', 'MVP'],
    iconUrl: icon('html5'),
    analogy: 'Construir sin plano. Podés avanzar, pero cada cambio depende de la memoria.',
    metrics: { complexity: 'Baja', scalability: 'Baja', cost: 'Gratis' }
  },

  /* ───────────────────────── Monitoreo / observabilidad ───────────────────────── */

  prometheus_grafana: {
    name: 'Prometheus + Grafana',
    description: 'Métricas y dashboards open source; el estándar de facto en Kubernetes.',
    tags: ['Métricas', 'Dashboards', 'Open source'],
    iconUrl: icon('prometheus'),
    analogy: 'Un tablero de instrumentos y un panel de control. Ves la presión antes de que explote.',
    metrics: { complexity: 'Media', scalability: 'Alta', cost: 'Gratis / Pago' },
    affinities: [{ when: { containers: ['kubernetes_containers'] }, score: 2, reason: 'Se integra de forma natural con Kubernetes.' }]
  },
  elk: {
    name: 'ELK Stack',
    description: 'Elasticsearch + Logstash + Kibana para centralizar logs y buscar incidentes.',
    tags: ['Logs', 'Elasticsearch', 'Kibana'],
    iconUrl: icon('elasticsearch'),
    analogy: 'Un archivo central de todas las conversaciones de la fábrica. Podés buscar cualquier frase.',
    metrics: { complexity: 'Alta', scalability: 'Muy Alta', cost: 'Gratis / Pago' },
    affinities: [{ when: { queue: ['kafka'] }, score: 1, reason: 'Kafka suele alimentar el pipeline de logs y eventos.' }]
  },
  datadog: {
    name: 'Datadog',
    description: 'Observabilidad SaaS: métricas, logs, trazas y alertas en un solo lugar.',
    tags: ['SaaS', 'APM', 'Alertas'],
    iconUrl: icon('datadog'),
    analogy: 'Un conserje que monitorea todos los pasillos y te avisa por radio.',
    metrics: { complexity: 'Baja', scalability: 'Muy Alta', cost: 'Pago por uso' }
  },
  sentry: {
    name: 'Sentry',
    description: 'Seguimiento de errores y rendimiento con contexto de releases y usuarios.',
    tags: ['Errores', 'APM', 'Releases'],
    iconUrl: icon('sentry'),
    analogy: 'Una alarma que te dice exactamente en qué habitación y con qué herramienta falló algo.',
    metrics: { complexity: 'Baja', scalability: 'Muy Alta', cost: 'Freemium / Pago' },
    affinities: [{ when: { route: ['mobile-ios', 'mobile-android', 'mobile-cross'] }, score: 2, reason: 'Los SDKs móviles reportan crashes con stack traces y contexto.' }]
  },
  cloudwatch: {
    name: 'CloudWatch',
    description: 'Métricas, logs y alarmas nativas de AWS.',
    tags: ['AWS', 'Métricas', 'Alarmas'],
    iconUrl: icon('amazonwebservices', 'plain'),
    analogy: 'El tablero oficial de AWS. No es el más lindo, pero está conectado a todo.',
    metrics: { complexity: 'Media', scalability: 'Muy Alta', cost: 'Pago por uso' },
    affinities: [{ when: { devops: ['aws'] }, score: 2, reason: 'Viene incluido con los servicios de AWS y no requiere otro agente.' }]
  },
  new_relic: {
    name: 'New Relic',
    description: 'APM y observabilidad SaaS con trazas distribuidas y alertas.',
    tags: ['APM', 'Trazas', 'SaaS'],
    iconUrl: icon('newrelic'),
    analogy: 'Un inspector externo que sigue cada pedido por toda la fábrica.',
    metrics: { complexity: 'Baja', scalability: 'Muy Alta', cost: 'Pago por uso' }
  },
  no_monitoring: {
    name: 'Sin monitoreo dedicado',
    description: 'Solo logs del proveedor; suficiente para un MVP, riesgoso en producción.',
    tags: ['Básico', 'Logs', 'MVP'],
    iconUrl: icon('html5'),
    analogy: 'Enterarte de los problemas cuando el cliente se queja.',
    metrics: { complexity: 'Baja', scalability: 'Baja', cost: 'Gratis' }
  },

  /* ───────────────────────── CI/CD ───────────────────────── */

  jenkins: {
    name: 'Jenkins',
    description: 'Servidor de automatización extensible con plugins para casi cualquier stack.',
    tags: ['CI/CD', 'Plugins', 'Self-hosted'],
    iconUrl: icon('jenkins'),
    analogy: 'Un taller de automatización con una herramienta para cada oficio. Muy flexible, más mantenimiento.',
    metrics: { complexity: 'Alta', scalability: 'Alta', cost: 'Gratis' },
    affinities: [{ when: { backend: ['spring_boot'] }, score: 2, reason: 'Muy usado en empresas Java con pipelines existentes.' }]
  },
  circleci: {
    name: 'CircleCI',
    description: 'CI/CD SaaS con configuración YAML, caché y ejecución paralela.',
    tags: ['CI/CD', 'SaaS', 'Paralelo'],
    iconUrl: icon('circleci'),
    analogy: 'Un inspector externo rápido. Configurás y trabajás, sin mantener servidores.',
    metrics: { complexity: 'Baja', scalability: 'Alta', cost: 'Freemium / Pago' }
  },
  azure_devops: {
    name: 'Azure DevOps',
    description: 'Pipelines, repos, boards y artefactos integrados en el ecosistema Microsoft.',
    tags: ['CI/CD', 'Azure', 'Boards'],
    iconUrl: icon('azuredevops'),
    analogy: 'La fábrica completa de Microsoft: tablero, planos, control de calidad y entrega.',
    metrics: { complexity: 'Media', scalability: 'Alta', cost: 'Freemium / Pago' },
    affinities: [{ when: { devops: ['azure'] }, score: 3, reason: 'Pipelines y entornos se integran con Azure de forma directa.' }]
  },
  bitbucket_pipelines: {
    name: 'Bitbucket Pipelines',
    description: 'CI/CD integrado en Bitbucket con contenedores y despliegues por rama.',
    tags: ['CI/CD', 'Bitbucket', 'Contenedores'],
    iconUrl: icon('bitbucket'),
    analogy: 'El inspector vive en el mismo edificio que el código. Menos paneles.',
    metrics: { complexity: 'Baja', scalability: 'Alta', cost: 'Freemium / Pago' }
  },
  no_cicd: {
    name: 'Sin CI/CD',
    description: 'Deploy manual; simple al principio, pero fácil de romper y difícil de auditar.',
    tags: ['Manual', 'MVP', 'Simple'],
    iconUrl: icon('html5'),
    analogy: 'Cada entrega la hace una persona a mano. Funciona hasta que hay prisa.',
    metrics: { complexity: 'Baja', scalability: 'Baja', cost: 'Gratis' }
  },

  /* ───────────────────────── Autenticación ───────────────────────── */

  keycloak: {
    name: 'Keycloak',
    description: 'Identity provider open source con OIDC, SAML, roles y federación.',
    tags: ['OIDC', 'SAML', 'Self-hosted'],
    iconUrl: icon('keycloak'),
    analogy: 'Un guardia de seguridad propio, con reglamentos y llaves maestras. Muy completo, pero hay que operarlo.',
    metrics: { complexity: 'Alta', scalability: 'Alta', cost: 'Gratis' },
    affinities: [{ when: { backend: ['spring_boot'] }, score: 2, reason: 'Se integra con Spring Security y permite control total de identidad.' }]
  },
  firebase_auth: {
    name: 'Firebase Auth',
    description: 'Login social, email y teléfono con SDKs móviles y web.',
    tags: ['Firebase', 'OAuth', 'Mobile'],
    iconUrl: icon('firebase'),
    analogy: 'Un guardia que ya conoce a los clientes de Google, Apple y Facebook.',
    metrics: { complexity: 'Baja', scalability: 'Muy Alta', cost: 'Freemium / Pago' },
    affinities: [
      { when: { database: ['firebase_firestore'] }, score: 3, reason: 'Firestore y Firebase Auth comparten proyecto y SDK.' },
      { when: { route: ['mobile-ios', 'mobile-android', 'mobile-cross'] }, score: 2, reason: 'SDKs nativos y login social resueltos para mobile.' }
    ]
  },
  clerk: {
    name: 'Clerk',
    description: 'Autenticación y gestión de usuarios con componentes React listos.',
    tags: ['React', 'OAuth', 'Componentes'],
    iconUrl: icon('clerk'),
    analogy: 'Un guardia con mostrador ya diseñado. Pegás el componente y tenés login.',
    metrics: { complexity: 'Baja', scalability: 'Muy Alta', cost: 'Freemium / Pago' },
    affinities: [{ when: { frontend: ['react', 'nextjs'] }, score: 2, reason: 'Componentes y SDKs pensados para React/Next.' }]
  },
  oauth2: {
    name: 'OAuth2 / OIDC',
    description: 'Estándar abierto para delegar identidad a Google, GitHub, Microsoft u otro proveedor.',
    tags: ['OAuth2', 'OIDC', 'Estándar'],
    iconUrl: icon('auth0'),
    analogy: 'Un carnet aceptado en muchos edificios. No inventás el sistema, seguís el estándar.',
    metrics: { complexity: 'Media', scalability: 'Muy Alta', cost: 'Gratis' }
  },

  /* ───────────────────────── Mobile ───────────────────────── */

  swift_xcode: {
    name: 'Swift + Xcode',
    description: 'Desarrollo nativo de iOS con SwiftUI/UIKit, el SDK de Apple y Xcode.',
    tags: ['iOS', 'Swift', 'Xcode'],
    iconUrl: icon('swift'),
    analogy: 'Construir la app con los materiales oficiales de Apple. Mejor integración, pero solo para su ecosistema.',
    metrics: { complexity: 'Media', scalability: 'Alta', cost: 'Gratis (Mac)' },
    bestPractices: ['Usa SwiftUI para UI nueva.', 'Gestiona el ciclo de vida con el SDK.', 'Publica con TestFlight.'],
    affinities: [{ when: { route: ['mobile-ios'] }, score: 3, reason: 'Es el camino nativo y el que mejor aprovecha iOS.' }]
  },
  objectivec_xcode: {
    name: 'Objective-C + Xcode',
    description: 'Lenguaje histórico de iOS; útil para mantener apps y librerías antiguas.',
    tags: ['iOS', 'Objective-C', 'Xcode'],
    iconUrl: icon('objectivec'),
    analogy: 'Mantener una casa antigua con planos originales. Sólida, pero con menos gente que sepa repararla.',
    metrics: { complexity: 'Alta', scalability: 'Media', cost: 'Gratis (Mac)' },
    affinities: [{ when: { route: ['mobile-ios'] }, score: 1, reason: 'Solo si hay código existente o una librería que lo requiere.' }]
  },
  kotlin_android: {
    name: 'Kotlin + Android Studio',
    description: 'Desarrollo nativo Android con Jetpack Compose y el SDK de Google.',
    tags: ['Android', 'Kotlin', 'Compose'],
    iconUrl: icon('kotlin'),
    analogy: 'Construir con los materiales oficiales de Android. Muy integrado, pero atado al ecosistema.',
    metrics: { complexity: 'Media', scalability: 'Alta', cost: 'Gratis' },
    bestPractices: ['Usa Jetpack Compose.', 'Sigue las guías de Material.', 'Prueba en varios tamaños.'],
    affinities: [{ when: { route: ['mobile-android'] }, score: 3, reason: 'El lenguaje y las herramientas recomendadas por Google.' }]
  },
  java_android: {
    name: 'Java + Android Studio',
    description: 'Desarrollo Android clásico en Java; común en apps y equipos existentes.',
    tags: ['Android', 'Java', 'Legacy'],
    iconUrl: icon('android'),
    analogy: 'Mantener una app Android de la vieja escuela. Funciona, pero el ecosistema empuja hacia Kotlin.',
    metrics: { complexity: 'Media', scalability: 'Media', cost: 'Gratis' },
    affinities: [{ when: { route: ['mobile-android'] }, score: 1, reason: 'Útil si el equipo o el código ya están en Java.' }]
  },
  react_native: {
    name: 'React Native',
    description: 'Apps iOS y Android con React y componentes nativos; un solo código base.',
    tags: ['Cross-platform', 'React', 'Mobile'],
    iconUrl: icon('react'),
    analogy: 'Un mismo plano para dos edificios. Reutilizás mucho, pero algunos detalles necesitan ajuste local.',
    metrics: { complexity: 'Media', scalability: 'Alta', cost: 'Gratis' },
    affinities: [{ when: { frontend: ['react', 'nextjs'] }, score: 2, reason: 'Si el equipo ya sabe React, reutiliza lenguaje y patrones.' }]
  },
  flutter: {
    name: 'Flutter',
    description: 'Apps multiplataforma con Dart y widgets propios; UI consistente en iOS y Android.',
    tags: ['Cross-platform', 'Dart', 'Widgets'],
    iconUrl: icon('flutter'),
    analogy: 'Un mismo mobiliario para dos locales. Se ve idéntico y se arma una sola vez.',
    metrics: { complexity: 'Media', scalability: 'Alta', cost: 'Gratis' },
    affinities: [{ when: { route: ['mobile-cross'] }, score: 2, reason: 'Muy buena consistencia visual y un solo código para ambas tiendas.' }]
  },
  ionic: {
    name: 'Ionic',
    description: 'Apps híbridas con tecnologías web (Angular, React o Vue) dentro de un contenedor nativo.',
    tags: ['Híbrida', 'Web', 'Capacitor'],
    iconUrl: icon('ionic'),
    analogy: 'Meter la web en una funda de teléfono. Rápido de construir, con límites en lo nativo.',
    metrics: { complexity: 'Baja', scalability: 'Media', cost: 'Gratis' },
    affinities: [{ when: { frontend: ['angular', 'react', 'vue'] }, score: 2, reason: 'Reutiliza el equipo y el código web existente.' }]
  },
  dotnet_maui: {
    name: '.NET MAUI',
    description: 'Apps multiplataforma con C# y XAML dentro del ecosistema .NET.',
    tags: ['.NET', 'C#', 'Cross-platform'],
    iconUrl: icon('dotnetcore'),
    analogy: 'Un mismo plano en el idioma de Microsoft. Muy cómodo si el equipo ya vive en .NET.',
    metrics: { complexity: 'Media', scalability: 'Alta', cost: 'Gratis' },
    affinities: [{ when: { backend: ['aspnet'] }, score: 3, reason: 'Comparte C# y .NET con el backend: un solo lenguaje.' }]
  },
  pwa: {
    name: 'PWA',
    description: 'Web instalable con service workers, offline y notificaciones; sin tiendas de apps.',
    tags: ['PWA', 'Web', 'Instalable'],
    iconUrl: icon('html5'),
    analogy: 'Una web que se pone el disfraz de app. Barata y universal, con acceso limitado a lo nativo.',
    metrics: { complexity: 'Baja', scalability: 'Alta', cost: 'Gratis' },
    affinities: [{ when: { route: ['frontend', 'mobile-cross'] }, score: 1, reason: 'Si no necesitás hardware nativo, evitás dos apps y dos tiendas.' }]
  }
};
