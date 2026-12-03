import { ChangeDetectionStrategy, Component, computed, output, signal } from '@angular/core';
import { FlowScenarioId } from '../../models/flow.models';
import { LEARN_CHAPTERS, estimateTraffic } from '../../models/learn.models';

interface JourneyStep {
  number: string;
  title: string;
  description: string;
  latency: string;
  accent: string;
}

@Component({
  selector: 'app-learn-view',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="relative h-full w-full overflow-y-auto overscroll-contain">
      <div class="pointer-events-none absolute inset-0">
        <div class="absolute -left-32 top-10 h-[420px] w-[420px] rounded-full bg-cyan-400/20 blur-[130px]"></div>
        <div class="absolute right-0 top-32 h-[380px] w-[380px] rounded-full bg-emerald-300/15 blur-[120px]"></div>
        <div class="absolute bottom-0 left-1/3 h-[300px] w-[520px] rounded-full bg-sky-300/10 blur-[120px]"></div>
      </div>

      <div class="relative mx-auto flex w-full max-w-[1440px] gap-8 px-4 pb-24 pt-24 lg:px-8">
        <aside class="hidden w-[268px] shrink-0 lg:block">
          <div class="sticky top-24 flex flex-col gap-4">
            <div class="rounded-3xl border border-white/10 bg-white/[0.06] p-4 shadow-[0_20px_60px_rgba(0,0,0,0.28)] backdrop-blur-xl">
              <p class="px-1 text-[10px] font-bold uppercase tracking-[0.22em] text-cyan-300/80">Guía</p>
              <nav class="mt-3 flex flex-col gap-1" aria-label="Capítulos de la guía">
                @for (chapter of chapters; track chapter.id) {
                  <button
                    type="button"
                    [disabled]="chapter.status === 'soon'"
                    class="group flex w-full items-start gap-3 rounded-2xl px-2.5 py-2.5 text-left transition-colors"
                    [class.bg-cyan-400/10]="chapter.status === 'ready'"
                    [class.ring-1]="chapter.status === 'ready'"
                    [class.ring-cyan-300/30]="chapter.status === 'ready'"
                    [class.opacity-45]="chapter.status === 'soon'"
                    [class.cursor-not-allowed]="chapter.status === 'soon'"
                  >
                    <span
                      class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold"
                      [class.border-cyan-300/50]="chapter.status === 'ready'"
                      [class.text-cyan-200]="chapter.status === 'ready'"
                      [class.border-white/15]="chapter.status === 'soon'"
                      [class.text-slate-400]="chapter.status === 'soon'"
                    >{{ chapter.number }}</span>
                    <span class="min-w-0">
                      <span class="block text-sm font-semibold text-white">{{ chapter.title }}</span>
                      <span class="mt-0.5 block text-[11px] leading-snug text-slate-400">{{ chapter.summary }}</span>
                    </span>
                  </button>
                }
              </nav>
            </div>

            <div class="rounded-3xl border border-emerald-300/20 bg-emerald-300/[0.06] p-4 backdrop-blur-xl">
              <p class="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-200/80">Sugerencias, no reglas</p>
              <p class="mt-2 text-xs leading-relaxed text-slate-300">
                Cada capítulo propone un camino y muestra sus tradeoffs. Podés cambiarlo: el sistema es tuyo.
              </p>
            </div>
          </div>
        </aside>

        <article class="min-w-0 flex-1">
          <div class="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            @for (chapter of chapters; track chapter.id) {
              <span
                class="shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold"
                [class.border-cyan-300/40]="chapter.status === 'ready'"
                [class.bg-cyan-400/10]="chapter.status === 'ready'"
                [class.text-cyan-200]="chapter.status === 'ready'"
                [class.border-white/10]="chapter.status === 'soon'"
                [class.text-slate-500]="chapter.status === 'soon'"
              >{{ chapter.number }} · {{ chapter.title }}</span>
            }
          </div>

          <header class="relative overflow-hidden rounded-[32px] border border-white/15 bg-white/[0.07] p-6 shadow-[0_30px_90px_rgba(0,0,0,0.35)] backdrop-blur-2xl lg:p-10">
            <div class="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-gradient-to-br from-cyan-300/30 to-emerald-300/10 blur-2xl"></div>
            <div class="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent"></div>

            <p class="text-[11px] font-bold uppercase tracking-[0.28em] text-cyan-200">Capítulo 01 · Fundamentos</p>
            <h1 class="mt-3 max-w-3xl text-4xl font-black leading-[1.05] tracking-tight text-white sm:text-5xl">
              Cómo viaja una petición
            </h1>
            <p class="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Antes de elegir NestJS, Postgres o Kubernetes, entendé qué viaja, cuánto tarda y dónde se rompe.
              Las herramientas son consecuencias de estas preguntas, no el punto de partida.
            </p>

            <div class="mt-5 flex flex-wrap gap-2">
              @for (chip of ['Usuarios', 'Tráfico', 'Peticiones', 'Latencia', 'Caché', 'Almacenamiento']; track chip) {
                <span class="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-[11px] font-medium text-slate-200">{{ chip }}</span>
              }
            </div>

            <div class="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                (click)="openMap.emit('first-load')"
                class="rounded-full bg-gradient-to-r from-cyan-300 to-emerald-300 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-[0_12px_30px_rgba(34,211,238,0.25)] transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200"
              >
                Ver primera carga en el mapa
              </button>
              <button
                type="button"
                (click)="build.emit()"
                class="rounded-full border border-white/20 bg-white/[0.06] px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Ir al constructor
              </button>
            </div>

            <div class="mt-8 grid gap-3 sm:grid-cols-3">
              <div class="rounded-2xl border border-white/10 bg-black/15 p-4">
                <p class="text-[10px] font-bold uppercase tracking-widest text-slate-400">Una petición</p>
                <p class="mt-1 text-2xl font-black text-white">8 saltos</p>
                <p class="mt-1 text-[11px] text-slate-400">DNS, TLS, edge, web, API, caché, datos, vuelta.</p>
              </div>
              <div class="rounded-2xl border border-white/10 bg-black/15 p-4">
                <p class="text-[10px] font-bold uppercase tracking-widest text-slate-400">Presupuesto</p>
                <p class="mt-1 text-2xl font-black text-white">~150 ms</p>
                <p class="mt-1 text-[11px] text-slate-400">Ejemplo de primera carga en un buen día.</p>
              </div>
              <div class="rounded-2xl border border-white/10 bg-black/15 p-4">
                <p class="text-[10px] font-bold uppercase tracking-widest text-slate-400">La pregunta útil</p>
                <p class="mt-1 text-2xl font-black text-white">¿Cuántas a la vez?</p>
                <p class="mt-1 text-[11px] text-slate-400">El promedio no dimensiona; el pico sí.</p>
              </div>
            </div>
          </header>

          <section class="mt-8 rounded-[28px] border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl lg:p-8">
            <p class="text-[10px] font-bold uppercase tracking-[0.24em] text-cyan-200/80">01 · Personas y carga</p>
            <h2 class="mt-2 text-2xl font-black tracking-tight text-white">Usuarios, tráfico y peticiones</h2>
            <p class="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300">
              Un usuario no es una conexión. Un usuario activo puede hacer una petición o cien, y no todas llegan al mismo tiempo.
              Para dimensionar, separá cuatro números: cuántos son, cuántos están a la vez, cuántas peticiones hacen y cuánto pesa la cola.
            </p>

            <div class="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              @for (metric of [
                { label: 'Usuarios activos', value: '10.000 / día', hint: 'Personas distintas que usan el producto.' },
                { label: 'Concurrentes', value: '~500', hint: 'Las que están dentro en el mismo instante.' },
                { label: 'RPS promedio', value: '2,3', hint: 'Peticiones por segundo repartidas en el día.' },
                { label: 'RPS pico', value: '~12', hint: 'El número que usa infraestructura para dimensionar.' }
              ]; track metric.label) {
                <div class="rounded-2xl border border-white/10 bg-black/15 p-4">
                  <p class="text-[10px] font-bold uppercase tracking-widest text-slate-400">{{ metric.label }}</p>
                  <p class="mt-1 text-xl font-black text-white">{{ metric.value }}</p>
                  <p class="mt-1.5 text-[11px] leading-snug text-slate-400">{{ metric.hint }}</p>
                </div>
              }
            </div>

            <div class="mt-5 grid gap-3 lg:grid-cols-[1.1fr_0.9fr]">
              <div class="rounded-2xl border border-cyan-300/20 bg-cyan-300/[0.06] p-4">
                <p class="text-[10px] font-bold uppercase tracking-widest text-cyan-200">Las dos fórmulas que importan</p>
                <div class="mt-3 space-y-3 font-mono text-xs text-slate-200">
                  <p><span class="text-cyan-300">RPS promedio</span> = peticiones/día ÷ 86.400</p>
                  <p><span class="text-cyan-300">RPS pico</span> ≈ RPS promedio × factor de pico</p>
                </div>
                <p class="mt-3 text-[11px] leading-relaxed text-slate-400">
                  86.400 son los segundos de un día. El factor de pico suele estar entre 3 y 10 según el producto.
                </p>
              </div>
              <div class="rounded-2xl border border-emerald-300/20 bg-emerald-300/[0.06] p-4">
                <p class="text-[10px] font-bold uppercase tracking-widest text-emerald-200">Ejemplo concreto</p>
                <p class="mt-3 text-sm leading-relaxed text-slate-200">
                  10.000 usuarios × 20 peticiones/día = 200.000 peticiones.
                  Eso da 2,3 RPS promedio. Con un pico de 5×, necesitás aguantar ~12 RPS.
                </p>
                <p class="mt-3 text-[11px] leading-relaxed text-slate-400">
                  El pico decide si el sistema se cae; el promedio decide cuánto cuesta mantenerlo.
                </p>
              </div>
            </div>
          </section>

          <section class="mt-8 rounded-[28px] border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl lg:p-8">
            <p class="text-[10px] font-bold uppercase tracking-[0.24em] text-cyan-200/80">02 · El recorrido</p>
            <h2 class="mt-2 text-2xl font-black tracking-tight text-white">El viaje de una petición</h2>
            <p class="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300">
              Cada salto agrega latencia y puede fallar. Este es el orden típico de una primera carga; una consulta de datos se salta DNS y assets, pero repite web, API, caché y base.
            </p>

            <ol class="mt-5 space-y-2">
              @for (step of journey; track step.number) {
                <li class="group flex items-start gap-3 rounded-2xl border border-white/10 bg-black/10 p-3 transition-colors hover:bg-white/[0.04]">
                  <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-[11px] font-black text-white">{{ step.number }}</span>
                  <div class="min-w-0 flex-1">
                    <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <h3 class="text-sm font-bold text-white">{{ step.title }}</h3>
                      <span class="rounded-full bg-white/[0.06] px-2 py-0.5 font-mono text-[10px]" [class]="step.accent">{{ step.latency }}</span>
                    </div>
                    <p class="mt-0.5 text-[11px] leading-relaxed text-slate-400">{{ step.description }}</p>
                  </div>
                </li>
              }
            </ol>

            <div class="mt-4 flex flex-wrap gap-2">
              <button type="button" (click)="openMap.emit('first-load')" class="rounded-full border border-cyan-300/30 bg-cyan-300/10 px-3.5 py-1.5 text-[11px] font-semibold text-cyan-100 transition hover:bg-cyan-300/15">
                Ver primera carga en el mapa
              </button>
              <button type="button" (click)="openMap.emit('data')" class="rounded-full border border-emerald-300/30 bg-emerald-300/10 px-3.5 py-1.5 text-[11px] font-semibold text-emerald-100 transition hover:bg-emerald-300/15">
                Ver consulta de datos en el mapa
              </button>
            </div>

            <p class="mt-3 text-[11px] leading-relaxed text-slate-500">
              Los milisegundos son un ejemplo didáctico. Lo que importa es el orden, qué se puede cachear y qué no.
            </p>
          </section>

          <section class="mt-8 rounded-[28px] border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl lg:p-8">
            <p class="text-[10px] font-bold uppercase tracking-[0.24em] text-cyan-200/80">03 · Capacidad</p>
            <h2 class="mt-2 text-2xl font-black tracking-tight text-white">Latencia, throughput y concurrencia</h2>
            <p class="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300">
              Son tres cosas distintas y se confunden todo el tiempo. Una API puede tener mucha capacidad por segundo y, aun así, responder lento si cada request espera.
            </p>

            <div class="mt-5 grid gap-3 md:grid-cols-3">
              <div class="rounded-2xl border border-white/10 bg-black/15 p-4">
                <p class="text-[10px] font-bold uppercase tracking-widest text-cyan-200">Latencia</p>
                <p class="mt-2 text-sm leading-relaxed text-slate-300">Cuánto tarda <strong class="text-white">una</strong> petición. Se mide en p50, p95 y p99; el p95 es el que sufre el usuario.</p>
              </div>
              <div class="rounded-2xl border border-white/10 bg-black/15 p-4">
                <p class="text-[10px] font-bold uppercase tracking-widest text-emerald-200">Throughput</p>
                <p class="mt-2 text-sm leading-relaxed text-slate-300">Cuántas peticiones por segundo puede procesar el sistema. Es capacidad, no velocidad.</p>
              </div>
              <div class="rounded-2xl border border-white/10 bg-black/15 p-4">
                <p class="text-[10px] font-bold uppercase tracking-widest text-violet-200">Concurrencia</p>
                <p class="mt-2 text-sm leading-relaxed text-slate-300">Cuántas peticiones están en vuelo al mismo tiempo. Ahí aparecen las conexiones y los locks.</p>
              </div>
            </div>

            <div class="mt-4 rounded-2xl border border-violet-300/20 bg-violet-300/[0.06] p-4">
              <p class="text-[10px] font-bold uppercase tracking-widest text-violet-200">Ley de Little</p>
              <p class="mt-2 font-mono text-xs text-slate-200">concurrentes ≈ RPS × latencia (segundos)</p>
              <p class="mt-2 text-[11px] leading-relaxed text-slate-400">
                100 RPS con 200 ms de latencia = 20 peticiones en vuelo. Si tu pool de conexiones es 10, la cola crece aunque el CPU esté tranquilo.
              </p>
            </div>
          </section>

          <section class="mt-8 rounded-[28px] border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl lg:p-8">
            <p class="text-[10px] font-bold uppercase tracking-[0.24em] text-cyan-200/80">04 · Límites</p>
            <h2 class="mt-2 text-2xl font-black tracking-tight text-white">Dónde se rompe primero</h2>
            <p class="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300">
              Escalar no es solo agregar servidores. El primer límite suele estar escondido en una conexión, un lock o una consulta que no usa índice.
            </p>

            <div class="mt-5 grid gap-3 md:grid-cols-2">
              @for (limit of [
                { title: 'CPU del servidor', symptom: 'Latencia sube y el CPU está al 100%.', fix: 'Mover trabajo a caché, colas o más instancias.' },
                { title: 'Conexiones a la base', symptom: 'Timeouts aunque la base esté sana.', fix: 'Pooling, pgBouncer o menos round-trips.' },
                { title: 'Red entre servicios', symptom: 'p95 alto y payloads grandes.', fix: 'Comprimir, paginar y evitar chats innecesarios.' },
                { title: 'Disco y almacenamiento', symptom: 'Escrituras lentas y backups eternos.', fix: 'Índices, particiones, archivos fuera de la DB.' },
                { title: 'Locks y contención', symptom: 'Picos de espera en escrituras concurrentes.', fix: 'Transacciones cortas y colas por clave.' },
                { title: 'Dependencia externa', symptom: 'Tu API espera a un tercero.', fix: 'Timeout, reintento con backoff y fallback.' }
              ]; track limit.title) {
                <div class="rounded-2xl border border-white/10 bg-black/10 p-4">
                  <h3 class="text-sm font-bold text-white">{{ limit.title }}</h3>
                  <p class="mt-1 text-[11px] leading-relaxed text-slate-400">{{ limit.symptom }}</p>
                  <p class="mt-2 text-[11px] leading-relaxed text-emerald-200/90">{{ limit.fix }}</p>
                </div>
              }
            </div>
          </section>

          <section class="mt-8 rounded-[28px] border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl lg:p-8">
            <p class="text-[10px] font-bold uppercase tracking-[0.24em] text-cyan-200/80">05 · Memoria y datos</p>
            <h2 class="mt-2 text-2xl font-black tracking-tight text-white">Caché y almacenamiento</h2>
            <p class="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300">
              La caché evita trabajo; el almacenamiento conserva la verdad. Confundirlos es la causa número uno de datos inconsistentes.
            </p>

            <div class="mt-5 grid gap-3 md:grid-cols-3">
              <div class="rounded-2xl border border-cyan-300/20 bg-cyan-300/[0.06] p-4">
                <p class="text-[10px] font-bold uppercase tracking-widest text-cyan-200">Caché</p>
                <p class="mt-2 text-sm leading-relaxed text-slate-300">Copia rápida y descartable. Tiene TTL, tamaño y una política de invalidación. Si se pierde, se reconstruye.</p>
              </div>
              <div class="rounded-2xl border border-emerald-300/20 bg-emerald-300/[0.06] p-4">
                <p class="text-[10px] font-bold uppercase tracking-widest text-emerald-200">Almacenamiento</p>
                <p class="mt-2 text-sm leading-relaxed text-slate-300">La fuente de verdad. Acá viven usuarios, pedidos y archivos. Se mide en GB, IOPS y costo por mes.</p>
              </div>
              <div class="rounded-2xl border border-amber-300/20 bg-amber-300/[0.06] p-4">
                <p class="text-[10px] font-bold uppercase tracking-widest text-amber-200">Backup</p>
                <p class="mt-2 text-sm leading-relaxed text-slate-300">No es caché ni réplica. Es la capacidad de volver atrás. Definí RPO y RTO antes de necesitarlo.</p>
              </div>
            </div>

            <div class="mt-4 grid gap-3 lg:grid-cols-2">
              <div class="rounded-2xl border border-white/10 bg-black/15 p-4">
                <p class="text-[10px] font-bold uppercase tracking-widest text-slate-400">Impacto de la caché</p>
                <p class="mt-2 font-mono text-xs text-slate-200">RPS a la base = RPS pico × (1 − hit ratio)</p>
                <p class="mt-2 text-[11px] leading-relaxed text-slate-400">
                  100 RPS con 80% de acierto = 20 RPS a la base. El resto lo resuelve el edge o Redis.
                </p>
              </div>
              <div class="rounded-2xl border border-white/10 bg-black/15 p-4">
                <p class="text-[10px] font-bold uppercase tracking-widest text-slate-400">Crecimiento de datos</p>
                <p class="mt-2 font-mono text-xs text-slate-200">tamaño ≈ objetos × tamaño × (1 + overhead)</p>
                <p class="mt-2 text-[11px] leading-relaxed text-slate-400">
                  10.000 usuarios × 2 KB = 20 MB. Si cada usuario sube una foto de 2 MB, son 20 GB por lote.
                </p>
              </div>
            </div>
          </section>

          <section class="mt-8 rounded-[28px] border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl lg:p-8">
            <p class="text-[10px] font-bold uppercase tracking-[0.24em] text-cyan-200/80">06 · Decisiones</p>
            <h2 class="mt-2 text-2xl font-black tracking-tight text-white">Sugerencias, no dogmas</h2>
            <p class="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300">
              Una recomendación es una hipótesis con contexto. Si tu problema cambia, la herramienta también puede cambiar.
            </p>

            <div class="mt-5 overflow-hidden rounded-2xl border border-white/10">
              <div class="hidden grid-cols-[1.1fr_1fr_1fr] gap-4 bg-white/[0.06] px-4 py-2.5 text-[10px] font-bold uppercase tracking-widest text-slate-400 md:grid">
                <span>Si necesitás…</span><span>Sugerencia inicial</span><span>Alternativas válidas</span>
              </div>
              @for (row of [
                { need: 'Relaciones y transacciones', suggestion: 'PostgreSQL / Supabase', options: 'MySQL, Oracle, SQL Server' },
                { need: 'Clave-valor y escala global', suggestion: 'DynamoDB / Redis', options: 'Cassandra, Firestore, Cosmos DB' },
                { need: 'Documentos flexibles', suggestion: 'MongoDB', options: 'CouchDB, Firestore, PostgreSQL JSONB' },
                { need: 'API con estructura', suggestion: 'NestJS / Spring Boot', options: 'Express, Fastify, FastAPI, Django' },
                { need: 'Auth gestionada', suggestion: 'Supabase Auth / Auth0', options: 'Cognito, Clerk, Keycloak' },
                { need: 'Deploy simple', suggestion: 'Vercel / Railway', options: 'Render, Fly.io, VPS con Docker' }
              ]; track row.need) {
                <div class="grid gap-1 border-t border-white/10 px-4 py-3 text-xs md:grid-cols-[1.1fr_1fr_1fr] md:gap-4">
                  <span class="font-semibold text-white">{{ row.need }}</span>
                  <span class="text-cyan-200">{{ row.suggestion }}</span>
                  <span class="text-slate-400">{{ row.options }}</span>
                </div>
              }
            </div>

            <p class="mt-3 text-[11px] leading-relaxed text-slate-500">
              El constructor marca una opción como recomendada, pero nunca bloquea otra. La decisión final es tuya.
            </p>
          </section>

          <section class="mt-8 rounded-[28px] border border-cyan-300/20 bg-gradient-to-br from-cyan-300/[0.10] via-white/[0.05] to-emerald-300/[0.10] p-6 backdrop-blur-xl lg:p-8">
            <p class="text-[10px] font-bold uppercase tracking-[0.24em] text-cyan-200/80">Laboratorio</p>
            <h2 class="mt-2 text-2xl font-black tracking-tight text-white">Calculadora de tráfico</h2>
            <p class="mt-2 max-w-3xl text-sm leading-relaxed text-slate-300">
              Movés los números y ves qué le pedís al sistema. No es una predicción: es una forma de hacer visibles las suposiciones.
            </p>

            <div class="mt-5 grid gap-5 lg:grid-cols-[1fr_1fr]">
              <div class="space-y-4 rounded-2xl border border-white/10 bg-black/20 p-4">
                <label class="block">
                  <span class="flex items-baseline justify-between text-[11px] font-semibold text-slate-300">
                    Usuarios activos por día <span class="font-mono text-cyan-200">{{ fmt(dau()) }}</span>
                  </span>
                  <input type="range" min="100" max="100000" step="100" [value]="dau()" (input)="setDau($any($event.target).value)" class="mt-2 w-full accent-cyan-300" />
                </label>
                <label class="block">
                  <span class="flex items-baseline justify-between text-[11px] font-semibold text-slate-300">
                    Peticiones por usuario/día <span class="font-mono text-cyan-200">{{ rpu() }}</span>
                  </span>
                  <input type="range" min="1" max="100" step="1" [value]="rpu()" (input)="setRpu($any($event.target).value)" class="mt-2 w-full accent-cyan-300" />
                </label>
                <label class="block">
                  <span class="flex items-baseline justify-between text-[11px] font-semibold text-slate-300">
                    Factor de pico <span class="font-mono text-cyan-200">{{ peak() }}×</span>
                  </span>
                  <input type="range" min="1" max="10" step="0.5" [value]="peak()" (input)="setPeak($any($event.target).value)" class="mt-2 w-full accent-cyan-300" />
                </label>
                <label class="block">
                  <span class="flex items-baseline justify-between text-[11px] font-semibold text-slate-300">
                    Latencia promedio <span class="font-mono text-cyan-200">{{ latency() }} ms</span>
                  </span>
                  <input type="range" min="10" max="1000" step="10" [value]="latency()" (input)="setLatency($any($event.target).value)" class="mt-2 w-full accent-cyan-300" />
                </label>
                <label class="block">
                  <span class="flex items-baseline justify-between text-[11px] font-semibold text-slate-300">
                    Acierto de caché <span class="font-mono text-cyan-200">{{ pct(hit()) }}</span>
                  </span>
                  <input type="range" min="0" max="100" step="1" [value]="hit() * 100" (input)="setHit($any($event.target).value)" class="mt-2 w-full accent-emerald-300" />
                </label>
              </div>

              <div class="grid gap-3 sm:grid-cols-2">
                <div class="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <p class="text-[10px] font-bold uppercase tracking-widest text-slate-400">Peticiones/día</p>
                  <p class="mt-1 text-2xl font-black text-white">{{ fmt(estimate().dailyRequests) }}</p>
                </div>
                <div class="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <p class="text-[10px] font-bold uppercase tracking-widest text-slate-400">RPS promedio</p>
                  <p class="mt-1 text-2xl font-black text-cyan-200">{{ fmt(estimate().averageRps, 1) }}</p>
                </div>
                <div class="rounded-2xl border border-cyan-300/25 bg-cyan-300/[0.08] p-4">
                  <p class="text-[10px] font-bold uppercase tracking-widest text-cyan-200">RPS pico</p>
                  <p class="mt-1 text-2xl font-black text-white">{{ fmt(estimate().peakRps, 1) }}</p>
                  <p class="mt-1 text-[10px] text-slate-400">Dimensioná con este número.</p>
                </div>
                <div class="rounded-2xl border border-violet-300/25 bg-violet-300/[0.08] p-4">
                  <p class="text-[10px] font-bold uppercase tracking-widest text-violet-200">En vuelo</p>
                  <p class="mt-1 text-2xl font-black text-white">{{ fmt(estimate().concurrentRequests, 1) }}</p>
                  <p class="mt-1 text-[10px] text-slate-400">Little’s Law con la latencia actual.</p>
                </div>
                <div class="rounded-2xl border border-emerald-300/25 bg-emerald-300/[0.08] p-4">
                  <p class="text-[10px] font-bold uppercase tracking-widest text-emerald-200">RPS a la base</p>
                  <p class="mt-1 text-2xl font-black text-white">{{ fmt(estimate().databaseRps, 1) }}</p>
                  <p class="mt-1 text-[10px] text-slate-400">Después del acierto de caché.</p>
                </div>
                <div class="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <p class="text-[10px] font-bold uppercase tracking-widest text-slate-400">Ahorro por caché</p>
                  <p class="mt-1 text-2xl font-black text-emerald-200">{{ fmt(estimate().cacheSavedRps, 1) }}</p>
                  <p class="mt-1 text-[10px] text-slate-400">RPS que no llegan al origen.</p>
                </div>
              </div>
            </div>
          </section>

          <section class="mt-8 rounded-[28px] border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl lg:p-8">
            <p class="text-[10px] font-bold uppercase tracking-[0.24em] text-cyan-200/80">Cierre</p>
            <h2 class="mt-2 text-2xl font-black tracking-tight text-white">Checklist antes de elegir herramientas</h2>
            <ul class="mt-4 space-y-2.5">
              @for (item of [
                '¿Cuántos usuarios simultáneos hay en el pico, no en el promedio?',
                '¿Cuántas peticiones por segundo llegan a la base después de la caché?',
                '¿Qué pasa si una dependencia externa tarda 5 segundos?',
                '¿Qué dato es fuente de verdad y cuál es solo una copia?',
                '¿Cómo se mide el p95 y qué se hace cuando sube?',
                '¿Qué decisión de hoy sería cara de revertir en seis meses?'
              ]; track item) {
                <li class="flex items-start gap-3 rounded-xl border border-white/5 bg-black/10 px-3 py-2.5">
                  <span class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-emerald-300/30 bg-emerald-300/10 text-[10px] font-bold text-emerald-200">✓</span>
                  <span class="text-sm leading-relaxed text-slate-300">{{ item }}</span>
                </li>
              }
            </ul>

            <div class="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-black/15 p-4">
              <div class="min-w-0 flex-1">
                <p class="text-xs font-semibold text-white">Siguiente capítulo: Escalado</p>
                <p class="mt-0.5 text-[11px] text-slate-400">Vertical, horizontal, balanceo y límites reales. En preparación.</p>
              </div>
              <button type="button" (click)="build.emit()" class="rounded-full border border-white/20 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/10">
                Probar el constructor
              </button>
            </div>
          </section>
        </article>
      </div>
    </section>
  `
})
export class LearnViewComponent {
  readonly openMap = output<FlowScenarioId>();
  readonly build = output<void>();

  protected readonly chapters = LEARN_CHAPTERS;

  protected readonly journey: readonly JourneyStep[] = [
    { number: '1', title: 'DNS', description: 'El navegador pregunta qué IP corresponde al dominio.', latency: '18 ms', accent: 'text-pink-200' },
    { number: '2', title: 'TLS', description: 'Se negocia un canal cifrado y se valida el certificado.', latency: '35 ms', accent: 'text-violet-200' },
    { number: '3', title: 'CDN / Edge', description: 'El punto más cercano entrega HTML y assets cacheados.', latency: '5 ms', accent: 'text-sky-200' },
    { number: '4', title: 'Capa web', description: 'React, Vue o Angular monta la interfaz en el navegador.', latency: '45 ms', accent: 'text-cyan-200' },
    { number: '5', title: 'API', description: 'El servidor valida la petición, el token y las reglas.', latency: '40 ms', accent: 'text-amber-200' },
    { number: '6', title: 'Caché', description: 'Si el dato está caliente, evita ir a la base.', latency: '3 ms', accent: 'text-emerald-200' },
    { number: '7', title: 'Base de datos', description: 'Lee o escribe la fuente de verdad con índices y transacciones.', latency: '14 ms', accent: 'text-emerald-200' },
    { number: '8', title: 'Respuesta', description: 'El JSON vuelve, se pinta y se mide el p95 real.', latency: '38 ms', accent: 'text-cyan-200' }
  ];

  protected readonly dau = signal(10_000);
  protected readonly rpu = signal(20);
  protected readonly peak = signal(5);
  protected readonly latency = signal(120);
  protected readonly hit = signal(0.8);

  protected readonly estimate = computed(() =>
    estimateTraffic({
      dailyUsers: this.dau(),
      requestsPerUser: this.rpu(),
      peakFactor: this.peak(),
      avgLatencyMs: this.latency(),
      cacheHitRatio: this.hit()
    })
  );

  protected setDau(raw: string): void {
    this.dau.set(this.readNumber(raw, 0, 1_000_000));
  }

  protected setRpu(raw: string): void {
    this.rpu.set(this.readNumber(raw, 0, 1_000));
  }

  protected setPeak(raw: string): void {
    this.peak.set(this.readNumber(raw, 1, 20));
  }

  protected setLatency(raw: string): void {
    this.latency.set(this.readNumber(raw, 0, 10_000));
  }

  protected setHit(raw: string): void {
    this.hit.set(this.readNumber(raw, 0, 100) / 100);
  }

  protected pct(value: number): string {
    return `${Math.round(value * 100)}%`;
  }

  protected fmt(value: number, digits = 0): string {
    return new Intl.NumberFormat('es-AR', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits
    }).format(value);
  }

  private readNumber(raw: string, min: number, max: number): number {
    const value = Number(raw);
    if (!Number.isFinite(value)) return min;
    return Math.min(max, Math.max(min, value));
  }
}
